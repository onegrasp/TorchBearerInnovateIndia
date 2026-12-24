import QRCode from "qrcode";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { InviteControls } from "@/components/dashboard/invite-controls";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";
import { createClient } from "@/lib/supabase/server";

export default async function InvitePage() {
  const v = await requireRole("institution", "/dashboard/institution/invite");
  const mine = await getMyInstitution(v.id);
  if (mine?.institution.onboarding_status !== "approved") return <Notice tone="info">Invite links are available once your institution is approved.</Notice>;
  const { data: codes } = await (await createClient()).from("institution_invitation_codes").select("code, uses, is_active, created_at").eq("institution_id", mine.institution.id).order("created_at", { ascending: false });
  const active = codes?.find((c) => c.is_active);
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const link = active ? `${base}/register?type=individual&code=${active.code}` : null;
  const qr = link ? await QRCode.toDataURL(link, { margin: 1, width: 320, color: { dark: "#08132a", light: "#ffffff" } }) : null;
  return (
    <>
      <PageTitle title="Invite students" description="Students who register with this code are linked to your institution. They choose whether to share their participation with you." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card><CardHeader title="Your invite code" /><CardBody className="space-y-4">
          {active ? (<>
            <p className="font-mono text-4xl font-semibold tracking-[0.2em] text-primary">{active.code}</p>
            <p className="break-all rounded-md bg-background p-3 font-mono text-xs">{link}</p>
            <p className="text-sm text-muted-foreground">Used {active.uses} times.</p>
          </>) : <p className="text-muted-foreground">You don't have an active code yet.</p>}
          <InviteControls activeCode={active?.code} />
        </CardBody></Card>
        {qr && <Card><CardHeader title="QR code" description="Print it on notice boards or show it in class." /><CardBody>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`QR code for invite code ${active?.code}`} className="w-full rounded-md border border-border" />
          <a href={qr} download={`invite-${active?.code}.png`} className="mt-3 inline-block text-sm font-semibold text-primary underline">Download QR code</a>
        </CardBody></Card>}
      </div>
    </>
  );
}
