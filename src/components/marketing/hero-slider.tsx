"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Photo } from "@/lib/media";
import { cn } from "@/lib/utils";

export type Slide = { photo: Photo; title: string; text: string; href: string; cta: string; position?: string };

/** Full-width photo slider with a caption band, in the style of government and university portals. */
export function HeroSlider({ slides, children }: { slides: Slide[]; children?: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((d: number) => setI((v) => (v + d + slides.length) % slides.length), [slides.length]);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => go(1), 6000);
    return () => window.clearInterval(t);
  }, [paused, go]);
  const s = slides[i];
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="relative isolate overflow-hidden bg-primary text-white"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative h-[760px] sm:h-[680px] lg:h-[640px]">
        {slides.map((sl, n) => (Math.abs(n - i) <= 1 || (i === 0 && n === slides.length - 1) || (i === slides.length - 1 && n === 0)) && (
          <div key={sl.photo.src} aria-hidden={n !== i} className={cn("absolute inset-0 transition-opacity duration-1000", n === i ? "opacity-100" : "opacity-0")}>
            <Image src={sl.photo.src} alt={n === i ? sl.photo.alt : ""} fill priority={n === 0} sizes="100vw" quality={90}
              className="object-cover" style={{ objectPosition: sl.position ?? "center" }} />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#061228]/80 via-[#061228]/40 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#061228]/75 to-transparent" aria-hidden />

        <div className="container-page relative flex h-full flex-col justify-end pb-20">
          {/* The name stays put while the slide captions change under it. */}
          <h1 className="mb-6">
            <span className="block text-[2.4rem] font-bold uppercase leading-none tracking-tight sm:text-6xl lg:text-7xl">Torchbearer</span>
            <span className="mt-2 block text-xl font-normal tracking-wide text-accent sm:text-2xl lg:text-3xl">Innovate India</span>
          </h1>
          {/* All captions share one grid cell, so the space fits the longest and nothing above it moves. */}
          <div className="grid max-w-2xl" aria-live="polite">
            {slides.map((sl, n) => (
              <div key={sl.photo.src} aria-hidden={n !== i} className={cn("[grid-area:1/1]", n === i ? "animate-[fadeUp_.7s_ease-out]" : "invisible")}>
                <h2 className="text-balance text-[1.35rem] font-semibold leading-snug sm:text-[1.7rem]">{sl.title}</h2>
                <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-white/85 sm:text-base">{sl.text}</p>
              </div>
            ))}
          </div>
          {children && <div className="mt-7 max-w-5xl">{children}</div>}
        </div>

        <div className="container-page absolute inset-x-0 bottom-6 flex items-center justify-between gap-4 sm:bottom-7">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
            {slides.map((sl, n) => (
              <button key={sl.photo.src} type="button" role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}: ${sl.title}`} onClick={() => setI(n)}
                className={cn("h-1.5 rounded-full transition-all", n === i ? "w-10 bg-accent" : "w-5 bg-white/45 hover:bg-white/70")} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slides" : "Pause slides"} className="grid size-10 place-items-center rounded-md border border-white/30 bg-black/20 hover:bg-black/40">{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="grid size-10 place-items-center rounded-md border border-white/30 bg-black/20 hover:bg-black/40"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next slide" className="grid size-10 place-items-center rounded-md border border-white/30 bg-black/20 hover:bg-black/40"><ChevronRight className="size-5" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
