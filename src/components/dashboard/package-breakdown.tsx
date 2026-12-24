import { Check } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { ProgrammePackage } from "@/lib/data/public";
import { formatINR } from "@/lib/utils";

/** The paid programme explained part by part, from the package configuration. */
export function PackageDetails({ pkg, title, intro }: { pkg: ProgrammePackage; title: string; intro: string }) {
  return (
    <Card className="mb-8">
      <CardHeader title={title} description={intro} />
      <CardBody>
        <div className="grid gap-4 md:grid-cols-2">
          {pkg.package_components.map((c, i) => (
            <div key={c.code} className="rounded-md border border-border p-4">
              <p className="text-xs font-semibold text-accent-strong">Benefit {i + 1} · Worth {formatINR(c.stated_value_paise)}</p>
              <p className="mt-1 font-semibold text-primary">{c.name}</p>
              {c.summary && <p className="mt-1 text-sm text-muted-foreground">{c.summary}</p>}
              <ul className="mt-3 space-y-1.5 text-sm">
                {c.includes.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />{x}</li>)}
              </ul>
              {c.terms_note && <p className="mt-3 text-xs text-muted-foreground">{c.terms_note}</p>}
            </div>
          ))}
          <div className="flex flex-col justify-center rounded-md bg-primary p-5 text-white">
            <p className="text-sm text-white/75">Total worth per student <s>{formatINR(pkg.total_stated_value_paise)}</s></p>
            <p className="mt-2 text-sm">Programme fee per student</p>
            <p className="num text-3xl font-semibold text-accent">{formatINR(pkg.fee_paise)}</p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
