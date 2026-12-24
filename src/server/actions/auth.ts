"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { registrationSchema, type RegistrationInput } from "@/lib/validation/registration";
import { rateLimit } from "@/lib/rate-limit";
import { homeFor, getViewer } from "@/lib/auth";

export type ActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
  needsEmailConfirmation?: boolean;
};

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "local";
}

function flattenErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function registerAccount(input: RegistrationInput): Promise<ActionResult> {
  const limited = rateLimit(`register:${await clientIp()}`, 8, 10 * 60 * 1000);
  if (!limited.ok) return { ok: false, message: `Too many attempts. Try again in ${limited.retryInSeconds} seconds.` };

  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: flattenErrors(parsed.error) };
  }
  const { audience, account, details } = parsed.data;

  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email: account.email,
    password: account.password,
    options: { emailRedirectTo: `${appUrl}/auth/confirm`, data: { full_name: account.full_name, audience } },
  });
  if (error) {
    if (/already registered|already exists/i.test(error.message)) {
      return { ok: false, message: "An account with this email already exists. Log in instead.", fieldErrors: { "account.email": "This email is already registered" } };
    }
    return { ok: false, message: error.message };
  }
  const user = data.user;
  if (!user || (user.identities && user.identities.length === 0)) {
    return { ok: false, message: "An account with this email already exists. Log in instead.", fieldErrors: { "account.email": "This email is already registered" } };
  }

  const admin = createAdminClient();
  const payload: Record<string, unknown> = { full_name: account.full_name, email: account.email, mobile: account.mobile, ...details };
  const { error: regError } = await admin.rpc("complete_registration", { _user_id: user.id, _audience: audience, _payload: payload });
  if (regError) {
    await admin.auth.admin.deleteUser(user.id);
    await supabase.auth.signOut();
    return { ok: false, message: "We couldn't finish creating your account. Please try again." };
  }

  if (!data.session) {
    return { ok: true, needsEmailConfirmation: true, message: `We've sent a confirmation link to ${account.email}. Open it to finish signing in.` };
  }
  return { ok: true, redirectTo: `/dashboard/${audience}?welcome=1` };
}

const loginSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address"), password: z.string().min(1, "Enter your password") });

export async function login(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const limited = rateLimit(`login:${await clientIp()}`, 10, 5 * 60 * 1000);
  if (!limited.ok) return { ok: false, message: `Too many attempts. Try again in ${limited.retryInSeconds} seconds.` };
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, fieldErrors: flattenErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: "That email and password don't match an account." };
  const next = String(formData.get("next") ?? "");
  const viewer = await getViewer();
  if (!viewer) {
    // Signed in but no profile row: redirecting would bounce back here with no explanation.
    await supabase.auth.signOut();
    return { ok: false, message: "Your password is correct, but this account isn't fully set up. Please contact support." };
  }
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : null;
  redirect(safeNext ?? homeFor(viewer));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const limited = rateLimit(`reset:${await clientIp()}`, 5, 10 * 60 * 1000);
  if (!limited.ok) return { ok: false, message: `Too many attempts. Try again in ${limited.retryInSeconds} seconds.` };
  const email = z.string().trim().email().safeParse(formData.get("email"));
  if (!email.success) return { ok: false, fieldErrors: { email: "Enter a valid email address" } };
  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: `${appUrl}/auth/confirm?next=/reset-password` });
  return { ok: true, message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const pw = z.string().min(8, "Use at least 8 characters").safeParse(formData.get("password"));
  if (!pw.success) return { ok: false, fieldErrors: { password: pw.error.issues[0].message } };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: pw.data });
  if (error) return { ok: false, message: error.message };
  redirect("/dashboard");
}
