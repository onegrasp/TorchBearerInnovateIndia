import Image from "next/image";
import type { Photo } from "@/lib/media";

/** A slow, continuously scrolling strip of event photos. Pauses on hover and for reduced motion. */
export function PhotoMarquee({ photos, label }: { photos: Photo[]; label: string }) {
  const loop = [...photos, ...photos];
  return (
    <div className="marquee overflow-hidden" role="region" aria-label={label}>
      <ul className="marquee-track gap-3">
        {loop.map((p, i) => (
          <li key={`${p.src}-${i}`} aria-hidden={i >= photos.length} className="relative h-44 w-[16.5rem] shrink-0 overflow-hidden rounded-sm bg-primary-2 md:h-52 md:w-[19.5rem]">
            <Image src={p.src} alt={i >= photos.length ? "" : p.alt} fill sizes="384px" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2.5 pt-8 text-[0.8rem] font-medium text-white">{p.caption}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
