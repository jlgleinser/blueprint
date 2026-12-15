import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Adjustments } from "../domain/analyze";
import type { PlanSelections } from "../domain/plan";
import type { Profile } from "../domain/profile";
import type { RefineQuestion } from "../domain/refine";
import type { TaskDraft } from "../domain/tasks";
import type { AccountabilitySettings, Enrollment, MapSnapshot, ParentSurvey, ProposedDiff, SelfReport } from "../domain/family";
import type { Ranks } from "../domain/library";

export interface UserRecord {
  id: string;
  username: string | null;
  email: string | null;
  passwordHash: string;
  birthdate: string | null;
  ageAtSignup: number;
  createdAt: string;
  displayName: string | null;
  onboarding: Profile | null;
  onboardingDone: boolean;
  role: "parent" | "child";
  emailVerifiedAt: string | null;
  timezone: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  refinementPending: boolean;
}

export interface AdjustmentRecord {
  id: string;
  userId: string;
  roundId: string;
  payload: Adjustments;
  createdAt: string;
}

export interface PlanRecord {
  id: string;
  userId: string;
  selections: PlanSelections;
  savedAt: string;
}

export interface TaskRecord extends TaskDraft {
  id: string;
  userId: string;
  planId: string;
  active: boolean;
  sortOrder: number;
}

export interface CompletionRecord {
  id: string;
  taskId: string;
  userId: string;
  periodKey: string;
  completedAt: string;
}

export interface QaRecord {
  id: string;
  userId: string;
  roundId: string | null;
  kind: "onboarding" | "blueprint" | "refinement";
  question: { id?: string; prompt?: string; text?: string; options?: string[] };
  answer: unknown;
  createdAt: string;
}

export interface RefinementRecord {
  id: string;
  userId: string;
  sessionId: string | null;
  questions: RefineQuestion[];
  answers: unknown;
  status: "open" | "answered" | "failed";
  failure: string | null;
  createdAt: string;
  answeredAt: string | null;
}

export interface LinkRecord { id: string; parentId: string; childId: string; kind: "parent" | "guardian"; createdAt: string }
export interface InviteRecord {
  id: string; code: string; parentId: string; kind: "child" | "guardian";
  enrollment: Enrollment | null; email: string | null; expiresAt: string; acceptedUserId: string | null; createdAt: string;
}
export interface ChildRecord {
  childId: string; enrollment: Enrollment; selfReport: SelfReport | null; map: MapSnapshot;
  notices: { id: string; text: string; at: string }[];
}
export interface EditRecord {
  id: string; childId: string; actorId: string; prompt: string; proposal: ProposedDiff;
  before: MapSnapshot; after: MapSnapshot | null; status: "proposed" | "applied" | "rejected" | "undone"; createdAt: string;
}
export interface TokenRecord {
  id: string; userId: string; purpose: "verify" | "reset" | "login" | "pause";
  tokenHash: string; expiresAt: string; usedAt: string | null; createdAt: string;
}
export interface MailRecord {
  id: string; userId: string; kind: string; to: string; subject: string; body: string;
  status: "dry_run" | "sent" | "failed"; createdAt: string;
}

interface Doc {
  users: UserRecord[];
  sessions: SessionRecord[];
  blueprints: { userId: string; ranks: Ranks; position: number }[];
  adjustments: AdjustmentRecord[];
  plans: PlanRecord[];
  tasks: TaskRecord[];
  completions: CompletionRecord[];
  qa: QaRecord[];
  refinements: RefinementRecord[];
  links: LinkRecord[];
  invites: InviteRecord[];
  children: ChildRecord[];
  surveys: ParentSurvey[];
  edits: EditRecord[];
  tokens: TokenRecord[];
  mail: MailRecord[];
  accountability: AccountabilitySettings[];
}

export class StoreUnavailableError extends Error {}

