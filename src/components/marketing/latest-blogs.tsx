import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/marketing/blocks";
import { POSTS } from "@/content/blog";

/** Horizontally scrolling blog cards. Pauses on hover or focus; a plain swipeable row when motion is reduced. */
export function TopStories() {
  const stories = POSTS.slice(0, 9);
  const loop = [...stories, ...stories];
  return (
    <Section tone="muted" id="blogs">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title="Top stories" intro="News from our events, and guides on finding, building and presenting an idea." />
        <Link href="/blogs" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">All articles <ChevronRight className="size-4" aria-hidden /></Link>
      </div>
      <div className="marquee relative mt-6 overflow-hidden motion-reduce:overflow-x-auto" role="region" aria-label="Top stories">
        <ul className="marquee-track">
          {loop.map((p, k) => {
            const copy = k >= stories.length;
            return <li key={k} inert={copy} aria-hidden={copy} className={`w-72 shrink-0 pr-5 sm:w-80 ${copy ? "motion-reduce:hidden" : ""}`}><PostCard post={p} /></li>;
          })}
        </ul>
      </div>
    </Section>
  );
}
