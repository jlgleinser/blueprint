export interface AgeInput {
  birthdate?: string | null;
  age?: number | null;
}

export interface AgeDecision {
  ok: boolean;
  age: number | null;
  birthdate: string | null;
  reason?: string;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function calendarAge(birthdate: string, now: Date): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthdate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null;
  const onYear = now.getUTCFullYear();
  const onMonth = now.getUTCMonth() + 1;
  const onDay = now.getUTCDate();
  let age = onYear - year;
  if (onMonth < month || (onMonth === month && onDay < day)) age -= 1;
  return age;
}

export function decideAge(input: AgeInput, now = new Date()): AgeDecision {
  const birthdate = typeof input.birthdate === "string" ? input.birthdate.trim() : "";
  if (birthdate) {
    const age = calendarAge(birthdate, now);
    if (age === null) return { ok: false, age: null, birthdate: null, reason: "Enter a real date of birth." };
    if (age < 0 || age > 120) return { ok: false, age, birthdate: null, reason: "That date of birth doesn't look right." };
    if (age < 13) return { ok: false, age, birthdate: null, reason: "underage" };
    return { ok: true, age, birthdate };
  }
  if (typeof input.age === "number" && Number.isInteger(input.age)) {
    if (input.age < 0 || input.age > 120) return { ok: false, age: null, birthdate: null, reason: "Enter your real age." };
    if (input.age < 13) return { ok: false, age: input.age, birthdate: null, reason: "underage" };
    return { ok: true, age: input.age, birthdate: null };
  }
  return { ok: false, age: null, birthdate: null, reason: "Add your date of birth or your age. You need to be 13 or older." };
}

export function currentAge(user: { birthdate: string | null; ageAtSignup: number; createdAt: string }, now = new Date()): number {
  if (user.birthdate) return calendarAge(user.birthdate, now) ?? user.ageAtSignup;
  const start = new Date(user.createdAt);
  if (Number.isNaN(start.getTime())) return user.ageAtSignup;
  let years = now.getUTCFullYear() - start.getUTCFullYear();
  const monthDelta = now.getUTCMonth() - start.getUTCMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getUTCDate() < start.getUTCDate())) years -= 1;
  return user.ageAtSignup + Math.max(0, years);
}

export function utcDate(now = new Date()): string {
  return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
}
