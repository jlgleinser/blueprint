import {
  ALL_IDS, ARCHES, ARCHE_EMBLEM, ARCHE_LABEL, ARCHE_NEEDS, ARCHE_SKILL, ARCHE_TINT, AXES,
  CAREERS, EMBLEM_ORDER, LAST_FRAME, N, QUESTIONS, ROUTE_LABEL, TAG_REASON, TENSIONS,
  VIRTUE_IDS, archeOf, avg, buildOf, clamp01, classOf, finalArt, listJoin, nameOf, statOf, tally, toLevels, zeroLevels,
} from "./library";
import type { Arche, Build, CTag, Career, Emblem, Levels, Opt, Ranks, Route, StatId, Tally } from "./library";
import { profileCareerBoost, type Profile } from "./profile";

export interface Adjustments {
  statDeltas: Partial<Record<StatId, number>>;
  careerBoosts: Record<string, number>;
  goalBoosts: Record<string, number>;
  extras: { key: string; text: string }[];
  notes: string[];
  explanation: string;
}

export function emptyAdjustments(): Adjustments {
  return { statDeltas: {}, careerBoosts: {}, goalBoosts: {}, extras: [], notes: [], explanation: "" };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function mergeAdjustments(rows: Adjustments[]): Adjustments {
  const out = emptyAdjustments();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row.statDeltas ?? {})) {
      if (!ALL_IDS.includes(key as StatId) || typeof value !== "number" || !Number.isFinite(value)) continue;
      const id = key as StatId;
      out.statDeltas[id] = clamp((out.statDeltas[id] ?? 0) + value, -12, 12);
    }
    for (const [key, value] of Object.entries(row.careerBoosts ?? {})) {
      if (typeof value !== "number" || !Number.isFinite(value)) continue;
      if (!CAREERS.some((c) => c.id === key)) continue;
      out.careerBoosts[key] = clamp((out.careerBoosts[key] ?? 0) + value, -8, 8);
    }
    for (const [key, value] of Object.entries(row.goalBoosts ?? {})) {
      if (typeof value !== "number" || !Number.isFinite(value)) continue;
      out.goalBoosts[key] = clamp((out.goalBoosts[key] ?? 0) + value, -10, 10);
    }
    for (const extra of row.extras ?? []) {
      if (!extra?.key || !extra.text) continue;
      if (out.extras.some((item) => item.key === extra.key && item.text === extra.text)) continue;
      out.extras.push({ key: extra.key, text: extra.text });
    }
    for (const note of row.notes ?? []) {
      if (note && !out.notes.includes(note)) out.notes.push(note);
    }
    if (row.explanation) out.explanation = row.explanation;
  }
  out.notes = out.notes.slice(-4);
  out.extras = out.extras.slice(-12);
  return out;
}

export interface CareerFit {
  career: Career;
  raw: number;
  pct: number;
  why: string;
}

export interface TensionView {
  label: string;
  balance: string;
  both: number;
  leaned: string | null;
  note: string;
}

export interface Analysis {
  tally: Tally;
  scores: Levels;
  levels: Levels;
  build: Build;
  arche: Arche;
  archeLabel: string;
  title: string;
  ranked: StatId[];
  top5: StatId[];
  topMax: number;
  putFirst: StatId[];
  putLast: StatId[];
  net: Record<StatId, number>;
  netMax: number;
  tensions: TensionView[];
  growV: StatId;
  quests: StatId[];
  careers: CareerFit[];
  routeOrder: Route[];
  routeScore: Record<Route, number>;
  famHome: number;
  famTop: CTag;
  famLine: string;
  radar: { label: string; v: number }[];
  goalBoosts: Record<string, number>;
  extras: { key: string; text: string }[];
  notes: string[];
  explanation: string;
}

const FAM_LINE: Partial<Record<CTag, string>> = {
  bigfam: "a big family",
  smallfam: "a small family",
  laterfam: "marriage, with kids maybe later",
  freefam: "staying free or not sure yet",
};

const VIRTUE_COLORS = ["#d4a24c", "#7dcec2", "#e07a5f"];

