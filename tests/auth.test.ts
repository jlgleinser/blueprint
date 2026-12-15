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
    const withBirthday = await handle(post("/api/auth/login", { login: "sam@example.com", password: "longpassword", birthdate: "1984-01-02" }), store);
    expect(withBirthday.status).toBe(400);
    expect(((await withBirthday.json()) as { code?: string }).code).toBe("no_birthday");
    expect(withBirthday.headers.get("set-cookie")).toBeNull();
    const withAge = await handle(post("/api/auth/login", { email: "sam@example.com", password: "longpassword", age: 40 }), store);
    expect(withAge.status).toBe(400);
    const good = await handle(post("/api/auth/login", { login: "sam@example.com", password: "longpassword" }), store);
    expect(good.status).toBe(200);
    const me = await handle(new Request("http://localhost/api/state", { headers: { cookie: cookie.split(";")[0] ?? "" } }), store);
    expect(me.status).toBe(200);
    const state = await me.json() as { user: { email: string; age: number } };
    expect(state.user.email).toBe("sam@example.com");
    expect(state.user.age).toBeGreaterThanOrEqual(13);
  });

  it("requires a birthday or age at signup and still refuses anyone under 18", async () => {
    const store = createMemoryStore();
    const missing = await handle(post("/api/auth/signup", {
      name: "Pat Parent",
      email: "pat@example.com",
      password: "longpassword",
    }), store);
    expect(missing.status).toBe(400);
    expect(await store.findUserByLogin("pat@example.com")).toBeNull();

    const tooYoung = await handle(post("/api/auth/signup", {
      name: "Teen Alone",
      email: "teen@example.com",
      password: "longpassword",
      birthdate: yearsAgo(17),
    }), store);
    expect(tooYoung.status).toBe(403);
    expect(((await tooYoung.json()) as { code?: string }).code).toBe("needs_parent");
    expect(await store.findUserByLogin("teen@example.com")).toBeNull();

    const parent = await handle(post("/api/auth/signup", {
      name: "Pat Parent",
      email: "pat@example.com",
      password: "longpassword",
      birthdate: yearsAgo(18),
    }), store);
    expect(parent.status).toBe(201);
    const user = await store.findUserByLogin("pat@example.com");
    expect(user?.role).toBe("parent");
    expect(user?.displayName).toBe("Pat Parent");
    expect(user?.ageAtSignup).toBeGreaterThanOrEqual(18);
    expect(user?.birthdate).toBe(yearsAgo(18));
  });

  it("updates a signed-in profile and password without asking for a birthday", async () => {
    const store = createMemoryStore();
    const created = await handle(post("/api/auth/signup", {
      name: "Pat Parent",
      email: "pat@example.com",
      password: "longpassword",
      birthdate: yearsAgo(40),
    }), store);
    const cookie = created.headers.get("set-cookie")?.split(";")[0] ?? "";
    const renamed = await handle(post("/api/account", { name: "Patricia Parent", email: "pat.parent@example.com" }, cookie), store);
    expect(renamed.status).toBe(200);
    const user = await store.findUserByLogin("pat.parent@example.com");
    expect(user?.displayName).toBe("Patricia Parent");
    expect(await store.findUserByLogin("pat@example.com")).toBeNull();
    const wrong = await handle(post("/api/account/password", { currentPassword: "nope-nope", password: "another-long" }, cookie), store);
    expect(wrong.status).toBe(401);
    const changed = await handle(post("/api/account/password", { currentPassword: "longpassword", password: "another-long" }, cookie), store);
    expect(changed.status).toBe(200);
    expect((await handle(post("/api/auth/login", { login: "pat.parent@example.com", password: "longpassword" }), store)).status).toBe(401);
    expect((await handle(post("/api/auth/login", { login: "pat.parent@example.com", password: "another-long" }), store)).status).toBe(200);
    expect((await handle(post("/api/auth/login", { login: "pat.parent@example.com", password: "another-long", birthdate: "1980-01-01" }), store)).status).toBe(400);
  });
});

function yearsAgo(years: number): string {
  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear() - years, now.getUTCMonth(), now.getUTCDate()));
  const month = String(day.getUTCMonth() + 1).padStart(2, "0");
  const date = String(day.getUTCDate()).padStart(2, "0");
  return `${day.getUTCFullYear()}-${month}-${date}`;
}
