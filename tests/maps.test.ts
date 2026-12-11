import { describe, expect, it } from "vitest";
import { libraryLinesFor, maleAddressHits, presentText } from "../src/domain/audience";
import { sanitizeDiff } from "../src/domain/family";
import { DECS } from "../src/domain/lifemap";
import { SHARED_DECISION_IDS, WOMEN_SRC } from "../src/domain/lifemap-women";
import { MAP_CHOICES, getLifeMap, migratedMapChoice, parseMapQuery, resolveMapId } from "../src/domain/maps";
import { voiceFor } from "../src/domain/profile";
import type { AiClient } from "../src/server/ai";
import { proposeEdit } from "../src/server/family-service";
import { handle } from "../src/server/handle";
import { createMemoryStore, type Store } from "../src/server/store";

const MEN_IDS = [
  "e1", "e2", "e3", "e4", "e5", "e6",
  "c1", "c2", "c3", "c4", "c5", "c6",
  "m1", "m2", "m3", "m4", "m5", "m6",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "ch1", "ch2", "ch3", "ch4",
  "f2", "f1", "f3", "f4",
  "r1", "r2", "r3", "r4", "r5",
  "fa5", "fa1", "fa2", "fa3", "fa4",
  "fr1", "fr2", "fr3", "fr4",
  "ho1", "ho2", "ho3", "ho4",
  "ci1", "ci2", "ci3", "ci4", "ci5",
  "s1", "s2", "s3", "s4", "s5",
  "rk1", "rk2", "rk3", "rk4", "rk5",
  "l1", "l2", "l3", "l4", "l5",
];

function visibleCopy(mapId: "young-men" | "young-women"): string {
  const map = getLifeMap(mapId);
  const lines = [map.label, map.kicker, map.title, map.intro];
  for (const cat of map.categories) {
    lines.push(cat.name, cat.why, ...cat.minors, ...(cat.research ?? []).map((item) => item.note));
  }
  for (const decision of map.decisions) {
    lines.push(decision.title, decision.minor, decision.options, decision.undo, decision.matters ?? "", ...decision.data.map((point) => point.t));
  }
  for (const goals of Object.values(map.goals)) lines.push(...goals);
  return lines.join("\n");
}

function post(path: string, body: unknown, cookie = ""): Request {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
}

