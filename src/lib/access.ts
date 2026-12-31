import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import type { Audience } from "@/lib/validation/registration";

export type Month = { id: string; slug: string; name: string; starts_at: string; venue_name: string | null };

/** Monthly YGIC dates that can still be booked (fourth Saturday of each month). */
export async function getUpcomingMonths(): Promise<Month[]> {
  const now = new Date().toISOString();
  const { data } = await createPublicClient().from("events")
    .select("id, slug, name, starts_at, venue_name, registration_closes_at")
    .eq("event_type", "ygic_flagship").eq("status", "registration_open").gt("starts_at", now)
    .or(`registration_closes_at.is.null,registration_closes_at.gt.${now}`)
    .order("starts_at").limit(12);
  return (data ?? []) as Month[];
}

export async function getFee(audience: Audience) {
  const { data } = await createPublicClient().from("participation_fees")
    .select("audience, name, amount_paise, currency, tax_rate_bps, terms_version, payments_enabled").eq("audience", audience).maybeSingle();
  return data;
}

/** Has the signed-in member paid (or been enrolled by a paying institution)? */
export const hasAccess = cache(async () => {
  const { data, error } = await (await createClient()).rpc("my_access");
  // PGRST202: the fee migration isn't applied to this database yet. Don't lock members out meanwhile.
  if (error?.code === "PGRST202") return true;
  return data === true;
});
