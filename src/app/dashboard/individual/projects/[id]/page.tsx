import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProjectPrivacy, IntroductionResponse, WithdrawButton } from "@/components/dashboard/project-controls";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STAGES, PROJECT_STATUS_LABEL, SUPPORT_OPTIONS, labelOf } from "@/lib/content";
import { formatDateTime } from "@/lib/utils";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ submitted?: string; saved?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data: p } = await supabase.from("innovation_projects").select("*, project_team_members(name, role), events(name)").eq("id", id).eq("owner_id", viewer.id).maybeSingle();
  if (!p) notFound();
  const [{ data: history }, { data: feedback }, { data: intros }] = await Promise.all([
    supabase.from("project_status_history").select("to_status, note, created_at").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_feedback").select("body, created_at").eq("project_id", id).eq("released", true),
    supabase.from("investor_introductions").select("id, kind, message, stage, innovator_consent, created_at").eq("project_id", id).order("created_at", { ascending: false }),
  ]);
  const editable = ["draft", "needs_clarification"].includes(p.status);
  return (
    <>
      <PageTitle title={p.title} description={`${p.sector} · ${labelOf(PROJECT_STAGES, p.stage)} · ${p.offering_type}${p.events ? ` · ${(p.events as { name: string }).name}` : ""}`}
        action={<div className="flex items-center gap-3"><StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} />{editable && <ButtonLink href={`/dashboard/individual/projects/${id}/edit`} variant="outline" size="sm"><Pencil className="size-4" aria-hidden /> Edit</ButtonLink>}</div>} />
      <div className="space-y-4">
        {sp.submitted && <Notice tone="success" title="Submitted for screening">The YGIC team will review it. We'll notify you when the status changes.</Notice>}
        {sp.saved && <Notice tone="info">Draft saved.</Notice>}
        {p.status === "needs_clarification" && <Notice tone="warning" title="The YGIC team asked a question">{p.clarification_request} Edit your project and submit it again.</Notice>}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card><CardHeader title="Problem" /><CardBody><p className="whitespace-pre-line text-muted-foreground">{p.problem}</p></CardBody></Card>
          <Card><CardHeader title="Solution" /><CardBody><p className="whitespace-pre-line text-muted-foreground">{p.solution}</p></CardBody></Card>
          {(p.intended_users || p.impact) && <Card><CardHeader title="Users and impact" /><CardBody className="space-y-3 text-muted-foreground">{p.intended_users && <p><span className="font-semibold text-foreground">Users:</span> {p.intended_users}</p>}{p.impact && <p><span className="font-semibold text-foreground">Impact:</span> {p.impact}</p>}</CardBody></Card>}
          <Card>
            <CardHeader title="Judges' feedback" />
            <CardBody>{feedback?.length ? feedback.map((f, i) => <p key={i} className="whitespace-pre-line text-muted-foreground">{f.body}</p>) : <p className="text-sm text-muted-foreground">Feedback appears here once the YGIC team releases it. Everyone who isn't selected receives feedback.</p>}</CardBody>
          </Card>
          <Card>
            <CardHeader title="Investor introduction requests" description="Investors see only a summary. Nothing about you is shared unless you accept." />
            <CardBody>
              {intros?.length ? <ul className="space-y-4">{intros.map((r) => (
                <li key={r.id} className="rounded-md border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">A verified investor asked for {r.kind === "meeting" ? "a meeting" : r.kind === "pitch_deck" ? "your pitch deck" : "an introduction"}</p><StatusBadge status={r.innovator_consent} /></div>
                  <p className="mt-2 text-sm text-muted-foreground">“{r.message}”</p>
                  {r.innovator_consent === "pending" && <IntroductionResponse id={r.id} projectId={id} />}
                </li>))}</ul> : <p className="text-sm text-muted-foreground">No requests yet.</p>}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          <Card><CardHeader title="Privacy" /><CardBody><ProjectPrivacy projectId={id} investorVisible={p.investor_visible} institutionVisible={p.institution_visible} hasInstitution={!!p.institution_id} /></CardBody></Card>
          <Card>
            <CardHeader title="Details" />
            <CardBody className="space-y-2 text-sm">
              <p><span className="font-semibold">Team:</span> {p.team_type === "team" ? (p.project_team_members as { name: string; role: string | null }[]).map((m) => m.name).join(", ") || "Team" : "Individual"}</p>
              <p><span className="font-semibold">Support needed:</span> {p.support_required?.length ? p.support_required.map((s: string) => labelOf(SUPPORT_OPTIONS, s)).join(", ") : "None listed"}</p>
              {p.demo_url && <p><span className="font-semibold">Demo:</span> <a className="text-primary underline" href={p.demo_url} target="_blank" rel="noreferrer noopener">{p.demo_url}</a></p>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Status history" />
            <CardBody>
              <ol className="space-y-3 text-sm">
                {(history ?? []).map((h, i) => <li key={i} className="flex justify-between gap-3"><span className="font-semibold">{PROJECT_STATUS_LABEL[h.to_status] ?? h.to_status}</span><span className="text-muted-foreground">{formatDateTime(h.created_at)}</span></li>)}
                <li className="flex justify-between gap-3"><span className="font-semibold">Created</span><span className="text-muted-foreground">{formatDateTime(p.created_at)}</span></li>
              </ol>
            </CardBody>
          </Card>
          {["draft", "submitted", "needs_clarification"].includes(p.status) && <WithdrawButton projectId={id} />}
        </div>
      </div>
    </>
  );
}
