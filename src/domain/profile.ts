import type { Career, CTag, Pillar, PlanGoal, Question } from "./library";
import { isFemaleGender } from "./gender";

export const INTERESTS = [
  { id: "sports", label: "Sports and moving" },
  { id: "building", label: "Building and fixing" },
  { id: "tech", label: "Tech, code, and science" },
  { id: "outdoors", label: "The outdoors" },
  { id: "animals", label: "Animals and the land" },
  { id: "business", label: "Business and earning" },
  { id: "helping", label: "Helping people" },
  { id: "flying", label: "Flying and machines" },
  { id: "reading", label: "Reading and ideas" },
  { id: "music", label: "Music and making art" },
  { id: "leadership", label: "Leading a team" },
  { id: "faith", label: "Faith" },
] as const;

export const ABILITIES = [
  { id: "hands", label: "Working with my hands" },
  { id: "sports", label: "Sports or staying active" },
  { id: "school", label: "Schoolwork and studying" },
  { id: "people", label: "Getting along with people" },
  { id: "outdoors", label: "Outdoor skills" },
  { id: "making", label: "Making things or tinkering" },
  { id: "words", label: "Writing or speaking" },
  { id: "steady", label: "Showing up and finishing" },
] as const;

export const GROWTH = [
  { id: "courage", label: "Courage" },
  { id: "discipline", label: "Discipline" },
  { id: "fitness", label: "Fitness" },
  { id: "skills", label: "A real skill" },
  { id: "faith", label: "Faith" },
  { id: "friends", label: "Friendships" },
  { id: "school", label: "School" },
  { id: "work", label: "Work ethic" },
] as const;

export const SCHOOL_STAGES = [
  { id: "middle", label: "Middle school" },
  { id: "high", label: "High school" },
  { id: "homeschool", label: "Homeschool" },
  { id: "college", label: "College" },
  { id: "working", label: "Working, not in school" },
  { id: "other", label: "Something else" },
] as const;

export const SETTINGS = [
  { id: "city", label: "A city" },
  { id: "town", label: "A town" },
  { id: "rural", label: "Rural, ranch, or country" },
  { id: "unspecified", label: "Prefer not to say" },
] as const;

export const GENDERS = [
  { id: "young-man", label: "A young man" },
  { id: "boy", label: "A boy" },
  { id: "young-woman", label: "A young woman" },
  { id: "girl", label: "A girl" },
  { id: "other", label: "Other" },
  { id: "unspecified", label: "Prefer not to say" },
] as const;

export const FAITHS = [
  { id: "practicing", label: "Faith is part of my life" },
  { id: "curious", label: "I'm curious about faith" },
  { id: "private", label: "I'd rather keep that private" },
] as const;

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
  "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
  "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming", "Washington, D.C.",
  "Outside the US", "Prefer not to say",
];

export interface Profile {
  displayName: string;
  gender: (typeof GENDERS)[number]["id"];
  schoolStage: (typeof SCHOOL_STAGES)[number]["id"];
  region: string;
  setting: (typeof SETTINGS)[number]["id"];
  interests: string[];
  abilities: string[];
  growth: string[];
  faith: (typeof FAITHS)[number]["id"];
}

const INTEREST_IDS = new Set<string>(INTERESTS.map((x) => x.id));
const ABILITY_IDS = new Set<string>(ABILITIES.map((x) => x.id));
const GROWTH_IDS = new Set<string>(GROWTH.map((x) => x.id));

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
}

function pickIds(value: unknown, allowed: Set<string>, max: number): string[] | null {
  if (!Array.isArray(value)) return null;
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.has(item) || out.includes(item)) continue;
    out.push(item);
    if (out.length > max) return null;
  }
  return out;
}

export function parseProfile(input: unknown): Profile | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const gender = GENDERS.find((g) => g.id === raw.gender)?.id;
  const schoolStage = SCHOOL_STAGES.find((s) => s.id === raw.schoolStage)?.id;
  const setting = SETTINGS.find((s) => s.id === raw.setting)?.id;
  const faith = FAITHS.find((f) => f.id === raw.faith)?.id;
  const region = cleanText(raw.region, 40);
  if (!gender || !schoolStage || !setting || !faith) return null;
  if (!US_STATES.includes(region)) return null;
  const interests = pickIds(raw.interests, INTEREST_IDS, 3);
  const abilities = pickIds(raw.abilities, ABILITY_IDS, 3);
  const growth = pickIds(raw.growth, GROWTH_IDS, 2);
  if (!interests || interests.length < 1) return null;
  if (!abilities || abilities.length < 1) return null;
  if (!growth) return null;
  return {
    displayName: cleanText(raw.displayName, 40),
    gender,
    schoolStage,
    region,
    setting,
    interests,
    abilities,
    growth,
    faith,
  };
}

