"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { declareConflict, saveScores } from "@/server/actions/judge";

export function ConflictForm({ assignmentId }: { assignmentId: string }) {
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <Card><CardHeader title="Conflict of interest" description="Required before you can see the scoring sheet." /><CardBody className="space-y-4">
      {err && <Notice tone="danger">{err}</Notice>}
      <p className="text-sm text-muted-foreground">Do you know the team personally, teach or employ them, or have a financial interest in this idea?</p>
      <Textarea aria-label="Details (optional)" rows={2} placeholder="Details, if any" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending} onClick={() => start(async () => { const r = await declareConflict(assignmentId, false, note); if (!r.ok) setErr(r.message ?? "Error"); })}>No conflict, start scoring</Button>
        <Button variant="outline" disabled={pending} onClick={() => start(async () => { const r = await declareConflict(assignmentId, true, note); if (!r.ok) setErr(r.message ?? "Error"); })}>I have a conflict</Button>
      </div>
    </CardBody></Card>
  );
}

type Crit = { id: string; name: string; description: string | null; weight_pct: number; max_score: number };

export function ScoreForm({ assignmentId, criteria, scores, locked }: { assignmentId: string; criteria: Crit[]; scores: Record<string, { score: number; comment: string | null }>; locked: boolean }) {
  const [state, action, pending] = useActionState(saveScores.bind(null, assignmentId), null);
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries(criteria.map((c) => [c.id, scores[c.id]?.score?.toString() ?? ""])));
  const weighted = useMemo(() => {
    let tw = 0, sum = 0;
    criteria.forEach((c) => { const v = parseFloat(vals[c.id]); if (!Number.isNaN(v)) { sum += (v / c.max_score) * c.weight_pct; tw += c.weight_pct; } });
    return tw ? Math.round((sum / tw) * 1000) / 10 : null;
  }, [vals, criteria]);
  return (
    <Card>
      <CardHeader title="Scoring sheet" description={locked ? "Submitted. Scores are locked." : "Score each criterion. Save as you go, then submit."} action={<p className="text-right"><span className="block text-xs text-subtle-foreground">Weighted score</span><span className="text-2xl font-semibold tabular-nums text-primary">{weighted ?? "—"}</span></p>} />
      <form action={action}>
        <CardBody className="space-y-5">
          {state && <Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice>}
          {criteria.map((c) => (
            <fieldset key={c.id} disabled={locked} className="space-y-2 border-b border-border pb-5 last:border-0 last:pb-0">
              <legend className="flex w-full justify-between text-sm"><span className="font-semibold">{c.name}</span><span className="text-muted-foreground">{c.weight_pct}% weight</span></legend>
              {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
              <div className="flex items-center gap-3">
                <label className="sr-only" htmlFor={`s-${c.id}`}>Score for {c.name} out of {c.max_score}</label>
                <input id={`s-${c.id}`} type="range" min={0} max={c.max_score} step={0.5} value={vals[c.id] || 0} onChange={(e) => setVals({ ...vals, [c.id]: e.target.value })} className="flex-1 accent-[#08132a]" aria-valuetext={`${vals[c.id] || 0} out of ${c.max_score}`} />
                <Input name={`score_${c.id}`} type="number" min={0} max={c.max_score} step={0.5} value={vals[c.id]} onChange={(e) => setVals({ ...vals, [c.id]: e.target.value })} className="w-20" aria-label={`${c.name} score`} />
                <span className="text-sm text-muted-foreground">/ {c.max_score}</span>
              </div>
              <Textarea name={`comment_${c.id}`} rows={2} defaultValue={scores[c.id]?.comment ?? ""} placeholder="Comment for moderation (optional)" aria-label={`${c.name} comment`} />
            </fieldset>
          ))}
          {!locked && <div className="flex flex-wrap gap-2"><Button type="submit" name="intent" value="save" variant="outline" disabled={pending}>Save</Button><Button type="submit" name="intent" value="submit" disabled={pending}>Submit review</Button></div>}
        </CardBody>
      </form>
    </Card>
  );
}
