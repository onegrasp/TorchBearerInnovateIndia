"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, describedBy } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import { INDIVIDUAL_CATEGORIES, INSTITUTION_TYPES, INVESTOR_CATEGORIES, STATES } from "@/lib/content";
import { accountSchema, individualSchema, institutionSchema, investorSchema, type Audience } from "@/lib/validation/registration";
import { registerAccount } from "@/server/actions/auth";
import { InstitutionCombobox, OTHER } from "./institution-combobox";

type Errors = Record<string, string>;
function zErrors(err: z.ZodError, prefix = ""): Errors {
  const out: Errors = {};
  for (const i of err.issues) { const k = prefix + i.path.join("."); if (!out[k]) out[k] = i.message; }
  return out;
}

/** One short screen per account type. Everything else is collected later, inside the dashboard. */
export function RegistrationForm({ audience, inviteCode = "", months = [] }: { audience: Audience; inviteCode?: string; months?: { id: string; starts_at: string }[] }) {
  const [eventId, setEventId] = useState("");
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [account, setAccount] = useState({ full_name: "", email: "", mobile: "+91 ", password: "" });
  const [inv, setInv] = useState({ category: "", organisation_name: "", country: "India" });
  const [ins, setIns] = useState({ state: "", institution_type: "", institution_id: "", institution_name: "", district: "", principal_name: "" });
  const [indv, setIndv] = useState({ category: "", date_of_birth: "", invite_code: inviteCode, share_with_institution: true });
  const [accept, setAccept] = useState(false);


  function details() {
    if (audience === "investor") return inv;
    if (audience === "institution") return { ...ins, institution_id: ins.institution_id === OTHER ? "" : ins.institution_id, official_email: account.email };
    return indv;
  }

  function submit() {
    setMessage(null);
    const schema = audience === "investor" ? investorSchema : audience === "institution" ? institutionSchema : individualSchema;
    const a1 = accountSchema.safeParse(account);
    const a2 = schema.safeParse(details());
    const e: Errors = { ...(a1.success ? {} : zErrors(a1.error, "account.")), ...(a2.success ? {} : zErrors(a2.error, "details.")) };
    if (audience === "institution" && !ins.institution_id) e["details.institution_id"] = "Choose your institution, or “Other”";
    if (!accept) e["consent.accept_terms"] = "Please accept the terms and privacy notice to continue";
    if (months.length && !eventId) e["event_id"] = "Choose the month you will attend";
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => (document.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus());
      return;
    }
    start(async () => {
      const res = await registerAccount({ audience, account, details: details(), consent: { accept_terms: true }, event_id: eventId || undefined } as never);
      if (!res.ok) {
        setMessage(res.message ?? "Something went wrong.");
        if (res.fieldErrors) setErrors(res.fieldErrors);
        return;
      }
      if (res.needsEmailConfirmation) { setConfirmSent(res.message ?? ""); return; }
      router.push(res.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  const err = (k: string) => errors[k];
  const a = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": describedBy(k, errors[k]) });

  if (confirmSent) {
    return (
      <div className="space-y-4 rounded-md border border-border p-6 text-center">
        <MailCheck className="mx-auto size-10 text-success" aria-hidden />
        <p className="text-lg font-semibold text-primary">Check your email</p>
        <p className="text-sm text-muted-foreground">{confirmSent}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-6">
      {message && <Notice tone="danger">{message}</Notice>}

      <div className="grid gap-4 sm:grid-cols-2">
        {months.length > 0 && (
          <Field id="event_id" label="Month you will attend" required error={err("event_id")} hint="Fourth Saturday of the month, in Hyderabad." className="sm:col-span-2">
            <Select id="event_id" value={eventId} onChange={(e) => setEventId(e.target.value)} {...a("event_id")}>
              <option value="">Choose a month</option>
              {months.map((m) => <option key={m.id} value={m.id}>{formatDate(m.starts_at, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</option>)}
            </Select>
          </Field>
        )}
        {audience === "individual" && (<>
          <Field id="details.category" label="I am a" required error={err("details.category")}>
            <Select id="details.category" value={indv.category} onChange={(e) => setIndv({ ...indv, category: e.target.value })} {...a("details.category")}>
              <option value="">Choose one</option>
              {INDIVIDUAL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
        </>)}

        {audience === "investor" && (<>
          <Field id="details.organisation_name" label="Company or organisation" required error={err("details.organisation_name")}>
            <Input id="details.organisation_name" autoComplete="organization" value={inv.organisation_name} onChange={(e) => setInv({ ...inv, organisation_name: e.target.value })} {...a("details.organisation_name")} />
          </Field>
          <Field id="details.category" label="Investor type" required error={err("details.category")}>
            <Select id="details.category" value={inv.category} onChange={(e) => setInv({ ...inv, category: e.target.value })} {...a("details.category")}>
              <option value="">Choose one</option>
              {INVESTOR_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
          <Field id="details.country" label="Country" required error={err("details.country")} className="sm:col-span-2">
            <Input id="details.country" autoComplete="country-name" value={inv.country} onChange={(e) => setInv({ ...inv, country: e.target.value })} {...a("details.country")} />
          </Field>
        </>)}

        {audience === "institution" && (<>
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
          {ins.institution_id === OTHER && (<>
            <Field id="details.institution_name" label="Institution's full name" required error={err("details.institution_name")}>
              <Input id="details.institution_name" value={ins.institution_name} onChange={(e) => setIns({ ...ins, institution_name: e.target.value })} {...a("details.institution_name")} />
            </Field>
            <Field id="details.district" label="District" required error={err("details.district")}>
              <Input id="details.district" value={ins.district} onChange={(e) => setIns({ ...ins, district: e.target.value })} {...a("details.district")} />
            </Field>
          </>)}
          <Field id="details.principal_name" label="Principal or director's name" required error={err("details.principal_name")} className="sm:col-span-2">
            <Input id="details.principal_name" value={ins.principal_name} onChange={(e) => setIns({ ...ins, principal_name: e.target.value })} {...a("details.principal_name")} />
          </Field>
        </>)}

        <Field id="account.full_name" label={audience === "individual" ? "Full name" : "Your full name"} required error={err("account.full_name")}>
          <Input id="account.full_name" autoComplete="name" value={account.full_name} onChange={(e) => setAccount({ ...account, full_name: e.target.value })} {...a("account.full_name")} />
        </Field>
        <Field id="account.mobile" label="Mobile with country code" required error={err("account.mobile")}>
          <Input id="account.mobile" type="tel" autoComplete="tel" inputMode="tel" value={account.mobile} onChange={(e) => setAccount({ ...account, mobile: e.target.value })} {...a("account.mobile")} />
        </Field>
        <Field id="account.email" label={audience === "individual" ? "Email" : "Official email"} required error={err("account.email")}>
          <Input id="account.email" type="email" autoComplete="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} {...a("account.email")} />
        </Field>
        <Field id="account.password" label="Create a password" required hint="8 or more characters, with a letter and a number." error={err("account.password")}>
          <Input id="account.password" type="password" autoComplete="new-password" value={account.password} onChange={(e) => setAccount({ ...account, password: e.target.value })} {...a("account.password")} />
        </Field>

        {audience === "individual" && (<>
          <Field id="details.date_of_birth" label="Date of birth" required error={err("details.date_of_birth")} hint="Never shown to investors.">
            <Input id="details.date_of_birth" type="date" value={indv.date_of_birth} onChange={(e) => setIndv({ ...indv, date_of_birth: e.target.value })} {...a("details.date_of_birth")} />
          </Field>
          <Field id="details.invite_code" label="Institution code" hint="Only if your school or college gave you one.">
            <Input id="details.invite_code" className="uppercase" value={indv.invite_code} onChange={(e) => setIndv({ ...indv, invite_code: e.target.value })} />
          </Field>
        </>)}

      </div>

      {audience === "individual" && indv.invite_code && (
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-[#08132a]" checked={indv.share_with_institution} onChange={(e) => setIndv({ ...indv, share_with_institution: e.target.checked })} />
          <span>Share my participation with my institution. They never see my contact details.</span>
        </label>
      )}
      <div>
        <label className={cn("flex items-start gap-3 text-sm", errors["consent.accept_terms"] && "text-danger")}>
          <input type="checkbox" id="consent.accept_terms" className="mt-0.5 size-4 accent-[#08132a]" checked={accept} onChange={(e) => setAccept(e.target.checked)}
            aria-invalid={!!errors["consent.accept_terms"]} aria-describedby={errors["consent.accept_terms"] ? "consent-error" : undefined} />
          <span>I accept the <Link href="/terms" target="_blank" className="font-semibold underline">terms</Link> and <Link href="/privacy" target="_blank" className="font-semibold underline">privacy notice</Link>.{audience === "investor" && " I will keep project information confidential."}</span>
        </label>
        {errors["consent.accept_terms"] && <p id="consent-error" className="mt-1 text-xs font-semibold text-danger">{errors["consent.accept_terms"]}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Creating your account</> : "Register and continue to payment"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">Already registered? <Link href="/login" className="font-semibold text-primary underline">Log in</Link></p>
    </form>
  );
}
