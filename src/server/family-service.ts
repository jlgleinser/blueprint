import { analyze } from "../domain/analyze";
import {
  applyOps, draftParentEdit, emptyMap, enrollmentPublic, guidanceSummary, isTimezone, parentPromptBlock,
  parseEnrollment, parseSurvey, privateParentText, profileDiffs, questionsEchoPrivate, sanitizeDiff,
  suggestedDecisions, validSendTime, type Enrollment, type MapSnapshot, type ProposedDiff, type SelfReport,
} from "../domain/family";
import { categoryName, decisionById } from "../domain/lifemap";
import { hashToken } from "./auth-service";
import { appUrl, issueToken, sendEmail } from "./email";
import { hashPassword } from "./passwords";
import type { ChildRecord, Store, UserRecord } from "./store";

export async function linked(store: Store, parentId: string, childId: string): Promise<boolean> {
  const links = await store.linksForChild(childId);
  return links.some((link) => link.parentId === parentId);
}

export async function createChildInvite(store: Store, parent: UserRecord, body: unknown, now = new Date()) {
  if (parent.role !== "parent") return { ok: false as const, status: 403, error: "Only a parent can invite a child." };
  const parsed = parseEnrollment(body, now);
  if (!parsed.ok) return parsed;
  const existing = await store.findUserByLogin(parsed.enrollment.email);
  if (existing) return { ok: false as const, status: 409, error: "That email already has an account." };
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  await store.createInvite({
    id: crypto.randomUUID(),
    code,
    parentId: parent.id,
    kind: "child",
    enrollment: parsed.enrollment,
    email: parsed.enrollment.email,
    expiresAt: new Date(now.getTime() + 14 * 86400 * 1000).toISOString(),
    acceptedUserId: null,
    createdAt: now.toISOString(),
  });
  const link = `${appUrl()}/invite/${code}`;
  await sendEmail(store, {
    userId: parent.id,
    to: parsed.enrollment.email,
    kind: "invite",
    subject: `${parent.displayName || "Your parent"} invited you to Blueprint For a Man`,
    text: `Hi ${parsed.enrollment.firstName},\n\nYour parent set up Blueprint For a Man for you. Open this link, choose a username and password, and confirm the details they entered:\n${link}\n\nThe link expires in 14 days.`,
  });
  return { ok: true as const, code, link };
}

export async function acceptChildInvite(store: Store, code: string, username: string, password: string, now = new Date()) {
  const invite = await store.findInvite(code);
  if (!invite || invite.kind !== "child" || !invite.enrollment || invite.acceptedUserId || invite.expiresAt < now.toISOString()) {
    return { ok: false as const, status: 404, error: "That invite is no longer available." };
  }
  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(name)) return { ok: false as const, status: 400, error: "Choose a username of 3 to 24 letters, numbers, or underscores." };
  if (password.length < 8) return { ok: false as const, status: 400, error: "Use a password of at least 8 characters." };
  if (await store.findUserByLogin(name) || await store.findUserByLogin(invite.enrollment.email)) {
    return { ok: false as const, status: 409, error: "That username or email is already in use." };
  }
  const enrollment = invite.enrollment;
  const user: UserRecord = {
    id: crypto.randomUUID(),
    username: name,
    email: enrollment.email,
    passwordHash: await hashPassword(password),
    birthdate: enrollment.birthdate,
    ageAtSignup: enrollment.age,
    createdAt: now.toISOString(),
    displayName: enrollment.firstName,
    onboarding: null,
    onboardingDone: false,
    role: "child",
    emailVerifiedAt: null,
    timezone: enrollment.timezone,
  };
  const created = await store.createUser(user);
  if (created === "taken") return { ok: false as const, status: 409, error: "That username or email is already in use." };
  await store.addLink({ id: crypto.randomUUID(), parentId: invite.parentId, childId: user.id, kind: "parent", createdAt: now.toISOString() });
  await store.saveChildRecord({ childId: user.id, enrollment, selfReport: null, map: emptyMap(), notices: [] });
  await store.markInviteAccepted(invite.id, user.id);
  const token = await issueToken(store, user.id, "verify", 72);
  await sendEmail(store, {
    userId: user.id,
    to: enrollment.email,
    kind: "verify",
    subject: "Confirm your email for Blueprint For a Man",
    text: `Confirm this address so reminders can reach you:\n${appUrl()}/verify?token=${token}`,
  });
  return { ok: true as const, user };
}

