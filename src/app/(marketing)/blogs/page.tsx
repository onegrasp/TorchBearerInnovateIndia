import type { Metadata } from "next";
import { PostCard } from "@/components/blog/post-card";
import { PageHero, Section, SectionHeading } from "@/components/marketing/blocks";
import { POSTS } from "@/content/blog";
import { photo } from "@/lib/media";

export const metadata: Metadata = {
  title: "Blogs: innovation, YGIC and student ideas",
  description: "Guides on student innovation in India: YGIC, project ideas, proposals, prototypes, pitching, patents, institutions and investors.",
  alternates: { canonical: "/blogs" },
};

const GROUPS = [
  { category: "News", title: "News and updates" },
  { category: "YGIC", title: "YGIC and events" },
  { category: "Students", title: "For students and parents" },
  { category: "Founders", title: "For young founders" },
  { category: "Institutions", title: "For schools and colleges" },
  { category: "Investors", title: "For investors" },
] as const;

const id = (c: string) => c.toLowerCase();

export default function BlogsPage() {
  return (
    <>
      <PageHero photo={photo("ygic-073")} crumbs="Blogs" eyebrow="Blogs" title="Guides for innovators, institutions and investors"
        intro="Practical reading on finding an idea, building it, presenting it at YGIC and taking it further." />
      <nav aria-label="Blog topics" className="border-b border-border bg-white">
        <div className="container-page flex gap-6 overflow-x-auto text-sm font-medium">
          {GROUPS.map((g) => <a key={g.category} href={`#${id(g.category)}`} className="whitespace-nowrap border-b-2 border-transparent py-3.5 text-foreground/80 hover:border-accent hover:text-primary">{g.title}</a>)}
        </div>
      </nav>
      {GROUPS.map((g, i) => (
        <Section key={g.category} id={id(g.category)} tone={i % 2 ? "muted" : "white"} className="scroll-mt-28">
          <SectionHeading title={g.title} />
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {POSTS.filter((p) => p.category === g.category).map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
          </ul>
        </Section>
      ))}
    </>
  );
}
