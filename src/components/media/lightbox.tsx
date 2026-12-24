"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect } from "react";

export type LightboxItem = { src: string; alt: string; caption: string; meta?: string; w: number; h: number };

export function Lightbox({ items, index, onIndex }: { items: LightboxItem[]; index: number | null; onIndex: (i: number | null) => void }) {
  const open = index !== null;
  const item = open ? items[index] : null;
  const go = useCallback((d: number) => { if (index !== null) onIndex((index + d + items.length) % items.length); }, [index, items.length, onIndex]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open, go]);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onIndex(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#050b18]/95" />
        <Dialog.Content className="fixed inset-0 z-[81] flex flex-col p-3 md:p-6" aria-describedby={undefined}>
          <div className="flex items-center justify-between gap-4 text-white">
            <p className="text-sm text-white/70 num">{index !== null ? index + 1 : 0} / {items.length}</p>
            <Dialog.Close className="grid size-10 place-items-center rounded-md border border-white/20 hover:bg-white/10" aria-label="Close"><X className="size-5" /></Dialog.Close>
          </div>
          {item && (
            <figure className="relative mt-3 flex min-h-0 flex-1 flex-col items-center justify-center">
              <div className="relative min-h-0 w-full flex-1">
                <Image src={item.src} alt={item.alt} fill sizes="100vw" className="object-contain" />
              </div>
              <figcaption className="mt-3 max-w-3xl text-center text-sm text-white/85">
                <Dialog.Title className="font-semibold text-white">{item.caption}</Dialog.Title>
                {item.meta && <span className="mt-0.5 block text-white/60">{item.meta}</span>}
              </figcaption>
            </figure>
          )}
          {items.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md bg-white/10 text-white hover:bg-white/20 md:left-6"><ChevronLeft className="size-6" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md bg-white/10 text-white hover:bg-white/20 md:right-6"><ChevronRight className="size-6" /></button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
