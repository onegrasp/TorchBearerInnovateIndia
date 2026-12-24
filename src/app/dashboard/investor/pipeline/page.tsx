import { GitBranch } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, humanize } from "@/lib/utils";

const STAGES = ["introduction_requested", "meeting_requested", "meeting_completed", "due_diligence", "discussion", "closed", "not_proceeding"];

export default async function PipelinePage() {
  const v = await requireRole("investor", "/dashboard/investor/pipeline");
  const supabase = await createClient();
  const { data: intros } = await supabase.from("investor_introductions").select("id, kind, stage, innovator_consent, message, created_at, project_id").eq("investor_id", v.id).order("created_at", { ascending: false });
  const { data: projects } = await supabase.rpc("investor_discover_projects", {});
  const titles = new Map(((projects ?? []) as { id: string; title: string }[]).map((p) => [p.id, p.title]));
  return (
    <>
      <PageTitle title="Pipeline and meetings" description="Discovered → Saved → Introduction → Meeting → Due diligence → Discussion → Closed. OneGrasp investor relations moves stages as meetings happen." />
      {intros?.length ? (
        <div className="grid gap-4 xl:grid-cols-4 md:grid-cols-2">
          {STAGES.slice(0, 4).concat(["discussion"]).filter((v, i, a) => a.indexOf(v) === i).map((stage) => {
            const items = intros.filter((i) => i.stage === stage);
            return (
              <section key={stage} aria-label={humanize(stage)} className="rounded-card border border-border bg-white">
                <h2 className="border-b border-border px-4 py-3 text-sm font-semibold">{humanize(stage)} <span className="text-muted-foreground">({items.length})</span></h2>
                <ul className="space-y-2 p-3">{items.map((i) => (
                  <li key={i.id} className="rounded-md border border-border p-3 text-sm"><p className="font-semibold">{titles.get(i.project_id) ?? "Project"}</p><p className="text-xs text-muted-foreground">{humanize(i.kind)} · {formatDate(i.created_at)}</p><div className="mt-2"><StatusBadge status={i.innovator_consent} label={i.innovator_consent === "pending" ? "Awaiting innovator" : i.innovator_consent === "accepted" ? "Innovator accepted" : "Declined"} /></div></li>
                ))}{!items.length && <li className="px-1 py-2 text-xs text-muted-foreground">None</li>}</ul>
              </section>
            );
          })}
        </div>
      ) : <EmptyState icon={<GitBranch className="size-5" />} title="Your pipeline is empty" body="Request an introduction from the Discover page to start a conversation." />}
      {intros?.some((i) => ["closed", "not_proceeding"].includes(i.stage)) && (
        <Card className="mt-6"><ul className="divide-y divide-border">{intros.filter((i) => ["closed", "not_proceeding"].includes(i.stage)).map((i) => <li key={i.id} className="flex justify-between px-5 py-3 text-sm"><span>{titles.get(i.project_id) ?? "Project"}</span><StatusBadge status={i.stage} /></li>)}</ul></Card>
      )}
    </>
  );
}
