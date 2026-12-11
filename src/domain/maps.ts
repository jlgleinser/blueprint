import { isFemaleGender } from "./gender";
import { CATS, DECS, GOALS, SRC, type Cat, type Dec, type Src } from "./lifemap";
import { WOMEN_CATS, WOMEN_GOALS, WOMEN_SRC, sharedWomenDecisions, womenDecisions } from "./lifemap-women";

export const MAP_IDS = ["young-men", "young-women"] as const;
export const MAP_CHOICES: { id: MapId; label: string }[] = [
  { id: "young-men", label: "Young Men" },
  { id: "young-women", label: "Young Women" },
];
export type MapId = (typeof MAP_IDS)[number];

export interface LifeMap {
  id: MapId;
  label: string;
  kicker: string;
  title: string;
  intro: string;
  categories: Cat[];
  decisions: Dec[];
  goals: Record<string, string[]>;
  sources: Record<string, Src>;
}

export function isMapId(value: unknown): value is MapId {
  return value === "young-men" || value === "young-women";
}

export function parseMapQuery(value: string | null | undefined): MapId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "young-women" || normalized === "women" || normalized === "girls") return "young-women";
  if (normalized === "young-men" || normalized === "men" || normalized === "boys") return "young-men";
  return null;
}

/** Missing, other, and any non-female gender stay on the young men's map. */
export function mapIdForGender(gender: string | null | undefined): MapId {
  return isFemaleGender(gender) ? "young-women" : "young-men";
}

/**
 * Parent override wins. Otherwise the child's confirmed gender wins over the
 * parent's enrollment gender. Female selects the women's map; everything else
 * selects the men's map.
 */
export function resolveMapId(input: {
  mapChoice?: string | null;
  childGender?: string | null;
  parentGender?: string | null;
}): MapId {
  if (isMapId(input.mapChoice)) return input.mapChoice;
  if (input.childGender) return mapIdForGender(input.childGender);
  return mapIdForGender(input.parentGender);
}

/** Existing rows: female enrollment -> young women; everyone else -> young men. */
export function migratedMapChoice(gender: string | null | undefined): MapId {
  return mapIdForGender(gender);
}

export function menLifeMap(): LifeMap {
  return {
    id: "young-men",
    label: "Young Men",
    kicker: "Life map",
    title: "Decisions from 13 to 40+",
    intro: "A public view. Sign in to see one child's plan on the map.",
    categories: CATS,
    decisions: DECS,
    goals: GOALS,
    sources: SRC,
  };
}

export function womenLifeMap(): LifeMap {
  return {
    id: "young-women",
    label: "Young Women",
    kicker: "Life Map for Young Women",
    title: "Decisions from 13 to 40+",
    intro: "A public view of the life map for young women. Sign in to see one child's plan on her map.",
    categories: WOMEN_CATS,
    decisions: womenDecisions(),
    goals: WOMEN_GOALS,
    sources: { ...SRC, ...WOMEN_SRC },
  };
}

export function getLifeMap(id: MapId): LifeMap {
  return id === "young-women" ? womenLifeMap() : menLifeMap();
}

export function decisionOnMap(map: LifeMap, id: string): Dec | undefined {
  return map.decisions.find((item) => item.id === id);
}

export { sharedWomenDecisions };
