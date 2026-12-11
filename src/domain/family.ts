import { decideAge } from "../server/age";
import { isCrisisText, isUnsafeText } from "./refine";
import { stageForAge } from "./lifemap";
import { getLifeMap, menLifeMap, resolveMapId, type LifeMap, type MapId } from "./maps";
import { ABILITIES, GENDERS, INTERESTS, SCHOOL_STAGES, SETTINGS, US_STATES, type Profile } from "./profile";

export const CONCERNS = [
  { id: "screens", label: "Screen time" },
  { id: "motivation", label: "Motivation and follow-through" },
  { id: "faith", label: "Faith" },
  { id: "friends", label: "Friends" },
  { id: "grades", label: "Grades" },
  { id: "health", label: "Health and weight" },
  { id: "mind", label: "Mental health" },
  { id: "safety", label: "Safety and driving" },
  { id: "dating", label: "Dating" },
  { id: "money", label: "Money habits" },
] as const;

export const PRIORITY_OPTIONS = [
  "Character and self-control",
  "School and a path after high school",
  "Faith and meaning",
  "Health, sleep, and habits",
  "Friends and safety",
  "Work, money, and skills",
];

export const CONCERN_CATEGORIES: Record<string, string[]> = {
  screens: ["hea", "rsk"],
  motivation: ["chr", "car"],
  faith: ["fai"],
  friends: ["fri"],
  grades: ["edu"],
  health: ["hea"],
  mind: ["hea"],
  safety: ["rsk"],
  dating: ["rel"],
  money: ["mon"],
};

export const SCHOOL_TYPES = [
  { id: "public", label: "Public school" },
  { id: "private", label: "Private school" },
  { id: "homeschool", label: "Homeschool" },
  { id: "other", label: "Something else" },
] as const;

export interface Enrollment {
  firstName: string;
  birthdate: string | null;
  age: number;
  gender: Profile["gender"];
  schoolStage: Profile["schoolStage"];
  schoolType: (typeof SCHOOL_TYPES)[number]["id"];
  region: string;
  setting: Profile["setting"];
  timezone: string;
  email: string;
  interests: string[];
  abilities: string[];
  healthNotes: string;
}

export interface SelfReport {
  firstName: string;
  gender: Profile["gender"];
  schoolStage: Profile["schoolStage"];
  schoolType: Enrollment["schoolType"];
  region: string;
  setting: Profile["setting"];
  interests: string[];
  abilities: string[];
  growth: string[];
  faith: Profile["faith"];
  knownFor: string;
}

export interface ParentSurvey {
  id: string;
  parentId: string;
  childId: string;
  priorities: string[];
  concerns: string[];
  urgency: number;
  hope: string;
  worries: string;
  strengths: string;
  avoid: string;
  createdAt: string;
}

export interface MapSnapshot {
  hidden: { id: string; untilStage?: number }[];
  focus: string[];
  extraGoals: { id: string; title: string; decisionId: string; active: boolean; fromParent: boolean }[];
  /** Set only when a parent picks a map. Absent means the map follows gender. */
  mapChoice?: MapId | null;
}

export type DiffOp =
  | { op: "add_goal"; title: string; decisionId: string }
  | { op: "remove_goal"; goalId: string }
  | { op: "hide_category"; categoryId: string; untilStage?: number }
  | { op: "show_category"; categoryId: string }
  | { op: "focus_decision"; decisionId: string }
  | { op: "unfocus_decision"; decisionId: string };

export interface ProposedDiff {
  summary: string;
  ops: DiffOp[];
}

export interface AccountabilitySettings {
  childId: string;
  daily: boolean;
  weekly: boolean;
  sendTime: string;
  timezone: string;
  parentSummary: boolean;
  paused: boolean;
  lastDailyOn: string | null;
  lastWeeklyOn: string | null;
}

export function emptyMap(): MapSnapshot {
  return { hidden: [], focus: [], extraGoals: [] };
}

