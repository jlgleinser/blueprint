import { describe, expect, it } from "vitest";
import { handle } from "../src/server/handle";
import { decideAge } from "../src/server/age";
import { hashPassword, verifyPassword } from "../src/server/passwords";
import { createMemoryStore } from "../src/server/store";

const NOW = new Date("2026-12-10T15:00:00Z");

function post(path: string, body: unknown, cookie = ""): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  return new Request(`http://localhost${path}`, { method: "POST", headers, body: JSON.stringify(body) });
}

describe("age gate", () => {
  it("treats a 13th birthday as old enough and the day before as not", () => {
    expect(decideAge({ birthdate: "2013-12-10" }, NOW)).toMatchObject({ ok: true, age: 13 });
    expect(decideAge({ birthdate: "2013-12-11" }, NOW)).toMatchObject({ ok: false, reason: "underage" });
    expect(decideAge({ age: 13 }, NOW).ok).toBe(true);
    expect(decideAge({ age: 12 }, NOW).ok).toBe(false);
    expect(decideAge({ age: 12.5 }, NOW).ok).toBe(false);
  });
});

describe("auth", () => {
  it("hashes passwords and rejects a wrong one", async () => {
    const hash = await hashPassword("correct-horse");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct-horse", hash)).toBe(true);
    expect(await verifyPassword("wrong-horse", hash)).toBe(false);
  });

  it("stores nothing and sets no cookie when the signup is under 13", async () => {
    const store = createMemoryStore();
    const tooYoung = `${new Date().getUTCFullYear() - 10}-01-15`;
    const response = await handle(post("/api/auth/signup", {
      username: "younger",
      password: "longpassword",
      birthdate: tooYoung,
    }), store);
    expect(response.status).toBe(403);
    const body = await response.json() as { code?: string };
    expect(body.code).toBe("underage");
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(await store.findUserByLogin("younger")).toBeNull();
  });

  it("refuses a direct signup under 18 and stores nothing", async () => {
    const store = createMemoryStore();
    const created = await handle(post("/api/auth/signup", {
      email: "Sam@Example.com",
      password: "longpassword",
      age: 13,
    }), store);
    expect(created.status).toBe(403);
    expect(((await created.json()) as { code?: string }).code).toBe("needs_parent");
    expect(await store.findUserByLogin("sam@example.com")).toBeNull();
  });

  it("creates a parent session at 18 or older and rejects a bad password", async () => {
    const store = createMemoryStore();
    const created = await handle(post("/api/auth/signup", {
      email: "Sam@Example.com",
      password: "longpassword",
      age: 40,
    }), store);
    expect(created.status).toBe(201);
    const cookie = created.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie.toLowerCase()).not.toContain("secure");
    const user = await store.findUserByLogin("sam@example.com");
    expect(user?.role).toBe("parent");
    expect(user?.ageAtSignup).toBe(40);
    expect(user?.birthdate).toBeNull();
    const bad = await handle(post("/api/auth/login", { login: "sam@example.com", password: "nope-nope" }), store);
    expect(bad.status).toBe(401);
    const good = await handle(post("/api/auth/login", { login: "sam@example.com", password: "longpassword" }), store);
    expect(good.status).toBe(200);
    const me = await handle(new Request("http://localhost/api/state", { headers: { cookie: cookie.split(";")[0] ?? "" } }), store);
    expect(me.status).toBe(200);
    const state = await me.json() as { user: { email: string; age: number } };
    expect(state.user.email).toBe("sam@example.com");
    expect(state.user.age).toBeGreaterThanOrEqual(13);
  });
});
