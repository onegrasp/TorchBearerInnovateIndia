import type { Post } from "./types";
import { YGIC_POSTS } from "./ygic";
import { STUDENT_POSTS } from "./students";
import { PARTNER_POSTS } from "./partners";
import { TOPIC_POSTS } from "./topics";

export type { Post } from "./types";

export const PUBLISHED = "2026-12-24";

/** Newest and most general first: the first three appear on the home page. */
export const POSTS: Post[] = [TOPIC_POSTS[0]!, YGIC_POSTS[1]!, YGIC_POSTS[0]!, ...YGIC_POSTS.slice(2), ...STUDENT_POSTS, ...PARTNER_POSTS, ...TOPIC_POSTS.slice(1)];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

export const readingMinutes = (p: Post) => Math.max(2, Math.round(p.body.split(/\s+/).length / 200));

export function relatedPosts(post: Post, n = 3) {
  const others = POSTS.filter((p) => p.slug !== post.slug);
  return [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, n);
}
