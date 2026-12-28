import { KADAPA_COVERAGE } from "@/content/coverage";

export function CoverageList() {
  return (
    <section id="coverage" aria-labelledby="coverage-title" className="mt-10 scroll-mt-28">
      <h2 id="coverage-title" className="h-section text-[1.35rem] text-primary">Where the press release appears</h2>
      <p className="mt-2 text-sm text-muted-foreground">{KADAPA_COVERAGE.length} links to news sites and aggregators. This was distributed as a press release; it is not independent editorial reporting. Links open in a new tab.</p>
      <ol className="mt-4 columns-1 gap-6 text-sm sm:columns-2 md:columns-3">
        {KADAPA_COVERAGE.map(([outlet, href]) => (
          <li key={href} className="break-inside-avoid border-b border-border">
            <a href={href} target="_blank" rel="noopener" className="block py-2 text-primary hover:underline">{outlet}</a>
          </li>
        ))}
      </ol>
    </section>
  );
}