export function stagePhrase(stage: Profile["schoolStage"]): string {
  switch (stage) {
    case "middle": return "middle school";
    case "high": return "high school";
    case "homeschool": return "homeschool";
    case "college": return "college";
    case "working": return "work";
    default: return "this season of life";
  }
}

export function interestLabels(ids: string[]): string[] {
  return ids.map((id) => INTERESTS.find((item) => item.id === id)?.label ?? id);
}

export function displayPrompt(q: Question, profile: Profile | null): string {
  if (!profile) return q.prompt;
  if (q.id === "bully" && profile.schoolStage === "college") {
    return "Someone is picking on a smaller person on campus. Rank what you'd do, first to last.";
  }
  if (q.id === "bully" && profile.schoolStage === "working") {
    return "Someone is picking on a smaller person in front of you. Rank what you'd do, first to last.";
  }
  if (q.id === "bully" && profile.schoolStage === "homeschool") {
    return "Bigger kids are picking on a younger kid at an activity. Rank what you'd do, first to last.";
  }
  if (q.id === "cheat" && profile.schoolStage === "college") {
    return "Your friend cheated on a test and the instructor asks what you saw. Rank what you'd do, first to last.";
  }
  if (q.id === "cheat" && profile.schoolStage === "homeschool") {
    return "Your friend cheated on a test and a parent or teacher asks what you saw. Rank what you'd do, first to last.";
  }
  return q.prompt;
}

export function profileGoalBoost(profile: Profile | null, goal: PlanGoal): number {
  if (!profile) return 0;
  let n = 0;
  const interests = new Set(profile.interests);
  const abilities = new Set(profile.abilities);
  const growth = new Set(profile.growth);
  const pillar: Pillar = goal.pillar;
  if (interests.has("sports") && pillar === "body") n += 4;
  if (interests.has("building") && (pillar === "craft" || goal.id === "builddad" || goal.id === "trades")) n += 4;
  if (interests.has("tech") && (pillar === "mind" || goal.id === "code" || goal.id === "stem" || goal.id === "fpv")) n += 4;
  if (interests.has("outdoors") && pillar === "outdoors") n += 4;
  if (interests.has("animals") && (goal.id === "land" || goal.id === "ranchwork" || pillar === "outdoors")) n += 3;
  if (interests.has("business") && (pillar === "money" || goal.id === "hustle" || goal.id === "business")) n += 4;
  if (interests.has("helping") && pillar === "service") n += 4;
  if (interests.has("flying") && (goal.id === "fpv" || goal.id === "rcplane" || goal.id === "cadet")) n += 4;
  if (interests.has("reading") && goal.id === "books") n += 4;
  if (interests.has("leadership") && pillar === "leader") n += 4;
  if (interests.has("faith") && pillar === "faith") n += 4;
  if (abilities.has("hands") && pillar === "craft") n += 2;
  if (abilities.has("sports") && pillar === "body") n += 2;
  if (abilities.has("school") && pillar === "career") n += 2;
  if (abilities.has("outdoors") && pillar === "outdoors") n += 2;
  if (abilities.has("words") && goal.id === "speak") n += 3;
  if (abilities.has("steady") && pillar === "habits") n += 2;
  if (growth.has("fitness") && pillar === "body") n += 3;
  if (growth.has("courage") && goal.grows?.includes("fortitude")) n += 3;
  if (growth.has("discipline") && (pillar === "habits" || goal.grows?.includes("temperance") || goal.grows?.includes("diligence"))) n += 3;
  if (growth.has("skills") && (pillar === "craft" || pillar === "mind")) n += 2;
  if (growth.has("faith") && pillar === "faith") n += 3;
  if (growth.has("friends") && pillar === "friends") n += 3;
  if (growth.has("school") && pillar === "career") n += 2;
  if (growth.has("work") && pillar === "money") n += 3;
  if (profile.faith === "practicing" && pillar === "faith") n += 4;
  if (profile.faith === "private" && pillar === "faith") n -= 3;
  if (profile.setting === "rural" && (pillar === "outdoors" || goal.id === "ranchwork" || goal.id === "land")) n += 3;
  if (profile.schoolStage === "working" && pillar === "money") n += 2;
  if (profile.schoolStage === "college" && goal.route?.includes("college")) n += 2;
  return n;
}

