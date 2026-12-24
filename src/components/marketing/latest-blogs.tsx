import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/marketing/blocks";
import { POSTS } from "@/content/blog";

export function LatestBlogs() {
  return (
    <Section tone="muted" id="blogs">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title="From our blog" intro="Guides on finding, building and presenting an idea." />
        <Link href="/blogs" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">All articles <ChevronRight className="size-4" aria-hidden /></Link>
      </div>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{POSTS.slice(0, 3).map((p) => <li key={p.slug}><PostCard post={p} /></li>)}</ul>
    </Section>
  );
}
