import { Lightbulb } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, PROJECT_STATUS_LABEL, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export default async function InstitutionProjects() {
  const v = await requireRole("institution", "/dashboard/institution/projects");
  const mine = await getMyInstitution(v.id);
  if (mine?.institution.onboarding_status !== "approved") return <Notice tone="info">Submissions appear once your institution is approved.</Notice>;
  const { data } = await (await createClient()).from("innovation_projects").select("id, title, sector, stage, status, team_type, submitted_at, events(name)").eq("institution_id", mine.institution.id).neq("status", "draft").order("submitted_at", { ascending: false });
  return (
    <>
      <PageTitle title="Innovation submissions" description="YGIC and event submissions from your students who chose to share them with you." />
      {data?.length ? (
        <Card className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Submissions</caption>
          <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr><th className="px-5 py-3">Project</th><th className="px-5 py-3">Sector</th><th className="px-5 py-3">Stage</th><th className="px-5 py-3">Event</th><th className="px-5 py-3">Submitted</th><th className="px-5 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-border">{data.map((p) => (
            <tr key={p.id}><td className="px-5 py-3 font-semibold">{p.title}</td><td className="px-5 py-3">{p.sector}</td><td className="px-5 py-3">{labelOf(PROJECT_STAGES, p.stage)}</td><td className="px-5 py-3">{(p.events as unknown as { name: string } | null)?.name ?? "General"}</td><td className="px-5 py-3">{formatDate(p.submitted_at)}</td><td className="px-5 py-3"><StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} /></td></tr>
          ))}</tbody></table></Card>
      ) : <EmptyState icon={<Lightbulb className="size-5" />} title="No submissions yet" body="Encourage students to create a project from their dashboard and submit it for YGIC." />}
    </>
  );
}
