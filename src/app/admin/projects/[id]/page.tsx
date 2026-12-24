import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, MetricCard } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Select, Textarea } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { assignJudge, recordDecision, setProjectStatus } from "@/server/actions/admin";
import { PROJECT_STAGES, PROJECT_STATUS_LABEL, SUPPORT_OPTIONS, labelOf } from "@/lib/content";
import { formatDateTime, humanize } from "@/lib/utils";

export default async function AdminProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await requireStaff("projects.read_all");
  const supabase = await createClient();
  const { data: p } = await supabase.from("innovation_projects").select("*, project_team_members(name, role), institutions(name), events(name), profiles!innovation_projects_owner_id_fkey(full_name, email)").eq("id", id).maybeSingle();
  if (!p) notFound();
  const [{ data: assignments }, { data: score }, { data: judges }, { data: rubrics }, { data: decisions }, { data: history }] = await Promise.all([
    supabase.from("reviewer_assignments").select("id, status, submitted_at, profiles!reviewer_assignments_reviewer_id_fkey(full_name), conflict_declarations(has_conflict, note), evaluation_scores(score, comment, evaluation_criteria(name, max_score, weight_pct))").eq("project_id", id),
    supabase.rpc("project_scores", { _project_id: id }),
    supabase.from("user_roles").select("user_id, profiles!user_roles_user_id_fkey(full_name)").eq("role", "evaluator"),
    supabase.from("evaluation_rubrics").select("id, name").eq("is_active", true),
    supabase.from("evaluation_decisions").select("decision, feedback, feedback_released, recommend_programme, created_at").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_status_history").select("from_status, to_status, note, created_at").eq("project_id", id).order("created_at", { ascending: false }),
  ]);
  const owner = p.profiles as unknown as { full_name: string; email: string };
  const s = (score ?? [])[0] as { reviews: number; weighted_score: number | null } | undefined;
  const canManage = v.can("projects.manage"); const canEval = v.can("evaluation.manage");
  return (
    <>
      <PageTitle title={p.title} description={`${owner.full_name} · ${(p.institutions as { name: string } | null)?.name ?? "No institution"} · ${(p.events as { name: string } | null)?.name ?? "General YGIC"}`} action={<StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} />} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card><CardHeader title="Submission" description={`${p.sector} · ${labelOf(PROJECT_STAGES, p.stage)} · ${p.offering_type} · ${p.team_type}`} />
            <CardBody className="space-y-3 text-sm">
              <p><span className="font-semibold">Problem:</span> <span className="whitespace-pre-line text-muted-foreground">{p.problem}</span></p>
              <p><span className="font-semibold">Solution:</span> <span className="whitespace-pre-line text-muted-foreground">{p.solution}</span></p>
              {p.intended_users && <p><span className="font-semibold">Users:</span> {p.intended_users}</p>}
              {p.impact && <p><span className="font-semibold">Impact:</span> {p.impact}</p>}
              <p><span className="font-semibold">Support needed:</span> {(p.support_required ?? []).map((x: string) => labelOf(SUPPORT_OPTIONS, x)).join(", ") || "—"}</p>
              {(p.project_team_members as { name: string; role: string | null }[]).length > 0 && <p><span className="font-semibold">Team:</span> {(p.project_team_members as { name: string; role: string | null }[]).map((m) => m.role ? `${m.name} (${m.role})` : m.name).join(", ")}</p>}
              {p.demo_url && <p><span className="font-semibold">Demo:</span> <a href={p.demo_url} className="text-primary underline" target="_blank" rel="noreferrer noopener">{p.demo_url}</a></p>}
              <p className="text-xs text-muted-foreground">Visible to investors: {p.investor_visible ? "yes" : "no"} · to institution: {p.institution_visible ? "yes" : "no"}</p>
            </CardBody></Card>
          <Card><CardHeader title="Judging" description="Conflicted judges cannot score. Scores are weighted by the rubric." />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-2 gap-3"><MetricCard label="Submitted reviews" value={s?.reviews ?? 0} /><MetricCard label="Average weighted score" value={s?.weighted_score ?? "—"} tone="gold" /></div>
              <ul className="space-y-3">{(assignments ?? []).map((a) => {
                const conflict = (a.conflict_declarations as unknown as { has_conflict: boolean; note: string | null } | null);
                const scores = (a.evaluation_scores ?? []) as unknown as { score: number; comment: string | null; evaluation_criteria: { name: string; max_score: number } }[];
                return (
                  <li key={a.id} className="rounded-md border border-border p-4 text-sm">
                    <div className="flex justify-between gap-2"><span className="font-semibold">{(a.profiles as unknown as { full_name: string }).full_name}</span><StatusBadge status={a.status} /></div>
                    {conflict?.has_conflict && <p className="mt-1 text-xs text-warning">Conflict: {conflict.note ?? "declared"}</p>}
                    {scores.length > 0 && <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">{scores.map((sc, i) => <li key={i}>{sc.evaluation_criteria.name}: <span className="font-semibold">{sc.score}/{sc.evaluation_criteria.max_score}</span>{sc.comment ? ` — ${sc.comment}` : ""}</li>)}</ul>}
                  </li>);
              })}</ul>
              {canEval && (
                <ActionForm action={assignJudge.bind(null, id)} submit="Assign judge" className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <Select name="reviewer_id" aria-label="Judge" required>{(judges ?? []).map((j) => <option key={j.user_id} value={j.user_id}>{(j.profiles as unknown as { full_name: string }).full_name}</option>)}</Select>
                  <Select name="rubric_id" aria-label="Rubric">{(rubrics ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
                </ActionForm>
              )}
            </CardBody></Card>
        </div>
        <div className="space-y-6">
          {canManage && (
            <Card><CardHeader title="Change status" description="The innovator is notified. Use ‘Needs clarification’ to reopen it for edits." />
              <CardBody>
                <ActionForm action={setProjectStatus.bind(null, id)} submit="Update status">
                  <Select name="status" defaultValue={p.status} aria-label="New status">{["submitted", "screening", "needs_clarification", "eligible", "shortlisted", "presentation_scheduled", "presented", "award_decision", "closed"].map((x) => <option key={x} value={x}>{PROJECT_STATUS_LABEL[x]}</option>)}</Select>
                  <Textarea name="note" rows={2} placeholder="Message to the innovator (shown for clarification requests)" aria-label="Message to the innovator" />
                </ActionForm>
              </CardBody></Card>
          )}
          {canEval && (
            <Card><CardHeader title="Decision and feedback" description="Non-selection never creates a fee. A programme recommendation is optional for the participant." />
              <CardBody>
                <ActionForm action={recordDecision.bind(null, id)} submit="Record decision">
                  <Select name="decision" aria-label="Decision">{["eligible", "not_eligible", "shortlisted", "not_shortlisted", "award_nominee", "award_winner", "not_selected"].map((d) => <option key={d} value={d}>{humanize(d)}</option>)}</Select>
                  <Textarea name="feedback" rows={4} placeholder="Constructive feedback for the participant" aria-label="Feedback" />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="release" className="size-4 accent-[#08132a]" /> Release feedback to the participant now</label>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="recommend" className="size-4 accent-[#7a2337]" /> Recommend the Torchbearer Programme (optional for them)</label>
                  <Textarea name="reason" rows={2} placeholder="Why the programme would help (development gaps, benefits)" aria-label="Recommendation reason" />
                </ActionForm>
              </CardBody></Card>
          )}
          <Card><CardHeader title="History" /><CardBody>
            <ul className="space-y-2 text-sm">
              {(decisions ?? []).map((d, i) => <li key={`d${i}`}><span className="font-semibold">Decision: {humanize(d.decision)}</span> · {formatDateTime(d.created_at)}{d.feedback_released ? " · feedback released" : ""}{d.recommend_programme ? " · programme recommended" : ""}</li>)}
              {(history ?? []).map((h, i) => <li key={`h${i}`} className="text-muted-foreground">{PROJECT_STATUS_LABEL[h.from_status ?? ""] ?? h.from_status} → {PROJECT_STATUS_LABEL[h.to_status]} · {formatDateTime(h.created_at)}{h.note ? ` · “${h.note}”` : ""}</li>)}
            </ul>
          </CardBody></Card>
        </div>
      </div>
    </>
  );
}
