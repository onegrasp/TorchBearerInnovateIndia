import Link from "next/link";
import { Award } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, humanize } from "@/lib/utils";

export default async function CertificatesPage() {
  const viewer = await requireViewer();
  const { data } = await (await createClient()).from("certificates").select("*").eq("recipient_id", viewer.id).order("issued_at", { ascending: false });
  return (
    <>
      <PageTitle title="Certificates and achievements" description="Issued only when attendance, completion or award criteria are met. Each has an ID anyone can verify." />
      {data?.length ? (
        <Card><ul className="divide-y divide-border">{data.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div><p className="font-semibold text-primary">{c.title}</p><p className="text-sm text-muted-foreground">{humanize(c.certificate_type)} · {formatDate(c.issued_at)} · <span className="font-mono">{c.code}</span></p></div>
            <div className="flex items-center gap-3"><StatusBadge status={c.status} /><Link href={`/verify?code=${c.code}`} className="text-sm font-semibold text-primary underline">Verify</Link></div>
          </li>))}</ul></Card>
      ) : <EmptyState icon={<Award className="size-5" />} title="No certificates yet" body="Attend an event, complete training or present at YGIC to earn certificates." />}
    </>
  );
}
