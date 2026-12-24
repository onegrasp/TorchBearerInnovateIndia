"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import type { Video } from "@/lib/media";
import { cn } from "@/lib/utils";

/** Shows the thumbnail and loads YouTube only when the visitor presses play. */
export function VideoPlayer({ video, className, priority }: { video: Video; className?: string; priority?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={cn("relative aspect-video overflow-hidden rounded-sm bg-black", className)}>
      {playing ? (
        <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
          title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play video: ${video.title}`}>
          <Image src={video.thumb} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" priority={priority} />
          <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/30" />
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-primary shadow-xl transition-transform group-hover:scale-105 md:size-20">
            <Play className="ml-1 size-7 fill-current md:size-8" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}

export function VideoCard({ video }: { video: Video }) {
  return (
    <figure>
      <VideoPlayer video={video} />
      <figcaption className="mt-2.5">
        <span className="eyebrow text-accent-strong">{video.label}</span>
        <span className="mt-0.5 block text-sm font-semibold leading-snug text-foreground">{video.title}</span>
      </figcaption>
    </figure>
  );
}
