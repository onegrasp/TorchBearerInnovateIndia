import Link from "next/link";
import { Lightbulb, Plus } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STATUS_LABEL, PROJECT_STAGES, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export default async function ProjectsPage() {
  const viewer = await requireViewer();
  const { data } = await (await createClient()).from("innovation_projects").select("id, title, status, stage, sector, offering_type, updated_at").eq("owner_id", viewer.id).order("updated_at", { ascending: false });
  return (
    <>
      <PageTitle title="My projects" description="Each project moves from draft to screening, evaluation and presentation." action={<ButtonLink href="/dashboard/individual/projects/new"><Plus className="size-4" aria-hidden /> New project</ButtonLink>} />
      {data?.length ? (
        <Card><ul className="divide-y divide-border">{data.map((p) => (
          <li key={p.id}><Link href={`/dashboard/individual/projects/${p.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-background">
            <div><p className="font-semibold text-primary">{p.title}</p><p className="text-sm text-muted-foreground">{p.sector} · {labelOf(PROJECT_STAGES, p.stage)} · {p.offering_type} · updated {formatDate(p.updated_at)}</p></div>
            <StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} />
          </Link></li>))}</ul></Card>
      ) : <EmptyState icon={<Lightbulb className="size-5" />} title="No projects yet" body="Create a project to describe your idea. You can save a draft and submit it later." action={<ButtonLink href="/dashboard/individual/projects/new">Create my first project</ButtonLink>} />}
    </>
  );
}
