import Link from "next/link";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody } from "@/components/ui/card";
import { DiscoveryChecklist } from "@/components/dashboard/discovery-checklist";
import { requireViewer } from "@/lib/auth";
import { DISCOVERY_STEPS, getIndividualContext } from "@/lib/data/individual";

export default async function DiscoverPage() {
  const viewer = await requireViewer();
  const ctx = await getIndividualContext(viewer.id);
  const done = ctx.discovery.length;
  return (
    <>
      <PageTitle title="Discover your idea" description="Ten steps from curiosity to a pitch. Tick each one off as you go; there's no rush." />
      <Card className="mb-6"><CardBody>
        <div className="flex items-center justify-between text-sm"><span className="font-semibold">{done} of {DISCOVERY_STEPS.length} steps done</span><span className="text-muted-foreground">Progress you mark yourself</span></div>
        <div className="mt-2 h-2 rounded-full bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={DISCOVERY_STEPS.length} aria-valuenow={done} aria-label="Discovery progress"><div className="h-2 rounded-full bg-programme" style={{ width: `${(done / DISCOVERY_STEPS.length) * 100}%` }} /></div>
      </CardBody></Card>
      <DiscoveryChecklist steps={DISCOVERY_STEPS.map((s) => ({ ...s }))} done={ctx.discovery} />
      <Card className="mt-6 border-[#ecc8d0]"><CardBody className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="font-semibold text-primary">Want a mentor-guided path?</p><p className="text-sm text-muted-foreground">The Torchbearer Programme adds a psychometric assessment, training and mentors. It's optional.</p></div>
        <Link href="/dashboard/individual/programme" className="font-semibold text-programme underline">See the programme</Link>
      </CardBody></Card>
    </>
  );
}
