import type { ResolvedRow } from "./plan";

export type TaskKind = "goal" | "benchmark" | "monthly" | "weekly" | "daily";

export interface TaskDraft {
  sourceKey: string;
  kind: TaskKind;
  category: string;
  title: string;
  detail: string;
  dueOn: string | null;
  quarter: number | null;
  month: number | null;
}

export interface TrackedTask extends TaskDraft {
  id: string;
  active: boolean;
  sortOrder: number;
}

export interface Completion {
  taskId: string;
  periodKey: string;
}

export interface TaskItem {
  task: TrackedTask;
  completed: boolean;
  periodKey: string;
  overdue: boolean;
}

export interface Dashboard {
  today: TaskItem[];
  week: TaskItem[];
  remaining: TaskItem[];
  progress: { done: number; total: number };
  routinesToday: { done: number; total: number };
  routinesWeek: { done: number; total: number };
}

const QUARTER_DUE = ["2027-03-31", "2027-06-30", "2027-09-30", "2027-12-31"];

export function lastDayOfMonth(year: number, month: number): string {
  const date = new Date(Date.UTC(year, month, 0));
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, (day ?? 1) + days));
  return date.toISOString().slice(0, 10);
}

export function mondayOf(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
  const weekday = date.getUTCDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

export function periodKeyFor(kind: TaskKind, today: string): string {
  if (kind === "weekly") return `week:${mondayOf(today)}`;
  if (kind === "daily") return `day:${today}`;
  return "";
}

export function draftsFromRows(rows: ResolvedRow[]): TaskDraft[] {
  const drafts: TaskDraft[] = [];
  let order = 0;
  const push = (draft: Omit<TaskDraft, never>) => {
    drafts.push(draft);
    order += 1;
    return order;
  };
  for (const row of rows) {
    if (!row.goalIncluded) continue;
    push({
      sourceKey: `goal:${row.goal.id}`,
      kind: "goal",
      category: row.pillarLabel,
      title: row.goal.title,
      detail: row.goal.why,
      dueOn: "2027-12-31",
      quarter: null,
      month: null,
    });
    row.benchmarks.forEach((line, quarter) => {
      if (!line.included) return;
      push({
        sourceKey: line.key,
        kind: "benchmark",
        category: row.pillarLabel,
        title: line.text,
        detail: `${row.goal.title} · ${line.tag ?? `Q${quarter + 1}`}`,
        dueOn: QUARTER_DUE[quarter] ?? "2027-12-31",
        quarter,
        month: null,
      });
    });
    row.months.forEach((line, month) => {
      if (!line.included) return;
      push({
        sourceKey: line.key,
        kind: "monthly",
        category: row.pillarLabel,
        title: line.text,
        detail: row.goal.title,
        dueOn: lastDayOfMonth(2027, month + 1),
        quarter: Math.floor(month / 3),
        month: month + 1,
      });
    });
    for (const line of row.weekly) {
      if (!line.included) continue;
      push({
        sourceKey: line.key,
        kind: "weekly",
        category: row.pillarLabel,
        title: line.text,
        detail: row.goal.title,
        dueOn: null,
        quarter: null,
        month: null,
      });
    }
    for (const line of row.daily) {
      if (!line.included) continue;
      push({
        sourceKey: line.key,
        kind: "daily",
        category: row.pillarLabel,
        title: line.text,
        detail: row.goal.title,
        dueOn: null,
        quarter: null,
        month: null,
      });
    }
  }
  void push;
  return drafts;
}

function done(completions: Completion[], taskId: string, periodKey: string): boolean {
  return completions.some((item) => item.taskId === taskId && item.periodKey === periodKey);
}

export function summarize(tasks: TrackedTask[], completions: Completion[], today: string): Dashboard {
  const active = tasks.filter((task) => task.active);
  const weekStart = mondayOf(today);
  const weekEnd = addDays(weekStart, 6);
  const oneShots = active.filter((task) => task.kind !== "weekly" && task.kind !== "daily");
  const progress = {
    done: oneShots.filter((task) => done(completions, task.id, "")).length,
    total: oneShots.length,
  };
  const dailies = active.filter((task) => task.kind === "daily");
  const weeklies = active.filter((task) => task.kind === "weekly");
  const routinesToday = {
    done: dailies.filter((task) => done(completions, task.id, periodKeyFor("daily", today))).length,
    total: dailies.length,
  };
  const routinesWeek = {
    done: weeklies.filter((task) => done(completions, task.id, periodKeyFor("weekly", today))).length,
    total: weeklies.length,
  };
  const item = (task: TrackedTask, periodKey: string, overdue: boolean): TaskItem => ({
    task,
    completed: done(completions, task.id, periodKey),
    periodKey,
    overdue,
  });
  const todayItems: TaskItem[] = [
    ...dailies.map((task) => item(task, periodKeyFor("daily", today), false)),
    ...oneShots.filter((task) => task.dueOn === today).map((task) => item(task, "", false)),
  ];
  const weekItems: TaskItem[] = [
    ...weeklies.map((task) => item(task, periodKeyFor("weekly", today), false)),
    ...oneShots
      .filter((task) => task.dueOn && task.dueOn >= weekStart && task.dueOn <= weekEnd && task.dueOn !== today)
      .map((task) => item(task, "", false)),
  ];
  const shown = new Set([...todayItems, ...weekItems].map((entry) => entry.task.id));
  const remaining = oneShots
    .filter((task) => !shown.has(task.id) && !done(completions, task.id, ""))
    .map((task) => item(task, "", Boolean(task.dueOn && task.dueOn < today)))
    .sort((a, b) => (a.task.dueOn ?? "").localeCompare(b.task.dueOn ?? ""));
  return { today: todayItems, week: weekItems, remaining, progress, routinesToday, routinesWeek };
}
