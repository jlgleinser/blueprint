import { shouldSend } from "../../src/domain/family";
import { appUrl, issueToken, sendEmail } from "../../src/server/email";
import { getStore } from "../../src/server/store";
import { summarize } from "../../src/domain/tasks";

export default async function handler(): Promise<Response> {
  const store = await getStore();
  const now = new Date();
  const rows = await store.listAccountability();
  let sent = 0;
  for (const row of rows) {
    const child = await store.findUserById(row.childId);
    if (!child?.email || !child.emailVerifiedAt) continue;
    for (const kind of ["daily", "weekly"] as const) {
      if (!shouldSend(row, kind, now)) continue;
      const tasks = await store.listTasks(child.id);
      const completions = await store.listCompletions(child.id);
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: row.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
      const dash = summarize(tasks, completions.map((item) => ({ taskId: item.taskId, periodKey: item.periodKey })), today);
      const list = (kind === "daily" ? dash.today : dash.week).slice(0, 6).map((item) => `- ${item.task.title}`).join("\n");
      const token = await issueToken(store, child.id, "login", 48);
      const pause = await issueToken(store, child.id, "pause", 168);
      await sendEmail(store, {
        userId: child.id,
        to: child.email,
        kind: `accountability-${kind}`,
        subject: kind === "daily" ? "Today on your blueprint" : "This week on your blueprint",
        text: `Hi ${child.displayName || "there"},\n\n${kind === "daily" ? "Today" : "This week"}:\n${list || "- Nothing new is due. Keep the streak."}\n\nProgress: ${dash.progress.done} of ${dash.progress.total} plan items done.\n\nOpen your plan: ${appUrl()}/go?token=${token}\nPause reminders: ${appUrl()}/pause?token=${pause}`,
      });
      if (kind === "daily") row.lastDailyOn = today;
      if (kind === "weekly") row.lastWeeklyOn = today;
      sent += 1;
    }
    await store.saveAccountability(row);
  }
  return Response.json({ ok: true, sent });
}

export const config = { schedule: "0 * * * *" };
