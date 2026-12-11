import { describe, expect, it } from "vitest";
import type { AiClient } from "../src/server/ai";
import { confirmEdit, proposeEdit } from "../src/server/family-service";
import { handle } from "../src/server/handle";
import { createMemoryStore, type Store } from "../src/server/store";

function post(path: string, body: unknown, cookie = ""): Request {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
}

async function family(): Promise<{ store: Store; parentId: string; childA: string; childB: string }> {
  const store = createMemoryStore();
  const parentRes = await handle(post("/api/auth/signup", { username: "editordad", email: "editor@example.com", password: "longpassword", age: 42 }), store);
  const cookie = (parentRes.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
  const parent = await store.findUserByLogin("editordad");
  const invite = async (email: string, username: string) => {
    const created = await handle(post("/api/children/invites", {
      firstName: username, age: 15, gender: "young-man", schoolStage: "high", schoolType: "public",
      region: "Texas", timezone: "America/Chicago", email,
    }, cookie), store);
    const { code } = await created.json() as { code: string };
    await handle(post(`/api/invites/${code}`, { username, password: "longpassword" }), store);
    return (await store.findUserByLogin(username))?.id ?? "";
  };
  return { store, parentId: parent?.id ?? "", childA: await invite("a-edit@example.com", "childa"), childB: await invite("b-edit@example.com", "childb") };
}

function jsonAi(body: unknown): AiClient {
  return { complete: async () => JSON.stringify(body) };
}

describe("AI map edits", () => {
  it("applies several ops from one request and leaves the other child alone", async () => {
    const { store, parentId, childA, childB } = await family();
    const parent = await store.findUserById(parentId);
    const result = await proposeEdit(store, parent!, childA, "pause dating until 16, add a goal for ground school, and focus on sleep", jsonAi({
      summary: "Dad paused dating, added ground school, and focused on sleep.",
      ops: [
        { op: "hide_category", categoryId: "rel", untilStage: 1 },
        { op: "add_goal", title: "Finish ground school", decisionId: "c3" },
        { op: "focus_decision", decisionId: "h1" },
        { op: "hide_category", categoryId: "not-a-category" },
      ],
    }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.fallback).toBe(false);
    expect(result.edit.proposal.ops.map((op) => op.op)).toEqual(["hide_category", "add_goal", "focus_decision"]);
    const confirmed = await confirmEdit(store, parent!, childA, result.edit.id);
    expect(confirmed.ok).toBe(true);
    const mapA = (await store.getChildRecord(childA))?.map;
    expect(mapA?.hidden.find((item) => item.id === "rel")?.untilStage).toBe(1);
    expect(mapA?.focus).toContain("h1");
    expect(mapA?.extraGoals.some((goal) => goal.active && goal.title === "Finish ground school")).toBe(true);
    const mapB = (await store.getChildRecord(childB))?.map;
    expect(mapB?.hidden ?? []).toEqual([]);
    expect(mapB?.focus ?? []).toEqual([]);
    expect(mapB?.extraGoals ?? []).toEqual([]);
  });

  it("drops unknown ids and rejects a proposal that has nothing valid left", async () => {
    const { store, parentId, childA } = await family();
    const parent = await store.findUserById(parentId);
    const mixed = await proposeEdit(store, parent!, childA, "focus sleep and a fake category", jsonAi({
      summary: "Focus on sleep.",
      ops: [
        { op: "focus_decision", decisionId: "nope" },
        { op: "focus_decision", decisionId: "h1" },
        { op: "add_goal", title: "x".repeat(400), decisionId: "h1" },
      ],
    }));
    expect(mixed.ok).toBe(true);
    if (mixed.ok) {
      const add = mixed.edit.proposal.ops.find((op) => op.op === "add_goal");
      expect(add && add.op === "add_goal" ? add.title.length : 0).toBeLessThanOrEqual(140);
      expect(mixed.edit.proposal.ops.some((op) => op.op === "focus_decision" && op.decisionId === "h1")).toBe(true);
    }
    const rejected = await proposeEdit(store, parent!, childA, "do something imaginary", jsonAi({
      summary: "Nothing real.",
      ops: [{ op: "hide_category", categoryId: "zzz" }, { op: "focus_decision", decisionId: "missing" }],
    }));
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) expect(rejected.error).toMatch(/Rephrase/i);
  });

  it("does not send crisis text to the model and falls back when the model is down", async () => {
    const { store, parentId, childA } = await family();
    const parent = await store.findUserById(parentId);
    let calls = 0;
    const crisis = await proposeEdit(store, parent!, childA, "I want to die", {
      complete: async () => { calls += 1; return "{}"; },
    });
    expect(crisis.ok).toBe(false);
    expect(calls).toBe(0);
    if (!crisis.ok) expect(crisis.error).toContain("988");
    const fallback = await proposeEdit(store, parent!, childA, "add a goal for getting his pilot ground school done by summer", {
      complete: async () => { throw new Error("gateway down"); },
    });
    expect(fallback.ok).toBe(true);
    if (fallback.ok) {
      expect(fallback.fallback).toBe(true);
      expect(fallback.notice).toMatch(/smart editor was unavailable/i);
      expect(fallback.edit.proposal.ops.some((op) => op.op === "add_goal")).toBe(true);
    }
  });
});