async function parentAndChild(gender: string, username: string): Promise<{ store: Store; cookie: string; childCookie: string; childId: string; parentName: string }> {
  const store = createMemoryStore();
  const parentName = `parent${username}`;
  const parentRes = await handle(post("/api/auth/signup", { username: parentName, email: `${username}parent@example.com`, password: "longpassword", age: 40 }), store);
  const cookie = (parentRes.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
  const invite = await handle(post("/api/children/invites", {
    firstName: username, age: 15, gender, schoolStage: "high", schoolType: "public",
    region: "Texas", timezone: "America/Chicago", email: `${username}@example.com`,
  }, cookie), store);
  const { code } = await invite.json() as { code: string };
  const accepted = await handle(post(`/api/invites/${code}`, { username, password: "longpassword" }), store);
  const childCookie = (accepted.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
  const childId = (await store.findUserByLogin(username))?.id ?? "";
  return { store, cookie, childCookie, childId, parentName };
}

describe("life map selection", () => {
  it("keeps the men's decision ids stable", () => {
    expect(DECS.map((item) => item.id)).toEqual(MEN_IDS);
    expect(DECS.find((item) => item.id === "ci1")?.title).toContain("Selective Service");
    expect(DECS.find((item) => item.id === "fr2")?.title).toContain("brotherhood");
  });

  it("selects a map from gender, child confirmation, and a parent override", () => {
    expect(resolveMapId({ parentGender: "young-man" })).toBe("young-men");
    expect(resolveMapId({ parentGender: "boy" })).toBe("young-men");
    expect(resolveMapId({ parentGender: "unspecified" })).toBe("young-men");
    expect(resolveMapId({ parentGender: "other" })).toBe("young-men");
    expect(resolveMapId({})).toBe("young-men");
    expect(resolveMapId({ parentGender: "young-woman" })).toBe("young-women");
    expect(resolveMapId({ parentGender: "girl" })).toBe("young-women");
    expect(resolveMapId({ parentGender: "young-man", childGender: "young-woman" })).toBe("young-women");
    expect(resolveMapId({ parentGender: "young-woman", childGender: "boy" })).toBe("young-men");
    expect(resolveMapId({ parentGender: "young-woman", mapChoice: "young-men" })).toBe("young-men");
    expect(resolveMapId({ childGender: "girl", mapChoice: "young-men" })).toBe("young-men");
    expect(migratedMapChoice("girl")).toBe("young-women");
    expect(migratedMapChoice("young-man")).toBe("young-men");
    expect(migratedMapChoice(null)).toBe("young-men");
    expect(parseMapQuery("young-women")).toBe("young-women");
    expect(parseMapQuery("women")).toBe("young-women");
    expect(parseMapQuery("young-men")).toBe("young-men");
    expect(parseMapQuery("nope")).toBeNull();
  });

  it("shares identical decisions and gives the women's map its own ids otherwise", () => {
    const men = getLifeMap("young-men");
    const women = getLifeMap("young-women");
    expect(women.categories.map((cat) => cat.name)).toContain("Friendship & Sisterhood");
    expect(women.categories.map((cat) => cat.name)).toContain("Motherhood & Children");
    expect(women.categories.some((cat) => cat.id === "fat")).toBe(false);
    for (const id of SHARED_DECISION_IDS) {
      const left = men.decisions.find((item) => item.id === id);
      const right = women.decisions.find((item) => item.id === id);
      expect(right, id).toBe(left);
    }
    const shared = new Set<string>(SHARED_DECISION_IDS);
    for (const decision of women.decisions) {
      if (!shared.has(decision.id)) expect(men.decisions.some((item) => item.id === decision.id)).toBe(false);
    }
    expect(women.decisions.some((item) => item.id === "ci1" || item.id === "fa1" || item.id === "fr2")).toBe(false);
    const ids = women.decisions.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const cat of women.categories) {
      expect(women.goals[cat.id]).toHaveLength(6);
      expect(women.decisions.some((item) => item.cat === cat.id)).toBe(true);
    }
    const missing = women.decisions.flatMap((decision) => decision.needs.filter((need) => !ids.includes(need)).map((need) => `${decision.id}->${need}`));
    expect(missing).toEqual([]);
    for (const decision of women.decisions) {
      expect(women.categories.some((cat) => cat.id === decision.cat)).toBe(true);
    }
  });

  it("keeps male address off the women's map and out of a girl's plan copy", () => {
    expect(maleAddressHits(visibleCopy("young-women"))).toEqual([]);
    const girlLibrary = libraryLinesFor(true).join("\n");
    expect(maleAddressHits(girlLibrary)).toEqual([]);
    expect(girlLibrary).not.toMatch(/\b(husband|husbands)\b/i);
    expect(maleAddressHits(libraryLinesFor(false).join("\n")).length).toBeGreaterThan(0);
    const voice = voiceFor({
      displayName: "Ada", gender: "young-woman", schoolStage: "high", region: "Texas", setting: "town",
      interests: ["faith"], abilities: ["school"], growth: ["faith"], faith: "practicing",
    }, { title: "Steadfast", archeLabel: "Balanced", topCareer: "Teacher" });
    expect(maleAddressHits([voice.greeting, ...voice.start, voice.reveal, voice.plan, voice.quests].join("\n"))).toEqual([]);
    expect(presentText("Friendships & Brotherhood", true)).toBe("Friendships & Sisterhood");
    expect(voice.start.join(" ")).toContain("become that woman");
    expect(MAP_CHOICES.map((choice) => choice.label)).toEqual(["Young Men", "Young Women"]);
    expect(parseMapQuery("young-women")).toBe("young-women");
    expect(visibleCopy("young-women")).toContain("Why this matters");
    expect(visibleCopy("young-women")).toContain("Friendship & Sisterhood");
    expect(visibleCopy("young-men")).toContain("Brotherhood");
    expect(visibleCopy("young-men")).not.toContain("Sisterhood");
  });

  it("cites peer-reviewed DOIs on the women's sources", () => {
    const sources = Object.values(WOMEN_SRC);
    expect(sources.length).toBeGreaterThanOrEqual(28);
    for (const source of sources) {
      expect(source.href).toMatch(/^https:\/\/doi\.org\/10\./);
      expect(source.title.length).toBeGreaterThan(20);
    }
  });
});

describe("edits follow the child's map", () => {
  it("drops a men's-only id on a girl's map and keeps one of hers", async () => {
    const { store, cookie, childCookie, childId, parentName } = await parentAndChild("young-woman", "ada");
    const parent = await store.findUserByLogin(parentName);
    const ai: AiClient = { complete: async () => JSON.stringify({
      summary: "Focus sleep and a men's-only duty.",
      ops: [
        { op: "focus_decision", decisionId: "ci1" },
        { op: "focus_decision", decisionId: "h1w" },
        { op: "hide_category", categoryId: "fat" },
        { op: "add_goal", title: "Cook Sunday lunch", decisionId: "mot1" },
      ],
    }) };
    const result = await proposeEdit(store, parent!, childId, "focus her sleep and add a motherhood goal", ai);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const ops = result.edit.proposal.ops;
    expect(ops.some((op) => op.op === "focus_decision" && op.decisionId === "ci1")).toBe(false);
    expect(ops.some((op) => op.op === "hide_category" && op.categoryId === "fat")).toBe(false);
    expect(ops.some((op) => op.op === "focus_decision" && op.decisionId === "h1w")).toBe(true);
    expect(ops.some((op) => op.op === "add_goal" && op.decisionId === "mot1")).toBe(true);
    const seen = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const body = await seen.json() as { family: { mapId: string } };
    expect(body.family.mapId).toBe("young-women");
  });

  it("rejects a women's-only id on a boy's map and follows a confirmed gender", async () => {
    const boy = sanitizeDiff({
      summary: "Not on his map.",
      ops: [{ op: "focus_decision", decisionId: "mot1" }, { op: "focus_decision", decisionId: "h1" }],
    }, "Dad", new Set(), getLifeMap("young-men"));
    expect(boy?.ops.map((op) => op.op === "focus_decision" ? op.decisionId : "")).toEqual(["h1"]);
    const girlOnly = sanitizeDiff({
      summary: "Nothing of his.",
      ops: [{ op: "focus_decision", decisionId: "mot1" }],
    }, "Dad", new Set(), getLifeMap("young-men"));
    expect(girlOnly).toBeNull();

    const { store, cookie, childCookie, childId, parentName } = await parentAndChild("young-man", "cam");
    expect(parentName).toBe("parentcam");
    const onboard = await handle(new Request("http://localhost/api/onboarding", {
      method: "PUT",
      headers: { "content-type": "application/json", cookie: childCookie },
      body: JSON.stringify({ profile: {
        displayName: "Cam", gender: "young-woman", schoolStage: "high", region: "Texas", setting: "town",
        interests: ["faith"], abilities: ["school"], growth: ["faith"], faith: "practicing",
      } }),
    }), store);
    expect(onboard.status).toBe(200);
    const seen = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const body = await seen.json() as { family: { mapId: string } };
    expect(body.family.mapId).toBe("young-women");
    const chosen = await handle(new Request(`http://localhost/api/children/${childId}/map`, {
      method: "PUT",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ mapChoice: "young-men" }),
    }), store);
    expect(chosen.status).toBe(200);
    const after = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const next = await after.json() as { family: { mapId: string } };
    expect(next.family.mapId).toBe("young-men");
  });
});
