"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { respondGuardianConsent } from "@/server/actions/guardian";

export function GuardianConsentForm({ token }: { token: string }) {
  const [media, setMedia] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (done) return <Notice tone={done === "granted" ? "success" : "info"}>{done === "granted" ? "Thank you. Consent is recorded." : done === "declined" ? "Your answer is recorded. Your child's account stays limited." : "This link has already been used."}</Notice>;
  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-4 accent-[#08132a]" checked={media} onChange={(e) => setMedia(e.target.checked)} />I also agree that photos or video of my child at events may be published by OneGrasp. (Optional; can be withdrawn later.)</label>
      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} onClick={() => start(async () => setDone(await respondGuardianConsent(token, true, media)))}>I give consent</Button>
        <Button variant="outline" disabled={pending} onClick={() => start(async () => setDone(await respondGuardianConsent(token, false, false)))}>I do not consent</Button>
      </div>
    </div>
  );
}
