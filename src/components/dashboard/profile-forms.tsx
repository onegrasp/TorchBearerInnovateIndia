"use client";

import { useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { setConsent, updateIndividualProfile } from "@/server/actions/profile";

export function IndividualProfileForm({ p }: { p: { full_name: string; mobile: string | null; state: string | null; district: string | null; city: string | null; course_or_designation: string | null; discipline: string | null } }) {
  const [state, action, pending] = useActionState(updateIndividualProfile, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {state && <div className="sm:col-span-2"><Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice></div>}
      <Field id="full_name" label="Full name" required><Input id="full_name" name="full_name" defaultValue={p.full_name} /></Field>
      <Field id="mobile" label="Mobile" required><Input id="mobile" name="mobile" defaultValue={p.mobile ?? ""} /></Field>
      <Field id="state" label="State"><Input id="state" name="state" defaultValue={p.state ?? ""} /></Field>
      <Field id="district" label="District"><Input id="district" name="district" defaultValue={p.district ?? ""} /></Field>
      <Field id="city" label="City"><Input id="city" name="city" defaultValue={p.city ?? ""} /></Field>
      <Field id="course_or_designation" label="Course, degree or designation"><Input id="course_or_designation" name="course_or_designation" defaultValue={p.course_or_designation ?? ""} /></Field>
      <Field id="discipline" label="Discipline or sector of interest"><Input id="discipline" name="discipline" defaultValue={p.discipline ?? ""} /></Field>
      <div className="sm:col-span-2"><Button type="submit" disabled={pending}>Save changes</Button></div>
    </form>
  );
}

const LABELS = {
  share_with_institution: ["Share my participation with my institution", "Name, category and project status only. Never contact details."],
  investor_visibility: ["Allow verified investors to see summaries of projects I mark visible", "Turning this off hides all your projects from investors."],
  media_usage: ["OneGrasp may publish photos or video of me from events", "For under-18s, a parent or guardian decides this."],
  marketing: ["Send me news about events and opportunities", "Email only. Unsubscribe any time."],
} as const;

export function ConsentToggles({ current, isMinor }: { current: Record<string, boolean>; isMinor: boolean }) {
  const [pending, start] = useTransition();
  return (
    <ul className="divide-y divide-border">
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).filter((k) => !(isMinor && k === "media_usage")).map((k) => (
        <li key={k} className="flex items-start gap-3 py-3">
          <input id={`c-${k}`} type="checkbox" className="mt-1 size-4 accent-[#08132a]" defaultChecked={!!current[k]} disabled={pending} onChange={(e) => start(() => setConsent(k, e.target.checked))} />
          <label htmlFor={`c-${k}`} className="text-sm"><span className="font-semibold">{LABELS[k][0]}</span><span className="block text-muted-foreground">{LABELS[k][1]}</span></label>
        </li>
      ))}
    </ul>
  );
}
