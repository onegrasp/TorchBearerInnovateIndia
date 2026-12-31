"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { flushEmailSoon } from "@/lib/email/flush";
import { SITE } from "@/lib/site";
import { revalidatePath } from "next/cache";

type R = { ok: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  topic: z.enum(["general", "investors", "institutions", "ygic", "programme", "payments"]),
  subject: z.string().trim().min(3, "Add a subject").max(160),
  body: z.string().trim().min(10, "Tell us a little more").max(4000),
});

async function notifySupport(t: { name: string; email: string; topic: string; subject: string; body: string }) {
  await createAdminClient().from("message_outbox").insert({ channel: "email", to_address: process.env.SUPPORT_EMAIL || SITE.email, template: "support_ticket", data: t });
  flushEmailSoon();
}

export async function submitContact(_prev: R, fd: FormData): Promise<R> {
  if (fd.get("website")) return { ok: true }; // honeypot
  const ip = (await headers()).get("x-forwarded-for") ?? "local";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000).ok) return { ok: false, message: "Too many messages. Please try again later." };
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    parsed.error.issues.forEach((i) => { fe[String(i.path[0])] ??= i.message; });
    return { ok: false, fieldErrors: fe };
  }
  const viewer = await getViewer();
  const { error } = await createAdminClient().from("support_tickets").insert({ ...parsed.data, user_id: viewer?.id ?? null });
  if (error) return { ok: false, message: "We couldn't send that. Please try again." };
  await notifySupport(parsed.data);
  return { ok: true };
}

export async function createSupportTicket(_prev: R, fd: FormData): Promise<R> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, message: "Please log in." };
  const subject = String(fd.get("subject") ?? "").trim();
  const body = String(fd.get("body") ?? "").trim();
  if (subject.length < 3 || body.length < 10) return { ok: false, message: "Add a subject and a few words about the problem." };
  const supabase = await createClient();
  const { error } = await supabase.from("support_tickets").insert({ user_id: viewer.id, name: viewer.fullName, email: viewer.email, subject, body, topic: String(fd.get("topic") ?? "general") });
  if (error) return { ok: false, message: error.message };
  await notifySupport({ name: viewer.fullName, email: viewer.email, topic: String(fd.get("topic") ?? "general"), subject, body });
  revalidatePath("/dashboard/support");
  return { ok: true };
}
