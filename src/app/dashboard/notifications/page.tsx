import Link from "next/link";
import { Bell } from "lucide-react";
import { DashboardShell, PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { navFor } from "@/components/dashboard/navs";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function NotificationsPage() {
  const viewer = await requireViewer("/dashboard/notifications");
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(50);
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", viewer.id).is("read_at", null);
  const { nav, area } = navFor(viewer);
  return (
    <DashboardShell viewer={viewer} nav={nav} area={area}>
      <PageTitle title="Notifications" />
      {data?.length ? (
        <Card><ul className="divide-y divide-border">{data.map((n) => (
          <li key={n.id} className="flex gap-4 px-5 py-4">
            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read_at ? "bg-border" : "bg-programme"}`} aria-hidden />
            <div className="min-w-0 flex-1"><p className="font-semibold">{n.title}</p>{n.body && <p className="text-sm text-muted-foreground">{n.body}</p>}<p className="mt-1 text-xs text-subtle-foreground">{formatDateTime(n.created_at)}</p></div>
            {n.link && <Link href={n.link} className="shrink-0 text-sm font-semibold text-primary underline">Open</Link>}
          </li>))}</ul></Card>
      ) : <EmptyState icon={<Bell className="size-5" />} title="No notifications yet" body="Updates about your account, projects, events and programme will appear here." />}
    </DashboardShell>
  );
}
