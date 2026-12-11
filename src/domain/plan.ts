import type { Analysis } from "./analyze";
import {
  DEFAULT_SLOTS, MONTHS, PLAN_GOALS, PILLARS, QLABEL, ROUTE_LABEL,
  makePlanPdf, nameOf, statOf,
} from "./library";
import type { PdfInput, PdfRow, Pillar, PlanGoal } from "./library";
import { isGirlProfile, pillarLabel, presentText } from "./audience";
import { profileGoalBoost, type Profile } from "./profile";

export interface PlanSelections {
  slotCat?: Record<string, string>;
  goalIdx?: Record<string, number>;
  alts?: Record<string, number>;
  off?: Record<string, boolean>;
}

export interface ResolvedLine {
  key: string;
  text: string;
  tag?: string;
  included: boolean;
  index: number;
  count: number;
}

export interface ResolvedRow {
  pillarId: Pillar;
  pillarLabel: string;
  slot: number;
  goal: PlanGoal;
  goalIndex: number;
  goalCount: number;
  categoryIncluded: boolean;
  goalIncluded: boolean;
  benchmarks: ResolvedLine[];
  months: ResolvedLine[];
  weekly: ResolvedLine[];
  daily: ResolvedLine[];
}

export function modN(k: number, n: number): number {
  return n <= 0 ? 0 : ((k % n) + n) % n;
}

export function emptySelections(): PlanSelections {
  return { slotCat: {}, goalIdx: {}, alts: {}, off: {} };
}

function isPillar(value: string | undefined): value is Pillar {
  return PILLARS.some((pillar) => pillar.id === value);
}

export function sanitizeSelections(input: unknown): PlanSelections {
  const raw = (input && typeof input === "object" ? input : {}) as PlanSelections;
  const slotCat: Record<string, string> = {};
  const used = new Set<string>();
  for (let i = 0; i < DEFAULT_SLOTS.length; i++) {
    const candidate = raw.slotCat?.[String(i)];
    if (isPillar(candidate) && !used.has(candidate)) {
      slotCat[String(i)] = candidate;
      used.add(candidate);
    }
  }
  const goalIdx: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw.goalIdx ?? {})) {
    if (isPillar(key) && typeof value === "number" && Number.isFinite(value)) goalIdx[key] = Math.trunc(value);
  }
  const alts: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw.alts ?? {})) {
    if (typeof key === "string" && key.length < 80 && typeof value === "number" && Number.isFinite(value)) {
      alts[key] = Math.trunc(value);
    }
  }
  const off: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw.off ?? {})) {
    if (value === true && key.length < 80) off[key] = true;
  }
  return { slotCat, goalIdx, alts, off };
}

function scoreGoal(analysis: Analysis, goal: PlanGoal, profile: Profile | null): number {
  const { levels, arche, growV, build, careers, routeScore, goalBoosts } = analysis;
  const top = careers[0]?.career;
  const statAvg = goal.stats.reduce((acc, id) => acc + levels[id], 0) / goal.stats.length;
  return (2 * statAvg)
    + (goal.arche && goal.arche.includes(arche) ? 6 : 0)
    + (goal.grows && goal.grows.includes(growV) ? 8 : 0)
    + (goal.build && goal.build.includes(build) ? 5 : 0)
    + (goal.route && top?.routes[0] && goal.route.includes(top.routes[0]) ? 14 + (goal.route[0] === top.routes[0] ? 6 : 0) : 0)
    + (goal.route && goal.route.length > 0 ? Math.max(...goal.route.map((route) => routeScore[route])) * 1.5 : 0)
    + (goalBoosts[goal.id] ?? 0)
    + profileGoalBoost(profile, goal);
}

export function pillarGoals(analysis: Analysis, pillar: Pillar, profile: Profile | null = null): PlanGoal[] {
  return PLAN_GOALS.filter((goal) => goal.pillar === pillar).sort((a, b) => scoreGoal(analysis, b, profile) - scoreGoal(analysis, a, profile));
}

