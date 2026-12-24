import Link from "next/link";
import { Gavel } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, labelOf } from "@/lib/content";

export default async function JudgeHome() {
  const v = await requireRole("evaluator", "/dashboard/judge");
  const { data } = await (await createClient()).from("reviewer_assignments").select("id, status, created_at, innovation_projects(title, sector, stage)").eq("reviewer_id", v.id).order("created_at", { ascending: false });
  const open = (data ?? []).filter((a) => ["assigned", "in_progress"].includes(a.status));
  return (
    <>
      <PageTitle title="My judging assignments" description={`${open.length} to review. Declare any conflict of interest before scoring.`} />
      {data?.length ? (
        <Card><ul className="divide-y divide-border">{data.map((a) => {
          const p = a.innovation_projects as unknown as { title: string; sector: string; stage: string };
          return <li key={a.id}><Link href={`/dashboard/judge/${a.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-background"><div><p className="font-semibold text-primary">{p.title}</p><p className="text-sm text-muted-foreground">{p.sector} · {labelOf(PROJECT_STAGES, p.stage)}</p></div><StatusBadge status={a.status} /></Link></li>;
        })}</ul></Card>
      ) : <EmptyState icon={<Gavel className="size-5" />} title="No assignments yet" body="The YGIC team will assign projects to you before each evaluation round." />}
    </>
  );
}
