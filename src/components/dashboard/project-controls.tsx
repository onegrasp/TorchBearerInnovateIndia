"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { respondIntroduction, setProjectVisibility, withdrawProject } from "@/server/actions/projects";

export function ProjectPrivacy({ projectId, investorVisible, institutionVisible, hasInstitution }: { projectId: string; investorVisible: boolean; institutionVisible: boolean; hasInstitution: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-3 text-sm">
      <label className="flex items-start gap-3"><input type="checkbox" className="mt-0.5 size-4 accent-[#08132a]" defaultChecked={investorVisible} disabled={pending}
        onChange={(e) => start(() => setProjectVisibility(projectId, "investor_visible", e.target.checked))} /><span>Verified investors can see a summary after screening</span></label>
      {hasInstitution && <label className="flex items-start gap-3"><input type="checkbox" className="mt-0.5 size-4 accent-[#08132a]" defaultChecked={institutionVisible} disabled={pending}
        onChange={(e) => start(() => setProjectVisibility(projectId, "institution_visible", e.target.checked))} /><span>My institution can see the title and status</span></label>}
      {pending && <p className="text-xs text-muted-foreground" role="status">Saving…</p>}
    </div>
  );
}

export function IntroductionResponse({ id, projectId }: { id: string; projectId: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  if (msg) return <p className="mt-3 text-sm font-semibold" role="status">{msg}</p>;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => start(async () => { const r = await respondIntroduction(id, true, projectId); setMsg(r.ok ? "Accepted. OneGrasp will arrange the introduction." : r.message ?? "Error"); })}>Accept introduction</Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { const r = await respondIntroduction(id, false, projectId); setMsg(r.ok ? "Declined. The investor won't see your details." : r.message ?? "Error"); })}>Decline</Button>
    </div>
  );
}

export function WithdrawButton({ projectId }: { projectId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  return confirm ? (
    <div className="rounded-md border border-[#f0c3c6] bg-danger-soft p-4 text-sm">
      <p className="font-semibold">Withdraw this project from YGIC?</p><p className="text-muted-foreground">You can't undo this.</p>
      <div className="mt-3 flex gap-2"><Button size="sm" variant="danger" disabled={pending} onClick={() => start(() => withdrawProject(projectId))}>Withdraw</Button><Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep it</Button></div>
    </div>
  ) : <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirm(true)}>Withdraw project</Button>;
}
