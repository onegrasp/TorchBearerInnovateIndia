import { ArrowRight } from "lucide-react";
import { NextSteps } from "@/components/dashboard/next-steps";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, MetricCard, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";
import { createClient } from "@/lib/supabase/server";
import { INSTITUTION_TYPES, labelOf, PROJECT_STATUS_LABEL } from "@/lib/content";
import { humanize } from "@/lib/utils";

export default async function InstitutionOverview() {
  const v = await requireRole("institution", "/dashboard/institution");
  const mine = await getMyInstitution(v.id);
  if (!mine) return <Notice tone="danger">We couldn't find your institution. Contact support.</Notice>;
  const inst = mine.institution;
  const approved = inst.onboarding_status === "approved";
  const supabase = await createClient();
  const [{ data: students }, { data: projects }] = await Promise.all([
    supabase.rpc("institution_students", { _institution_id: inst.id }),
    approved ? supabase.from("innovation_projects").select("id, title, status").eq("institution_id", inst.id) : { data: [] as { id: string; title: string; status: string }[] },
  ]);
  const submitted = (projects ?? []).filter((p) => p.status !== "draft");
  const shortlisted = (projects ?? []).filter((p) => ["shortlisted", "presentation_scheduled", "presented", "award_decision"].includes(p.status));
  return (
    <>
      <PageTitle title={inst.name} description={`${labelOf(INSTITUTION_TYPES, inst.institution_type)} · ${[inst.district, inst.state].filter(Boolean).join(", ")}`} action={<StatusBadge status={inst.onboarding_status} label={approved ? "Approved" : humanize(inst.onboarding_status)} />} />
      <Card className="mb-8 border-l-4 border-l-accent"><CardBody className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow text-accent-strong">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">Enrol your students</p><p className="text-sm text-muted-foreground">Each student gets a login and member ID pass at no extra charge.</p></div>
        <ButtonLink href="/dashboard/institution/enrol">Enrol students <ArrowRight className="size-4" aria-hidden /></ButtonLink>
      </CardBody></Card>
      {!approved && <div className="mb-8"><Notice tone={inst.onboarding_status === "needs_information" ? "warning" : "info"}>{inst.onboarding_status === "needs_information" ? inst.review_note ?? "We need a little more information." : "We're still checking your institution. You can enrol students now; invite links open after approval."}</Notice></div>}
      <NextSteps title="How to run YGIC at your institution" description="Follow these in order." steps={[
        { title: "Enrol your students", text: "Add them from your portal. They receive an email to set their password.", href: "/dashboard/institution/enrol", cta: "Enrol students" },
        { title: "Invite more students by link", text: "After approval, share your invite link or QR code. Students who register that way pay their own fee.", ...(approved ? { href: "/dashboard/institution/invite", cta: "Invite students" } : {}) },
        { title: "Attend your month", text: "Your ticket is in My ID pass. Explore the other dates too.", href: "/events", cta: "See the dates" },
      ]} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <MetricCard label="Students linked to you" value={students?.length ?? 0} />
        <MetricCard label="Projects submitted" value={approved ? submitted.length : "—"} />
        <MetricCard label="Shortlisted" value={approved ? shortlisted.length : "—"} tone="gold" />
      </div>
      {approved && (
        <Card className="mt-8"><CardHeader title="Recent submissions" action={<ButtonLink href="/dashboard/institution/projects" variant="ghost" size="sm">All submissions</ButtonLink>} />
          {submitted.length ? <ul className="divide-y divide-border">{submitted.slice(0, 5).map((p) => <li key={p.id} className="flex justify-between gap-3 px-5 py-3 text-sm"><span className="font-semibold">{p.title}</span><StatusBadge status={p.status} label={PROJECT_STATUS_LABEL[p.status]} /></li>)}</ul>
            : <CardBody><p className="text-sm text-muted-foreground">No submissions from your students yet.</p></CardBody>}
        </Card>
      )}
    </>
  );
}
