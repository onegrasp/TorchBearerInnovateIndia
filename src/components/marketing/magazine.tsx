import Image from "next/image";
import { BookOpen, Download } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

const PDF = "/media/magazine/awardees-magazine-august-2026.pdf";

/** The Awardees Magazine issue carrying the DPS special report. */
export function Magazine() {
  return (
    <section id="magazine" aria-labelledby="magazine-title" className="scroll-mt-28 bg-primary py-12 text-white">
      <div className="container-page grid items-center gap-8 md:grid-cols-[260px_1fr] lg:gap-12">
        <a href={PDF} target="_blank" rel="noopener" className="mx-auto block w-full max-w-[260px] overflow-hidden rounded-md shadow-2xl ring-1 ring-white/20">
          <Image src="/media/magazine/cover-august-2026.webp" alt="Cover of Awardees Magazine USA, August 2026, issue 2. Read the magazine" width={800} height={1035} sizes="260px" />
        </a>
        <div>
          <p className="eyebrow text-accent">August 2026 · Issue 02</p>
          <h2 id="magazine-title" className="mt-2 text-2xl font-semibold sm:text-3xl">Awardees Magazine, USA</h2>
          <p className="mt-3 max-w-2xl text-white/80">This issue carries a special report, DPS – The Torchbearer, on the student innovation projects from DPS Bowrampet, alongside an interview, a law feature and research updates.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={PDF} target="_blank" rel="noopener" className={buttonClass("gold", "md")}><BookOpen className="size-4" aria-hidden /> Read the magazine</a>
            <a href={PDF} download className={buttonClass("light", "md")}><Download className="size-4" aria-hidden /> Download PDF (3 MB)</a>
          </div>
          <p className="mt-4 text-sm text-white/65">A magazine feature is part of the paid Torchbearer Programme. Editorial acceptance is not guaranteed.</p>
        </div>
      </div>
    </section>
  );
}
