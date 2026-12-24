import { DashboardShell, PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { SupportForm } from "@/components/dashboard/support-form";
import { navFor } from "@/components/dashboard/navs";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function SupportPage() {
  const viewer = await requireViewer("/dashboard/support");
  const { data } = await (await createClient()).from("support_tickets").select("*").eq("user_id", viewer.id).order("created_at", { ascending: false });
  const { nav, area } = navFor(viewer);
  return (
    <DashboardShell viewer={viewer} nav={nav} area={area}>
      <PageTitle title="Support" description="Ask a question or report a problem. We reply within two working days." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader title="New request" /><CardBody><SupportForm /></CardBody></Card>
        <Card><CardHeader title="Your requests" />
          {data?.length ? <ul className="divide-y divide-border">{data.map((t) => <li key={t.id} className="px-5 py-4"><div className="flex justify-between gap-3"><p className="font-semibold">{t.subject}</p><StatusBadge status={t.status} /></div><p className="text-xs text-muted-foreground">{formatDateTime(t.created_at)}</p></li>)}</ul>
            : <CardBody><p className="text-sm text-muted-foreground">No requests yet.</p></CardBody>}
        </Card>
      </div>
    </DashboardShell>
  );
}
