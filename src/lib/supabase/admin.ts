import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client. Server-only: bypasses RLS. Use only for registration, payment
 * verification and webhooks, after validating input. Never import into client code.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
