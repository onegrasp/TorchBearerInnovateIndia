import Link from "next/link";
import { PageTitle } from "@/components/dashboard/shell";
import { StatusBadge } from "@/components/ui/badge";
import { DataTable, td } from "@/components/admin/table";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, PROJECT_STATUS_LABEL, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

const FILTERS = ["submitted", "screening", "needs_clarification", "eligible", "shortlisted", "presentation_scheduled", "presented", "award_decision", "closed"];

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff("projects.read_all");
  const { status } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("innovation_projects").select("id, title, sector, stage, status, submitted_at, team_type, institutions(name), events(name), reviewer_assignments(status)").neq("status", "draft").order("submitted_at", { ascending: false }).limit(300);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return (
    <>
      <PageTitle title="YGIC projects and judging" description="Screen submissions, assign judges, moderate scores and record decisions." />
      <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="Filter by status"><Link href="?" className={`rounded-full border px-3 py-1 font-semibold ${!status ? "border-primary bg-primary text-white" : "border-border bg-white"}`}>All</Link>{FILTERS.map((f) => <Link key={f} href={`?status=${f}`} className={`rounded-full border px-3 py-1 font-semibold ${status === f ? "border-primary bg-primary text-white" : "border-border bg-white"}`}>{PROJECT_STATUS_LABEL[f]}</Link>)}</nav>
      <DataTable caption="Projects" head={["Project", "Institution", "Event", "Submitted", "Reviews", "Status"]} empty={!data?.length}>
        {(data ?? []).map((p) => {
          const ras = (p.reviewer_assignments ?? []) as { status: string }[];
          return (
            <tr key={p.id}>
              <td className={td}><Link href={`/admin/projects/${p.id}`} className="font-semibold text-primary underline-offset-2 hover:underline">{p.title}</Link><p className="text-xs text-muted-foreground">{p.sector} · {labelOf(PROJECT_STAGES, p.stage)} · {p.team_type}</p></td>
              <td className={td}>{(p.institutions as unknown as { name: string } | null)?.name ?? "—"}</td>
              <td className={td}>{(p.events as unknown as { name: string } | null)?.name ?? "General"}</td>
              <td className={td}>{formatDate(p.submitted_at)}</td>
              <td className={td}>{ras.filter((r) => r.status === "submitted").length} / {ras.length}</td>
              <td className={td}><StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} /></td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
