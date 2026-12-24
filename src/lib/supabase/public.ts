import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Anonymous client for public pages (no cookies, RLS as `anon`). */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
}
