"use client";

import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { applyToProgramme, respondRecommendation } from "@/server/actions/programme";

export function ApplyForm({ packageId }: { packageId: string }) {
  const [state, action, pending] = useActionState(applyToProgramme, null);
  if (state?.ok) return <Notice tone="success" title="Application sent">The programme team will contact you for a short orientation. Nothing is charged until your application is approved and you've reviewed the terms.</Notice>;
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.message && <Notice tone="danger">{state.message}</Notice>}
      <input type="hidden" name="package_id" value={packageId} />
      <Field id="current_stage" label="Where are you today?" required error={state?.fieldErrors?.current_stage}>
        <Select id="current_stage" name="current_stage" defaultValue="" aria-invalid={!!state?.fieldErrors?.current_stage}>
          <option value="">Choose one</option><option value="no_idea">I don't have an idea yet</option><option value="rough_idea">I have a rough idea</option>
          <option value="developing_idea">I'm developing an idea</option><option value="ygic_participant">I took part in YGIC</option>
        </Select>
      </Field>
      <Field id="goals" label="What do you want from the programme?" required error={state?.fieldErrors?.goals}><Textarea id="goals" name="goals" rows={4} aria-invalid={!!state?.fieldErrors?.goals} /></Field>
      <Field id="preferred_mode" label="How would you like to attend?">
        <Select id="preferred_mode" name="preferred_mode" defaultValue="either"><option value="either">Either</option><option value="online">Online</option><option value="in_person">In person, Hyderabad</option></Select>
      </Field>
      <Button type="submit" variant="programme" disabled={pending}>Send application</Button>
    </form>
  );
}

export function RecommendationResponse({ id }: { id: string }) {
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);
  if (done) return <Notice tone="success">{done}</Notice>;
  const go = (r: "accepted" | "declined" | "clarification_requested", text: string) => start(async () => { const res = await respondRecommendation(id, r, note); setDone(res.ok ? text : res.message ?? "Error"); });
  return (
    <div className="space-y-3">
      <Textarea aria-label="Note (optional)" rows={2} placeholder="Optional note or question" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="programme" disabled={pending} onClick={() => go("accepted", "Thanks. We've created an application for you. Nothing is charged until it's approved and you accept the terms.")}>I'm interested</Button>
        <Button size="sm" variant="outline" disabled={pending} onClick={() => go("clarification_requested", "We'll get back to you with answers.")}>I have questions</Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => go("declined", "No problem. This won't affect anything else.")}>No thanks</Button>
      </div>
    </div>
  );
}