export interface Store {
  findUserByLogin(login: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(user: UserRecord): Promise<"ok" | "taken">;
  updateUser(id: string, patch: Partial<Pick<UserRecord, "displayName" | "onboarding" | "onboardingDone" | "emailVerifiedAt" | "timezone">>): Promise<void>;
  updateAccount(id: string, patch: { displayName?: string; email?: string; emailVerifiedAt?: string | null }): Promise<"ok" | "taken">;
  createSession(session: SessionRecord): Promise<void>;
  findSession(tokenHash: string): Promise<SessionRecord | null>;
  deleteSession(tokenHash: string): Promise<void>;
  setRefinementPending(sessionId: string, pending: boolean): Promise<void>;
  getBlueprint(userId: string): Promise<{ ranks: Ranks; position: number }>;
  saveBlueprint(userId: string, ranks: Ranks, position: number): Promise<void>;
  listAdjustments(userId: string): Promise<AdjustmentRecord[]>;
  addAdjustment(row: AdjustmentRecord): Promise<void>;
  getPlan(userId: string): Promise<PlanRecord | null>;
  savePlan(userId: string, selections: PlanSelections): Promise<PlanRecord>;
  listTasks(userId: string): Promise<TaskRecord[]>;
  syncTasks(userId: string, planId: string, drafts: TaskDraft[]): Promise<void>;
  setCompletion(userId: string, taskId: string, periodKey: string, completed: boolean, at: string): Promise<boolean>;
  listCompletions(userId: string): Promise<CompletionRecord[]>;
  addQa(rows: QaRecord[]): Promise<void>;
  replaceBlueprint(userId: string, rows: QaRecord[]): Promise<void>;
  listQa(userId: string, limit: number): Promise<QaRecord[]>;
  getOpenRefinement(userId: string): Promise<RefinementRecord | null>;
  createRefinement(row: RefinementRecord): Promise<void>;
  answerRefinement(id: string, userId: string, answers: unknown, at: string): Promise<void>;
  failRefinement(id: string, userId: string, reason: string): Promise<void>;
  linksForParent(parentId: string): Promise<LinkRecord[]>;
  linksForChild(childId: string): Promise<LinkRecord[]>;
  addLink(row: LinkRecord): Promise<void>;
  createInvite(row: InviteRecord): Promise<void>;
  findInvite(code: string): Promise<InviteRecord | null>;
  markInviteAccepted(id: string, userId: string): Promise<void>;
  getChildRecord(childId: string): Promise<ChildRecord | null>;
  saveChildRecord(row: ChildRecord): Promise<void>;
  addSurvey(row: ParentSurvey): Promise<void>;
  surveysForChild(childId: string): Promise<ParentSurvey[]>;
  addEdit(row: EditRecord): Promise<void>;
  listEdits(childId: string): Promise<EditRecord[]>;
  saveEdit(row: EditRecord): Promise<void>;
  createToken(row: TokenRecord): Promise<void>;
  findToken(hash: string): Promise<TokenRecord | null>;
  useToken(id: string, at: string): Promise<void>;
  addMail(row: MailRecord): Promise<void>;
  getAccountability(childId: string): Promise<AccountabilitySettings | null>;
  saveAccountability(row: AccountabilitySettings): Promise<void>;
  listAccountability(): Promise<AccountabilitySettings[]>;
  insertTask(row: TaskRecord): Promise<void>;
  deactivateTask(id: string, userId: string): Promise<void>;
  reactivateTask(id: string, userId: string): Promise<void>;
  updatePassword(id: string, passwordHash: string, emailVerifiedAt: string | null): Promise<void>;
}

function emptyDoc(): Doc {
  return {
    users: [], sessions: [], blueprints: [], adjustments: [], plans: [], tasks: [], completions: [], qa: [], refinements: [],
    links: [], invites: [], children: [], surveys: [], edits: [], tokens: [], mail: [], accountability: [],
  };
}

export function normalizeUser(user: UserRecord): UserRecord {
  const loose = user as UserRecord & { role?: UserRecord["role"]; emailVerifiedAt?: string | null; timezone?: string };
  return {
    ...user,
    role: loose.role ?? (user.ageAtSignup >= 18 ? "parent" : "child"),
    emailVerifiedAt: loose.emailVerifiedAt ?? null,
    timezone: loose.timezone || "America/Chicago",
  };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

class DocStore implements Store {
  private chain: Promise<unknown> = Promise.resolve();
  constructor(private data: Doc, private flush: () => Promise<void>) {}

  private tx<T>(fn: () => T): Promise<T> {
    const run = this.chain.then(async () => {
      const result = fn();
      await this.flush();
      return result;
    });
    this.chain = run.then(() => undefined, () => undefined);
    return run;
  }

  findUserByLogin(login: string): Promise<UserRecord | null> {
    const key = login.trim().toLowerCase();
    return this.tx(() => {
      const found = this.data.users.find((user) => user.username === key || user.email === key);
      return found ? clone(normalizeUser(found)) : null;
    });
  }
  findUserById(id: string): Promise<UserRecord | null> {
    return this.tx(() => {
      const found = this.data.users.find((user) => user.id === id);
      return found ? clone(normalizeUser(found)) : null;
    });
  }
  createUser(user: UserRecord): Promise<"ok" | "taken"> {
    return this.tx(() => {
      if ((user.username && this.data.users.some((row) => row.username === user.username)) || (user.email && this.data.users.some((row) => row.email === user.email))) {
        return "taken";
      }
      this.data.users.push(clone(user));
      return "ok";
    });
  }
  updateUser(id: string, patch: Partial<Pick<UserRecord, "displayName" | "onboarding" | "onboardingDone" | "emailVerifiedAt" | "timezone">>): Promise<void> {
    return this.tx(() => {
      const user = this.data.users.find((row) => row.id === id);
      if (!user) return;
      if (patch.displayName !== undefined) user.displayName = patch.displayName;
      if (patch.onboarding !== undefined) user.onboarding = clone(patch.onboarding);
      if (patch.onboardingDone !== undefined) user.onboardingDone = patch.onboardingDone;
      if (patch.emailVerifiedAt !== undefined) user.emailVerifiedAt = patch.emailVerifiedAt;
      if (patch.timezone !== undefined) user.timezone = patch.timezone;
    });
  }
  updateAccount(id: string, patch: { displayName?: string; email?: string; emailVerifiedAt?: string | null }): Promise<"ok" | "taken"> {
    return this.tx(() => {
      const user = this.data.users.find((row) => row.id === id);
      if (!user) return "ok";
      if (patch.email && this.data.users.some((row) => row.email === patch.email && row.id !== id)) return "taken";
      if (patch.displayName !== undefined) user.displayName = patch.displayName;
      if (patch.email !== undefined) user.email = patch.email;
      if (patch.emailVerifiedAt !== undefined) user.emailVerifiedAt = patch.emailVerifiedAt;
      return "ok";
    });
  }
  createSession(session: SessionRecord): Promise<void> {
    return this.tx(() => { this.data.sessions.push(clone(session)); });
  }
  findSession(tokenHash: string): Promise<SessionRecord | null> {
    return this.tx(() => {
      const now = new Date().toISOString();
      const session = this.data.sessions.find((row) => row.tokenHash === tokenHash && row.expiresAt > now);
      return session ? clone(session) : null;
    });
  }
  deleteSession(tokenHash: string): Promise<void> {
    return this.tx(() => { this.data.sessions = this.data.sessions.filter((row) => row.tokenHash !== tokenHash); });
  }
  setRefinementPending(sessionId: string, pending: boolean): Promise<void> {
    return this.tx(() => {
      const session = this.data.sessions.find((row) => row.id === sessionId);
      if (session) session.refinementPending = pending;
    });
  }
  getBlueprint(userId: string): Promise<{ ranks: Ranks; position: number }> {
    return this.tx(() => {
      const row = this.data.blueprints.find((item) => item.userId === userId);
      return row ? clone({ ranks: row.ranks, position: row.position }) : { ranks: {}, position: -1 };
    });
  }
  saveBlueprint(userId: string, ranks: Ranks, position: number): Promise<void> {
    return this.tx(() => {
      const row = this.data.blueprints.find((item) => item.userId === userId);
      if (row) { row.ranks = clone(ranks); row.position = position; }
      else this.data.blueprints.push({ userId, ranks: clone(ranks), position });
    });
  }
  listAdjustments(userId: string): Promise<AdjustmentRecord[]> {
    return this.tx(() => clone(this.data.adjustments.filter((row) => row.userId === userId)));
  }
  addAdjustment(row: AdjustmentRecord): Promise<void> {
    return this.tx(() => { this.data.adjustments.push(clone(row)); });
  }
  getPlan(userId: string): Promise<PlanRecord | null> {
    return this.tx(() => clone(this.data.plans.find((row) => row.userId === userId) ?? null));
  }
  savePlan(userId: string, selections: PlanSelections): Promise<PlanRecord> {
    return this.tx(() => {
      const existing = this.data.plans.find((row) => row.userId === userId);
      if (existing) {
        existing.selections = clone(selections);
        existing.savedAt = new Date().toISOString();
        return clone(existing);
      }
      const created: PlanRecord = { id: crypto.randomUUID(), userId, selections: clone(selections), savedAt: new Date().toISOString() };
      this.data.plans.push(created);
      return clone(created);
    });
  }
  listTasks(userId: string): Promise<TaskRecord[]> {
    return this.tx(() => clone(this.data.tasks.filter((row) => row.userId === userId).sort((a, b) => a.sortOrder - b.sortOrder)));
  }
  syncTasks(userId: string, planId: string, drafts: TaskDraft[]): Promise<void> {
    return this.tx(() => {
      const mine = this.data.tasks.filter((row) => row.userId === userId && row.planId === planId);
      const keep = new Set<string>();
      drafts.forEach((draft, index) => {
        const existing = mine.find((row) => row.sourceKey === draft.sourceKey);
        if (existing) {
          existing.kind = draft.kind;
          existing.category = draft.category;
          existing.title = draft.title;
          existing.detail = draft.detail;
          existing.dueOn = draft.dueOn;
          existing.quarter = draft.quarter;
          existing.month = draft.month;
          existing.active = true;
          existing.sortOrder = index;
          keep.add(existing.id);
        } else {
          const id = crypto.randomUUID();
          this.data.tasks.push({ ...draft, id, userId, planId, active: true, sortOrder: index });
          keep.add(id);
        }
      });
      for (const row of mine) if (!keep.has(row.id)) row.active = false;
    });
  }
  setCompletion(userId: string, taskId: string, periodKey: string, completed: boolean, at: string): Promise<boolean> {
    return this.tx(() => {
      const task = this.data.tasks.find((row) => row.id === taskId && row.userId === userId && row.active);
      if (!task) return false;
      const idx = this.data.completions.findIndex((row) => row.taskId === taskId && row.periodKey === periodKey);
      if (completed && idx < 0) this.data.completions.push({ id: crypto.randomUUID(), taskId, userId, periodKey, completedAt: at });
      if (!completed && idx >= 0) this.data.completions.splice(idx, 1);
      return true;
    });
  }
  listCompletions(userId: string): Promise<CompletionRecord[]> {
    return this.tx(() => clone(this.data.completions.filter((row) => row.userId === userId)));
  }
  addQa(rows: QaRecord[]): Promise<void> {
    return this.tx(() => { this.data.qa.push(...clone(rows)); });
  }
  replaceBlueprint(userId: string, rows: QaRecord[]): Promise<void> {
    return this.tx(() => {
      const ids = new Set(rows.map((row) => row.question.id).filter(Boolean));
      this.data.qa = this.data.qa.filter((row) => !(row.userId === userId && row.kind === "blueprint" && row.question.id && ids.has(row.question.id)));
      this.data.qa.push(...clone(rows));
    });
  }
  listQa(userId: string, limit: number): Promise<QaRecord[]> {
    return this.tx(() => clone(this.data.qa.filter((row) => row.userId === userId).slice(-limit)));
  }
  getOpenRefinement(userId: string): Promise<RefinementRecord | null> {
    return this.tx(() => clone(this.data.refinements.find((row) => row.userId === userId && row.status === "open") ?? null));
  }
  createRefinement(row: RefinementRecord): Promise<void> {
    return this.tx(() => {
      if (this.data.refinements.some((item) => item.userId === row.userId && item.status === "open")) return;
      this.data.refinements.push(clone(row));
    });
  }
  answerRefinement(id: string, userId: string, answers: unknown, at: string): Promise<void> {
    return this.tx(() => {
      const row = this.data.refinements.find((item) => item.id === id && item.userId === userId);
      if (!row) return;
      row.answers = clone(answers);
      row.status = "answered";
      row.answeredAt = at;
    });
  }
  failRefinement(id: string, userId: string, reason: string): Promise<void> {
    return this.tx(() => {
      const row = this.data.refinements.find((item) => item.id === id && item.userId === userId);
      if (!row) return;
      row.status = "failed";
      row.failure = reason.slice(0, 300);
    });
  }
  linksForParent(parentId: string): Promise<LinkRecord[]> {
    return this.tx(() => clone(this.data.links.filter((row) => row.parentId === parentId)));
  }
  linksForChild(childId: string): Promise<LinkRecord[]> {
    return this.tx(() => clone(this.data.links.filter((row) => row.childId === childId)));
  }
  addLink(row: LinkRecord): Promise<void> {
    return this.tx(() => {
      if (this.data.links.some((item) => item.parentId === row.parentId && item.childId === row.childId)) return;
      this.data.links.push(clone(row));
    });
  }
  createInvite(row: InviteRecord): Promise<void> {
    return this.tx(() => { this.data.invites.push(clone(row)); });
  }
  findInvite(code: string): Promise<InviteRecord | null> {
    return this.tx(() => clone(this.data.invites.find((row) => row.code === code) ?? null));
  }
  markInviteAccepted(id: string, userId: string): Promise<void> {
    return this.tx(() => {
      const row = this.data.invites.find((item) => item.id === id);
      if (row) row.acceptedUserId = userId;
    });
  }
  getChildRecord(childId: string): Promise<ChildRecord | null> {
    return this.tx(() => clone(this.data.children.find((row) => row.childId === childId) ?? null));
  }
  saveChildRecord(row: ChildRecord): Promise<void> {
    return this.tx(() => {
      const index = this.data.children.findIndex((item) => item.childId === row.childId);
      if (index >= 0) this.data.children[index] = clone(row);
      else this.data.children.push(clone(row));
    });
  }
  addSurvey(row: ParentSurvey): Promise<void> {
    return this.tx(() => { this.data.surveys.push(clone(row)); });
  }
  surveysForChild(childId: string): Promise<ParentSurvey[]> {
    return this.tx(() => clone(this.data.surveys.filter((row) => row.childId === childId)));
  }
  addEdit(row: EditRecord): Promise<void> {
    return this.tx(() => { this.data.edits.push(clone(row)); });
  }
  listEdits(childId: string): Promise<EditRecord[]> {
    return this.tx(() => clone(this.data.edits.filter((row) => row.childId === childId)));
  }
  saveEdit(row: EditRecord): Promise<void> {
    return this.tx(() => {
      const index = this.data.edits.findIndex((item) => item.id === row.id);
      if (index >= 0) this.data.edits[index] = clone(row);
    });
  }
  createToken(row: TokenRecord): Promise<void> {
    return this.tx(() => { this.data.tokens.push(clone(row)); });
  }
  findToken(hash: string): Promise<TokenRecord | null> {
    return this.tx(() => clone(this.data.tokens.find((row) => row.tokenHash === hash && !row.usedAt && row.expiresAt > new Date().toISOString()) ?? null));
  }
  useToken(id: string, at: string): Promise<void> {
    return this.tx(() => {
      const row = this.data.tokens.find((item) => item.id === id);
      if (row) row.usedAt = at;
    });
  }
  addMail(row: MailRecord): Promise<void> {
    return this.tx(() => { this.data.mail.push(clone(row)); });
  }
  getAccountability(childId: string): Promise<AccountabilitySettings | null> {
    return this.tx(() => clone(this.data.accountability.find((row) => row.childId === childId) ?? null));
  }
  saveAccountability(row: AccountabilitySettings): Promise<void> {
    return this.tx(() => {
      const index = this.data.accountability.findIndex((item) => item.childId === row.childId);
      if (index >= 0) this.data.accountability[index] = clone(row);
      else this.data.accountability.push(clone(row));
    });
  }
  listAccountability(): Promise<AccountabilitySettings[]> {
    return this.tx(() => clone(this.data.accountability));
  }
  insertTask(row: TaskRecord): Promise<void> {
    return this.tx(() => { this.data.tasks.push(clone(row)); });
  }
  deactivateTask(id: string, userId: string): Promise<void> {
    return this.tx(() => {
      const task = this.data.tasks.find((item) => item.id === id && item.userId === userId);
      if (task) task.active = false;
    });
  }
  reactivateTask(id: string, userId: string): Promise<void> {
    return this.tx(() => {
      const task = this.data.tasks.find((item) => item.id === id && item.userId === userId);
      if (task) task.active = true;
    });
  }
  updatePassword(id: string, passwordHash: string, emailVerifiedAt: string | null): Promise<void> {
    return this.tx(() => {
      const user = this.data.users.find((item) => item.id === id);
      if (!user) return;
      user.passwordHash = passwordHash;
      if (emailVerifiedAt) user.emailVerifiedAt = emailVerifiedAt;
    });
  }
}

export function createMemoryStore(): Store {
  return new DocStore(emptyDoc(), async () => undefined);
}

async function openFileStore(file: string): Promise<Store> {
  let data = emptyDoc();
  try {
    data = { ...emptyDoc(), ...(JSON.parse(await readFile(file, "utf8")) as Partial<Doc>) };
  } catch {
    data = emptyDoc();
  }
  return new DocStore(data, async () => {
    await mkdir(dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(data));
    await rename(tmp, file);
  });
}

let fileStore: Promise<Store> | null = null;

export function getFileStore(file = process.env.BFM_DATA_FILE || ".data/store.json"): Promise<Store> {
  if (!fileStore) fileStore = openFileStore(file);
  return fileStore;
}

export async function getStore(): Promise<Store> {
  const { resolveDatabaseUrl, getPgStore } = await import("./pg-store");
  const url = await resolveDatabaseUrl();
  if (url) return getPgStore(url);
  const context = process.env.CONTEXT;
  if (context === "production" || context === "deploy-preview" || context === "branch-deploy") {
    throw new StoreUnavailableError("Netlify Database is not configured. Enable it for this site, then redeploy so migrations can run.");
  }
  return getFileStore();
}