export function callsFor(o: Opt): string {
  const keys = (Object.keys(o.w) as StatId[]).sort((a, b) => (o.w[b] ?? 0) - (o.w[a] ?? 0)).slice(0, 2);
  return keys.length > 0 ? `Calls for: ${listJoin(keys.map((id) => nameOf(id)))}` : "";
}

export function progressOf(ranks: Ranks, position: number): number {
  const tl = tally(ranks);
  const isPlan = position > N;
  const isReveal = position === N;
  const cur = position >= 0 && position < N ? QUESTIONS[position] : undefined;
  const order = cur ? (ranks[cur.id] ?? []) : [];
  const partial = cur && order.length < cur.options.length ? (order.length / cur.options.length) * 0.75 : 0;
  return isReveal || isPlan ? N : Math.min(N, tl.answered + partial);
}

export function analyze(ranks: Ranks, opts?: { adjustments?: Adjustments; profile?: Profile | null }): Analysis {
  const adjustments = opts?.adjustments ?? emptyAdjustments();
  const profile = opts?.profile ?? null;
  const tl = tally(ranks);
  const scores = zeroLevels();
  for (const id of ALL_IDS) scores[id] = tl.scores[id] + (adjustments.statDeltas[id] ?? 0);
  const levels = toLevels(scores);
  const build = buildOf(tl.build);
  const arche = archeOf(tl.arche);
  const title = tl.answered === 0 ? "Unwritten" : classOf(levels);
  const ranked = [...ALL_IDS].filter((id) => scores[id] > 0).sort((a, b) => scores[b] - scores[a]);
  const topMax = Math.max(1, ...ranked.map((id) => scores[id]));
  const netScores = {} as Record<StatId, number>;
  for (const id of ALL_IDS) netScores[id] = tl.first[id] - tl.last[id];
  const putFirst = [...ALL_IDS].filter((id) => netScores[id] > 0).sort((a, b) => netScores[b] - netScores[a]).slice(0, 5);
  const putLast = [...ALL_IDS].filter((id) => netScores[id] < 0).sort((a, b) => netScores[a] - netScores[b]).slice(0, 5);
  const netMax = Math.max(1, ...putFirst.map((id) => netScores[id]), ...putLast.map((id) => -netScores[id]));
  const tensions = [...TENSIONS]
    .map((def) => ({
      def,
      both: Math.min(tl.ten[def.a], tl.ten[def.b]),
      total: tl.ten[def.a] + tl.ten[def.b],
    }))
    .sort((a, b) => (b.both - a.both) || (b.total - a.total))
    .slice(0, 2)
    .map((item) => {
      const leaned = item.both > 0 ? null : (tl.ten[item.def.a] >= tl.ten[item.def.b] ? item.def.a : item.def.b);
      const note = item.both > 0
        ? "Your rankings pulled both ways here. "
        : `Your rankings leaned toward ${leaned}. `;
      return { label: item.def.label, balance: item.def.balance, both: item.both, leaned, note: note + item.def.balance };
    });
  const growKeys = (Object.keys(tl.grow) as StatId[]).sort((a, b) => (tl.grow[b] ?? 0) - (tl.grow[a] ?? 0));
  const needs = ARCHE_NEEDS[arche];
  const lowestNeed = [...needs].sort((a, b) => scores[a] - scores[b])[0] ?? "diligence";
  const growV: StatId = growKeys.find((id) => statOf(id)?.virtue === true) ?? lowestNeed;
  const bodyQ = (["health", "strength", "endurance"] as StatId[]).sort((a, b) => scores[a] - scores[b]).find((id) => id !== growV) ?? "strength";
  let skillQ: StatId = ARCHE_SKILL[arche];
  if (skillQ === growV || skillQ === bodyQ) skillQ = "leadership";
  const quests: StatId[] = [growV, bodyQ, skillQ];

  const cx = tl.car;
  const eff = (k: CTag): number => {
    let v = cx[k];
    if (k === "impact") v += 0.5 * cx.gap;
    if (k === "travel") v += 0.4 * cx.gap;
    if (k === "help") v += 0.3 * cx.gap;
    if (k === "field") v += 0.4 * cx.familybiz;
    if (k === "independence") v += 0.3 * cx.familybiz;
    return v;
  };
  const routeScore: Record<Route, number> = {
    college: cx.college + 0.5 * cx.community,
    trade: cx.trade + 0.5 * cx.community,
    military: cx.military,
    business: cx.business + 0.6 * cx.familybiz,
    ojt: cx.ojt + 0.5 * cx.familybiz,
  };
  const routeOrder = (["college", "trade", "military", "business", "ojt"] as Route[]).sort((a, b) => routeScore[b] - routeScore[a]);
  const famHome = Math.max(-1, Math.min(1, (cx.bigfam + 0.6 * cx.smallfam - 0.7 * cx.freefam - 0.3 * cx.laterfam) / 3));
  const archeMax = Math.max(1, ...ARCHES.map((id) => tl.arche[id]));
  const careerRaw = (c: Career): number => {
    const statFit = 3 * avg(levels, c.stats);
    const archeFit = (c.arche.includes(arche) ? 5 : 0) + Math.min(4, c.arche.reduce((acc, id) => acc + (2 * tl.arche[id]) / archeMax, 0));
    const tagFit = 0.8 * (Object.keys(c.tags) as CTag[]).reduce((acc, k) => acc + (c.tags[k] ?? 0) * eff(k), 0);
    const rFit = 2 * Math.max(...c.routes.map((r, i) => routeScore[r] * (i === 0 ? 1 : 0.75)));
    const famFit = 3 * famHome * c.home;
    return statFit + archeFit + tagFit + rFit + famFit + (adjustments.careerBoosts[c.id] ?? 0) + profileCareerBoost(profile, c);
  };
  const scored = CAREERS.map((career) => ({ career, raw: careerRaw(career) })).sort((a, b) => b.raw - a.raw);
  const cHi = scored[0]?.raw ?? 1;
  const cLo = scored[scored.length - 1]?.raw ?? 0;
  const fitPct = (raw: number): number => Math.round(40 + (57 * (raw - cLo)) / Math.max(0.001, cHi - cLo));
  const whyFits = (c: Career): string => {
    const bestStat = [...c.stats].sort((a, b) => levels[b] - levels[a])[0] ?? "diligence";
    const tagKeys = (Object.keys(c.tags) as CTag[]).filter((k) => TAG_REASON[k] !== undefined).sort((a, b) => (c.tags[b] ?? 0) * eff(b) - (c.tags[a] ?? 0) * eff(a));
    const bestTag = tagKeys[0];
    const parts = [`your ${nameOf(bestStat).toLowerCase()}`];
    if (bestTag && eff(bestTag) > 0 && TAG_REASON[bestTag]) parts.push(`your ${TAG_REASON[bestTag]}`);
    else if (c.arche.includes(arche)) parts.push(`the ${ARCHE_LABEL[arche]} in you`);
    let sentence = `Uses ${listJoin(parts)}.`;
    const primary = c.routes[0];
    if (primary && routeScore[primary] >= 2) sentence += ` Matches the ${ROUTE_LABEL[primary].toLowerCase()} path you ranked high.`;
    if (famHome > 0.3 && c.home <= -0.5) sentence += " Heads up: lots of time away from home.";
    else if (famHome > 0.3 && c.home >= 0.7) sentence += " A family-friendly schedule.";
    return sentence;
  };
  const famTop = (["bigfam", "smallfam", "laterfam", "freefam"] as CTag[]).sort((a, b) => cx[b] - cx[a])[0] ?? "freefam";
  return {
    tally: tl,
    scores,
    levels,
    build,
    arche,
    archeLabel: ARCHE_LABEL[arche],
    title,
    ranked,
    top5: ranked.slice(0, 5),
    topMax,
    putFirst,
    putLast,
    net: netScores,
    netMax,
    tensions,
    growV,
    quests,
    careers: scored.map((item) => ({ career: item.career, raw: item.raw, pct: fitPct(item.raw), why: whyFits(item.career) })),
    routeOrder,
    routeScore,
    famHome,
    famTop,
    famLine: FAM_LINE[famTop] ?? "not sure yet",
    radar: AXES.map((axis) => ({ label: axis.label, v: avg(levels, axis.ids) })),
    goalBoosts: { ...adjustments.goalBoosts },
    extras: adjustments.extras.map((item) => ({ ...item })),
    notes: [...adjustments.notes],
    explanation: adjustments.explanation,
  };
}

