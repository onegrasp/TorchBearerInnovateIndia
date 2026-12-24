import Link from "next/link";

export type NewsItem = { date: string; text: string; href: string; isNew?: boolean };

/** Scrolling "Latest updates" strip, as found on government portals. Pauses on hover. */
export function NewsTicker({ items }: { items: NewsItem[] }) {
  const loop = [...items, ...items];
  return (
    <div className="border-b border-border bg-surface-warm">
      <div className="container-page flex items-stretch gap-0">
        <p className="flex shrink-0 items-center bg-programme px-3 text-xs font-semibold uppercase tracking-wider text-white">Latest updates</p>
        <div className="marquee relative min-w-0 flex-1 overflow-hidden py-2.5" role="region" aria-label="Latest updates">
          <ul className="marquee-track gap-10 pl-6 [animation-duration:45s]">
            {loop.map((n, k) => (
              <li key={k} aria-hidden={k >= items.length} className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm">
                {n.isNew && <span className="rounded-sm bg-danger px-1.5 py-px text-[0.65rem] font-semibold uppercase text-white">New</span>}
                <Link href={n.href} tabIndex={k >= items.length ? -1 : 0} className="font-medium text-primary hover:underline">{n.text}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
