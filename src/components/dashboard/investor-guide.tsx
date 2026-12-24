import { Card, CardBody, CardHeader } from "@/components/ui/card";

const SECTIONS = [
  { title: "Where the ideas come from", text: "Innovators present their projects at the Youth Global Innovation Championship (YGIC), held in Hyderabad. Each project is screened for eligibility and scored by a jury before it can be shown to investors." },
  { title: "What you can see", text: "For each screened project: the problem, the proposed solution, sector, stage, intended users, the support the team is looking for and the type of team. Names and contact details stay private until the innovator accepts your request." },
  { title: "Which projects appear", text: "Only projects whose owner has chosen to be visible to investors. Filter by sector and stage, and save the ones you want to come back to." },
  { title: "How you work with an innovator", text: "Ask for an introduction, a meeting or a pitch deck. If the innovator accepts, OneGrasp connects you and records each step through to discussion and due diligence." },
  { title: "What is expected of you", text: "Keep project information confidential and contact innovators only through this process. Carry out your own checks before investing. No return or outcome is guaranteed." },
];

/** What an investor receives, explained before they start browsing. */
export function InvestorGuide() {
  return (
    <Card className="mb-8">
      <CardHeader title="What you get as an investor" description="Access to screened ideas from YGIC, and a managed way to work with the people behind them." />
      <CardBody className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <div key={s.title} className="rounded-md border border-border p-4 md:last:col-span-2">
            <p className="font-semibold text-primary">{s.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}
