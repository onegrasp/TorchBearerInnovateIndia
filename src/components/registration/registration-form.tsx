"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { ChipGroup, Field, Input, Select, describedBy } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ENGAGEMENT_TYPES, INDIVIDUAL_CATEGORIES, INSTITUTION_TYPES, INVESTOR_CATEGORIES, PROJECT_STAGES, SECTORS, STATES,
  STUDENT_STRENGTH, YGIC_ROLES,
} from "@/lib/content";
import { accountSchema, individualSchema, institutionSchema, investorSchema, isMinor, type Audience } from "@/lib/validation/registration";
import { registerAccount } from "@/server/actions/auth";
import { AUDIENCE_COPY } from "@/lib/content";
export { AUDIENCE_COPY };
import { InstitutionCombobox, OTHER } from "./institution-combobox";

const STEPS = ["Your account", "Your details", "Consent"] as const;


type Errors = Record<string, string>;
function zErrors(err: z.ZodError, prefix = ""): Errors {
  const out: Errors = {};
  for (const i of err.issues) { const k = prefix + i.path.join("."); if (!out[k]) out[k] = i.message; }
  return out;
}

export function RegistrationForm({ audience, onDone, compact, inviteCode = "" }: { audience: Audience; onDone?: () => void; compact?: boolean; inviteCode?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [account, setAccount] = useState({ full_name: "", email: "", mobile: "+91 ", password: "" });
  const [inv, setInv] = useState({ category: "", country: "India", organisation_name: "", designation: "", website: "", hq_city: "",
    sectors: [] as string[], preferred_stages: [] as string[], engagement_types: [] as string[], ygic_roles: [] as string[], investment_range: "" });
  const [ins, setIns] = useState({ state: "", institution_type: "", institution_id: "", institution_name: "", district: "", address: "", website: "",
    proof_details: "", principal_name: "", designation: "", official_email: "", student_strength_band: "", departments: "" });
  const [indv, setIndv] = useState({ category: "", subcategory: "", date_of_birth: "", state: "", district: "", city: "", institution_id: "",
    invite_code: inviteCode, current_organisation: "", course_or_designation: "", discipline: "", has_idea: "",
    share_with_institution: true, guardian_name: "", guardian_relationship: "Parent", guardian_email: "", guardian_mobile: "" });
  const [accept, setAccept] = useState(false);

  const minor = audience === "individual" && (indv.category === "school_student" || (indv.date_of_birth && isMinor(indv.date_of_birth, indv.category)));
  const subOptions = useMemo(() => INDIVIDUAL_CATEGORIES.find((c) => c.value === indv.category && "sub" in c), [indv.category]) as { sub?: readonly string[] } | undefined;

  function details() {
    if (audience === "investor") return inv;
    if (audience === "institution") {
      return { ...ins, institution_id: ins.institution_id === OTHER ? "" : ins.institution_id,
        departments: ins.departments.split(",").map((s) => s.trim()).filter(Boolean) };
    }
    return { ...indv, institution_id: indv.institution_id === OTHER ? "" : indv.institution_id };
  }

  function validateStep(s: number) {
    let e: Errors = {};
    if (s === 0) {
      const r = accountSchema.safeParse(account);
      if (!r.success) e = zErrors(r.error, "account.");
    } else if (s === 1) {
      const schema = audience === "investor" ? investorSchema : audience === "institution" ? institutionSchema : individualSchema;
      const r = schema.safeParse(details());
      if (!r.success) e = zErrors(r.error, "details.");
      if (audience === "institution" && !ins.institution_id) e["details.institution_id"] = "Choose your institution, or “Other”";
    } else if (s === 2 && !accept) {
      e["consent.accept_terms"] = "Please accept the terms and privacy notice to continue";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    setMessage(null);
    if (!validateStep(step)) {
      requestAnimationFrame(() => (document.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus());
      return;
    }
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    start(async () => {
      const res = await registerAccount({ audience, account, details: details(), consent: { accept_terms: true } } as never);
      if (!res.ok) {
        setMessage(res.message ?? "Something went wrong.");
        if (res.fieldErrors) {
          setErrors(res.fieldErrors);
          if (Object.keys(res.fieldErrors).some((k) => k.startsWith("account."))) setStep(0);
          else if (Object.keys(res.fieldErrors).some((k) => k.startsWith("details."))) setStep(1);
        }
        return;
      }
      if (res.needsEmailConfirmation) { setConfirmSent(res.message ?? ""); return; }
      onDone?.();
      router.push(res.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  const err = (k: string) => errors[k];
  const a = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": describedBy(k, errors[k]) });

  if (confirmSent) {
    return (
      <div className="space-y-4 py-4 text-center">
        <MailCheck className="mx-auto size-10 text-success" aria-hidden />
        <p className="text-lg font-semibold text-primary">Check your email</p>
        <p className="text-sm text-muted-foreground">{confirmSent}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); next(); }} className="space-y-6">
      <ol className="grid grid-cols-3 gap-2" aria-label="Registration steps">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className="space-y-1.5">
            <span className={cn("block h-1 rounded-full", i < step ? "bg-success" : i === step ? "bg-primary" : "bg-border")} />
            <span className={cn("flex items-center gap-1 text-xs font-semibold", i === step ? "text-primary" : "text-subtle-foreground")}>
              {i < step && <Check className="size-3" aria-hidden />} {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      {message && <Notice tone="danger">{message}</Notice>}

      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="account.full_name" label={audience === "institution" ? "Your full name (nodal officer)" : audience === "investor" ? "Contact person's full name" : "Full name"} required error={err("account.full_name")} className="sm:col-span-2">
            <Input id="account.full_name" autoComplete="name" value={account.full_name} onChange={(e) => setAccount({ ...account, full_name: e.target.value })} {...a("account.full_name")} />
          </Field>
          <Field id="account.email" label={audience === "individual" ? "Email" : "Official email"} required error={err("account.email")}>
            <Input id="account.email" type="email" autoComplete="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} {...a("account.email")} />
          </Field>
          <Field id="account.mobile" label="Mobile with country code" required error={err("account.mobile")}>
            <Input id="account.mobile" type="tel" autoComplete="tel" inputMode="tel" value={account.mobile} onChange={(e) => setAccount({ ...account, mobile: e.target.value })} {...a("account.mobile")} />
          </Field>
          <Field id="account.password" label="Create a password" required hint="At least 8 characters, with a letter and a number." error={err("account.password")} className="sm:col-span-2">
            <Input id="account.password" type="password" autoComplete="new-password" value={account.password} onChange={(e) => setAccount({ ...account, password: e.target.value })} {...a("account.password")} />
          </Field>
        </div>
      )}

      {step === 1 && audience === "investor" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="details.category" label="Investor category" required error={err("details.category")}>
            <Select id="details.category" value={inv.category} onChange={(e) => setInv({ ...inv, category: e.target.value })} {...a("details.category")}>
              <option value="">Choose one</option>
              {INVESTOR_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
          <Field id="details.country" label="Country" required error={err("details.country")}>
            <Input id="details.country" value={inv.country} onChange={(e) => setInv({ ...inv, country: e.target.value })} {...a("details.country")} />
          </Field>
          <Field id="details.organisation_name" label="Company or legal organisation name" required error={err("details.organisation_name")} className="sm:col-span-2">
            <Input id="details.organisation_name" autoComplete="organization" value={inv.organisation_name} onChange={(e) => setInv({ ...inv, organisation_name: e.target.value })} {...a("details.organisation_name")} />
          </Field>
          <Field id="details.designation" label="Your designation" error={err("details.designation")}>
            <Input id="details.designation" value={inv.designation} onChange={(e) => setInv({ ...inv, designation: e.target.value })} />
          </Field>
          <Field id="details.website" label="Website" error={err("details.website")}>
            <Input id="details.website" type="url" placeholder="https://" value={inv.website} onChange={(e) => setInv({ ...inv, website: e.target.value })} {...a("details.website")} />
          </Field>
          <div className="sm:col-span-2">
            <ChipGroup name="sectors" legend="Sectors of interest" options={SECTORS.map((s) => ({ value: s, label: s }))} values={inv.sectors} onChange={(v) => setInv({ ...inv, sectors: v })} />
          </div>
          <div className="sm:col-span-2">
            <ChipGroup name="engagement_types" legend="How you'd like to engage" options={ENGAGEMENT_TYPES} values={inv.engagement_types} onChange={(v) => setInv({ ...inv, engagement_types: v })} />
          </div>
          <div className="sm:col-span-2">
            <ChipGroup name="preferred_stages" legend="Preferred project stage" options={PROJECT_STAGES} values={inv.preferred_stages} onChange={(v) => setInv({ ...inv, preferred_stages: v })} />
          </div>
          <div className="sm:col-span-2">
            <ChipGroup name="ygic_roles" legend="Interest in YGIC" options={YGIC_ROLES} values={inv.ygic_roles} onChange={(v) => setInv({ ...inv, ygic_roles: v })} />
          </div>
          <Field id="details.investment_range" label="Typical investment range" hint="Private. Only you and OneGrasp investor relations can see this." className="sm:col-span-2">
            <Input id="details.investment_range" placeholder="e.g. ₹25 lakh – ₹1 crore" value={inv.investment_range} onChange={(e) => setInv({ ...inv, investment_range: e.target.value })} />
          </Field>
        </div>
      )}

      {step === 1 && audience === "institution" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="details.state" label="State" required error={err("details.state")}>
            <Select id="details.state" value={ins.state} onChange={(e) => setIns({ ...ins, state: e.target.value, institution_id: "" })} {...a("details.state")}>
              <option value="">Choose state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field id="details.institution_type" label="Institution type" required error={err("details.institution_type")}>
            <Select id="details.institution_type" value={ins.institution_type} onChange={(e) => setIns({ ...ins, institution_type: e.target.value, institution_id: "" })} {...a("details.institution_type")}>
              <option value="">Choose type</option>
              {INSTITUTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <InstitutionCombobox state={ins.state} type={ins.institution_type} value={ins.institution_id}
              onSelect={(id) => setIns((s) => ({ ...s, institution_id: id }))} error={err("details.institution_id")} />
          </div>
          {ins.institution_id === OTHER && (
            <div className="grid gap-4 rounded-md border border-[#ecc8d0] bg-programme-soft/50 p-4 sm:col-span-2 sm:grid-cols-2">
              <Field id="details.institution_name" label="Institution's full name" required error={err("details.institution_name")} className="sm:col-span-2">
                <Input id="details.institution_name" value={ins.institution_name} onChange={(e) => setIns({ ...ins, institution_name: e.target.value })} {...a("details.institution_name")} />
              </Field>
              <Field id="details.district" label="District" required error={err("details.district")}>
                <Input id="details.district" value={ins.district} onChange={(e) => setIns({ ...ins, district: e.target.value })} {...a("details.district")} />
              </Field>
              <Field id="details.website" label="Website">
                <Input id="details.website" type="url" placeholder="https://" value={ins.website} onChange={(e) => setIns({ ...ins, website: e.target.value })} />
              </Field>
              <Field id="details.address" label="Address" className="sm:col-span-2">
                <Input id="details.address" value={ins.address} onChange={(e) => setIns({ ...ins, address: e.target.value })} />
              </Field>
              <Field id="details.proof_details" label="Recognition details" hint="UDISE code, AISHE code, affiliation or registration number, if you have one." className="sm:col-span-2">
                <Input id="details.proof_details" value={ins.proof_details} onChange={(e) => setIns({ ...ins, proof_details: e.target.value })} />
              </Field>
            </div>
          )}
          <Field id="details.principal_name" label="Principal or director's name" required error={err("details.principal_name")}>
            <Input id="details.principal_name" value={ins.principal_name} onChange={(e) => setIns({ ...ins, principal_name: e.target.value })} {...a("details.principal_name")} />
          </Field>
          <Field id="details.designation" label="Your designation" required error={err("details.designation")}>
            <Input id="details.designation" placeholder="e.g. Innovation cell coordinator" value={ins.designation} onChange={(e) => setIns({ ...ins, designation: e.target.value })} {...a("details.designation")} />
          </Field>
          <Field id="details.official_email" label="Institution's official email" required error={err("details.official_email")}>
            <Input id="details.official_email" type="email" value={ins.official_email} onChange={(e) => setIns({ ...ins, official_email: e.target.value })} {...a("details.official_email")} />
          </Field>
          <Field id="details.student_strength_band" label="Student strength">
            <Select id="details.student_strength_band" value={ins.student_strength_band} onChange={(e) => setIns({ ...ins, student_strength_band: e.target.value })}>
              <option value="">Choose a range</option>
              {STUDENT_STRENGTH.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field id="details.departments" label="Departments or classes offered" hint="Separate with commas, e.g. Classes 6–10, CSE, ECE" className="sm:col-span-2">
            <Input id="details.departments" value={ins.departments} onChange={(e) => setIns({ ...ins, departments: e.target.value })} />
          </Field>
        </div>
      )}

      {step === 1 && audience === "individual" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="details.category" label="What describes you best?" required error={err("details.category")}>
            <Select id="details.category" value={indv.category} onChange={(e) => setIndv({ ...indv, category: e.target.value, subcategory: "" })} {...a("details.category")}>
              <option value="">Choose one</option>
              {INDIVIDUAL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
          {subOptions?.sub ? (
            <Field id="details.subcategory" label="Class" required error={err("details.subcategory")}>
              <Select id="details.subcategory" value={indv.subcategory} onChange={(e) => setIndv({ ...indv, subcategory: e.target.value })}>
                <option value="">Choose class group</option>
                {subOptions.sub.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
          ) : (
            <Field id="details.course_or_designation" label="Course, degree or designation">
              <Input id="details.course_or_designation" placeholder="e.g. B.Tech CSE, 3rd year" value={indv.course_or_designation} onChange={(e) => setIndv({ ...indv, course_or_designation: e.target.value })} />
            </Field>
          )}
          <Field id="details.date_of_birth" label="Date of birth" required error={err("details.date_of_birth")} hint="Used to apply the right safeguards. Never shown to investors.">
            <Input id="details.date_of_birth" type="date" value={indv.date_of_birth} onChange={(e) => setIndv({ ...indv, date_of_birth: e.target.value })} {...a("details.date_of_birth")} />
          </Field>
          <Field id="details.state" label="State" required error={err("details.state")}>
            <Select id="details.state" value={indv.state} onChange={(e) => setIndv({ ...indv, state: e.target.value })} {...a("details.state")}>
              <option value="">Choose state</option>
              {[...STATES, "Other state", "Outside India"].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field id="details.district" label="District" required error={err("details.district")}>
            <Input id="details.district" value={indv.district} onChange={(e) => setIndv({ ...indv, district: e.target.value })} {...a("details.district")} />
          </Field>
          <Field id="details.city" label="City or town">
            <Input id="details.city" value={indv.city} onChange={(e) => setIndv({ ...indv, city: e.target.value })} />
          </Field>
          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-sm font-semibold">Do you already have an idea? <span className="text-danger" aria-hidden>*</span></legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {[["yes", "Yes, I have one"], ["no", "Not yet"], ["exploring", "I'm exploring"]].map(([v, l]) => (
                <label key={v} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2.5 text-sm font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
                  indv.has_idea === v ? "border-primary bg-primary text-white" : "border-border-strong bg-white")}>
                  <input type="radio" name="has_idea" value={v} checked={indv.has_idea === v} onChange={() => setIndv({ ...indv, has_idea: v })} className="sr-only" />
                  {l}
                </label>
              ))}
            </div>
            {err("details.has_idea") && <p className="text-xs font-semibold text-danger">{err("details.has_idea")}</p>}
          </fieldset>
          <div className="sm:col-span-2">
            <InstitutionCombobox required={false} label="Your school, college or employer in the directory" state={STATES.includes(indv.state as never) ? indv.state : undefined}
              value={indv.institution_id} onSelect={(id) => setIndv((s) => ({ ...s, institution_id: id }))} />
          </div>
          {indv.institution_id === OTHER && (
            <Field id="details.current_organisation" label="School, college or employer name" className="sm:col-span-2">
              <Input id="details.current_organisation" value={indv.current_organisation} onChange={(e) => setIndv({ ...indv, current_organisation: e.target.value })} />
            </Field>
          )}
          <Field id="details.invite_code" label="Institution invite code" hint="If your institution gave you a code, enter it to link your account.">
            <Input id="details.invite_code" className="uppercase" value={indv.invite_code} onChange={(e) => setIndv({ ...indv, invite_code: e.target.value })} />
          </Field>
          <Field id="details.discipline" label="Discipline or sector of interest">
            <Input id="details.discipline" placeholder="e.g. Agriculture, AI, Health" value={indv.discipline} onChange={(e) => setIndv({ ...indv, discipline: e.target.value })} />
          </Field>
          {minor && (
            <div className="grid gap-4 rounded-md border border-[#efd9a8] bg-warning-soft/60 p-4 sm:col-span-2 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-warning"><ShieldCheck className="size-4" aria-hidden /> A parent or guardian needs to give consent</p>
                <p className="mt-1 text-sm text-foreground/80">We'll email them a link. Until they agree, you can explore your dashboard but can't register for events or submit to YGIC.</p>
              </div>
              <Field id="details.guardian_name" label="Parent or guardian's name" required error={err("details.guardian_name")}>
                <Input id="details.guardian_name" value={indv.guardian_name} onChange={(e) => setIndv({ ...indv, guardian_name: e.target.value })} {...a("details.guardian_name")} />
              </Field>
              <Field id="details.guardian_relationship" label="Relationship">
                <Select id="details.guardian_relationship" value={indv.guardian_relationship} onChange={(e) => setIndv({ ...indv, guardian_relationship: e.target.value })}>
                  {["Parent", "Mother", "Father", "Legal guardian"].map((r) => <option key={r}>{r}</option>)}
                </Select>
              </Field>
              <Field id="details.guardian_email" label="Their email" required error={err("details.guardian_email")}>
                <Input id="details.guardian_email" type="email" value={indv.guardian_email} onChange={(e) => setIndv({ ...indv, guardian_email: e.target.value })} {...a("details.guardian_email")} />
              </Field>
              <Field id="details.guardian_mobile" label="Their mobile">
                <Input id="details.guardian_mobile" type="tel" value={indv.guardian_mobile} onChange={(e) => setIndv({ ...indv, guardian_mobile: e.target.value })} />
              </Field>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-md border border-border bg-background p-4">
            <p className="text-sm font-semibold text-primary">What happens next</p>
            <ol className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {AUDIENCE_COPY[audience].next.map((n, i) => (
                <li key={n} className="flex gap-2"><span className="font-semibold text-accent-strong">{i + 1}.</span>{n}</li>
              ))}
            </ol>
          </div>
          {audience === "individual" && (indv.institution_id || indv.invite_code) && (
            <label className="flex items-start gap-3 rounded-md border border-border bg-white p-4 text-sm">
              <input type="checkbox" className="mt-0.5 size-4 accent-[#08132a]" checked={indv.share_with_institution} onChange={(e) => setIndv({ ...indv, share_with_institution: e.target.checked })} />
              <span><span className="font-semibold">Share my participation with my institution.</span> They see your name, category and project status, never your contact details. You can change this later.</span>
            </label>
          )}
          {audience === "investor" && (
            <p className="rounded-md border border-border bg-white p-4 text-sm text-muted-foreground">
              By registering you agree to keep innovators' project information confidential, and you understand that an expression of interest is not an investment commitment.
            </p>
          )}
          <label className={cn("flex items-start gap-3 rounded-md border bg-white p-4 text-sm", errors["consent.accept_terms"] ? "border-danger" : "border-border")}>
            <input type="checkbox" id="consent.accept_terms" className="mt-0.5 size-4 accent-[#08132a]" checked={accept} onChange={(e) => setAccept(e.target.checked)}
              aria-invalid={!!errors["consent.accept_terms"]} aria-describedby={errors["consent.accept_terms"] ? "consent-error" : undefined} />
            <span>I have read and accept the <Link href="/terms" target="_blank" className="font-semibold text-primary underline">terms</Link> and <Link href="/privacy" target="_blank" className="font-semibold text-primary underline">privacy notice</Link>.{minor && " My parent or guardian will be asked for consent separately."}</span>
          </label>
          {errors["consent.accept_terms"] && <p id="consent-error" className="-mt-2 text-xs font-semibold text-danger">{errors["consent.accept_terms"]}</p>}
        </div>
      )}

      <div className={cn("flex items-center justify-between gap-3 border-t border-border pt-5", compact && "sticky bottom-0 -mx-6 -mb-6 bg-white px-6 pb-6 sm:-mx-8 sm:-mb-8 sm:px-8 sm:pb-8")}>
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => { setErrors({}); setStep(step - 1); }}><ArrowLeft className="size-4" aria-hidden /> Back</Button>
        ) : (
          <p className="text-sm text-muted-foreground">Already registered? <Link href="/login" className="font-semibold text-primary underline">Log in</Link></p>
        )}
        <Button type="submit" variant={audience === "individual" ? "primary" : audience === "investor" ? "primary" : "primary"} disabled={pending}>
          {pending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Creating your account</>
            : step === STEPS.length - 1 ? <>Create my account <Check className="size-4" aria-hidden /></> : <>Continue <ArrowRight className="size-4" aria-hidden /></>}
        </Button>
      </div>
    </form>
  );
}
