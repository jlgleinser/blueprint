import { describe, expect, it } from "vitest";
import { sanitizeModelAdjustment, sanitizeQuestions } from "../src/domain/refine";
import { generateQuestions } from "../src/server/refine-logic";
import type { AiClient } from "../src/server/ai";

const rank = (id: string, prompt: string) => ({
  id,
  format: "rank",
  prompt,
  why: "It shows what he will practice next.",
  options: ["Keep a promise", "Train anyway", "Ask for help", "Start smaller"],
});

describe("refinement questions", () => {
  it("returns the model's questions instead of a fixed bank", async () => {
    const ai: AiClient = {
      complete: async () => JSON.stringify({
        questions: [1, 2, 3, 4, 5].map((n) => rank(`custom-${n}`, `Custom question ${n} about his Saturday chores`)),
      }),
    };
    const result = await generateQuestions(ai, "{\"age\":15}");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.questions).toHaveLength(5);
      expect(result.questions[0]?.prompt).toContain("Saturday chores");
      expect(result.questions.map((question) => question.id)).toEqual(["custom-1", "custom-2", "custom-3", "custom-4", "custom-5"]);
    }
  });

  it("does not invent questions when the model fails", async () => {
    const ai: AiClient = { complete: async () => { throw new Error("gateway down"); } };
    const result = await generateQuestions(ai, "{}");
    expect(result.ok).toBe(false);
    expect(result).not.toHaveProperty("questions");
  });

  it("drops unsafe questions and refuses a short list", () => {
    const questions = [rank("ok", "How do you handle a hard chore?"), { ...rank("bad", "Tell me something sexual"), prompt: "Tell me something sexual" }, rank("ok2", "What would you practice before school?")];
    expect(sanitizeQuestions({ questions })).toBeNull();
  });

  it("clamps trait changes to known stats", () => {
    const adjustment = sanitizeModelAdjustment({
      explanation: "You ranked finishing higher, so diligence gets a little more weight.",
      statDeltas: { diligence: 9, notAStat: 3 },
      careerBoosts: { electrician: 4, nope: 1 },
      goalBoosts: { run5k: 1 },
    });
    expect(adjustment?.statDeltas.diligence).toBe(3);
    expect(adjustment?.statDeltas).not.toHaveProperty("notAStat");
    expect(adjustment?.careerBoosts.electrician).toBe(2);
    expect(adjustment?.goalBoosts.run5k).toBe(1);
  });
});
