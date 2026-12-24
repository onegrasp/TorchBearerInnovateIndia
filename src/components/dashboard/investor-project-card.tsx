"use client";

import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requestIntroduction, toggleSaveProject } from "@/server/actions/investor";
import { PROJECT_STAGES, SUPPORT_OPTIONS, labelOf } from "@/lib/content";

export type DiscoverRow = { id: string; title: string; offering_type: string; problem: string; solution: string; sector: string; stage: string; intended_users: string | null; support_required: string[]; team_type: string; status: string; is_saved: boolean; requested: boolean };

export function InvestorProjectCard({ p }: { p: DiscoverRow }) {
  const [saved, setSaved] = useState(p.is_saved);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"introduction" | "meeting" | "pitch_deck">("introduction");
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(p.requested ? { ok: true, message: "Request sent. Waiting for the innovator." } : null);
  const [pending, start] = useTransition();
  return (
    <article className="flex flex-col rounded-card border border-border bg-white p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full bg-surface-muted px-2.5 py-1 font-semibold">{p.sector}</span><span className="rounded-full bg-surface-muted px-2.5 py-1 font-semibold">{labelOf(PROJECT_STAGES, p.stage)}</span><span className="rounded-full bg-surface-muted px-2.5 py-1 font-semibold capitalize">{p.offering_type}</span><StatusBadge status={p.status} /></div>
      <h3 className="mt-3 text-lg font-semibold text-primary">{p.title}</h3>
      <p className="mt-2 text-sm"><span className="font-semibold">Problem:</span> <span className="text-muted-foreground">{p.problem}</span></p>
      <p className="mt-1 text-sm"><span className="font-semibold">Solution:</span> <span className="text-muted-foreground">{p.solution}</span></p>
      {p.support_required?.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Looking for: {p.support_required.map((s) => labelOf(SUPPORT_OPTIONS, s)).join(", ")}</p>}
      <p className="mt-2 text-xs text-subtle-foreground">Team: {p.team_type === "team" ? "a team" : "an individual"} · identity shared only if they accept</p>
      <div className="mt-auto space-y-3 pt-4">
        {result ? <Notice tone={result.ok ? "success" : "danger"}>{result.message}</Notice> : open ? (
          <div className="space-y-2 rounded-md border border-border p-3">
            <label className="sr-only" htmlFor={`k-${p.id}`}>Request type</label>
            <Select id={`k-${p.id}`} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="introduction">Request an introduction</option><option value="meeting">Request a meeting</option><option value="pitch_deck">Request the pitch deck</option></Select>
            <label className="sr-only" htmlFor={`m-${p.id}`}>Message to the innovator</label>
            <Textarea id={`m-${p.id}`} rows={3} placeholder="Why are you interested? What would you like to discuss?" value={msg} onChange={(e) => setMsg(e.target.value)} />
            <div className="flex gap-2"><Button size="sm" disabled={pending} onClick={() => start(async () => setResult(await requestIntroduction({ projectId: p.id, kind, message: msg })))}><Send className="size-4" aria-hidden /> Send request</Button><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button></div>
          </div>
        ) : null}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={pending} aria-pressed={saved} onClick={() => start(async () => { const r = await toggleSaveProject(p.id, !saved); if (r.ok) setSaved(!saved); })}>
            {saved ? <><BookmarkCheck className="size-4" aria-hidden /> Saved</> : <><Bookmark className="size-4" aria-hidden /> Save</>}
          </Button>
          {!result && !open && <Button size="sm" onClick={() => setOpen(true)}>Request introduction</Button>}
        </div>
      </div>
    </article>
  );
}
