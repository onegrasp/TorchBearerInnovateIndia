import Link from "next/link";
import { ArrowRight, CalendarDays, Compass, Lightbulb, ShieldAlert, Sparkles } from "lucide-react";
import { NextSteps } from "@/components/dashboard/next-steps";
import { TrainingFee } from "@/components/dashboard/training-fee";
import { PackageDetails } from "@/components/dashboard/package-breakdown";
import { getActivePackage } from "@/lib/data/public";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, EmptyState, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { requireViewer } from "@/lib/auth";
import { getIndividualContext, DISCOVERY_STEPS } from "@/lib/data/individual";
import { chooseJourney } from "@/server/actions/projects";
import { PROJECT_PIPELINE, PROJECT_STATUS_LABEL } from "@/lib/content";
import { cn, formatDate, formatINR } from "@/lib/utils";

function nextAction(ctx: Awaited<ReturnType<typeof getIndividualContext>>) {
  const p = ctx.profile;
  if (p?.is_minor && p.guardian_consent_status === "pending") return { title: "Ask your parent or guardian to approve", body: `We emailed ${ctx.guardian?.guardian_email ?? "your guardian"}. Until they agree, you can save drafts but can't submit or book events.`, href: "/dashboard/individual/profile", cta: "Check consent status", tone: "warning" as const };
  const clar = ctx.projects.find((x) => x.status === "needs_clarification");
  if (clar) return { title: `Answer the question on “${clar.title}”`, body: clar.clarification_request ?? "The YGIC team asked for more detail.", href: `/dashboard/individual/projects/${clar.id}`, cta: "Answer now" };
  const draft = ctx.projects.find((x) => x.status === "draft");
  if (draft) return { title: `Finish and submit “${draft.title}”`, body: "Your draft is saved. Submit it for YGIC screening when it's ready.", href: `/dashboard/individual/projects/${draft.id}/edit`, cta: "Continue draft" };
  if (ctx.recommendations.length) return { title: "You have an optional programme recommendation", body: ctx.recommendations[0].reason, href: "/dashboard/individual/programme", cta: "Read it" };
  if (ctx.enrolment?.status === "awaiting_payment") return { title: "Complete your programme enrolment", body: "Your application is approved. Review the terms and pay to activate it.", href: "/dashboard/individual/programme", cta: "Review and pay" };
  if (!ctx.projects.length && p?.journey_path === "discover") {
    const nextStep = DISCOVERY_STEPS.find((s) => !ctx.discovery.includes(s.key));
    return { title: nextStep ? `Next: ${nextStep.t}` : "Turn your idea into a project", body: nextStep?.d ?? "You've finished discovery. Create your project.", href: nextStep ? "/dashboard/individual/discover" : "/dashboard/individual/projects/new", cta: nextStep ? "Open discovery" : "Create project" };
  }
  if (!ctx.projects.length) return { title: "Create your first project", body: "Describe the problem you want to solve and your idea for solving it.", href: "/dashboard/individual/projects/new", cta: "Create project" };
  if (!ctx.registrations.length) return { title: "Book a place at a monthly event", body: "Meet other innovators, mentors and investors in Hyderabad.", href: "/events", cta: "See events" };
  return { title: "Keep an eye on your project", body: "We'll notify you when its status changes.", href: "/dashboard/individual/projects", cta: "My projects" };
}

