import { describe, expect, it } from "vitest";
import { applyOps, draftParentEdit, emptyMap, shouldSend } from "../src/domain/family";
import { handle } from "../src/server/handle";
import { createMemoryStore } from "../src/server/store";

const SECRET = "private worry about the zebra notebook";

function post(path: string, body: unknown, cookie = ""): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  return new Request(`http://localhost${path}`, { method: "POST", headers, body: JSON.stringify(body) });
}

async function parent(store: ReturnType<typeof createMemoryStore>, username: string, email: string) {
  const response = await handle(post("/api/auth/signup", { username, email, password: "longpassword", age: 41 }), store);
  return (response.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
}

const enrollment = {
  firstName: "Sam", age: 15, gender: "young-man", schoolStage: "high", schoolType: "public",
  region: "Texas", timezone: "America/Chicago", email: "", interests: ["tech"], abilities: ["school"],
  healthNotes: SECRET,
};

async function enroll(store: ReturnType<typeof createMemoryStore>, cookie: string, email: string, username: string) {
  const invite = await handle(post("/api/children/invites", { ...enrollment, email }, cookie), store);
  expect(invite.status).toBe(201);
  const { code } = await invite.json() as { code: string };
  const accepted = await handle(post(`/api/invites/${code}`, { username, password: "longpassword" }), store);
  expect(accepted.status).toBe(201);
  const childCookie = (accepted.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
  const child = await store.findUserByLogin(username);
  return { childCookie, childId: child?.id ?? "" };
}

describe("family access", () => {
  it("does not let parent A read parent B's child", async () => {
    const store = createMemoryStore();
    const a = await parent(store, "parenta", "a@example.com");
    const b = await parent(store, "parentb", "b@example.com");
    const { childId } = await enroll(store, b, "kidb@example.com", "kidb");
    const seen = await handle(new Request(`http://localhost/api/children/${childId}`, { headers: { cookie: a } }), store);
    expect(seen.status).toBe(403);
  });

  it("invites a 13+ child and refuses an under-13 invite without saving", async () => {
    const store = createMemoryStore();
    const cookie = await parent(store, "parentc", "c@example.com");
    const tooYoung = await handle(post("/api/children/invites", { ...enrollment, email: "young@example.com", age: 12 }, cookie), store);
    expect(tooYoung.status).toBe(403);
    expect(await store.findUserByLogin("young@example.com")).toBeNull();
    const { childId, childCookie } = await enroll(store, cookie, "samc@example.com", "samc");
    expect(childId).not.toBe("");
    const preview = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const body = JSON.stringify(await preview.json());
    expect(body.toLowerCase()).not.toContain("zebra notebook");
  });

  it("applies a parent edit and undoes it", async () => {
    const store = createMemoryStore();
    const cookie = await parent(store, "parentd", "d@example.com");
    const { childId, childCookie } = await enroll(store, cookie, "samd@example.com", "samd");
    const proposed = await handle(post(`/api/children/${childId}/edits`, { text: "add a goal for getting his pilot ground school done by summer" }, cookie), store);
    expect(proposed.status).toBe(200);
    const edit = await proposed.json() as { edit: { id: string; proposal: { summary: string } } };
    expect(edit.edit.proposal.summary.toLowerCase()).toContain("goal");
    const confirmed = await handle(post(`/api/children/${childId}/edits/${edit.edit.id}/confirm`, {}, cookie), store);
    expect(confirmed.status).toBe(200);
    const childState = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const seen = await childState.json() as { tasks: { title: string; active: boolean; detail: string }[]; family: { notices: { text: string }[] } };
    expect(seen.tasks.some((task) => task.active && /pilot ground school/i.test(task.title))).toBe(true);
    expect(seen.family.notices.some((note) => /parent/i.test(note.text))).toBe(true);
    expect(JSON.stringify(seen).toLowerCase()).not.toContain("zebra notebook");
    const undone = await handle(post(`/api/children/${childId}/edits/${edit.edit.id}/undo`, {}, cookie), store);
    expect(undone.status).toBe(200);
    const after = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const later = await after.json() as { tasks: { title: string; active: boolean }[] };
    expect(later.tasks.some((task) => task.active && /pilot ground school/i.test(task.title))).toBe(false);
  });

  it("saves a reminder schedule and keeps parent survey text off the child payload", async () => {
    const store = createMemoryStore();
    const cookie = await parent(store, "parente", "e@example.com");
    const { childId, childCookie } = await enroll(store, cookie, "same@example.com", "same");
    const bad = await handle(new Request(`http://localhost/api/children/${childId}/accountability`, {
      method: "PUT", headers: { cookie, "content-type": "application/json" },
      body: JSON.stringify({ daily: true, weekly: true, sendTime: "25:99", timezone: "America/Chicago" }),
    }), store);
    expect(bad.status).toBe(400);
    const saved = await handle(new Request(`http://localhost/api/children/${childId}/accountability`, {
      method: "PUT", headers: { cookie, "content-type": "application/json" },
      body: JSON.stringify({ daily: true, weekly: false, sendTime: "07:30", timezone: "America/Chicago" }),
    }), store);
    expect(saved.status).toBe(200);
    const settings = await saved.json() as { settings: { daily: boolean; weekly: boolean; sendTime: string; timezone: string } };
    expect(settings.settings).toMatchObject({ daily: true, weekly: false, sendTime: "07:30", timezone: "America/Chicago" });
    const survey = await handle(post(`/api/children/${childId}/survey`, {
      priorities: ["Character and self-control", "School and a path after high school", "Faith and meaning", "Health, sleep, and habits"],
      concerns: ["screens", "grades"],
      urgency: 4,
      hope: "I hope he finishes the year proud.",
      worries: SECRET,
      strengths: "He is kind to his sister.",
      avoid: "Do not tease him about his weight.",
    }, cookie), store);
    expect(survey.status).toBe(200);
    const childState = await handle(new Request("http://localhost/api/state", { headers: { cookie: childCookie } }), store);
    const raw = JSON.stringify(await childState.json()).toLowerCase();
    expect(raw).not.toContain("zebra notebook");
    expect(raw).not.toContain("tease him about his weight");
    const parentView = await handle(new Request(`http://localhost/api/children/${childId}`, { headers: { cookie } }), store);
    expect(JSON.stringify(await parentView.json())).toContain(SECRET);
    const draft = draftParentEdit("drop the dating category until 16", "Mom");
    expect("ops" in draft).toBe(true);
    if ("ops" in draft) {
      const next = applyOps(emptyMap(), draft.ops);
      expect(next.hidden[0]?.id).toBe("rel");
    }
    expect(shouldSend({
      childId, daily: true, weekly: false, sendTime: "07:30", timezone: "America/Chicago",
      parentSummary: false, paused: false, lastDailyOn: null, lastWeeklyOn: null,
    }, "daily", new Date("2027-06-15T12:30:00Z"))).toBe(true);
  });
});
