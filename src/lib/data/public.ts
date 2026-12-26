import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type PackageComponent = { code: string; name: string; stated_value_paise: number; summary: string | null; includes: string[]; terms_note: string | null; sort: number };
export type ProgrammePackage = { id: string; name: string; fee_paise: number; total_stated_value_paise: number; currency: string; payments_enabled: boolean; terms_version: string; tax_rate_bps: number; package_components: PackageComponent[] };

export async function getActivePackage(): Promise<ProgrammePackage | null> {
  const { data } = await createPublicClient().from("programme_packages")
    .select("id, name, fee_paise, total_stated_value_paise, currency, payments_enabled, terms_version, tax_rate_bps, package_components(code, name, stated_value_paise, summary, includes, terms_note, sort)")
    .eq("is_active", true).order("created_at").limit(1).maybeSingle();
  if (!data) return null;
  return { ...data, package_components: [...(data.package_components ?? [])].sort((a, b) => a.sort - b.sort) } as ProgrammePackage;
}

export type PublicEvent = { id: string; slug: string; name: string; event_type: string; is_ygic: boolean; summary: string | null; starts_at: string | null; ends_at: string | null; venue_name: string | null; city: string | null; status: string; capacity: number | null; fee_paise: number; eligible_audiences: string[]; registration_closes_at: string | null };

async function readPublicEvents(): Promise<PublicEvent[]> {
  const { data } = await createPublicClient().from("events")
    .select("id, slug, name, event_type, is_ygic, summary, starts_at, ends_at, venue_name, city, status, capacity, fee_paise, eligible_audiences, registration_closes_at")
    .order("starts_at", { ascending: true, nullsFirst: false });
  return (data ?? []) as PublicEvent[];
}

export type Announcement = { enabled: boolean; delay_seconds: number; eyebrow: string; title: string; body: string; highlights: string[]; cta_label: string; cta_audience: "individual" | "institution" | "investor" };

async function readAnnouncement(): Promise<Announcement | null> {
  const { data } = await createPublicClient().from("site_settings").select("value").eq("key", "announcement").maybeSingle();
  const v = data?.value as Announcement | undefined;
  return v?.enabled ? v : null;
}

export async function getRubric() {
  const { data } = await createPublicClient().from("evaluation_criteria").select("name, description, weight_pct, sort").order("sort");
  return data ?? [];
}

export async function getFaqs(topic?: string) {
  let q = createPublicClient().from("faq_items").select("id, topic, question, answer, sort").order("sort");
  if (topic) q = q.eq("topic", topic);
  const { data } = await q;
  return data ?? [];
}

export async function getPublicMedia(collection?: string) {
  let q = createPublicClient().from("media_assets").select("id, title, caption, collection, media_type, url, thumbnail_url, alt_text, taken_on, location, featured, owner_credit").order("sort");
  if (collection) q = q.eq("collection", collection);
  const { data } = await q;
  return data ?? [];
}

// Public pages reuse these for a minute, so visitors don't wait on the database. Payments always use getActivePackage().
const MINUTE = { revalidate: 60 };
export const getPublicEvents = unstable_cache(readPublicEvents, ["public-events"], MINUTE);
export const getAnnouncement = unstable_cache(readAnnouncement, ["announcement"], MINUTE);
export const getPublishedPackage = unstable_cache(getActivePackage, ["published-package"], MINUTE);