export function isTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function validSendTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function privateParentText(enrollment: Enrollment | null, survey: ParentSurvey | null): string[] {
  const bits = [enrollment?.healthNotes, survey?.worries, survey?.avoid, survey?.hope, survey?.strengths];
  return bits.map((item) => (item ?? "").trim()).filter((item) => item.length >= 12);
}

export function containsPrivateText(payload: unknown, secrets: string[]): boolean {
  const raw = JSON.stringify(payload).toLowerCase();
  return secrets.some((secret) => secret.length >= 12 && raw.includes(secret.toLowerCase()));
}

export function questionsEchoPrivate(prompts: string[], secrets: string[]): boolean {
  return prompts.some((prompt) => containsPrivateText(prompt, secrets));
}

export function profileDiffs(parent: Enrollment, child: SelfReport | null): { field: string; parent: string; child: string }[] {
  if (!child) return [];
  const rows: { field: string; parent: string; child: string }[] = [];
  const compare = (field: string, left: string, right: string) => {
    if (left.trim().toLowerCase() !== right.trim().toLowerCase()) rows.push({ field, parent: left, child: right });
  };
  compare("Name", parent.firstName, child.firstName);
  compare("Gender", parent.gender, child.gender);
  compare("School stage", parent.schoolStage, child.schoolStage);
  compare("School type", parent.schoolType, child.schoolType);
  compare("Region", parent.region, child.region);
  compare("Setting", parent.setting, child.setting);
  compare("Interests", parent.interests.join(", "), child.interests.join(", "));
  compare("Abilities", parent.abilities.join(", "), child.abilities.join(", "));
  return rows;
}

export function childMapId(enrollment: { gender?: string | null } | null, selfReport: { gender?: string | null } | null, map: MapSnapshot | null): MapId {
  return resolveMapId({
    mapChoice: map?.mapChoice,
    childGender: selfReport?.gender,
    parentGender: enrollment?.gender,
  });
}

export function lifeMapForChild(enrollment: { gender?: string | null } | null, selfReport: { gender?: string | null } | null, map: MapSnapshot | null): LifeMap {
  return getLifeMap(childMapId(enrollment, selfReport, map));
}

export function suggestedDecisions(age: number, survey: ParentSurvey | null, planCategories: string[], map: LifeMap = menLifeMap()): string[] {
  const stage = stageForAge(age);
  const boosted = new Set<string>();
  for (const concern of survey?.concerns ?? []) {
    for (const cat of CONCERN_CATEGORIES[concern] ?? []) boosted.add(cat);
  }
  return map.decisions.filter((item) => {
    const inStage = item.from <= stage && item.to >= stage;
    const previewOk = item.from > stage && item.from === stage + 1;
    if (!inStage && !previewOk) return false;
    if (item.from > 1 && age < 16 && item.cat === "rel") return false;
    return boosted.has(item.cat) || planCategories.includes(item.cat);
  }).map((item) => item.id);
}

export function guidanceSummary(survey: ParentSurvey | null, girl = false): string {
  if (!survey) return "You have not filled in the guidance survey yet. It is optional, and your child never sees what you write.";
  const concerns = survey.concerns.map((id) => CONCERNS.find((item) => item.id === id)?.label ?? id);
  const top = survey.priorities[0] ?? (girl ? "her character" : "his character");
  const who = girl ? "Her" : "His";
  const pronoun = girl ? "She" : "He";
  return `Your top priority, ${top.toLowerCase()}, is weighted first. Concerns you marked (${concerns.join(", ") || "none yet"}) nudge which life-map decisions we suggest. ${who} own answers still outrank yours when they disagree. ${pronoun} never sees the words you wrote.`;
}

