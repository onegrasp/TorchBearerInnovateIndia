"use client";

import Image from "next/image";
import { Expand } from "lucide-react";
import { useState } from "react";
import type { Photo } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Lightbox } from "./lightbox";

/** Square-tile photo grid with captions, in the style of institutional photo galleries. */
export function PhotoGrid({ photos, meta, columns = 4, limit, className }: { photos: Photo[]; meta?: string; columns?: 2 | 3 | 4; limit?: number; className?: string }) {
  const [i, setI] = useState<number | null>(null);
  const shown = limit ? photos.slice(0, limit) : photos;
  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3 md:gap-4", columns === 4 ? "md:grid-cols-3 lg:grid-cols-4" : columns === 2 ? "" : "md:grid-cols-3", className)}>
        {shown.map((p, idx) => (
          <li key={p.src}>
            <button type="button" onClick={() => setI(idx)} className="group block w-full text-left" aria-label={`Open photo: ${p.caption}`}>
              <span className="relative block aspect-square overflow-hidden rounded-sm bg-surface-muted">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-sm bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100"><Expand className="size-4" aria-hidden /></span>
              </span>
              <span className="mt-1.5 block border-l-2 border-accent pl-2.5 text-[0.8rem] font-medium leading-snug text-foreground">{p.caption}</span>
              {meta && <span className="block pl-3 text-xs text-subtle-foreground">{meta}</span>}
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={shown.map((p) => ({ ...p, meta }))} index={i} onIndex={setI} />
    </>
  );
}

/** Editorial mosaic: one large photo with smaller ones stacked beside it. */
export function PhotoMosaic({ photos, meta }: { photos: Photo[]; meta?: string }) {
  const [i, setI] = useState<number | null>(null);
  const shown = photos.slice(0, 4);
  return (
    <>
      <div className="grid gap-2 md:grid-cols-3 md:gap-3">
        {shown.map((p, idx) => (
          <button key={p.src} type="button" onClick={() => setI(idx)} aria-label={`Open photo: ${p.caption}`}
            className={cn("group relative overflow-hidden rounded-sm bg-surface-muted", idx === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-3 md:aspect-auto md:min-h-[420px]" : "hidden aspect-[3/2] md:block")}>
            <Image src={p.src} alt={p.alt} fill sizes={idx === 0 ? "(min-width:768px) 60vw, 100vw" : "25vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2.5 pt-10 text-left text-xs font-medium text-white md:text-sm">{p.caption}</span>
          </button>
        ))}
      </div>
      <Lightbox items={shown.map((p) => ({ ...p, meta }))} index={i} onIndex={setI} />
    </>
  );
}
