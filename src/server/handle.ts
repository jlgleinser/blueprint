import { N, QUESTIONS } from "../domain/library";
import type { Ranks } from "../domain/library";
import { analyze, mergeAdjustments } from "../domain/analyze";
import { emptySelections, resolvePlan, sanitizeSelections } from "../domain/plan";
import { parseProfile } from "../domain/profile";
import { draftsFromRows, periodKeyFor, summarize } from "../domain/tasks";
import { utcDate } from "./age";
import { createAiClient } from "./ai";
import { hashToken, login, signup } from "./auth-service";
import { currentAge } from "./age";
import { buildContext, checkedAnswers, generateQuestions, interpretAnswers } from "./refine-logic";
import { StoreUnavailableError, getStore, type QaRecord, type Store, type UserRecord } from "./store";

const COOKIE = "bfm_session";
const SESSION_MAX_AGE = 90 * 24 * 60 * 60;

function json(body: unknown, status = 200, extra?: Headers): Response {
  const headers = extra ?? new Headers();
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function cookie(token: string, req: Request, maxAge: number): string {
  const secure = (req.headers.get("x-forwarded-proto") ?? "").includes("https");
  const parts = [`${COOKIE}=${encodeURIComponent(token)}`, "HttpOnly", "Path=/", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function sameOrigin(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function todayFrom(req: Request): string {
  const header = req.headers.get("x-local-date");
  const server = utcDate();
  if (!header || !/^\d{4}-\d{2}-\d{2}$/.test(header)) return server;
  const delta = Math.abs(Date.parse(`${header}T00:00:00Z`) - Date.parse(`${server}T00:00:00Z`));
  if (!Number.isFinite(delta) || delta > 36 * 60 * 60 * 1000) return server;
  return header;
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 200_000) throw new Error("too-large");
  const text = await req.text();
  if (text.length > 200_000) throw new Error("too-large");
  if (!text) return {};
  const value = JSON.parse(text) as unknown;
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function sanitizeRanks(input: unknown): Ranks {
  if (!input || typeof input !== "object") return {};
  const source = input as Record<string, unknown>;
  const ranks: Ranks = {};
  for (const question of QUESTIONS) {
    const value = source[question.id];
    if (!Array.isArray(value)) continue;
    const order: number[] = [];
    for (const item of value) {
      const index = Number(item);
      if (!Number.isInteger(index) || index < 0 || index >= question.options.length || order.includes(index)) continue;
      order.push(index);
    }
    if (order.length > 0) ranks[question.id] = order;
  }
  return ranks;
}

function clampPosition(value: unknown): number {
  const position = Number(value);
  if (!Number.isInteger(position)) return -1;
  return Math.max(-1, Math.min(N + 1, position));
}

async function sessionUser(req: Request, store: Store): Promise<{ user: UserRecord; sessionId: string; refinementPending: boolean } | null> {
  const token = readCookie(req.headers.get("cookie"), COOKIE);
  if (!token) return null;
  const session = await store.findSession(hashToken(token));
  if (!session) return null;
  const user = await store.findUserById(session.userId);
  if (!user) return null;
  return { user, sessionId: session.id, refinementPending: session.refinementPending };
}

async function stateFor(store: Store, user: UserRecord, session: { refinementPending: boolean }, today: string) {
  const blueprint = await store.getBlueprint(user.id);
  const adjustments = mergeAdjustments((await store.listAdjustments(user.id)).map((row) => row.payload));
  const plan = await store.getPlan(user.id);
  const tasks = await store.listTasks(user.id);
  const completions = await store.listCompletions(user.id);
  const open = await store.getOpenRefinement(user.id);
  const history = await store.listQa(user.id, 80);
  const completionPairs = completions.map((row) => ({ taskId: row.taskId, periodKey: row.periodKey }));
  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      displayName: user.displayName || user.onboarding?.displayName || null,
      age: currentAge(user),
      onboarding: user.onboarding,
      onboardingDone: user.onboardingDone,
    },
    blueprint,
    adjustments,
    plan,
    tasks,
    completions: completionPairs,
    dashboard: summarize(tasks, completionPairs, today),
    today,
    refinement: {
      pending: Boolean(open) || session.refinementPending,
      round: open ? { id: open.id, questions: open.questions } : null,
    },
    history: history.map((row) => ({
      id: row.id,
      kind: row.kind,
      question: row.question,
      answer: row.answer,
      createdAt: row.createdAt,
    })),
    explanation: adjustments.explanation || null,
    notes: adjustments.notes,
  };
}

async function saveTrackedPlan(store: Store, user: UserRecord, selectionsInput: unknown): Promise<void> {
  const selections = sanitizeSelections(selectionsInput ?? emptySelections());
  const blueprint = await store.getBlueprint(user.id);
  const adjustments = mergeAdjustments((await store.listAdjustments(user.id)).map((row) => row.payload));
  const analysis = analyze(blueprint.ranks, { adjustments, profile: user.onboarding });
  const rows = resolvePlan(analysis, selections, user.onboarding);
  const drafts = draftsFromRows(rows);
  const plan = await store.savePlan(user.id, selections);
  await store.syncTasks(user.id, plan.id, drafts);
}

export async function handle(req: Request, store?: Store): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (!sameOrigin(req)) return json({ error: "This request was blocked." }, 403);
  let db: Store;
  try {
    db = store ?? await getStore();
  } catch (error) {
    if (error instanceof StoreUnavailableError) return json({ error: error.message }, 503);
    return json({ error: "Something went wrong." }, 500);
  }
  try {
    return await route(req, db, path);
  } catch (error) {
    if (error instanceof StoreUnavailableError) return json({ error: error.message }, 503);
    if (error instanceof SyntaxError || (error instanceof Error && error.message === "too-large")) {
      return json({ error: "That request could not be read." }, 400);
    }
    return json({ error: "Something went wrong." }, 500);
  }
}

async function route(req: Request, store: Store, path: string): Promise<Response> {
  if (req.method === "GET" && path === "/api/health") return json({ ok: true });

  if (req.method === "POST" && path === "/api/auth/signup") {
    const result = await signup(store, await readBody(req));
    if (!result.ok) return json({ error: result.error, code: result.code }, result.status);
    const headers = new Headers();
    headers.append("set-cookie", cookie(result.token, req, SESSION_MAX_AGE));
    return json({ ok: true }, 201, headers);
  }

  if (req.method === "POST" && path === "/api/auth/login") {
    const body = await readBody(req);
    const result = await login(store, body.login, body.password);
    if (!result.ok) return json({ error: result.error }, result.status);
    const headers = new Headers();
    headers.append("set-cookie", cookie(result.token, req, SESSION_MAX_AGE));
    return json({ ok: true, needsOnboarding: !result.user.onboardingDone, needsRefinement: result.user.onboardingDone }, 200, headers);
  }

  if (req.method === "POST" && path === "/api/auth/logout") {
    const token = readCookie(req.headers.get("cookie"), COOKIE);
    if (token) await store.deleteSession(hashToken(token));
    const headers = new Headers();
    headers.append("set-cookie", cookie("", req, 0));
    return json({ ok: true }, 200, headers);
  }

  const auth = await sessionUser(req, store);
  if (!auth) return json({ error: "Log in to continue." }, 401);
  const { user } = auth;
  const today = todayFrom(req);

  if (req.method === "GET" && path === "/api/state") return json(await stateFor(store, user, auth, today));

  if (req.method === "PUT" && path === "/api/onboarding") {
    if (user.onboardingDone) return json({ error: "Onboarding is already finished." }, 409);
    const body = await readBody(req);
    const profile = parseProfile(body.profile ?? body);
    if (!profile) return json({ error: "Answer the onboarding questions to continue." }, 400);
    const now = new Date().toISOString();
    await store.updateUser(user.id, {
      onboarding: profile,
      onboardingDone: true,
      displayName: profile.displayName || user.displayName,
    });
    const rows: QaRecord[] = [
      ["name", "What should we call you?", profile.displayName],
      ["gender", "How should we talk about you?", profile.gender],
      ["school", "What stage of school or work are you in?", profile.schoolStage],
      ["region", "What state or region are you in?", profile.region],
      ["setting", "Where do you live?", profile.setting],
      ["interests", "What are you into?", profile.interests],
      ["abilities", "What are you already good at?", profile.abilities],
      ["growth", "What do you most want to grow?", profile.growth],
      ["faith", "How should faith show up in your plan?", profile.faith],
    ].map(([id, prompt, answer]) => ({
      id: crypto.randomUUID(),
      userId: user.id,
      roundId: null,
      kind: "onboarding" as const,
      question: { id: String(id), prompt: String(prompt) },
      answer,
      createdAt: now,
    }));
    await store.addQa(rows);
    const fresh = await store.findUserById(user.id);
    return json(await stateFor(store, fresh ?? { ...user, onboarding: profile, onboardingDone: true, displayName: profile.displayName || user.displayName }, auth, today));
  }

  if (req.method === "PUT" && path === "/api/blueprint") {
    const body = await readBody(req);
    const ranks = sanitizeRanks(body.ranks);
    const position = clampPosition(body.position);
    await store.saveBlueprint(user.id, ranks, position);
    const now = new Date().toISOString();
    const rows: QaRecord[] = [];
    for (const question of QUESTIONS) {
      const order = ranks[question.id] ?? [];
      if (order.length !== question.options.length) continue;
      rows.push({
        id: crypto.randomUUID(),
        userId: user.id,
        roundId: null,
        kind: "blueprint",
        question: { id: question.id, prompt: question.prompt, options: question.options.map((option) => option.text) },
        answer: order.map((index) => question.options[index]?.text ?? ""),
        createdAt: now,
      });
    }
    if (rows.length > 0) await store.replaceBlueprint(user.id, rows);
    return json({ ok: true });
  }

  if (req.method === "PUT" && path === "/api/plan") {
    await saveTrackedPlan(store, user, (await readBody(req)).selections);
    const fresh = await store.findUserById(user.id);
    return json(await stateFor(store, fresh ?? user, auth, today));
  }

  const taskMatch = path.match(/^\/api\/tasks\/([^/]+)$/);
  if (req.method === "POST" && taskMatch) {
    const taskId = decodeURIComponent(taskMatch[1] ?? "");
    const body = await readBody(req);
    const tasks = await store.listTasks(user.id);
    const task = tasks.find((item) => item.id === taskId && item.active);
    if (!task) return json({ error: "That task is not on your plan." }, 404);
    const periodKey = periodKeyFor(task.kind, today);
    const saved = await store.setCompletion(user.id, taskId, periodKey, body.completed === true, new Date().toISOString());
    if (!saved) return json({ error: "That task is not on your plan." }, 404);
    const fresh = await store.findUserById(user.id);
    return json(await stateFor(store, fresh ?? user, auth, today));
  }

  if (req.method === "POST" && path === "/api/refine/questions") {
    const open = await store.getOpenRefinement(user.id);
    if (open) return json({ ok: true, roundId: open.id, questions: open.questions });
    const snapshot = await stateFor(store, user, auth, today);
    const analysis = analyze(snapshot.blueprint.ranks, { adjustments: snapshot.adjustments, profile: user.onboarding });
    const history = snapshot.history.map((row) => ({
      prompt: row.question.prompt || row.question.text || row.question.id || row.kind,
      answer: typeof row.answer === "string" ? row.answer : JSON.stringify(row.answer),
    }));
    const generated = await generateQuestions(createAiClient(), buildContext({
      age: currentAge(user),
      profile: user.onboarding,
      analysis,
      progress: snapshot.dashboard,
      history,
    }));
    if (!generated.ok) {
      await store.setRefinementPending(auth.sessionId, false);
      return json({ ok: false, fallback: true, message: generated.message });
    }
    const roundId = crypto.randomUUID();
    await store.createRefinement({
      id: roundId,
      userId: user.id,
      sessionId: auth.sessionId,
      questions: generated.questions,
      answers: null,
      status: "open",
      failure: null,
      createdAt: new Date().toISOString(),
      answeredAt: null,
    });
    const stored = await store.getOpenRefinement(user.id);
    return json({ ok: true, roundId: stored?.id ?? roundId, questions: stored?.questions ?? generated.questions });
  }

  if (req.method === "POST" && path === "/api/refine/skip") {
    const open = await store.getOpenRefinement(user.id);
    if (open) return json({ error: "Answer these questions before continuing." }, 400);
    await store.setRefinementPending(auth.sessionId, false);
    return json({ ok: true });
  }

  if (req.method === "POST" && path === "/api/refine/answers") {
    const body = await readBody(req);
    const open = await store.getOpenRefinement(user.id);
    if (!open || (typeof body.roundId === "string" && body.roundId !== open.id)) {
      return json({ error: "Those questions are no longer open." }, 409);
    }
    const answers = checkedAnswers(open.questions, body.answers);
    if (!answers) return json({ error: "Answer each question to continue." }, 400);
    const now = new Date().toISOString();
    await store.addQa(open.questions.map((question) => ({
      id: crypto.randomUUID(),
      userId: user.id,
      roundId: open.id,
      kind: "refinement" as const,
      question: { id: question.id, prompt: question.prompt, options: question.options },
      answer: answers[question.id],
      createdAt: now,
    })));
    const snapshot = await stateFor(store, user, auth, today);
    const analysis = analyze(snapshot.blueprint.ranks, { adjustments: snapshot.adjustments, profile: user.onboarding });
    const history = snapshot.history.map((row) => ({
      prompt: row.question.prompt || row.question.id || row.kind,
      answer: typeof row.answer === "string" ? row.answer : JSON.stringify(row.answer),
    }));
    const interpreted = await interpretAnswers(createAiClient(), buildContext({
      age: currentAge(user),
      profile: user.onboarding,
      analysis,
      progress: snapshot.dashboard,
      history,
    }), open.questions, answers);
    await store.answerRefinement(open.id, user.id, answers, now);
    await store.setRefinementPending(auth.sessionId, false);
    if (interpreted.ok) {
      await store.addAdjustment({
        id: crypto.randomUUID(),
        userId: user.id,
        roundId: open.id,
        payload: interpreted.adjustment,
        createdAt: now,
      });
      const plan = await store.getPlan(user.id);
      if (plan) await saveTrackedPlan(store, user, plan.selections);
      const fresh = await store.findUserById(user.id);
      return json({
        ok: true,
        explanation: interpreted.adjustment.explanation,
        crisis: false,
        state: await stateFor(store, fresh ?? user, { refinementPending: false }, today),
      });
    }
    const fresh = await store.findUserById(user.id);
    return json({
      ok: true,
      fallback: true,
      crisis: interpreted.crisis,
      message: interpreted.message,
      state: await stateFor(store, fresh ?? user, { refinementPending: false }, today),
    });
  }

  return json({ error: "Not found." }, 404);
}
