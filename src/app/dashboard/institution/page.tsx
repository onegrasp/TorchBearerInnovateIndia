import { ArrowRight, Clock } from "lucide-react";
import { NextSteps } from "@/components/dashboard/next-steps";
import { ParticipationFee } from "@/components/dashboard/participation-fee";
import { PackageDetails } from "@/components/dashboard/package-breakdown";
import { getActivePackage } from "@/lib/data/public";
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
  const pkg = await getActivePackage();
  const approved = inst.onboarding_status === "approved";
  const supabase = await createClient();
  const [{ data: students }, { data: projects }, { data: codes }] = approved ? await Promise.all([
    supabase.rpc("institution_students", { _institution_id: inst.id }),
    supabase.from("innovation_projects").select("id, title, status").eq("institution_id", inst.id),
    supabase.from("institution_invitation_codes").select("code").eq("institution_id", inst.id).eq("is_active", true).limit(1),
  ]) : [{ data: [] }, { data: [] }, { data: [] }];
  const submitted = (projects ?? []).filter((p) => p.status !== "draft");
  const shortlisted = (projects ?? []).filter((p) => ["shortlisted", "presentation_scheduled", "presented", "award_decision"].includes(p.status));
  return (
    <>
      <PageTitle title={inst.name} description={`${labelOf(INSTITUTION_TYPES, inst.institution_type)} · ${[inst.district, inst.state].filter(Boolean).join(", ")}`} action={<StatusBadge status={inst.onboarding_status} label={approved ? "Approved" : humanize(inst.onboarding_status)} />} />
      <ParticipationFee audience="institution" userId={v.id} ready={approved} />
      {!approved ? (
        <Card className="mb-8 border-l-4 border-l-warning"><CardBody className="flex gap-4">
          <Clock className="mt-1 size-6 shrink-0 text-warning" aria-hidden />
          <div><p className="eyebrow text-warning">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">{inst.onboarding_status === "needs_information" ? "We need a little more information" : "We're reviewing your institution"}</p>
            <p className="text-sm text-muted-foreground">{inst.onboarding_status === "needs_information" ? inst.review_note : "OneGrasp institutional relations checks each institution and nodal officer. Once approved, you'll get an invite link and QR code for students, nominations and reports."}</p></div>
        </CardBody></Card>
      ) : (
        <Card className="mb-8 border-l-4 border-l-accent"><CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="eyebrow text-accent-strong">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">{codes?.length ? "Share your invite link with students" : "Create your student invite link"}</p><p className="text-sm text-muted-foreground">Students who register with your code are linked to your institution. You see only what each student agrees to share.</p></div>
          <ButtonLink href="/dashboard/institution/invite">Invite students <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        </CardBody></Card>
      )}
      <NextSteps title="How to run YGIC at your institution" description="Follow these in order." steps={[
        { title: "Get your institution approved", text: "OneGrasp checks your institution and nodal officer. Your status is shown at the top of this page." },
        { title: "Invite your students", text: "After approval, share your invite link or QR code so students register under your institution.", ...(approved ? { href: "/dashboard/institution/invite", cta: "Invite students" } : {}) },
        { title: "Choose how to take part", text: "Nominate students for a monthly YGIC in Hyderabad, or ask us to conduct YGIC on your campus.", href: "/events", cta: "See the dates" },
        { title: "Request YGIC on your campus", text: "Pay the hosting fee at the top of this page, then tell us your preferred month and student numbers.", href: "/contact?topic=institutions", cta: "Send a request" },
      ]} />
      {pkg && <PackageDetails pkg={pkg} title="What your students receive with the Torchbearer Programme"
        intro="The fee is per student. Your students register as individuals, and those who choose the training pay from their own dashboard." />}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Students sharing with you" value={approved ? students?.length ?? 0 : "—"} />
        <MetricCard label="Projects submitted" value={approved ? submitted.length : "—"} />
        <MetricCard label="Shortlisted" value={approved ? shortlisted.length : "—"} tone="gold" />
        <MetricCard label="Minors awaiting consent" value={approved ? (students ?? []).filter((s: { is_minor: boolean; guardian_consent_status: string }) => s.is_minor && s.guardian_consent_status === "pending").length : "—"} />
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