export function parentPromptBlock(survey: ParentSurvey | null, enrollment: Enrollment | null): string | null {
  if (!survey && !enrollment) return null;
  return JSON.stringify({
    instruction: "Private parent guidance. Do not quote it, do not tell the teen what a parent wrote, and do not mention these notes. If the teen's own answers disagree, follow the teen. Skip topics listed under avoid.",
    priorities: survey?.priorities ?? [],
    concerns: survey?.concerns ?? [],
    urgency: survey?.urgency ?? null,
    hope: survey?.hope ?? "",
    worries: survey?.worries ?? "",
    strengths: survey?.strengths ?? "",
    avoid: survey?.avoid ?? "",
    healthNotes: enrollment?.healthNotes ?? "",
  });
}

function decisionIdOn(map: LifeMap, id: string): boolean {
  return map.decisions.some((item) => item.id === id);
}

export function draftParentEdit(text: string, actorName: string, map: LifeMap = menLifeMap()): ProposedDiff | { error: string } {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return { error: "Write what you want to change." };
  if (isCrisisText(cleaned)) {
    return { error: "If someone is in danger, contact a local emergency number or 988. That note was not turned into a plan change." };
  }
  if (isUnsafeText(cleaned)) return { error: "That request is outside what this app will plan for a teenager." };
  const lower = cleaned.toLowerCase();
  if (/dating/.test(lower) && /(drop|hide|pause|hold|until 16|not yet)/.test(lower) && map.categories.some((cat) => cat.id === "rel")) {
    return {
      summary: `${actorName} set the dating category aside until 16.`,
      ops: [{ op: "hide_category", categoryId: "rel", untilStage: 1 }],
    };
  }
  const hide = map.categories.find((cat) => lower.includes(cat.name.toLowerCase()) && /(drop|hide|remove|pause)/.test(lower));
  if (hide) {
    return { summary: `${actorName} hid ${hide.name} on the map for now.`, ops: [{ op: "hide_category", categoryId: hide.id }] };
  }
  const add = cleaned.match(/add (?:a )?goal (?:for |to )?(.+)/i);
  if (add) {
    const title = add[1].replace(/[.]+$/, "").trim().slice(0, 140);
    if (title.length < 4) return { error: "Name the goal a little more clearly." };
    const sleepId = decisionIdOn(map, "h1") ? "h1" : decisionIdOn(map, "h1w") ? "h1w" : map.decisions[0]?.id ?? "";
    const characterId = decisionIdOn(map, "ch2") ? "ch2" : decisionIdOn(map, "ch1w") ? "ch1w" : sleepId;
    const decision = /pilot|ground school|fly/.test(lower) && decisionIdOn(map, "c3") ? "c3" : /sleep|phone/.test(lower) ? sleepId : characterId;
    if (!decision) return { error: "Name a decision that is on this child's map." };
    return { summary: `${actorName} added a goal: ${title}.`, ops: [{ op: "add_goal", title, decisionId: decision }] };
  }
  const focus = map.decisions.find((item) => lower.includes(item.title.toLowerCase()));
  if (focus && /(focus|work on|start)/.test(lower)) {
    return { summary: `${actorName} marked “${focus.title}” as something to work on.`, ops: [{ op: "focus_decision", decisionId: focus.id }] };
  }
  return { error: "Try “add a goal for …” or “drop the dating category until 16.”" };
}

