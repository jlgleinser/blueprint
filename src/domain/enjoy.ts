import { ABILITIES, INTERESTS } from "./profile";

export interface EnjoyChip {
  key: string;
  label: string;
  interestId?: string;
  abilityId?: string;
}

/** Ability ids that repeat an interest in different words. */
const ABILITY_FOR_INTEREST: Record<string, string> = {
  building: "hands",
  helping: "people",
};

/**
 * One chip list for "what does this child enjoy?"
 * Overlapping interest and ability rows collapse to a single chip.
 */
export function enjoyChips(): EnjoyChip[] {
  const abilityIds = new Set<string>(ABILITIES.map((item) => item.id));
  const usedAbilities = new Set<string>();
  const chips: EnjoyChip[] = INTERESTS.map((interest) => {
    const paired = abilityIds.has(interest.id)
      ? interest.id
      : ABILITY_FOR_INTEREST[interest.id];
    const abilityId = paired && abilityIds.has(paired) ? paired : undefined;
    if (abilityId) usedAbilities.add(abilityId);
    return { key: interest.id, label: interest.label, interestId: interest.id, abilityId };
  });
  for (const ability of ABILITIES) {
    if (usedAbilities.has(ability.id)) continue;
    chips.push({ key: `ability:${ability.id}`, label: ability.label, abilityId: ability.id });
  }
  return chips;
}

export function splitEnjoyment(keys: string[]): { interests: string[]; abilities: string[] } {
  const chosen = new Set(keys);
  const interests: string[] = [];
  const abilities: string[] = [];
  for (const chip of enjoyChips()) {
    if (!chosen.has(chip.key)) continue;
    if (chip.interestId && !interests.includes(chip.interestId)) interests.push(chip.interestId);
    if (chip.abilityId && !abilities.includes(chip.abilityId)) abilities.push(chip.abilityId);
  }
  return { interests: interests.slice(0, 3), abilities: abilities.slice(0, 3) };
}
