"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { ENGAGEMENT_TYPES, PROJECT_STAGES, SECTORS } from "@/lib/content";
import { updateInvestorPrefs } from "@/server/actions/investor";

function Chips({ name, legend, options, selected }: { name: string; legend: string; options: readonly { value: string; label: string }[]; selected: string[] }) {
  return (
    <fieldset><legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">{options.map((o) => (
        <label key={o.value} className="cursor-pointer rounded-full border border-border-strong bg-white px-3.5 py-1.5 text-sm font-medium has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
          <input type="checkbox" name={name} value={o.value} defaultChecked={selected.includes(o.value)} className="sr-only" />{o.label}
        </label>))}</div>
    </fieldset>
  );
}

export function InvestorPrefsForm({ ip, range }: { ip: { website: string | null; designation: string | null; hq_city: string | null; sectors: string[]; preferred_stages: string[]; engagement_types: string[] } | null; range: string }) {
  const [state, action, pending] = useActionState(updateInvestorPrefs, null);
  return (
    <form action={action} className="space-y-6">
      {state && <Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="designation" label="Designation"><Input id="designation" name="designation" defaultValue={ip?.designation ?? ""} /></Field>
        <Field id="website" label="Website"><Input id="website" name="website" defaultValue={ip?.website ?? ""} /></Field>
        <Field id="hq_city" label="Headquarters city"><Input id="hq_city" name="hq_city" defaultValue={ip?.hq_city ?? ""} /></Field>
      </div>
      <Chips name="sectors" legend="Sectors of interest" options={SECTORS.map((s) => ({ value: s, label: s }))} selected={ip?.sectors ?? []} />
      <Chips name="preferred_stages" legend="Preferred stages" options={PROJECT_STAGES} selected={ip?.preferred_stages ?? []} />
      <Chips name="engagement_types" legend="Types of engagement" options={ENGAGEMENT_TYPES} selected={ip?.engagement_types ?? []} />
      <Field id="investment_range" label="Typical investment range" hint="Private to you and OneGrasp investor relations."><Input id="investment_range" name="investment_range" defaultValue={range} /></Field>
      <Button type="submit" disabled={pending}>Save preferences</Button>
    </form>
  );
}