export interface PortraitLook {
  finalSrc: string;
  finalFile: string;
  arche: Arche;
  tint: string;
  archeShare: number;
  glow: number;
  glowA: string;
  glowB: string;
  glowPct: number;
  body: number;
  emblems: { k: Emblem; o: number }[];
  opacities: number[];
  frameLabel: string;
}

export function portraitLook(analysis: Analysis, prog: number): PortraitLook {
  const { tally: tl, scores, arche, build } = analysis;
  const p = clamp01(prog / N);
  const x = Math.max(0, Math.min(LAST_FRAME, (prog * LAST_FRAME) / N));
  const lo = Math.floor(x);
  const frac = x - lo;
  const opacities: number[] = [];
  for (let i = 0; i <= LAST_FRAME; i++) opacities.push(i <= lo ? 1 : i === lo + 1 ? frac : 0);
  const fi = Math.min(LAST_FRAME, Math.round(x));
  const labels = ["Blueprint", "Blueprint", "First stance", "Sketch lines", "Rough sketch", "Sketch", "Shading", "First color", "Taking shape", "Color spreading", "Painted", "Lighting", "Rendered"];
  const frameLabel = fi >= LAST_FRAME ? `Rendered · ${ARCHE_LABEL[arche]}` : `Frame ${fi + 1} of ${LAST_FRAME + 1} · ${labels[fi] ?? ""}`;
  const virtueSum = VIRTUE_IDS.reduce((acc, id) => acc + Math.max(0, scores[id]), 0);
  const glow = (virtueSum / 200) * (0.35 + 0.65 * (prog / N));
  const sumOf = (ids: StatId[]) => ids.reduce((acc, id) => acc + Math.max(0, scores[id]), 0);
  const groups = [
    { v: sumOf(["prudence", "justice", "fortitude", "temperance"]), c: VIRTUE_COLORS[0] },
    { v: (sumOf(["faith", "hope", "love"]) * 4) / 3, c: VIRTUE_COLORS[1] },
    { v: (sumOf(["honesty", "humility", "diligence"]) * 4) / 3, c: VIRTUE_COLORS[2] },
  ].sort((a, b) => b.v - a.v);
  const g1 = groups[0];
  const g2 = groups[1];
  const glowPct = g1 && g2 && g1.v + g2.v > 0 ? Math.round((100 * g1.v) / (g1.v + g2.v)) : 100;
  const archeTotal = ARCHES.reduce((acc, id) => acc + tl.arche[id], 0);
  const archeShare = arche === "balanced" ? 0.35 : archeTotal > 0 ? clamp01((tl.arche[arche] / archeTotal) * 1.6) : 0;
  const buildTotal = tl.build.lean + tl.build.athletic + tl.build.heavy;
  const body = buildTotal > 0 ? ((tl.build.heavy - tl.build.lean) / buildTotal) * Math.min(1, tl.answered / 3) : 0;
  const strength: Partial<Record<Emblem, number>> = {
    hammer: scores.craft / 15,
    laptop: scores.mind / 20,
    compass: scores.outdoors / 15,
    star: scores.leadership / 15,
    flame: scores.faith / 9,
  };
  const ae = ARCHE_EMBLEM[arche];
  if (ae) strength[ae] = Math.max(strength[ae] ?? 0, (tl.arche[arche] / 12) * Math.min(1, tl.answered / 10));
  const emblems: { k: Emblem; o: number }[] = [];
  for (const key of EMBLEM_ORDER) {
    const value = clamp01(strength[key] ?? 0);
    if (value >= 0.25) emblems.push({ k: key, o: Math.max(0.3, value) });
  }
  const finalFile = finalArt(arche, build);
  return {
    finalSrc: `/art/${finalFile}`,
    finalFile,
    arche,
    tint: ARCHE_TINT[arche],
    archeShare,
    glow,
    glowA: g1?.c ?? VIRTUE_COLORS[0],
    glowB: g2?.c ?? VIRTUE_COLORS[1],
    glowPct,
    body,
    emblems: emblems.slice(0, 7),
    opacities,
    frameLabel,
  };
}