export async function createGuardianInvite(store: Store, parent: UserRecord, childId: string, email: string, now = new Date()) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return { ok: false as const, status: 400, error: "Add a real email for the other parent or guardian." };
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  await store.createInvite({
    id: crypto.randomUUID(), code, parentId: parent.id, kind: "guardian", enrollment: null, email: address,
    expiresAt: new Date(now.getTime() + 14 * 86400 * 1000).toISOString(), acceptedUserId: childId, createdAt: now.toISOString(),
  });
  await sendEmail(store, {
    userId: parent.id, to: address, kind: "guardian-invite",
    subject: "You've been added as a guardian on Blueprint For a Man",
    text: `Open ${appUrl()}/invite/${code} after you log in with a parent account (18+).`,
  });
  return { ok: true as const, code };
}

export async function acceptGuardianInvite(store: Store, user: UserRecord, code: string, now = new Date()) {
  if (user.role !== "parent") return { ok: false as const, status: 403, error: "Sign in with a parent account first." };
  const invite = await store.findInvite(code);
  if (!invite || invite.kind !== "guardian" || !invite.acceptedUserId || invite.expiresAt < now.toISOString()) {
    return { ok: false as const, status: 404, error: "That guardian invite is not available." };
  }
  await store.addLink({ id: crypto.randomUUID(), parentId: user.id, childId: invite.acceptedUserId, kind: "guardian", createdAt: now.toISOString() });
  return { ok: true as const, childId: invite.acceptedUserId };
}

export async function saveParentSurvey(store: Store, parent: UserRecord, childId: string, body: unknown) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const parsed = parseSurvey(body);
  if (!parsed) return { ok: false as const, status: 400, error: "Rank at least four priorities and mark how urgent this feels, from 1 to 5." };
  const row = { ...parsed, id: crypto.randomUUID(), parentId: parent.id, childId, createdAt: new Date().toISOString() };
  await store.addSurvey(row);
  return { ok: true as const, summary: guidanceSummary(row) };
}

export async function proposeEdit(store: Store, parent: UserRecord, childId: string, text: string) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const actor = parent.displayName || "Your parent";
  const drafted = draftParentEdit(text, actor);
  if ("error" in drafted) return { ok: false as const, status: 400, error: drafted.error };
  const proposal = sanitizeDiff(drafted, actor);
  if (!proposal) return { ok: false as const, status: 400, error: "That change could not be prepared." };
  const record = await store.getChildRecord(childId);
  const before = record?.map ?? emptyMap();
  const edit = {
    id: crypto.randomUUID(), childId, actorId: parent.id, prompt: text.slice(0, 500), proposal,
    before, after: null, status: "proposed" as const, createdAt: new Date().toISOString(),
  };
  await store.addEdit(edit);
  return { ok: true as const, edit };
}

