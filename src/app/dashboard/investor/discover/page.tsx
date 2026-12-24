import { Search } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { EmptyState, Notice } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { InvestorProjectCard, type DiscoverRow } from "@/components/dashboard/investor-project-card";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, SECTORS } from "@/lib/content";

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ sector?: string; stage?: string; type?: string; q?: string }> }) {
  const v = await requireRole("investor", "/dashboard/investor/discover");
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: ip } = await supabase.from("investor_profiles").select("verification_status").eq("user_id", v.id).single();
  const { data } = await supabase.rpc("investor_discover_projects", { _sector: sp.sector || null, _stage: sp.stage || null, _type: sp.type || null, _q: sp.q || null });
  const rows = (data ?? []) as DiscoverRow[];
  return (
    <>
      <PageTitle title="Discover innovations" description="Screened projects whose innovators chose to be visible to verified investors." />
      {ip?.verification_status !== "verified" ? <Notice tone="warning" title="Available after verification">You'll see projects here once OneGrasp has verified your organisation.</Notice> : (
        <>
          <form className="mb-6 grid gap-3 rounded-card border border-border bg-white p-4 md:grid-cols-[1fr_180px_180px_150px_auto]">
            <label className="sr-only" htmlFor="q">Search</label><Input id="q" name="q" placeholder="Search title or problem" defaultValue={sp.q} />
            <label className="sr-only" htmlFor="sector">Sector</label><Select id="sector" name="sector" defaultValue={sp.sector ?? ""}><option value="">All sectors</option>{SECTORS.map((s) => <option key={s}>{s}</option>)}</Select>
            <label className="sr-only" htmlFor="stage">Stage</label><Select id="stage" name="stage" defaultValue={sp.stage ?? ""}><option value="">All stages</option>{PROJECT_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select>
            <label className="sr-only" htmlFor="type">Type</label><Select id="type" name="type" defaultValue={sp.type ?? ""}><option value="">Product or service</option><option value="product">Product</option><option value="service">Service</option></Select>
            <Button type="submit"><Search className="size-4" aria-hidden /> Filter</Button>
          </form>
          {rows.length ? <div className="grid gap-4 lg:grid-cols-2">{rows.map((p) => <InvestorProjectCard key={p.id} p={p} />)}</div>
            : <EmptyState icon={<Search className="size-5" />} title="No projects match" body="Try fewer filters. New projects appear as they pass screening." />}
        </>
      )}
    </>
  );
}
