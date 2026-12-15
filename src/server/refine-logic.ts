import { nameOf } from "../domain/library";
import type { Analysis } from "../domain/analyze";
import type { Profile } from "../domain/profile";
import { answersLookCrisis, sanitizeAnswers, sanitizeModelAdjustment, sanitizeQuestions, type RefineAnswer, type RefineQuestion } from "../domain/refine";
import type { Dashboard } from "../domain/tasks";
import { AiUnavailable, extractJson, type AiClient } from "./ai";

const GUARD = `You are writing for Blueprint for a Life, a character-building app for teenage boys ages 13 and up.
Stay age-appropriate. No sexual content, romance, nudity, drugs, self-harm, suicide, weapons instructions, or illegal activity.
Do not ask for a home address, phone number, school name, or exact location.
Do not shame the user. Encourage effort, honesty, and talking with a parent or trusted adult when something is heavy.
Return only JSON.`;

export function questionPrompt(context: string): { system: string; user: string } {
  return {
    system: `${GUARD}
Write about 5 NEW questions that refine this specific user's recommendations.
Prefer the stack-rank format: exactly 4 distinct options, ranked from most to least like him.
Use "short" or "scale" only when ranking does not fit. Scale questions need low and high labels.
Do not repeat questions already in the history. Do not use a generic template that would fit any teen.
JSON shape: {"questions":[{"id":"string","format":"rank"|"short"|"scale","prompt":"string","options":["a","b","c","d"],"why":"what this reveals","low":"optional","high":"optional"}]}`,
    user: context,
  };
}

export function analysisPrompt(context: string, answers: string): { system: string; user: string } {
  return {
    system: `${GUARD}
Read the new answers and update the plan. Changes must be small and explainable.
statDeltas values are integers from -3 to 3, using only these stat ids: prudence, justice, fortitude, temperance, faith, hope, love, honesty, humility, diligence, strength, endurance, agility, health, craft, mind, outdoors, leadership.
careerBoosts values are from -2 to 2 and must use known career ids.
goalBoosts values are integers from -4 to 4 and must use known goal ids.
extras are optional replacement lines. key must look like goalId:w0, goalId:d0, goalId:m0, or goalId:b0.
JSON shape: {"explanation":"2-4 teen-friendly sentences about what changed and why","statDeltas":{},"careerBoosts":{},"goalBoosts":{},"extras":[{"key":"run5k:w0","text":"..."}],"notes":["short note"]}`,
    user: `${context}\n\nNew answers:\n${answers}`,
  };
}

export function buildContext(input: {
  age: number;
  profile: Profile | null;
  analysis: Analysis;
  progress: Dashboard;
  history: { prompt: string; answer: string }[];
  guidance?: string | null;
}): string {
  const profile = input.profile;
  const payload = {
    age: input.age,
    name: profile?.displayName || null,
    gender: profile?.gender ?? null,
    schoolStage: profile?.schoolStage ?? null,
    region: profile && profile.region !== "Prefer not to say" ? profile.region : null,
    setting: profile?.setting ?? null,
    interests: profile?.interests ?? [],
    abilities: profile?.abilities ?? [],
    growth: profile?.growth ?? [],
    faith: profile?.faith ?? null,
    classTitle: input.analysis.title,
    archetype: input.analysis.archeLabel,
    topTraits: input.analysis.top5.map((id) => nameOf(id)),
    topCareers: input.analysis.careers.slice(0, 5).map((item) => item.career.id),
    virtueToGrow: input.analysis.growV,
    progress: {
      goalsDone: input.progress.progress.done,
      goalsTotal: input.progress.progress.total,
      todayDone: input.progress.routinesToday.done,
      todayTotal: input.progress.routinesToday.total,
      weekDone: input.progress.routinesWeek.done,
      weekTotal: input.progress.routinesWeek.total,
    },
    pastQuestions: input.history.slice(-20),
    parentGuidance: input.guidance ?? null,
  };
  return JSON.stringify(payload).slice(0, 12000);
}

export function formatAnswers(questions: RefineQuestion[], answers: Record<string, RefineAnswer>): string {
  return questions.map((question) => {
    const answer = answers[question.id];
    if (!answer) return "";
    if (answer.format === "rank") {
      const ordered = answer.order.map((index) => question.options?.[index] ?? String(index)).join(" > ");
      return `${question.prompt}\nRanked: ${ordered}`;
    }
    if (answer.format === "short") return `${question.prompt}\nAnswer: ${answer.text}`;
    return `${question.prompt}\nScale: ${answer.value} of 5`;
  }).filter(Boolean).join("\n\n");
}

export async function generateQuestions(ai: AiClient, context: string): Promise<{ ok: true; questions: RefineQuestion[] } | { ok: false; message: string }> {
  try {
    const prompt = questionPrompt(context);
    const raw = await ai.complete(prompt.system, prompt.user);
    const questions = sanitizeQuestions(extractJson(raw));
    if (!questions) return { ok: false, message: "New questions couldn't be prepared just now. You can continue, and we'll try again next time you log in." };
    return { ok: true, questions };
  } catch (error) {
    if (error instanceof AiUnavailable) return { ok: false, message: "New questions couldn't be prepared just now. You can continue, and we'll try again next time you log in." };
    return { ok: false, message: "New questions couldn't be prepared just now. You can continue, and we'll try again next time you log in." };
  }
}

export async function interpretAnswers(
  ai: AiClient,
  context: string,
  questions: RefineQuestion[],
  answers: Record<string, RefineAnswer>,
): Promise<{ ok: true; adjustment: NonNullable<ReturnType<typeof sanitizeModelAdjustment>>; crisis: boolean } | { ok: false; crisis: boolean; message: string }> {
  const crisis = answersLookCrisis(answers);
  if (crisis) {
    return {
      ok: false,
      crisis: true,
      message: "Thanks for being honest. If you're hurting or thinking about hurting yourself, talk to a parent, counselor, or another adult you trust. You can also call or text 988.",
    };
  }
  try {
    const prompt = analysisPrompt(context, formatAnswers(questions, answers));
    const raw = await ai.complete(prompt.system, prompt.user);
    const adjustment = sanitizeModelAdjustment(extractJson(raw));
    if (!adjustment) return { ok: false, crisis: false, message: "Your answers were saved. The recommendations stayed the same this time." };
    return { ok: true, adjustment, crisis: false };
  } catch {
    return { ok: false, crisis: false, message: "Your answers were saved. The recommendations stayed the same this time." };
  }
}

export function checkedAnswers(questions: RefineQuestion[], raw: unknown): Record<string, RefineAnswer> | null {
  return sanitizeAnswers(questions, raw);
}
