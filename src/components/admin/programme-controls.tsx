"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { rejectApplication, setPaymentsEnabled, updateMilestone } from "@/server/actions/admin";

export function PaymentsToggle({ packageId, enabled }: { packageId: string; enabled: boolean }) {
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState(false);
  if (enabled) return <Button size="sm" variant="outline" disabled={pending} onClick={() => start(() => setPaymentsEnabled(packageId, false))}>Turn payments off</Button>;
  return ask ? (
    <div className="space-y-2 rounded-md border border-[#efd9a8] bg-warning-soft p-3 text-sm">
      <p>Only turn payments on once deliverables, duration, taxes and refund terms are confirmed and published.</p>
      <div className="flex gap-2"><Button size="sm" variant="programme" disabled={pending} onClick={() => start(() => setPaymentsEnabled(packageId, true))}>Confirmed, turn on</Button><Button size="sm" variant="ghost" onClick={() => setAsk(false)}>Cancel</Button></div>
    </div>
  ) : <Button size="sm" variant="programme" onClick={() => setAsk(true)}>Turn payments on</Button>;
}

export function RejectApplication({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  if (done) return <p className="text-sm text-muted-foreground">Closed.</p>;
  return <Button size="sm" variant="ghost" className="text-danger" disabled={pending} onClick={() => start(async () => { await rejectApplication(id, "We're unable to offer a place in this batch. We'll let you know about future batches."); setDone(true); })}>Decline</Button>;
}

const MS = ["not_started", "scheduled", "in_progress", "awaiting_student", "under_review", "completed", "not_applicable"];
export function MilestoneSelect({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <Select aria-label="Milestone status" defaultValue={status} disabled={pending} className="h-8 py-0.5 text-xs" onChange={(e) => start(() => updateMilestone(id, e.target.value, ""))}>
      {MS.map((m) => <option key={m} value={m}>{m.replace(/_/g, " ")}</option>)}
    </Select>
  );
}