export function sanitizeDiff(raw: unknown, actorName: string, knownGoalIds?: Set<string>, map: LifeMap = menLifeMap()): ProposedDiff | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as { summary?: unknown; ops?: unknown };
  const summary = typeof row.summary === "string" ? row.summary.replace(/\s+/g, " ").trim().slice(0, 240) : "";
  if (!summary || isUnsafeText(summary) || isCrisisText(summary)) return null;
  if (!Array.isArray(row.ops)) return null;
  const ops: DiffOp[] = [];
  for (const item of row.ops) {
    if (!item || typeof item !== "object") continue;
    const op = item as DiffOp & { decisionId?: string; categoryId?: string; title?: string; goalId?: string; untilStage?: number };
    const knownDecision = typeof op.decisionId === "string" && map.decisions.some((row) => row.id === op.decisionId);
    const knownCategory = typeof op.categoryId === "string" && map.categories.some((cat) => cat.id === op.categoryId);
    if (op.op === "add_goal" && typeof op.title === "string" && knownDecision) {
      const title = op.title.replace(/\s+/g, " ").trim().slice(0, 140);
      if (title && !isUnsafeText(title)) ops.push({ op: "add_goal", title, decisionId: op.decisionId });
    } else if (op.op === "remove_goal" && typeof op.goalId === "string" && knownGoalIds?.has(op.goalId)) {
      ops.push({ op: "remove_goal", goalId: op.goalId });
    } else if (op.op === "hide_category" && knownCategory) {
      const until = typeof op.untilStage === "number" && Number.isInteger(op.untilStage) && op.untilStage >= 0 && op.untilStage <= 5 ? op.untilStage : undefined;
      ops.push(until === undefined ? { op: "hide_category", categoryId: op.categoryId } : { op: "hide_category", categoryId: op.categoryId, untilStage: until });
    } else if (op.op === "show_category" && knownCategory) {
      ops.push({ op: "show_category", categoryId: op.categoryId });
    } else if (op.op === "focus_decision" && knownDecision) {
      ops.push({ op: "focus_decision", decisionId: op.decisionId });
    } else if (op.op === "unfocus_decision" && knownDecision) {
      ops.push({ op: "unfocus_decision", decisionId: op.decisionId });
    }
    if (ops.length === 8) break;
  }
  if (ops.length === 0) return null;
  return { summary: summary || `${actorName} updated the plan.`, ops };
}

export function applyOps(snapshot: MapSnapshot, ops: DiffOp[]): MapSnapshot {
  const next: MapSnapshot = {
    hidden: snapshot.hidden.map((item) => ({ ...item })),
    focus: [...snapshot.focus],
    extraGoals: snapshot.extraGoals.map((item) => ({ ...item })),
    mapChoice: snapshot.mapChoice,
  };
  for (const op of ops) {
    if (op.op === "hide_category") {
      next.hidden = next.hidden.filter((item) => item.id !== op.categoryId);
      next.hidden.push({ id: op.categoryId, untilStage: op.untilStage });
    } else if (op.op === "show_category") {
      next.hidden = next.hidden.filter((item) => item.id !== op.categoryId);
    } else if (op.op === "focus_decision") {
      if (!next.focus.includes(op.decisionId)) next.focus.push(op.decisionId);
    } else if (op.op === "unfocus_decision") {
      next.focus = next.focus.filter((id) => id !== op.decisionId);
    } else if (op.op === "add_goal") {
      next.extraGoals.push({
        id: `goal-${next.extraGoals.length + 1}-${op.decisionId}`,
        title: op.title,
        decisionId: op.decisionId,
        active: true,
        fromParent: true,
      });
    } else if (op.op === "remove_goal") {
      next.extraGoals = next.extraGoals.map((goal) => goal.id === op.goalId ? { ...goal, active: false } : goal);
    }
  }
  return next;
}

export function localHour(now: Date, timezone: string): { hour: number; weekday: string; day: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = Number(get("hour"));
  const day = `${get("year")}-${get("month")}-${get("day")}`;
  return { hour: Number.isFinite(hour) ? hour : 0, weekday: get("weekday"), day };
}

export function shouldSend(settings: AccountabilitySettings, kind: "daily" | "weekly", now: Date): boolean {
  if (settings.paused) return false;
  if (kind === "daily" && !settings.daily) return false;
  if (kind === "weekly" && !settings.weekly) return false;
  if (!isTimezone(settings.timezone) || !validSendTime(settings.sendTime)) return false;
  const local = localHour(now, settings.timezone);
  const sendHour = Number(settings.sendTime.slice(0, 2));
  if (local.hour !== sendHour) return false;
  if (kind === "weekly" && local.weekday !== "Mon") return false;
  if (kind === "daily" && settings.lastDailyOn === local.day) return false;
  if (kind === "weekly" && settings.lastWeeklyOn === local.day) return false;
  return true;
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, max) : "";
}

