import { createHash, randomBytes } from "node:crypto";
import { currentAge, decideAge } from "./age";
import { hashPassword, verifyPassword } from "./passwords";
import type { Store, UserRecord } from "./store";

const SESSION_MS = 90 * 24 * 60 * 60 * 1000;
let dummyHash: Promise<string> | null = null;

export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function dummy(): Promise<string> {
  if (!dummyHash) dummyHash = hashPassword("blueprint-dummy-password");
  return dummyHash;
}

export interface SignupBody {
  username?: unknown;
  email?: unknown;
  password?: unknown;
  name?: unknown;
  displayName?: unknown;
  birthdate?: unknown;
  age?: unknown;
}

const BIRTHDAY_FIELDS = ["birthdate", "birthday", "age", "dateOfBirth", "date_of_birth"] as const;

export interface AuthOk {
  ok: true;
  token: string;
  user: UserRecord;
}

export interface AuthNo {
  ok: false;
  status: number;
  error: string;
  code?: string;
}

function cleanLogin(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, max) : "";
}

function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ").slice(0, 80);
  return name || null;
}

export async function signup(store: Store, body: SignupBody, now = new Date()): Promise<AuthOk | AuthNo> {
  const age = decideAge({
    birthdate: typeof body.birthdate === "string" ? body.birthdate : null,
    age: typeof body.age === "number" ? body.age : null,
  }, now);
  if (!age.ok) {
    if (age.reason === "underage") {
      return { ok: false, status: 403, code: "underage", error: "Blueprint for a Life is for ages 13 and up. Nothing you entered was saved." };
    }
    return { ok: false, status: 400, error: age.reason ?? "Check your age and try again." };
  }
  if ((age.age ?? 0) < 18) {
    return { ok: false, status: 403, code: "needs_parent", error: "Only a parent or guardian who is 18 or older can create an account. If you are 13 or older, ask a parent to invite you. Nothing you entered was saved." };
  }
  const username = cleanLogin(body.username, 24);
  const email = cleanLogin(body.email, 200);
  const password = typeof body.password === "string" ? body.password : "";
  const displayName = cleanName(body.name ?? body.displayName);
  if (!username && !email) return { ok: false, status: 400, error: "Add a username or an email." };
  if (username && !/^[a-z0-9_]{3,24}$/.test(username)) {
    return { ok: false, status: 400, error: "Usernames are 3 to 24 characters: letters, numbers, and underscores." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, status: 400, error: "That email doesn't look right." };
  if (password.length < 8 || password.length > 200) return { ok: false, status: 400, error: "Use a password of at least 8 characters." };
  if (password.toLowerCase() === username || password.toLowerCase() === email) {
    return { ok: false, status: 400, error: "Pick a password that isn't your username or email." };
  }
  const user: UserRecord = {
    id: crypto.randomUUID(),
    username: username || null,
    email: email || null,
    passwordHash: await hashPassword(password),
    birthdate: age.birthdate,
    ageAtSignup: age.age ?? 13,
    createdAt: now.toISOString(),
    displayName,
    onboarding: null,
    onboardingDone: true,
    role: "parent",
    emailVerifiedAt: null,
    timezone: "America/Chicago",
  };
  const created = await store.createUser(user);
  if (created === "taken") return { ok: false, status: 409, error: "That username or email is already in use." };
  const token = newToken();
  await store.createSession({
    id: crypto.randomUUID(),
    userId: user.id,
    tokenHash: hashToken(token),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_MS).toISOString(),
    refinementPending: false,
  });
  return { ok: true, token, user };
}

export async function startSession(store: Store, user: UserRecord, now = new Date()): Promise<string> {
  const token = newToken();
  await store.createSession({
    id: crypto.randomUUID(),
    userId: user.id,
    tokenHash: hashToken(token),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_MS).toISOString(),
    refinementPending: user.role === "child" && user.onboardingDone,
  });
  return token;
}

export async function login(store: Store, body: Record<string, unknown>, now = new Date()): Promise<AuthOk | AuthNo> {
  if (BIRTHDAY_FIELDS.some((key) => Object.prototype.hasOwnProperty.call(body, key))) {
    return {
      ok: false,
      status: 400,
      code: "no_birthday",
      error: "Log in with your email and password. A birthday is only collected when you sign up.",
    };
  }
  const name = cleanLogin(body.login ?? body.email, 200);
  const pass = typeof body.password === "string" ? body.password : "";
  const user = name ? await store.findUserByLogin(name) : null;
  const hash = user?.passwordHash ?? await dummy();
  const match = await verifyPassword(pass, hash);
  if (!user || !match) return { ok: false, status: 401, error: "Email or password is incorrect." };
  const token = await startSession(store, user, now);
  return { ok: true, token, user };
}

export function publicAge(user: UserRecord, now = new Date()): number {
  return currentAge(user, now);
}

export async function updateAccount(store: Store, user: UserRecord, body: Record<string, unknown>): Promise<AuthOk | AuthNo> {
  const patch: { displayName?: string; email?: string; emailVerifiedAt?: string | null } = {};
  if (body.name !== undefined || body.displayName !== undefined) {
    const name = cleanName(body.name ?? body.displayName);
    if (!name) return { ok: false, status: 400, error: "Add your name." };
    patch.displayName = name;
  }
  if (body.email !== undefined) {
    const email = cleanLogin(body.email, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, status: 400, error: "That email doesn't look right." };
    const existing = await store.findUserByLogin(email);
    if (existing && existing.id !== user.id) return { ok: false, status: 409, error: "That email is already in use." };
    patch.email = email;
    if (email !== user.email) patch.emailVerifiedAt = null;
  }
  if (patch.displayName === undefined && patch.email === undefined) {
    return { ok: false, status: 400, error: "Add a name or an email to update." };
  }
  const saved = await store.updateAccount(user.id, patch);
  if (saved === "taken") return { ok: false, status: 409, error: "That email is already in use." };
  const next = await store.findUserById(user.id);
  if (!next) return { ok: false, status: 400, error: "That account is no longer available." };
  return { ok: true, token: "", user: next };
}

export async function changePassword(store: Store, user: UserRecord, currentPassword: unknown, nextPassword: unknown): Promise<AuthNo | { ok: true }> {
  const current = typeof currentPassword === "string" ? currentPassword : "";
  const next = typeof nextPassword === "string" ? nextPassword : "";
  const match = await verifyPassword(current, user.passwordHash);
  if (!match) return { ok: false, status: 401, error: "The current password is incorrect." };
  if (next.length < 8 || next.length > 200) return { ok: false, status: 400, error: "Use a password of at least 8 characters." };
  if (next.toLowerCase() === (user.email ?? "") || next.toLowerCase() === (user.username ?? "")) {
    return { ok: false, status: 400, error: "Pick a password that isn't your username or email." };
  }
  await store.updatePassword(user.id, await hashPassword(next), user.emailVerifiedAt);
  return { ok: true };
}
