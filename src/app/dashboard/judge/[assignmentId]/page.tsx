import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ConflictForm, ScoreForm } from "@/components/dashboard/judge-forms";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, labelOf } from "@/lib/content";

export default async function AssignmentPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = await params;
  const v = await requireRole("evaluator", "/dashboard/judge");
  const supabase = await createClient();
  const { data: a } = await supabase.from("reviewer_assignments").select("*, innovation_projects(*), evaluation_rubrics(name, applies_to)").eq("id", assignmentId).eq("reviewer_id", v.id).maybeSingle();
  if (!a) notFound();
  const p = a.innovation_projects as { title: string; problem: string; solution: string; sector: string; stage: string; intended_users: string | null; impact: string | null; demo_url: string | null; offering_type: string; team_type: string };
  const [{ data: criteria }, { data: scores }] = await Promise.all([
    supabase.from("evaluation_criteria").select("id, name, description, weight_pct, max_score, sort").eq("rubric_id", a.rubric_id).order("sort"),
    supabase.from("evaluation_scores").select("criterion_id, score, comment").eq("assignment_id", assignmentId),
  ]);
  return (
    <>
      <PageTitle title={p.title} description={`${p.sector} · ${labelOf(PROJECT_STAGES, p.stage)} · ${p.offering_type} · ${p.team_type}`} action={<StatusBadge status={a.status} />} />
      <Notice tone="info">Judge for the stage: a concept from a school student is not held to the standard of a running startup. Keep the project confidential.</Notice>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <Card><CardHeader title="Problem" /><CardBody><p className="whitespace-pre-line text-sm text-muted-foreground">{p.problem}</p></CardBody></Card>
          <Card><CardHeader title="Solution" /><CardBody><p className="whitespace-pre-line text-sm text-muted-foreground">{p.solution}</p></CardBody></Card>
          {(p.intended_users || p.impact) && <Card><CardHeader title="Users and impact" /><CardBody className="space-y-2 text-sm text-muted-foreground">{p.intended_users && <p>{p.intended_users}</p>}{p.impact && <p>{p.impact}</p>}</CardBody></Card>}
          {p.demo_url && <p className="text-sm"><span className="font-semibold">Demo:</span> <a href={p.demo_url} target="_blank" rel="noreferrer noopener" className="text-primary underline">{p.demo_url}</a></p>}
        </div>
        <div>
          {a.status === "assigned" && <ConflictForm assignmentId={assignmentId} />}
          {a.status === "conflict_declared" && <Notice tone="warning" title="You declared a conflict of interest">You won't score this project. The YGIC team will reassign it.</Notice>}
          {["in_progress", "submitted"].includes(a.status) && (
            <ScoreForm assignmentId={assignmentId} locked={a.status === "submitted"} criteria={criteria ?? []} scores={Object.fromEntries((scores ?? []).map((s) => [s.criterion_id, s]))} />
          )}
        </div>
      </div>
    </>
  );
}