export async function confirmEdit(store: Store, parent: UserRecord, childId: string, editId: string) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const edits = await store.listEdits(childId);
  const edit = edits.find((item) => item.id === editId && item.status === "proposed");
  if (!edit) return { ok: false as const, status: 404, error: "That change is no longer waiting." };
  const record = await ensureChild(store, childId);
  const after = applyOps(record.map, edit.proposal.ops);
  record.map = after;
  record.notices.push({ id: crypto.randomUUID(), text: `${parent.displayName || "Your parent"} updated your plan. ${edit.proposal.summary}`, at: new Date().toISOString() });
  await store.saveChildRecord(record);
  const plan = (await store.getPlan(childId)) ?? await store.savePlan(childId, {});
  for (const op of edit.proposal.ops) {
    if (op.op === "add_goal") {
      const decision = decisionById(op.decisionId);
      await store.insertTask({
        id: crypto.randomUUID(), userId: childId, planId: plan.id,
        sourceKey: `parent-goal:${edit.id}:${op.decisionId}`, kind: "goal", category: decision ? categoryName(decision.cat) : "From your parent",
        title: op.title, detail: "Added by your parent.", dueOn: null, quarter: null, month: null, active: true, sortOrder: 1000,
      });
    }
  }
  edit.status = "applied";
  edit.after = after;
  await store.saveEdit(edit);
  return { ok: true as const, summary: edit.proposal.summary };
}

export async function undoEdit(store: Store, parent: UserRecord, childId: string, editId: string) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const edits = await store.listEdits(childId);
  const edit = edits.find((item) => item.id === editId && item.status === "applied");
  if (!edit) return { ok: false as const, status: 404, error: "That change cannot be undone." };
  const record = await ensureChild(store, childId);
  record.map = edit.before;
  record.notices.push({ id: crypto.randomUUID(), text: `${parent.displayName || "Your parent"} undid a change to your plan.`, at: new Date().toISOString() });
  await store.saveChildRecord(record);
  const tasks = await store.listTasks(childId);
  for (const task of tasks) {
    if (task.sourceKey.startsWith(`parent-goal:${edit.id}`)) await store.deactivateTask(task.id, childId);
  }
  edit.status = "undone";
  await store.saveEdit(edit);
  return { ok: true as const };
}

export async function saveSchedule(store: Store, parent: UserRecord, childId: string, body: Record<string, unknown>) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const timezone = typeof body.timezone === "string" && isTimezone(body.timezone) ? body.timezone : "";
  const sendTime = typeof body.sendTime === "string" ? body.sendTime : "";
  if (!timezone || !validSendTime(sendTime)) return { ok: false as const, status: 400, error: "Choose a real time zone and a send time like 07:30." };
  const child = await store.findUserById(childId);
  if (body.parentSummary === true && !parent.emailVerifiedAt) {
    return { ok: false as const, status: 400, error: "Verify your email before turning on the parent summary." };
  }
  const previous = await store.getAccountability(childId);
  const row = {
    childId,
    daily: body.daily === true,
    weekly: body.weekly === true,
    sendTime,
    timezone,
    parentSummary: body.parentSummary === true,
    paused: body.paused === true,
    lastDailyOn: previous?.lastDailyOn ?? null,
    lastWeeklyOn: previous?.lastWeeklyOn ?? null,
  };
  await store.saveAccountability(row);
  if (child) await store.updateUser(child.id, { timezone });
  return { ok: true as const, settings: row, emailVerified: Boolean(child?.emailVerifiedAt) };
}

async function ensureChild(store: Store, childId: string): Promise<ChildRecord> {
  const existing = await store.getChildRecord(childId);
  if (existing) return existing;
  const blank: ChildRecord = {
    childId,
    enrollment: {
      firstName: "Child", birthdate: null, age: 13, gender: "unspecified", schoolStage: "high", schoolType: "public",
      region: "Prefer not to say", setting: "unspecified", timezone: "America/Chicago", email: "", interests: [], abilities: [], healthNotes: "",
    },
    selfReport: null, map: emptyMap(), notices: [],
  };
  await store.saveChildRecord(blank);
  return blank;
}

