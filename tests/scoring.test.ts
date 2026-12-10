import { describe, expect, it } from "vitest";
import { analyze } from "../src/domain/analyze";
import { CAREERS, N, QUESTIONS, RW, classOf, tally, toLevels } from "../src/domain/library";
import type { Ranks } from "../src/domain/library";
import { planPdf, resolvePlan } from "../src/domain/plan";
import { draftsFromRows } from "../src/domain/tasks";

function ranked(order: number[]): Ranks {
  const ranks: Ranks = {};
  for (const question of QUESTIONS) ranks[question.id] = order.slice();
  return ranks;
}

describe("scoring", () => {
  it("has 21 questions, 4 options, and 32 careers", () => {
    expect(QUESTIONS).toHaveLength(21);
    expect(N).toBe(21);
    expect(QUESTIONS.every((question) => question.options.length === 4)).toBe(true);
    expect(CAREERS).toHaveLength(32);
    expect(RW).toEqual([3, 2, 1, 0]);
  });

  it("weights a finished ranking 3, 2, 1, 0", () => {
    const ranks: Ranks = { body: [0, 1, 2, 3] };
    const result = tally(ranks);
    expect(result.answered).toBe(1);
    expect(result.scores.endurance).toBe(12);
    expect(result.scores.agility).toBe(8);
    expect(result.scores.strength).toBe(7);
    expect(result.scores.health).toBe(0);
    expect(result.build).toEqual({ lean: 9, athletic: 6, heavy: 3 });
    expect(result.grow.health).toBe(1);
    expect(result.first.endurance).toBe(3);
    expect(result.last.health).toBe(2);
  });

  it("does not count a partial ranking as answered", () => {
    expect(tally({ body: [0, 1] }).answered).toBe(0);
  });

  it("names an even sheet a Renaissance Man and an empty sheet Unwritten", () => {
    const levels = toLevels(tally({}).scores);
    expect(classOf(levels)).toBe("Renaissance Man");
    expect(analyze({}).title).toBe("Unwritten");
  });

  it("separates a tech-leaning rank from a ranch-leaning rank", () => {
    const techPref: Record<string, number[]> = { work: [1, 0, 2, 3], path: [0, 2, 1, 3], path2: [0, 3, 1, 2], place: [2, 1, 3, 0], reward: [1, 0, 3, 2], family: [1, 2, 0, 3], life: [2, 0, 3, 1], shop: [1, 0, 2, 3] };
    const ranchPref: Record<string, number[]> = { work: [0, 3, 2, 1], path: [1, 3, 0, 2], path2: [2, 3, 0, 1], place: [0, 1, 3, 2], reward: [1, 3, 0, 2], family: [0, 1, 2, 3], life: [1, 3, 0, 2] };
    const tech = analyze(Object.fromEntries(QUESTIONS.map((question) => [question.id, techPref[question.id] ?? [1, 0, 2, 3]])));
    const ranch = analyze(Object.fromEntries(QUESTIONS.map((question) => [question.id, ranchPref[question.id] ?? [0, 1, 2, 3]])));
    const techIds = tech.careers.slice(0, 8).map((item) => item.career.id);
    const ranchIds = ranch.careers.slice(0, 8).map((item) => item.career.id);
    expect(techIds.some((id) => ["software", "gamedev", "cyber", "robotics"].includes(id))).toBe(true);
    expect(ranchIds.some((id) => ["rancher", "diesel", "welder", "electrician", "contractor"].includes(id))).toBe(true);
    expect(tech.careers[0]?.career.id).not.toBe(ranch.careers[0]?.career.id);
    expect(analyze(ranked([0, 1, 2, 3])).careers[0]?.career.id).not.toBe(analyze(ranked([3, 2, 1, 0])).careers[0]?.career.id);
  });

  it("builds a PDF for the default year plan", () => {
    const analysis = analyze(ranked([0, 1, 2, 3]));
    const rows = resolvePlan(analysis, {});
    const drafts = draftsFromRows(rows);
    expect(drafts.some((task) => task.kind === "goal")).toBe(true);
    expect(drafts.filter((task) => task.kind === "benchmark")).toHaveLength(4 * rows.filter((row) => row.goalIncluded).length);
    const pdf = planPdf(analysis, rows, "Built from my answers on a test day");
    const header = new TextDecoder().decode(pdf.slice(0, 8));
    expect(header.startsWith("%PDF")).toBe(true);
    expect(new TextDecoder().decode(pdf)).toContain("My 2027 Plan");
  });
});
