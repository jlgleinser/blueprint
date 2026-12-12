import { describe, expect, it } from "vitest";
import { ABILITIES, INTERESTS } from "../src/domain/profile";
import { enjoyChips, splitEnjoyment } from "../src/domain/enjoy";

describe("enjoy chips", () => {
  it("collapses duplicate interest and ability wording into one list", () => {
    const chips = enjoyChips();
    const labels = chips.map((chip) => chip.label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels).toContain("Sports and moving");
    expect(labels).not.toContain("Sports or staying active");
    expect(labels).toContain("Building and fixing");
    expect(labels).not.toContain("Working with my hands");
    expect(labels.filter((label) => /outdoor/i.test(label))).toHaveLength(1);
    expect(chips.find((chip) => chip.key === "sports")).toMatchObject({ interestId: "sports", abilityId: "sports" });
    expect(chips.find((chip) => chip.key === "building")).toMatchObject({ interestId: "building", abilityId: "hands" });
  });

  it("covers every catalog id once and splits a selection back into the stored fields", () => {
    const chips = enjoyChips();
    const interestIds = chips.flatMap((chip) => chip.interestId ? [chip.interestId] : []);
    const abilityIds = chips.flatMap((chip) => chip.abilityId ? [chip.abilityId] : []);
    expect(new Set(interestIds)).toEqual(new Set(INTERESTS.map((item) => item.id)));
    expect(new Set(abilityIds)).toEqual(new Set(ABILITIES.map((item) => item.id)));
    expect(interestIds).toHaveLength(new Set(interestIds).size);
    expect(abilityIds).toHaveLength(new Set(abilityIds).size);
    expect(splitEnjoyment(["sports", "building", "tech"])).toEqual({
      interests: ["sports", "building", "tech"],
      abilities: ["sports", "hands"],
    });
  });
});