export async function parentChildPayload(store: Store, parent: UserRecord, childId: string) {
  if (!(await linked(store, parent.id, childId))) return { ok: false as const, status: 403, error: "That child is not linked to you." };
  const child = await store.findUserById(childId);
  if (!child || child.role !== "child") return { ok: false as const, status: 404, error: "Child not found." };
  const record = await store.getChildRecord(childId);
  const surveys = await store.surveysForChild(childId);
  const latest = surveys[surveys.length - 1] ?? null;
  const blueprint = await store.getBlueprint(childId);
  const tasks = await store.listTasks(childId);
  const analysis = analyze(blueprint.ranks, { profile: child.onboarding });
  return {
    ok: true as const,
    child: { id: child.id, name: child.displayName, age: child.ageAtSignup, email: child.email, emailVerified: Boolean(child.emailVerifiedAt), timezone: child.timezone },
    enrollment: record?.enrollment ?? null,
    selfReport: record?.selfReport ?? null,
    diffs: record ? profileDiffs(record.enrollment, record.selfReport) : [],
    survey: latest,
    surveyHistory: surveys,
    summary: guidanceSummary(latest),
    privateNote: "Your child never sees the survey or the health notes. They only see goals you confirm.",
    blueprint,
    tasks: tasks.filter((task) => task.active),
    analysis: { title: analysis.title, archetype: analysis.archeLabel, traits: analysis.top5, careers: analysis.careers.slice(0, 5).map((item) => ({ name: item.career.name, pct: item.pct })) },
    history: await store.listQa(childId, 12),
    accountability: await store.getAccountability(childId),
    map: record?.map ?? emptyMap(),
    edits: await store.listEdits(childId),
    guidanceForModel: parentPromptBlock(latest, record?.enrollment ?? null),
  };
}

export function childMapView(record: ChildRecord | null, age: number, surveyConcerns: string[]) {
  const survey = surveyConcerns.length ? { concerns: surveyConcerns } : null;
  return {
    notices: record?.notices ?? [],
    hidden: record?.map.hidden ?? [],
    focus: record?.map.focus ?? [],
    extraGoals: (record?.map.extraGoals ?? []).filter((goal) => goal.active),
    suggested: suggestedDecisions(age, survey ? { ...emptySurvey(), concerns: surveyConcerns } : null, []),
    confirm: record?.enrollment ? enrollmentPublic(record.enrollment) : null,
  };
}

function emptySurvey() {
  return { id: "", parentId: "", childId: "", priorities: [], concerns: [] as string[], urgency: 3, hope: "", worries: "", strengths: "", avoid: "", createdAt: "" };
}

export function childPayloadIsPrivate(payload: unknown, enrollment: Enrollment | null, surveyText: string[]): boolean {
  return !JSON.stringify(payload).toLowerCase().includes("healthnotes") && !privateParentText(enrollment, surveyText.length ? {
    id: "", parentId: "", childId: "", priorities: [], concerns: [], urgency: 1, hope: surveyText[0] ?? "", worries: surveyText[0] ?? "", strengths: "", avoid: "", createdAt: "",
  } : null).some((secret) => JSON.stringify(payload).toLowerCase().includes(secret.toLowerCase()));
}

export async function resetRequest(store: Store, email: string) {
  const user = await store.findUserByLogin(email);
  if (user?.email) {
    const token = await issueToken(store, user.id, "reset", 2);
    await sendEmail(store, {
      userId: user.id, to: user.email, kind: "reset",
      subject: "Reset your Blueprint password",
      text: `Set a new password:\n${appUrl()}/reset?token=${token}\n\nThis link expires in two hours.`,
    });
  }
  return { ok: true as const, message: "If that email is on an account, a reset link is on its way." };
}

export async function resetPassword(store: Store, token: string, password: string) {
  if (password.length < 8) return { ok: false as const, status: 400, error: "Use a password of at least 8 characters." };
  const row = await store.findToken(hashToken(token));
  if (!row || row.purpose !== "reset") return { ok: false as const, status: 400, error: "That reset link is no longer valid." };
  const user = await store.findUserById(row.userId);
  if (!user) return { ok: false as const, status: 400, error: "That reset link is no longer valid." };
  const verified = user.emailVerifiedAt ?? new Date().toISOString();
  await store.updatePassword(user.id, await hashPassword(password), verified);
  await store.useToken(row.id, new Date().toISOString());
  return { ok: true as const };
}

export { questionsEchoPrivate, type ProposedDiff, type SelfReport };
