"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { PROJECT_STAGES, SECTORS, SUPPORT_OPTIONS } from "@/lib/content";
import type { FormState } from "@/server/actions/projects";
import { cn } from "@/lib/utils";

type Project = {
  title?: string; offering_type?: string; problem?: string; solution?: string; sector?: string; stage?: string; intended_users?: string | null;
  impact?: string | null; support_required?: string[]; demo_url?: string | null; team_type?: string; event_id?: string | null;
  investor_visible?: boolean; institution_visible?: boolean; team_members?: string;
};

export function ProjectForm({ action, project = {}, events, canSubmit, hasInstitution }: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>; project?: Project; events: { id: string; name: string }[]; canSubmit: boolean; hasInstitution: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [team, setTeam] = useState(project.team_type ?? "individual");
  const e = state?.fieldErrors ?? {};
  const inv = (k: string) => ({ "aria-invalid": !!e[k] });
  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state?.message && <Notice tone="danger">{state.message}</Notice>}
      <Card>
        <CardHeader title="1. The basics" />
        <CardBody className="grid gap-4 md:grid-cols-2">
          <Field id="title" label="Project title" required error={e.title} className="md:col-span-2"><Input id="title" name="title" defaultValue={project.title} maxLength={140} {...inv("title")} /></Field>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Is it a product or a service? <span className="text-danger" aria-hidden>*</span></legend>
            <div className="flex gap-2">
              {["product", "service"].map((v) => (
                <label key={v} className="flex flex-1 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-white px-3 py-2.5 text-sm font-semibold capitalize has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
                  <input type="radio" name="offering_type" value={v} defaultChecked={project.offering_type === v} className="sr-only" />{v}
                </label>
              ))}
            </div>
            {e.offering_type && <p className="text-xs font-semibold text-danger">{e.offering_type}</p>}
          </fieldset>
          <Field id="sector" label="Sector" required error={e.sector}>
            <Select id="sector" name="sector" defaultValue={project.sector ?? ""} {...inv("sector")}><option value="">Choose a sector</option>{SECTORS.map((s) => <option key={s}>{s}</option>)}</Select>
          </Field>
          <Field id="stage" label="Stage" required error={e.stage} hint="Be honest: judges adjust expectations by stage.">
            <Select id="stage" name="stage" defaultValue={project.stage ?? ""} {...inv("stage")}><option value="">Choose a stage</option>{PROJECT_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select>
          </Field>
          <Field id="event_id" label="Submit for which event?" hint="Leave as general if you're not sure yet.">
            <Select id="event_id" name="event_id" defaultValue={project.event_id ?? ""}><option value="">General YGIC submission</option>{events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}</Select>
          </Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="2. Problem and solution" />
        <CardBody className="grid gap-4">
          <Field id="problem" label="What problem are you solving?" required error={e.problem} hint="Who has this problem, and what happens because of it?"><Textarea id="problem" name="problem" rows={5} defaultValue={project.problem} {...inv("problem")} /></Field>
          <Field id="solution" label="Your proposed solution" required error={e.solution} hint="What is it, and how does it solve the problem?"><Textarea id="solution" name="solution" rows={5} defaultValue={project.solution} {...inv("solution")} /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field id="intended_users" label="Who will use it?"><Textarea id="intended_users" name="intended_users" rows={3} defaultValue={project.intended_users ?? ""} /></Field>
            <Field id="impact" label="What impact will it have?"><Textarea id="impact" name="impact" rows={3} defaultValue={project.impact ?? ""} /></Field>
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="3. Team and support" />
        <CardBody className="grid gap-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Are you presenting alone or as a team?</legend>
            <div className="flex gap-2">
              {[["individual", "Alone"], ["team", "As a team"]].map(([v, l]) => (
                <label key={v} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent", team === v ? "border-primary bg-primary text-white" : "border-border-strong bg-white")}>
                  <input type="radio" name="team_type" value={v} checked={team === v} onChange={() => setTeam(v)} className="sr-only" />{l}
                </label>
              ))}
            </div>
          </fieldset>
          {team === "team" && <Field id="team_members" label="Team members" hint="One per line: Name - role. Up to 10."><Textarea id="team_members" name="team_members" rows={4} defaultValue={project.team_members} placeholder={"Asha Reddy - hardware\nRavi Kumar - research"} /></Field>}
          <fieldset>
            <legend className="text-sm font-semibold">What support do you need? <span className="font-normal text-subtle-foreground">(optional)</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUPPORT_OPTIONS.map((o) => (
                <label key={o.value} className="cursor-pointer rounded-full border border-border-strong bg-white px-3.5 py-1.5 text-sm font-medium has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
                  <input type="checkbox" name="support_required" value={o.value} defaultChecked={project.support_required?.includes(o.value)} className="sr-only" />{o.label}
                </label>
              ))}
            </div>
          </fieldset>
          <Field id="demo_url" label="Prototype, demo or video link" error={e.demo_url}><Input id="demo_url" name="demo_url" type="url" placeholder="https://" defaultValue={project.demo_url ?? ""} {...inv("demo_url")} /></Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="4. Privacy" description="You decide who can see your project. You can change this later." />
        <CardBody className="space-y-3">
          {hasInstitution && (
            <label className="flex items-start gap-3 rounded-md border border-border p-4 text-sm"><input type="checkbox" name="institution_visible" defaultChecked={project.institution_visible ?? true} className="mt-0.5 size-4 accent-[#08132a]" /><span><span className="font-semibold">Let my institution see this project's title and status.</span> Useful for nominations and certificates.</span></label>
          )}
          <label className="flex items-start gap-3 rounded-md border border-border p-4 text-sm"><input type="checkbox" name="investor_visible" defaultChecked={project.investor_visible ?? false} className="mt-0.5 size-4 accent-[#08132a]" /><span><span className="font-semibold">Let verified investors see a summary after screening.</span> They see the problem, solution, sector and stage, not your name or contact details. They can ask for an introduction, and you decide.</span></label>
        </CardBody>
      </Card>
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        {!canSubmit && <p className="mr-auto text-sm text-warning">Submitting needs your parent or guardian's consent. You can save a draft.</p>}
        <Button type="submit" name="intent" value="draft" variant="outline" disabled={pending}>Save draft</Button>
        <Button type="submit" name="intent" value="submit" disabled={pending || !canSubmit}>Submit for screening</Button>
      </div>
    </form>
  );
}
