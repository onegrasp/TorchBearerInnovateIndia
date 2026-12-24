import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";

export type Step = { title: string; text: string; href?: string; cta?: string };

/** Numbered instructions telling each account type what to do after registering. */
export function NextSteps({ title, description, steps, children }: { title: string; description: string; steps: Step[]; children?: React.ReactNode }) {
  return (
    <Card className="mb-8">
      <CardHeader title={title} description={description} />
      <CardBody>
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-white">{i + 1}</span>
              <div>
                <p className="font-semibold text-primary">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.text}</p>
                {s.href && <Link href={s.href} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary underline">{s.cta} <ArrowRight className="size-3.5" aria-hidden /></Link>}
              </div>
            </li>
          ))}
        </ol>
        {children}
      </CardBody>
    </Card>
  );
}
