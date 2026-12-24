import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Handles email confirmation and password-recovery links from Supabase Auth. */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const token_hash = sp.get("token_hash");
  const type = sp.get("type") as EmailOtpType | null;
  const code = sp.get("code");
  const nextParam = sp.get("next") ?? "/dashboard";
  const next = /^\/(?![/\\])/.test(nextParam) ? nextParam : "/dashboard";
  const supabase = await createClient();
  let ok = false;
  if (token_hash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  // A relative redirect: behind the host's proxy, request.url is the internal 0.0.0.0:3000 address.
  redirect(ok ? next : "/login?error=link");
}
