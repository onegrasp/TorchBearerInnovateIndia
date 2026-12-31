import Link from "next/link";
import { RegistrationForm } from "@/components/registration/registration-form";
import { AUDIENCE_COPY } from "@/lib/content";
import { cn, formatINR } from "@/lib/utils";
import { getFee, getUpcomingMonths } from "@/lib/access";

export const metadata = { title: "Register", alternates: { canonical: "/register" } };

const TABS = [["individual", "Student or individual"], ["institution", "School or college"], ["investor", "Investor"]] as const;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string; code?: string }> }) {
  const { type, code } = await searchParams;
  const audience = (TABS.find(([v]) => v === type)?.[0] ?? "individual") as "individual" | "institution" | "investor";
  const [fee, months] = await Promise.all([getFee(audience), getUpcomingMonths()]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-primary">{AUDIENCE_COPY[audience].title}</h1>
        <p className="mt-2 text-muted-foreground">{AUDIENCE_COPY[audience].intro} It takes about two minutes.</p>
        {fee && <p className="mt-3 rounded-md border border-border bg-surface-warm px-4 py-3 text-sm font-semibold text-primary">Registration fee: {formatINR(fee.amount_paise)}, including {fee.tax_rate_bps / 100}% GST. You pay right after creating your account.</p>}
      </div>
      <p className="text-sm font-semibold text-primary">Choose who you are:</p>
      <nav aria-label="Account type" className="grid grid-cols-3 gap-1 rounded-md bg-surface-muted p-1">
        {TABS.map(([v, l]) => (
          <Link key={v} href={`/register?type=${v}`} aria-current={audience === v ? "page" : undefined}
            className={cn("rounded-md px-3 py-2 text-center text-sm font-semibold", audience === v ? "bg-white text-primary shadow-sm" : "text-muted-foreground")}>{l}</Link>
        ))}
      </nav>
      <RegistrationForm key={audience} audience={audience} inviteCode={code?.slice(0, 12)} months={months} />
    </div>
  );
}
