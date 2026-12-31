import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoverageList } from "@/components/blog/coverage-list";
import { JsonLd } from "@/components/blog/json-ld";
import { PostBody } from "@/components/blog/post-body";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/marketing/blocks";
import { ButtonLink } from "@/components/ui/button";
import { FAQ } from "@/content/blog/faq";
import { getPost, PUBLISHED, readingMinutes, relatedPosts } from "@/content/blog";
import { photo } from "@/lib/media";
import { SITE } from "@/lib/site";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blogs/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: post.title, description: post.description, images: [photo(post.image).src], publishedTime: PUBLISHED },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const img = photo(post.image);
  const faq = FAQ[post.slug] ?? [];
  const url = `${SITE.url}/blogs/${post.slug}`;
  const org = { "@type": "Organization", name: SITE.name, url: SITE.url };
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description, image: SITE.url + img.src, datePublished: PUBLISHED, author: org, publisher: org, mainEntityOfPage: url, keywords: post.keywords.join(", ") }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE.url], ["Blogs", `${SITE.url}/blogs`], [post.title, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }} />
      <article className="bg-white py-8 md:py-12">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs text-subtle-foreground"><Link href="/" className="hover:underline">Home</Link> <span className="mx-1">/</span> <Link href="/blogs" className="hover:underline">Blogs</Link> <span className="mx-1">/</span> {post.category}</p>
            <h1 className="display mt-3 text-[1.8rem] text-primary md:text-[2.4rem]">{post.title}</h1>
            <p className="mt-3 text-sm text-muted-foreground">{formatDate(PUBLISHED)} · {readingMinutes(post)} min read · {SITE.name} team</p>
            <figure className="mt-6">
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-surface-muted">
                <Image src={img.src} alt={img.alt} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
              </div>
              <figcaption className="mt-2 text-xs text-subtle-foreground">{img.caption}</figcaption>
            </figure>
            <div className="mt-8"><PostBody body={post.body} /></div>
            {post.slug === "onegrasp-youth-innovation-programme-kadapa" && <CoverageList />}
            <h2 className="h-section mt-10 text-[1.35rem] text-primary">Common questions</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {faq.map(([q, a]) => <div key={q} className="py-4"><dt className="font-semibold text-primary">{q}</dt><dd className="mt-1 text-muted-foreground">{a}</dd></div>)}
            </dl>
            <div className="mt-10 rounded-md border border-border bg-surface-warm p-5">
              <p className="font-semibold text-primary">Ready to take part?</p>
              <p className="mt-1 text-sm text-muted-foreground">A registration fee applies. Selection, awards and funding are never guaranteed.</p>
              <div className="mt-4 flex flex-wrap gap-3"><ButtonLink href="/register" size="sm">Register</ButtonLink><ButtonLink href="/events" size="sm" variant="outline">See events</ButtonLink></div>
            </div>
          </div>
        </div>
      </article>
      <Section tone="muted">
        <SectionHeading title="Related reading" />
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{relatedPosts(post).map((p) => <li key={p.slug}><PostCard post={p} /></li>)}</ul>
      </Section>
    </>
  );
}