function lineFor(
  selections: PlanSelections,
  extras: { key: string; text: string }[],
  key: string,
  pool: string[],
  base: number,
  rowOn: boolean,
  tag?: string,
): ResolvedLine {
  const extraTexts = extras.filter((item) => item.key === key).map((item) => item.text).filter((text) => text && !pool.includes(text));
  const extended = [...extraTexts, ...pool];
  const safePool = extended.length > 0 ? extended : [""];
  const origin = extraTexts.length > 0 ? 0 : base;
  const index = modN(origin + (selections.alts?.[key] ?? 0), safePool.length);
  return {
    key,
    text: safePool[index] ?? "",
    tag,
    included: rowOn && !selections.off?.[`line:${key}`] && (safePool[index] ?? "") !== "",
    index,
    count: safePool.length,
  };
}

export function resolvePlan(analysis: Analysis, selections: PlanSelections, profile: Profile | null = null): ResolvedRow[] {
  const sel = sanitizeSelections(selections);
  return DEFAULT_SLOTS.map((fallback, slot) => {
    const chosen = sel.slotCat?.[String(slot)];
    const pillarId: Pillar = isPillar(chosen) ? chosen : fallback;
    const pillar = PILLARS.find((item) => item.id === pillarId) ?? PILLARS[0];
    const girl = isGirlProfile(profile);
    const label = pillarLabel(pillar.id, girl);
    const list = pillarGoals(analysis, pillar.id, profile);
    const goalIndex = modN(sel.goalIdx?.[pillar.id] ?? 0, list.length);
    const rawGoal = list[goalIndex] ?? PLAN_GOALS[0];
    const goal = girl ? { ...rawGoal, title: presentText(rawGoal.title, true), why: presentText(rawGoal.why, true) } : rawGoal;
    const say = (lines: string[]) => (girl ? lines.map((line) => presentText(line, true)) : lines);
    const categoryIncluded = !sel.off?.[`cat:${pillar.id}`];
    const goalIncluded = categoryIncluded && !sel.off?.[`goal:${goal.id}`];
    const rowOn = goalIncluded;
    const benchmarks = [0, 1, 2, 3].map((quarter) => lineFor(
      sel, analysis.extras, `${goal.id}:b${quarter}`, say(goal.bench[quarter] ?? []), 0, rowOn, QLABEL[quarter],
    ));
    const months = MONTHS.map((_, month) => lineFor(
      sel, analysis.extras, `${goal.id}:m${month}`, say(goal.months[Math.floor(month / 3)] ?? []), month % 3, rowOn, MONTHS[month],
    ));
    const weekly = [0, 1].map((index) => lineFor(
      sel, analysis.extras, `${goal.id}:w${index}`, say(goal.weekly), index, rowOn, label,
    ));
    const dailyCount = goal.pillar === "body" ? 2 : 1;
    const daily = Array.from({ length: dailyCount }, (_, index) => lineFor(
      sel, analysis.extras, `${goal.id}:d${index}`, say(goal.daily), index, rowOn, label,
    ));
    return {
      pillarId: pillar.id,
      pillarLabel: label,
      slot,
      goal,
      goalIndex,
      goalCount: list.length,
      categoryIncluded,
      goalIncluded,
      benchmarks,
      months,
      weekly,
      daily,
    };
  });
}

export function planCounts(rows: ResolvedRow[]): { categories: number; goals: number; lines: number; lineTotal: number; categoryTotal: number } {
  const lineTotal = rows.reduce((acc, row) => acc + row.benchmarks.length + row.months.length + row.weekly.length + row.daily.length, 0);
  const lines = rows.reduce((acc, row) => acc + [...row.benchmarks, ...row.months, ...row.weekly, ...row.daily].filter((line) => line.included).length, 0);
  return {
    categories: rows.filter((row) => row.categoryIncluded).length,
    goals: rows.filter((row) => row.goalIncluded).length,
    lines,
    lineTotal,
    categoryTotal: rows.length,
  };
}

export function pdfRows(rows: ResolvedRow[]): PdfRow[] {
  return rows.filter((row) => row.goalIncluded).map((row) => ({
    cat: row.pillarLabel,
    goal: row.goal.title,
    why: row.goal.why,
    bench: row.benchmarks.map((line) => (line.included ? line.text : null)),
    months: row.months.map((line) => (line.included ? line.text : null)),
    weekly: row.weekly.filter((line) => line.included).map((line) => line.text),
    daily: row.daily.filter((line) => line.included).map((line) => line.text),
  }));
}