export function parseEnrollment(input: unknown, now = new Date()): { ok: true; enrollment: Enrollment } | { ok: false; status: number; code: string; error: string } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const age = decideAge({
    birthdate: typeof raw.birthdate === "string" ? raw.birthdate : null,
    age: typeof raw.age === "number" ? raw.age : null,
  }, now);
  if (!age.ok) {
    if (age.reason === "underage") return { ok: false, status: 403, code: "underage", error: "Children must be 13 or older. Nothing about this signup was saved." };
    return { ok: false, status: 400, code: "age", error: age.reason ?? "Add a real age or birth date." };
  }
  const firstName = clean(raw.firstName, 40);
  const email = clean(raw.email, 200).toLowerCase();
  const gender = GENDERS.find((item) => item.id === raw.gender)?.id;
  const schoolStage = SCHOOL_STAGES.find((item) => item.id === raw.schoolStage)?.id;
  const schoolType = SCHOOL_TYPES.find((item) => item.id === raw.schoolType)?.id;
  const region = clean(raw.region, 40);
  const setting = SETTINGS.find((item) => item.id === raw.setting)?.id ?? "unspecified";
  const timezone = clean(raw.timezone, 64) || "America/Chicago";
  if (!firstName || !gender || !schoolStage || !schoolType || !US_STATES.includes(region) || !isTimezone(timezone)) {
    return { ok: false, status: 400, code: "enrollment", error: "Add a first name, gender, school, state, and time zone." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, status: 400, code: "email", error: "Add the child's email so you can invite him and send reminders." };
  const interests = Array.isArray(raw.interests) ? raw.interests.filter((item): item is string => INTERESTS.some((row) => row.id === item)).slice(0, 3) : [];
  const abilities = Array.isArray(raw.abilities) ? raw.abilities.filter((item): item is string => ABILITIES.some((row) => row.id === item)).slice(0, 3) : [];
  return {
    ok: true,
    enrollment: {
      firstName, birthdate: age.birthdate, age: age.age ?? 13, gender, schoolStage, schoolType, region, setting, timezone, email, interests, abilities,
      healthNotes: clean(raw.healthNotes, 500),
    },
  };
}

export function parseSurvey(input: unknown): Omit<ParentSurvey, "id" | "parentId" | "childId" | "createdAt"> | null {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const priorities = Array.isArray(raw.priorities) ? raw.priorities.filter((item): item is string => PRIORITY_OPTIONS.includes(String(item))) : [];
  if (priorities.length !== 4 && priorities.length !== PRIORITY_OPTIONS.length && priorities.length !== 6) {
    if (priorities.length < 4) return null;
  }
  const unique = [...new Set(priorities)].slice(0, 6);
  if (unique.length < 4) return null;
  const concerns = Array.isArray(raw.concerns) ? [...new Set(raw.concerns.filter((item): item is string => CONCERNS.some((row) => row.id === item)))] : [];
  const urgency = Number(raw.urgency);
  if (!Number.isInteger(urgency) || urgency < 1 || urgency > 5) return null;
  return {
    priorities: unique,
    concerns,
    urgency,
    hope: clean(raw.hope, 500),
    worries: clean(raw.worries, 500),
    strengths: clean(raw.strengths, 500),
    avoid: clean(raw.avoid, 500),
  };
}

export function enrollmentPublic(enrollment: Enrollment): Omit<Enrollment, "healthNotes"> {
  const { healthNotes: _hidden, ...rest } = enrollment;
  return rest;
}
