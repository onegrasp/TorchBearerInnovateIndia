import Image from "next/image";
import Link from "next/link";
import { readingMinutes, type Post } from "@/content/blog";
import { photo } from "@/lib/media";

export function PostCard({ post }: { post: Post }) {
  const img = photo(post.image);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-border bg-white">
      <div className="relative aspect-[3/2] bg-surface-muted">
        <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent-strong">{post.category} · {readingMinutes(post)} min read</p>
        <h3 className="mt-1.5 text-[1.05rem] font-semibold leading-snug text-primary">
          <Link href={`/blogs/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{post.description}</p>
      </div>
    </article>
  );
}
