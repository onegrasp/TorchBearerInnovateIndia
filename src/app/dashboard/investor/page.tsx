import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { NextSteps } from "@/components/dashboard/next-steps";
import { ParticipationFee } from "@/components/dashboard/participation-fee";
import { InvestorGuide } from "@/components/dashboard/investor-guide";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, MetricCard, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { INVESTOR_CATEGORIES, labelOf } from "@/lib/content";
import { humanize } from "@/lib/utils";

export default async function InvestorOverview({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const v = await requireRole("investor", "/dashboard/investor");
  const { welcome } = await searchParams;
  const supabase = await createClient();
  const [{ data: ip }, { data: discover }, { count: saved }, { data: intros }] = await Promise.all([
    supabase.from("investor_profiles").select("*").eq("user_id", v.id).single(),
    supabase.rpc("investor_discover_projects", {}),
    supabase.from("saved_projects").select("*", { count: "exact", head: true }).eq("investor_id", v.id),
    supabase.from("investor_introductions").select("stage, innovator_consent").eq("investor_id", v.id),
  ]);
  const verified = ip?.verification_status === "verified";
  const meetingsDone = intros?.filter((i) => ["meeting_completed", "due_diligence", "discussion", "closed"].includes(i.stage)).length ?? 0;
  const active = intros?.filter((i) => i.innovator_consent === "accepted" && !["closed", "not_proceeding"].includes(i.stage)).length ?? 0;
  return (
    <>
      <PageTitle title={welcome ? `Welcome, ${v.fullName.split(" ")[0]}` : ip?.organisation_name ?? "Investor dashboard"} description={`${labelOf(INVESTOR_CATEGORIES, ip?.category)} · ${ip?.country}`} action={<StatusBadge status={ip?.verification_status ?? "pending"} label={verified ? "Verified" : humanize(ip?.verification_status)} />} />
      <ParticipationFee audience="investor" userId={v.id} ready={verified} />
      {!verified ? (
        <Card className="mb-8 border-l-4 border-l-warning"><CardBody className="flex gap-4">
          <ShieldCheck className="mt-1 size-6 shrink-0 text-warning" aria-hidden />
          <div><p className="eyebrow text-warning">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">We're verifying your organisation</p>
            <p className="text-sm text-muted-foreground">OneGrasp investor relations checks every investor before giving access to projects. This usually takes two working days. Meanwhile, complete your preferences so we can show you relevant projects.</p>
            {ip?.verification_note && <div className="mt-3"><Notice tone="warning" title="Note from investor relations">{ip.verification_note}</Notice></div>}
            <div className="mt-4"><ButtonLink href="/dashboard/investor/profile" variant="outline" size="sm">Complete preferences</ButtonLink></div></div>
        </CardBody></Card>
      ) : (
        <Card className="mb-8 border-l-4 border-l-accent"><CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="eyebrow text-accent-strong">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">{discover?.length ? `${discover.length} screened projects match` : "No matching projects yet"}</p><p className="text-sm text-muted-foreground">Projects appear after screening, and only if the innovator chose to be visible.</p></div>
          <ButtonLink href="/dashboard/investor/discover">Discover innovations <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        </CardBody></Card>
      )}
      <NextSteps title="How to invest through YGIC" description="Follow these in order." steps={[
        { title: "Complete your preferences", text: "Choose the sectors and project stages you're interested in.", href: "/dashboard/investor/profile", cta: "Update preferences" },
        { title: "Get verified", text: "Our investor relations team checks your organisation before you can see projects. Once verified, pay the participation fee at the top of this page." },
        { title: "Choose the ideas you like", text: "Browse screened projects and save the best ones.", ...(verified ? { href: "/dashboard/investor/discover", cta: "Discover projects" } : {}) },
        { title: "Ask to work together", text: "Request an introduction. The innovator decides whether to accept." },
      ]} />
      <InvestorGuide />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <MetricCard label="Projects discovered" value={verified ? discover?.length ?? 0 : "—"} />
        <MetricCard label="Projects saved" value={saved ?? 0} />
        <MetricCard label="Requests sent" value={intros?.length ?? 0} />
        <MetricCard label="Meetings completed" value={meetingsDone} />
        <MetricCard label="Active discussions" value={active} tone="gold" />
      </div>
      <Card className="mt-8"><CardHeader title="How introductions work" /><CardBody>
        <ol className="grid gap-3 text-sm md:grid-cols-4">
          {["Find a screened project", "Request an introduction, meeting or pitch deck", "The innovator accepts or declines", "OneGrasp connects you and records each step"].map((s, i) => <li key={s} className="rounded-md bg-background p-3"><span className="font-semibold text-accent-strong">{i + 1}.</span> {s}</li>)}
        </ol>
        <p className="mt-4 text-xs text-muted-foreground">An expression of interest is not an investment commitment. Keep project information confidential. <Link href="/terms" className="underline">Terms</Link></p>
      </CardBody></Card>
    </>
  );
}
