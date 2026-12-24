"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Ticket } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { RegisterButton } from "@/components/registration/registration-modal";
import { registerForEvent } from "@/server/actions/events";

export function EventRegister({ eventId, slug, open, signedIn, existingStatus }: { eventId: string; slug: string; open: boolean; signedIn: boolean; existingStatus?: string | null }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  if (existingStatus && existingStatus !== "cancelled") {
    return (
      <div className="space-y-3">
        <Notice tone="success" title={existingStatus === "waitlisted" ? "You're on the waitlist" : "You're registered"}>Your ticket and QR code are in your dashboard.</Notice>
        <ButtonLink href="/dashboard/individual/events" variant="outline" className="w-full"><Ticket className="size-4" aria-hidden /> View my ticket</ButtonLink>
      </div>
    );
  }
  if (!open) return <Notice tone="info">Registration is not open for this event yet. Check back once dates are confirmed.</Notice>;
  if (!signedIn) {
    return (
      <div className="space-y-3">
        <RegisterButton audience="individual" className="w-full">Register to book a place</RegisterButton>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href={`/login?next=/events/${slug}`} className="font-semibold text-primary underline">Log in</Link></p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {result && <Notice tone={result.ok ? "success" : "danger"}>{result.message}</Notice>}
      {!result?.ok && (
        <Button className="w-full" disabled={pending} onClick={() => start(async () => setResult(await registerForEvent(eventId, slug)))}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Ticket className="size-4" aria-hidden />} Book my place
        </Button>
      )}
      {result?.ok && <ButtonLink href="/dashboard/individual/events" variant="outline" className="w-full">View my ticket</ButtonLink>}
    </div>
  );
}
