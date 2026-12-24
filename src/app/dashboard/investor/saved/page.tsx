import { Bookmark } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { InvestorProjectCard, type DiscoverRow } from "@/components/dashboard/investor-project-card";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function SavedPage() {
  await requireRole("investor", "/dashboard/investor/saved");
  const { data } = await (await createClient()).rpc("investor_discover_projects", {});
  const rows = ((data ?? []) as DiscoverRow[]).filter((r) => r.is_saved);
  return (
    <>
      <PageTitle title="Saved projects" />
      {rows.length ? <div className="grid gap-4 lg:grid-cols-2">{rows.map((p) => <InvestorProjectCard key={p.id} p={p} />)}</div>
        : <EmptyState icon={<Bookmark className="size-5" />} title="Nothing saved yet" body="Save projects while you browse to compare them later." action={<ButtonLink href="/dashboard/investor/discover" variant="outline">Discover innovations</ButtonLink>} />}
    </>
  );
}
