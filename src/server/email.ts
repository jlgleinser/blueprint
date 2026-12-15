import { hashToken, newToken } from "./auth-service";
import type { MailRecord, Store, TokenRecord } from "./store";

export interface Outbound {
  to: string;
  subject: string;
  text: string;
  kind: string;
  userId: string;
}

export async function sendEmail(store: Store, message: Outbound): Promise<"dry_run" | "sent" | "failed"> {
  const key = process.env.RESEND_API_KEY || process.env.EMAIL_API_KEY || "";
  const from = process.env.EMAIL_FROM || "Blueprint for a Life <noreply@example.com>";
  let status: MailRecord["status"] = "dry_run";
  if (key && process.env.EMAIL_PROVIDER !== "log") {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text }),
      });
      status = response.ok ? "sent" : "failed";
    } catch {
      status = "failed";
    }
  }
  await store.addMail({
    id: crypto.randomUUID(),
    userId: message.userId,
    kind: message.kind,
    to: message.to,
    subject: message.subject,
    body: message.text,
    status,
    createdAt: new Date().toISOString(),
  });
  return status;
}

export async function issueToken(store: Store, userId: string, purpose: TokenRecord["purpose"], hours: number): Promise<string> {
  const token = newToken();
  const now = new Date();
  await store.createToken({
    id: crypto.randomUUID(),
    userId,
    purpose,
    tokenHash: hashToken(token),
    expiresAt: new Date(now.getTime() + hours * 3600 * 1000).toISOString(),
    usedAt: null,
    createdAt: now.toISOString(),
  });
  return token;
}

export function appUrl(): string {
  return (process.env.APP_URL || "http://localhost:8888").replace(/\/$/, "");
}
