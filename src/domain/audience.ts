import { PRODUCT_NAME } from "./brand";
import { CAREERS, PILLARS, PLAN_GOALS, QUESTIONS, SECTIONS, STATS, TENSIONS, type Pillar } from "./library";
import { isFemaleGender } from "./gender";
import type { Profile } from "./profile";

/** Words that address a girl as a boy, or name the men's map, in teen-facing copy. */
export const MALE_ADDRESS = /\b(man|men|boy|boys|his|him|he|himself|brotherhood|father|fathers|grandfather|grandpa|dad|dads)\b/gi;

export function maleAddressHits(text: string): string[] {
  return text.match(MALE_ADDRESS) ?? [];
}

export function isGirlProfile(profile: Profile | null | undefined): boolean {
  return isFemaleGender(profile?.gender);
}

const SPECIFIC: [RegExp, string][] = [
  [/Blueprint For a Man/g, PRODUCT_NAME],
  [/BLUEPRINT FOR A MAN/g, PRODUCT_NAME.toUpperCase()],
  [/Friendships & Brotherhood/g, "Friendships & Sisterhood"],
  [/See your man/g, "See your character"],
  [/Your Man/g, "Your character"],
  [/become that man/g, "become that woman"],
  [/become him\b/g, "become her"],
  [/band of brothers/gi, "band of sisters"],
  [/Real brotherhood/g, "Real sisterhood"],
  [/brotherhood/gi, "sisterhood"],
  [/Mom and Dad/g, "your parents"],
  [/the kind of husband and dad you'll be/g, "the kind of wife and mother you want to be"],
  [/Future husbands and dads start practicing now/g, "A home of your own starts with practice now"],
  [/Learn 12 skills a man should know at home/g, "Learn 12 skills for a home of your own"],
  [/Shadow 4 men at work/g, "Shadow 4 women at work"],
  [/Ask each man how he got started/g, "Ask each woman how she got started"],
  [/thank-you note to each man/g, "thank-you note to each woman"],
  [/biography of a great man/g, "biography of a woman you admire"],
  [/best men who ever lived/g, "best people who ever lived"],
  [/story of a brave man/g, "story of a brave woman"],
  [/Talk with a tradesman/g, "Talk with a tradesperson"],
  [/tradesman/g, "tradesperson"],
];

/** Rewrite teen-facing copy for a girl. Men's copy is returned unchanged. */
export function presentText(text: string, girl: boolean): string {
  if (!girl || !text) return text;
  let next = text;
  for (const [pattern, replacement] of SPECIFIC) next = next.replace(pattern, replacement);
  next = next
    .replace(/\bhimself\b/g, "herself")
    .replace(/\bHimself\b/g, "Herself")
    .replace(/\bhusbands\b/g, "wives")
    .replace(/\bHusbands\b/g, "Wives")
    .replace(/\bhusband\b/g, "wife")
    .replace(/\bHusband\b/g, "Wife")
    .replace(/\bfathers\b/g, "mothers")
    .replace(/\bFathers\b/g, "Mothers")
    .replace(/\bfather\b/g, "mother")
    .replace(/\bFather\b/g, "Mother")
    .replace(/\bgrandfathers\b/g, "grandmothers")
    .replace(/\bgrandfather\b/g, "grandmother")
    .replace(/\bGrandfather\b/g, "Grandmother")
    .replace(/\bdads\b/g, "moms")
    .replace(/\bDads\b/g, "Moms")
    .replace(/\bdad\b/g, "mom")
    .replace(/\bDad\b/g, "Mom")
    .replace(/\bboys\b/g, "girls")
    .replace(/\bBoys\b/g, "Girls")
    .replace(/\bboy\b/g, "girl")
    .replace(/\bBoy\b/g, "Girl")
    .replace(/\bmen\b/g, "women")
    .replace(/\bMen\b/g, "Women")
    .replace(/\bman\b/g, "woman")
    .replace(/\bMan\b/g, "Woman")
    .replace(/\bhis\b/g, "her")
    .replace(/\bHis\b/g, "Her")
    .replace(/\bhim\b/g, "her")
    .replace(/\bHim\b/g, "Her")
    .replace(/\bhe\b/g, "she")
    .replace(/\bHe\b/g, "She");
  return next;
}

export function pillarLabel(id: Pillar, girl: boolean): string {
  const label = PILLARS.find((pillar) => pillar.id === id)?.label ?? id;
  return presentText(label, girl);
}

export function brandFor(_girl: boolean): string {
  return PRODUCT_NAME;
}

/** Every library string the builder can show a teen, after audience rewrite. */
export function libraryLinesFor(girl: boolean): string[] {
  const lines: string[] = [...SECTIONS];
  for (const stat of STATS) lines.push(stat.why, stat.quest);
  for (const question of QUESTIONS) {
    lines.push(question.prompt);
    for (const option of question.options) lines.push(option.text, option.note);
  }
  for (const tension of TENSIONS) lines.push(tension.label, tension.balance);
  for (const goal of PLAN_GOALS) {
    lines.push(goal.title, goal.why, ...goal.bench.flat(), ...goal.months.flat(), ...goal.weekly, ...goal.daily);
  }
  for (const pillar of PILLARS) lines.push(pillar.label);
  for (const career of CAREERS) lines.push(career.name, career.blurb, career.route);
  return lines.map((line) => presentText(line, girl));
}
