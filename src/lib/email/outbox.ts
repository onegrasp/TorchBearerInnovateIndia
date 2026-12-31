import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE } from "@/lib/site";
import { renderEmail } from "./templates";

const MAX_ATTEMPTS = 5;
let transport: Transporter | null = null;

export function emailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) || !!(process.env.NODE_ENV !== "production" && process.env.SMTP_HOST);
}

function mailer() {
  const port = Number(process.env.SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 10_000, socketTimeout: 20_000,
  });
  return transport;
}

/** Sends whatever is waiting in message_outbox. Without SMTP settings, messages simply stay queued. */
export async function processOutbox(limit = 20) {
  if (!emailConfigured()) return { sent: 0, failed: 0 };
  const db = createAdminClient();
  const { data: rows, error } = await db.rpc("claim_outbox", { _limit: limit });
  if (error) { console.error("email queue could not be read:", error.message); return { sent: 0, failed: 0 }; }
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const from = process.env.SMTP_FROM || `${SITE.name} <${process.env.SMTP_USER || SITE.email}>`;
  let sent = 0, failed = 0;
  for (const row of (rows ?? []) as { id: string; to_address: string; template: string; data: Record<string, unknown>; attempts: number }[]) {
    const mail = renderEmail(row.template, row.data, appUrl);
    if (!mail) {
      await db.from("message_outbox").update({ status: "skipped", last_error: "unknown template" }).eq("id", row.id);
      continue;
    }
    try {
      await mailer().sendMail({ from, to: row.to_address, ...mail });
      await db.from("message_outbox").update({ status: "sent", sent_at: new Date().toISOString(), last_error: null }).eq("id", row.id);
      sent++;
    } catch (e) {
      // Back off 5, 10, 20, 40 minutes, then give up.
      const next = new Date(Date.now() + 5 * 60_000 * 2 ** (row.attempts - 1)).toISOString();
      await db.from("message_outbox").update({ status: row.attempts >= MAX_ATTEMPTS ? "failed" : "queued", next_attempt_at: next, last_error: String(e).slice(0, 500) }).eq("id", row.id);
      console.error("email send failed", row.template, String(e));
      failed++;
    }
  }
  return { sent, failed };
}
