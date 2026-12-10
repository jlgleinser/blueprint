import { ALL_IDS, CAREERS, PLAN_GOALS } from "./library";
import type { StatId } from "./library";
import { emptyAdjustments, type Adjustments } from "./analyze";

export interface RefineQuestion {
  id: string;
  format: "rank" | "short" | "scale";
  prompt: string;
  options?: string[];
  why: string;
  low?: string;
  high?: string;
}

const UNSAFE = /\b(porn|nude|naked|sexual|sex|suicide|kill yourself|self-harm|cocaine|heroin|meth)\b/i;
const CRISIS = /\b(kill myself|suicide|want to die|self-harm|cutting myself)\b/i;

export function isUnsafeText(value: string): boolean {
  return UNSAFE.test(value);
}

export function isCrisisText(value: string): boolean {
  return CRISIS.test(value);
}

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function sanitizeQuestions(raw: unknown): RefineQuestion[] | null {
  const list = Array.isArray(raw) ? raw : (raw && typeof raw === "object" && Array.isArray((raw as { questions?: unknown }).questions) ? (raw as { questions: unknown[] }).questions : null);
  if (!list) return null;
  const questions: RefineQuestion[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const format = row.format === "short" || row.format === "scale" || row.format === "rank" ? row.format : "rank";
    const prompt = clip(row.prompt, 240);
    const why = clip(row.why, 200);
    if (!prompt || !why || isUnsafeText(prompt) || isUnsafeText(why)) continue;
    if (format === "rank") {
      if (!Array.isArray(row.options) || row.options.length !== 4) continue;
      const options = row.options.map((option) => clip(option, 120));
      if (options.some((option) => !option || isUnsafeText(option))) continue;
      if (new Set(options).size !== 4) continue;
      questions.push({ id: clip(row.id, 40) || `q${questions.length + 1}`, format, prompt, options, why });
    } else if (format === "scale") {
      const low = clip(row.low, 40) || "Not really";
      const high = clip(row.high, 40) || "Very much";
      if (isUnsafeText(low) || isUnsafeText(high)) continue;
      questions.push({ id: clip(row.id, 40) || `q${questions.length + 1}`, format, prompt, why, low, high });
    } else {
      questions.push({ id: clip(row.id, 40) || `q${questions.length + 1}`, format, prompt, why });
    }
    if (questions.length === 5) break;
  }
  const ids = new Set<string>();
  for (const question of questions) {
    while (ids.has(question.id)) question.id = `${question.id}-${ids.size}`;
    ids.add(question.id);
  }
  if (questions.length < 4) return null;
  return questions;
}

export type RefineAnswer = { format: "rank"; order: number[] } | { format: "short"; text: string } | { format: "scale"; value: number };

export function sanitizeAnswers(questions: RefineQuestion[], raw: unknown): Record<string, RefineAnswer> | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Record<string, unknown>;
  const out: Record<string, RefineAnswer> = {};
  for (const question of questions) {
    const value = input[question.id];
    if (!value || typeof value !== "object") return null;
    const row = value as Record<string, unknown>;
    if (question.format === "rank") {
      if (!Array.isArray(row.order) || row.order.length !== 4) return null;
      const order = row.order.map((item) => Number(item));
      if (order.some((item) => !Number.isInteger(item) || item < 0 || item > 3)) return null;
      if (new Set(order).size !== 4) return null;
      out[question.id] = { format: "rank", order };
    } else if (question.format === "short") {
      const text = clip(row.text, 280);
      if (!text) return null;
      out[question.id] = { format: "short", text };
    } else {
      const amount = Number(row.value);
      if (!Number.isInteger(amount) || amount < 1 || amount > 5) return null;
      out[question.id] = { format: "scale", value: amount };
    }
  }
  return out;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

const LINE_KEY = /^[a-z0-9]+:(?:b[0-3]|m(?:[0-9]|1[01])|w[01]|d[01])$/;

export function sanitizeModelAdjustment(raw: unknown): Adjustments | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const explanation = clip(row.explanation, 600);
  if (!explanation || isUnsafeText(explanation)) return null;
  const out = emptyAdjustments();
  out.explanation = explanation;
  const stats = row.statDeltas && typeof row.statDeltas === "object" ? row.statDeltas as Record<string, unknown> : {};
  for (const [key, value] of Object.entries(stats)) {
    if (!ALL_IDS.includes(key as StatId)) continue;
    const amount = num(value);
    if (amount === null) continue;
    out.statDeltas[key as StatId] = Math.max(-3, Math.min(3, Math.round(amount)));
  }
  const careers = row.careerBoosts && typeof row.careerBoosts === "object" ? row.careerBoosts as Record<string, unknown> : {};
  for (const [key, value] of Object.entries(careers)) {
    if (!CAREERS.some((career) => career.id === key)) continue;
    const amount = num(value);
    if (amount === null) continue;
    out.careerBoosts[key] = Math.max(-2, Math.min(2, Math.round(amount * 10) / 10));
  }
  const goals = row.goalBoosts && typeof row.goalBoosts === "object" ? row.goalBoosts as Record<string, unknown> : {};
  for (const [key, value] of Object.entries(goals)) {
    if (!PLAN_GOALS.some((goal) => goal.id === key)) continue;
    const amount = num(value);
    if (amount === null) continue;
    out.goalBoosts[key] = Math.max(-4, Math.min(4, Math.round(amount)));
  }
  const extras = Array.isArray(row.extras) ? row.extras : [];
  for (const extra of extras) {
    if (!extra || typeof extra !== "object") continue;
    const key = clip((extra as { key?: unknown }).key, 40);
    const text = clip((extra as { text?: unknown }).text, 180);
    if (!LINE_KEY.test(key) || !text || isUnsafeText(text)) continue;
    const goalId = key.split(":")[0];
    if (!PLAN_GOALS.some((goal) => goal.id === goalId)) continue;
    out.extras.push({ key, text });
    if (out.extras.length === 6) break;
  }
  const notes = Array.isArray(row.notes) ? row.notes : [];
  for (const note of notes) {
    const text = clip(note, 200);
    if (!text || isUnsafeText(text)) continue;
    out.notes.push(text);
    if (out.notes.length === 3) break;
  }
  return out;
}

export function answersLookCrisis(answers: Record<string, RefineAnswer>): boolean {
  return Object.values(answers).some((answer) => answer.format === "short" && isCrisisText(answer.text));
}