export function planPdfInput(analysis: Analysis, rows: ResolvedRow[], dateLine: string, profile: Profile | null = null): PdfInput {
  const girl = isGirlProfile(profile);
  const topRoute = analysis.routeOrder[0] ?? "college";
  const nextRoute = analysis.routeOrder[1] ?? "trade";
  return {
    title: analysis.title,
    subtitle: `${analysis.title} · ${analysis.archeLabel}`,
    brand: girl ? "Blueprint" : "Blueprint For a Man",
    traits: analysis.top5.map((id) => presentText(`${nameOf(id)}: ${statOf(id)?.why ?? ""}`, girl)),
    careers: analysis.careers.slice(0, 5).map((item) => ({
      name: item.career.name,
      pct: item.pct,
      route: `${ROUTE_LABEL[item.career.routes[0] ?? "college"]}: ${item.career.route}.`,
    })),
    pathLine: `Fit is relative to this list of ${analysis.careers.length} careers. Top paths: ${ROUTE_LABEL[topRoute].toLowerCase()}, then ${ROUTE_LABEL[nextRoute].toLowerCase()}.`,
    rows: pdfRows(rows),
    months: MONTHS,
    qlabels: QLABEL,
    dateLine,
  };
}

export function planPdf(analysis: Analysis, rows: ResolvedRow[], dateLine: string, profile: Profile | null = null): Uint8Array {
  return makePlanPdf(planPdfInput(analysis, rows, dateLine, profile));
}

export function planText(analysis: Analysis, rows: ResolvedRow[], profile: Profile | null = null): string {
  const selected = pdfRows(rows);
  const lines: string[] = [];
  const top = analysis.careers[0]?.career;
  lines.push(isGirlProfile(profile) ? "BLUEPRINT: MY 2027 PLAN" : "BLUEPRINT FOR A MAN: MY 2027 PLAN");
  lines.push(`${analysis.title} · ${analysis.archeLabel}`);
  if (top) lines.push(`Top career match: ${top.name} (${top.route})`);
  lines.push("");
  if (selected.length === 0) {
    lines.push("Nothing is selected yet. Tick the boxes in the plan to choose what goes in.");
    return lines.join("\n");
  }
  lines.push("ANNUAL GOALS");
  selected.forEach((row, index) => {
    lines.push(`${index + 1}. [${row.cat}] ${row.goal}`);
    row.bench.forEach((item, quarter) => { if (item !== null) lines.push(`   ${QLABEL[quarter] ?? ""}: ${item}`); });
  });
  lines.push("");
  lines.push("MONTH BY MONTH");
  MONTHS.forEach((month, index) => {
    const items = selected.map((row) => row.months[index] ?? null).filter((item): item is string => item !== null);
    if (items.length === 0) return;
    lines.push(`${month}:`);
    items.forEach((item) => lines.push(`   - ${item}`));
  });
  const weekly = selected.flatMap((row) => row.weekly);
  if (weekly.length > 0) {
    lines.push("");
    lines.push("EVERY WEEK");
    weekly.forEach((item) => lines.push(`   - ${item}`));
  }
  const daily = selected.flatMap((row) => row.daily);
  if (daily.length > 0) {
    lines.push("");
    lines.push("EVERY DAY");
    daily.forEach((item) => lines.push(`   - ${item}`));
  }
  return lines.join("\n");
}

export function cycleCategory(selections: PlanSelections, slot: number, direction: number): PlanSelections {
  const sel = sanitizeSelections(selections);
  const current = DEFAULT_SLOTS.map((fallback, index) => {
    const chosen = sel.slotCat?.[String(index)];
    return isPillar(chosen) ? chosen : fallback;
  });
  const n = PILLARS.length;
  let idx = PILLARS.findIndex((pillar) => pillar.id === current[slot]);
  for (let step = 0; step < n; step++) {
    idx = modN(idx + direction, n);
    const candidate = PILLARS[idx];
    if (candidate && !current.some((id, index) => index !== slot && id === candidate.id)) {
      return { ...sel, slotCat: { ...sel.slotCat, [String(slot)]: candidate.id } };
    }
  }
  return sel;
}
