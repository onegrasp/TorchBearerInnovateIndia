"use client";

import Image from "next/image";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { useState } from "react";
import type { PressItem } from "@/lib/media";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Lightbox } from "./lightbox";

const meta = (p: PressItem) => [p.publication, formatDate(p.date), p.edition, p.page && `Page ${p.page}`].filter(Boolean).join(" · ");
const toItems = (items: PressItem[]) => items.map((p) => ({ src: p.src, alt: `${p.publication} clipping: ${p.headlineEnglish}`, caption: p.headlineEnglish, meta: meta(p), w: 628, h: 787 }));

/** Style 1: the clippings themselves, as a wall of newspaper cuttings. */
export function PressWall({ items, limit, className }: { items: PressItem[]; limit?: number; className?: string }) {
  const [i, setI] = useState<number | null>(null);
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4", className)}>
        {shown.map((p, idx) => (
          <li key={p.src}>
            <button type="button" onClick={() => setI(idx)} className="group block w-full text-left" aria-label={`Read the ${p.publication} clipping`}>
              <span className="relative block aspect-[4/5] overflow-hidden border border-border bg-white shadow-[0_1px_0_rgba(16,24,40,.04),0_8px_24px_-12px_rgba(16,24,40,.25)] transition-shadow group-hover:shadow-[0_12px_32px_-12px_rgba(16,24,40,.4)]">
                <Image src={p.src} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover object-top" />
              </span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-primary">{p.publication}</span>
                <span className="text-xs text-subtle-foreground num">{formatDate(p.date)}</span>
              </span>
              <span className="mt-0.5 line-clamp-2 block text-[0.82rem] leading-snug text-muted-foreground">{p.headlineEnglish}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={toItems(shown)} index={i} onIndex={setI} />
    </>
  );
}

/** Style 2: a press register, like a newsroom coverage list. */
export function PressTable({ items }: { items: PressItem[] }) {
  const [i, setI] = useState<number | null>(null);
  return (
    <>
      <div className="overflow-hidden border border-border bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Press coverage</caption>
          <thead className="bg-surface-muted text-xs uppercase tracking-wider text-subtle-foreground">
            <tr><th scope="col" className="px-4 py-3 font-semibold">Date</th><th scope="col" className="px-4 py-3 font-semibold">Publication</th><th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Headline</th><th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Language</th><th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((p, idx) => (
              <tr key={p.src} className="align-top hover:bg-surface-muted/60">
                <td className="whitespace-nowrap px-4 py-3.5 text-muted-foreground num">{formatDate(p.date)}</td>
                <td className="px-4 py-3.5"><span className="font-semibold text-primary">{p.publication}</span>{(p.edition || p.page) && <span className="block text-xs text-subtle-foreground">{[p.edition, p.page && `Page ${p.page}`].filter(Boolean).join(" · ")}</span>}</td>
                <td className="hidden px-4 py-3.5 md:table-cell"><span className="text-foreground">{p.headlineEnglish}</span>{p.language !== "English" && <span lang="te" className="mt-0.5 block text-xs text-subtle-foreground">{p.headline}</span>}</td>
                <td className="hidden px-4 py-3.5 text-muted-foreground lg:table-cell">{p.language}</td>
                <td className="px-4 py-3.5 text-right">
                  <button type="button" onClick={() => setI(idx)} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-primary hover:underline">
                    <Newspaper className="size-4" aria-hidden /> View <ArrowUpRight className="size-3.5" aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Lightbox items={toItems(items)} index={i} onIndex={setI} />
    </>
  );
}
