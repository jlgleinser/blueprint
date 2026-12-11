/** Parent-entered and child-confirmed gender values that select the young women's map. */
export const FEMALE_GENDERS = ["young-woman", "girl", "female", "woman"] as const;

export function isFemaleGender(gender: string | null | undefined): boolean {
  if (!gender) return false;
  return (FEMALE_GENDERS as readonly string[]).includes(gender.trim().toLowerCase());
}