export function profileCareerBoost(profile: Profile | null, career: Career): number {
  if (!profile) return 0;
  let n = 0;
  const tags: Partial<Record<CTag, number>> = career.tags;
  const interests = new Set(profile.interests);
  if (interests.has("tech") && (tags.tech ?? 0) > 0) n += 1.5;
  if (interests.has("building") && ((tags.hands ?? 0) > 0 || (tags.shop ?? 0) > 0)) n += 1.5;
  if (interests.has("flying") && ((tags.travel ?? 0) > 0 || career.arche.includes("pilot"))) n += 2;
  if (interests.has("animals") && career.arche.includes("rancher")) n += 2;
  if (interests.has("outdoors") && (tags.field ?? 0) > 0) n += 1.5;
  if (interests.has("helping") && (tags.help ?? 0) > 0) n += 1.5;
  if (interests.has("business") && ((tags.lead ?? 0) > 0 || (tags.money ?? 0) > 0)) n += 1.5;
  if (interests.has("leadership") && (tags.lead ?? 0) > 0) n += 1.2;
  if (interests.has("reading") && (tags.office ?? 0) > 0) n += 0.4;
  if (profile.setting === "rural" && (tags.field ?? 0) > 0) n += 0.8;
  if ((profile.schoolStage === "college" || profile.schoolStage === "high") && career.routes[0] === "college") n += 0.5;
  if (profile.schoolStage === "working" && (career.routes[0] === "ojt" || career.routes[0] === "trade")) n += 0.6;
  return n;
}

export interface Voice {
  greeting: string;
  start: string[];
  reveal: string;
  careers: string;
  plan: string;
  quests: string;
}

export function voiceFor(profile: Profile | null, bits: { title: string; archeLabel: string; topCareer?: string }): Voice {
  const name = profile?.displayName?.trim() || "";
  const greeting = name ? `Welcome back, ${name}.` : "Welcome back.";
  const where = profile && profile.region !== "Prefer not to say" ? profile.region : "";
  const stage = profile ? stagePhrase(profile.schoolStage) : "";
  const likes = profile ? interestLabels(profile.interests).slice(0, 2).join(" and ").toLowerCase() : "";
  const placeBits = [stage, where].filter(Boolean).join(" in ");
  const tuned = placeBits
    ? `Tuned for someone in ${placeBits}${likes ? ` who is into ${likes}` : ""}.`
    : likes ? `Tuned around your interest in ${likes}.` : "Tuned from the answers you give.";
  const girl = isFemaleGender(profile?.gender);
  const become = girl ? "become that woman" : "become that man";
  const becomePronoun = girl ? "become her" : "become him";
  return {
    greeting,
    start: [
      `${name ? `${name}, ` : ""}twenty-one questions. Each one asks you to put four good choices in order, from most like you to least.`,
      `Every choice is a good one, so ranking means giving something up. Your order shows what you value most, and what it will take to ${become}.`,
      tuned,
    ],
    reveal: name
      ? `${name}, based on what you put first, here's what it will take to ${becomePronoun}. ${tuned}`
      : `Based on what you put first, here's what it will take to ${becomePronoun}. ${tuned}`,
    careers: [
      bits.topCareer ? `A strong match right now is ${bits.topCareer}.` : "",
      where && where !== "Outside the US" ? `Paths below are general, not a listing of jobs in ${where}.` : "Fit is relative to this list, not a prediction.",
      likes ? `Your interest in ${likes} nudged the order.` : "",
    ].filter(Boolean).join(" "),
    plan: `Five goals for 2027, built from your answers. ${tuned} Tap ‹ › to swap a category, a goal, or any line. Untick anything you don't want.`,
    quests: profile?.growth.length
      ? `Training quests this week, with extra weight on ${profile.growth.map((id) => GROWTH.find((g) => g.id === id)?.label.toLowerCase() ?? id).join(" and ")}.`
      : "Training quests this week.",
  };
}
