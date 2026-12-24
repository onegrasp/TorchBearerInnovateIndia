"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { createInviteCode, deactivateInviteCode } from "@/server/actions/institution";

export function InviteControls({ activeCode }: { activeCode?: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {activeCode && <Button variant="outline" size="sm" disabled={pending} onClick={() => start(async () => { await deactivateInviteCode(activeCode); await createInviteCode(); })}>Replace with a new code</Button>}
      {!activeCode && <Button size="sm" disabled={pending} onClick={() => start(async () => { await createInviteCode(); })}>Create invite code</Button>}
    </div>
  );
}
