import { describe, expect, it } from "vitest";
import { handle } from "../src/server/handle";
import { createMemoryStore } from "../src/server/store";
import { periodKeyFor, summarize } from "../src/domain/tasks";

async function account(): Promise<{ store: ReturnType<typeof createMemoryStore>; cookie: string }> {
  const store = createMemoryStore();
  const response = await handle(new Request("http://localhost/api/auth/signup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "tracker", password: "longpassword", age: 16 }),
  }), store);
  const cookie = (response.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
  return { store, cookie };
}

function authed(path: string, cookie: string, method: string, body?: unknown, today = "2027-01-04"): Request {
  const headers = new Headers({ cookie, "x-local-date": today });
  if (body !== undefined) headers.set("content-type", "application/json");
  return new Request(`http://localhost${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

describe("task completion", () => {
  it("saves a plan as tasks and lets the user complete and undo one", async () => {
    const { store, cookie } = await account();
    const saved = await handle(authed("/api/plan", cookie, "PUT", { selections: {} }), store);
    expect(saved.status).toBe(200);
    const first = await saved.json() as { tasks: { id: string; kind: string; active: boolean }[]; dashboard: { progress: { done: number; total: number }; routinesToday: { total: number } } };
    const active = first.tasks.filter((task) => task.active);
    expect(active.some((task) => task.kind === "goal")).toBe(true);
    expect(active.some((task) => task.kind === "daily")).toBe(true);
    expect(first.dashboard.progress.total).toBeGreaterThan(0);
    expect(first.dashboard.progress.done).toBe(0);
    const goal = active.find((task) => task.kind === "goal");
    expect(goal).toBeTruthy();
    const done = await handle(authed(`/api/tasks/${goal?.id}`, cookie, "POST", { completed: true }), store);
    const after = await done.json() as { dashboard: { progress: { done: number } } };
    expect(after.dashboard.progress.done).toBe(1);
    const undone = await handle(authed(`/api/tasks/${goal?.id}`, cookie, "POST", { completed: false }), store);
    const back = await undone.json() as { dashboard: { progress: { done: number }; routinesToday: { done: number; total: number } } };
    expect(back.dashboard.progress.done).toBe(0);

    const daily = active.find((task) => task.kind === "daily");
    const marked = await handle(authed(`/api/tasks/${daily?.id}`, cookie, "POST", { completed: true }), store);
    const day = await marked.json() as { today: string; dashboard: { routinesToday: { done: number } }; completions: { taskId: string; periodKey: string }[] };
    expect(day.dashboard.routinesToday.done).toBe(1);
    expect(day.completions.some((item) => item.taskId === daily?.id && item.periodKey === periodKeyFor("daily", day.today))).toBe(true);
    const cleared = await handle(authed(`/api/tasks/${daily?.id}`, cookie, "POST", { completed: false }), store);
    const clear = await cleared.json() as { dashboard: { routinesToday: { done: number } } };
    expect(clear.dashboard.routinesToday.done).toBe(0);
  });

  it("keeps a completion when the same plan line is saved again", async () => {
    const { store, cookie } = await account();
    const saved = await handle(authed("/api/plan", cookie, "PUT", { selections: {} }), store);
    const state = await saved.json() as { tasks: { id: string; kind: string; sourceKey: string; title: string; active: boolean }[] };
    const goal = state.tasks.find((task) => task.kind === "goal" && task.active);
    const weekly = state.tasks.find((task) => task.kind === "weekly" && task.active);
    if (!goal || !weekly) throw new Error("plan did not include a goal and a weekly task");
    await handle(authed(`/api/tasks/${goal.id}`, cookie, "POST", { completed: true }), store);
    const again = await handle(authed("/api/plan", cookie, "PUT", { selections: { alts: { [weekly.sourceKey]: 1 } } }), store);
    const next = await again.json() as { dashboard: { progress: { done: number } }; tasks: { id: string; sourceKey: string; title: string; active: boolean }[] };
    const same = next.tasks.find((task) => task.sourceKey === goal?.sourceKey && task.active);
    const edited = next.tasks.find((task) => task.sourceKey === weekly.sourceKey && task.active);
    expect(same?.id).toBe(goal.id);
    expect(edited?.id).toBe(weekly.id);
    expect(edited?.title).not.toBe(weekly.title);
    expect(next.dashboard.progress.done).toBe(1);
    const tasks = await store.listTasks((await store.findUserByLogin("tracker"))?.id ?? "");
    const completions = await store.listCompletions(tasks[0]?.userId ?? "");
    expect(summarize(tasks, completions.map((item) => ({ taskId: item.taskId, periodKey: item.periodKey })), "2027-01-04").progress.done).toBe(1);
  });
});