export default async function IndividualOverview({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const viewer = await requireViewer();
  const { welcome } = await searchParams;
  const [ctx, pkg] = await Promise.all([getIndividualContext(viewer.id), getActivePackage()]);
  const first = viewer.fullName.split(" ")[0];
  const askPath = !ctx.profile?.journey_path && ctx.projects.length === 0;
  const action = nextAction(ctx);
  const main = ctx.projects.find((x) => !["withdrawn"].includes(x.status));
  const stageIdx = main ? PROJECT_PIPELINE.indexOf(main.status === "needs_clarification" ? "screening" : main.status) : -1;

  return (
    <>
      <PageTitle title={welcome ? `Welcome, ${first}` : `Hello, ${first}`} description="Here's where you are and what to do next." />
      {ctx.profile?.is_minor && ctx.profile.guardian_consent_status === "pending" && (
        <div className="mb-6"><Notice tone="warning" title="Waiting for your parent or guardian"><span className="flex items-start gap-2"><ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />We sent a consent request to {ctx.guardian?.guardian_name}. You can explore and save drafts meanwhile.</span></Notice></div>
      )}

      <TrainingFee userId={viewer.id} />

      {askPath ? (
        <Card className="mb-8 overflow-hidden">
          <div className="grain-navy px-6 py-8 text-white md:px-8">
            <p className="eyebrow text-accent">One question to start</p>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Do you already have an idea?</h2>
            <p className="mt-2 text-white/75">Your answer sets up the right path. You can switch later.</p>
          </div>
          <div className="grid gap-4 p-6 md:grid-cols-2 md:p-8">
            <form action={chooseJourney.bind(null, "has_idea")}>
              <button className="group flex h-full w-full flex-col items-start rounded-card border border-border p-6 text-left hover:border-primary">
                <Lightbulb className="size-6 text-accent-strong" aria-hidden />
                <span className="mt-3 text-lg font-semibold text-primary">Yes, I have an idea</span>
                <span className="mt-1 text-sm text-muted-foreground">Create a project, describe the problem and solution, and submit it for YGIC.</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Create my project <ArrowRight className="size-4" aria-hidden /></span>
              </button>
            </form>
            <form action={chooseJourney.bind(null, "discover")}>
              <button className="group flex h-full w-full flex-col items-start rounded-card border border-border p-6 text-left hover:border-primary">
                <Compass className="size-6 text-programme" aria-hidden />
                <span className="mt-3 text-lg font-semibold text-primary">Not yet</span>
                <span className="mt-1 text-sm text-muted-foreground">Start the discovery path: strengths, problems, ideas, then a pitch.</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Start discovering <ArrowRight className="size-4" aria-hidden /></span>
              </button>
            </form>
          </div>
        </Card>
      ) : (
        <Card className={cn("mb-8 border-l-4", action.tone === "warning" ? "border-l-warning" : "border-l-accent")}>
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-4">
              <Sparkles className="mt-1 size-5 shrink-0 text-accent-strong" aria-hidden />
              <div><p className="eyebrow text-accent-strong">Your next step</p><p className="mt-1 text-lg font-semibold text-primary">{action.title}</p><p className="text-sm text-muted-foreground">{action.body}</p></div>
            </div>
            <ButtonLink href={action.href}>{action.cta} <ArrowRight className="size-4" aria-hidden /></ButtonLink>
          </CardBody>
        </Card>
      )}

      <NextSteps title="How to take part in YGIC" description="YGIC runs every month in Hyderabad." steps={[
        { title: "If you have an idea: there is no programme fee", text: "Create your project, describe the problem and your solution, and submit it.", href: "/dashboard/individual/projects/new", cta: "Create my project" },
        { title: "If you don't have an idea yet: join the training", text: `Apply to the Torchbearer Programme${pkg ? ` (${formatINR(pkg.fee_paise)})` : ""}. Pay at the top of this page to start.`, href: "/dashboard/individual/programme", cta: "About the training" },
        { title: "Book a YGIC date", text: "Choose a monthly programme and reserve your place.", href: "/events", cta: "See the dates" },
      ]} />
      {pkg && <PackageDetails pkg={pkg} title="Don't have an idea yet? What the training gives you"
        intro="The Torchbearer Programme takes you from finding your strengths to presenting an idea. If you already have an idea, you don't need it to take part in YGIC." />}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="My innovation journey" description={main ? main.title : "Your project's progress will show here."} action={main && <StatusBadge status={main.status} label={PROJECT_STATUS_LABEL[main.status]} />} />
          <CardBody>
            {main ? (
              <ol className="grid gap-2 sm:grid-cols-3">
                {PROJECT_PIPELINE.slice(0, 9).map((s, i) => (
                  <li key={s} className={cn("flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
                    i < stageIdx ? "border-[#bfdccb] bg-success-soft" : i === stageIdx ? "border-primary bg-primary text-white" : "border-border text-muted-foreground")}>
                    <span className="text-xs font-semibold">{i + 1}</span>{PROJECT_STATUS_LABEL[s]}
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState title="No project yet" body="When you create a project you'll see each stage from draft to presentation here." action={<ButtonLink href="/dashboard/individual/projects/new" variant="outline" size="sm">Create project</ButtonLink>} />
            )}
          </CardBody>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Upcoming events" action={<Link href="/events" className="text-sm font-semibold text-primary underline">All events</Link>} />
            <CardBody>
              {ctx.registrations.length ? (
                <ul className="space-y-3">{ctx.registrations.slice(0, 3).map((r) => {
                  const e = r.events as unknown as { slug: string; name: string; starts_at: string | null };
                  return <li key={r.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold">{e?.name}</p><p className="text-xs text-muted-foreground"><CalendarDays className="mr-1 inline size-3" aria-hidden />{formatDate(e?.starts_at)}</p></div><StatusBadge status={r.status} /></li>;
                })}</ul>
              ) : <p className="text-sm text-muted-foreground">You haven't booked an event yet.</p>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Torchbearer Programme" />
            <CardBody className="text-sm">
              {ctx.enrolment ? <div className="flex items-center justify-between"><span>Enrolment</span><StatusBadge status={ctx.enrolment.status} /></div>
                : ctx.applications[0] ? <div className="flex items-center justify-between"><span>Application</span><StatusBadge status={ctx.applications[0].status} /></div>
                : <p className="text-muted-foreground">Optional structured support. <Link href="/dashboard/individual/programme" className="font-semibold text-primary underline">See if it fits you</Link></p>}
            </CardBody>
          </Card>
        </div>
      </div>
      {!askPath && (
        <form action={chooseJourney.bind(null, ctx.profile?.journey_path === "discover" ? "has_idea" : "discover")} className="mt-6">
          <Button variant="ghost" size="sm">{ctx.profile?.journey_path === "discover" ? "I have an idea now: create a project" : "Not sure about your idea? Try the discovery path"}</Button>
        </form>
      )}
    </>
  );
}
