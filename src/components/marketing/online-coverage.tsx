import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ONLINE_COVERAGE } from "@/content/press";

export function OnlineCoverage({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-lg font-semibold text-primary">Our press release, online</h3>
      <p className="mt-1 text-sm text-muted-foreground">Youth innovation programme in Kadapa, published as a press release on 23 December 2026.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ONLINE_COVERAGE.map((c) => (
          <li key={c.outlet}>
            <a href={c.href} target="_blank" rel="noopener" className="flex items-center justify-between gap-3 rounded-md border border-border bg-white px-4 py-3 font-semibold text-primary hover:border-primary">
              {c.outlet}<ExternalLink className="size-4 text-accent-strong" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm"><Link href="/blogs/onegrasp-youth-innovation-programme-kadapa#coverage" className="font-semibold text-primary underline underline-offset-4">Read the story and see all the links</Link></p>
    </div>
  );
}
