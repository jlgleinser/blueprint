import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brandFor } from "../src/domain/audience";
import { headerActions, PRODUCT_NAME } from "../src/domain/brand";

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules" || name === "dist" || name === ".git") return [];
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("product name", () => {
  it("uses Blueprint for a Life for both maps", () => {
    expect(PRODUCT_NAME).toBe("Blueprint for a Life");
    expect(brandFor(false)).toBe(PRODUCT_NAME);
    expect(brandFor(true)).toBe(PRODUCT_NAME);
  });

  it("shows a profile control when someone is signed in, and log in when they are not", () => {
    expect(headerActions(true)).toBe("profile");
    expect(headerActions(false)).toBe("auth");
  });

  it("does not leave the old product name in the app, docs, or email example", () => {
    const roots = ["src", "content", "README.md", "index.html", ".env.example"];
    const hits: string[] = [];
    for (const root of roots) {
      const paths = statSync(root).isDirectory() ? filesUnder(root) : [root];
      for (const path of paths) {
        if (!/\.(ts|tsx|md|html|example)$/.test(path)) continue;
        if (path.endsWith("src/domain/audience.ts")) continue;
        const text = readFileSync(path, "utf8");
        if (/blueprint for a man/i.test(text)) hits.push(path);
      }
    }
    expect(hits).toEqual([]);
  });
});