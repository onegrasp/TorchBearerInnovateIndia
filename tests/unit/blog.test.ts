import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { POSTS } from "../../src/content/blog";
import { FAQ } from "../../src/content/blog/faq";

const APP = "src/app/(marketing)";
const slugs = new Set(POSTS.map((p) => p.slug));
const exists = (path: string) => {
  const clean = path.split(/[?#]/)[0]!;
  if (clean === "/") return true;
  if (clean === "/register") return existsSync("src/app/(auth)/register/page.tsx");
  if (clean.startsWith("/blogs/")) return slugs.has(clean.slice(7));
  return existsSync(`${APP}${clean}/page.tsx`);
};

describe("blog", () => {
  it("has 20 to 25 posts with unique slugs and titles", () => {
    expect(POSTS.length).toBeGreaterThanOrEqual(20);
    expect(POSTS.length).toBeLessThanOrEqual(25);
    expect(slugs.size).toBe(POSTS.length);
    expect(new Set(POSTS.map((p) => p.title)).size).toBe(POSTS.length);
  });

  it("has common questions for every post", () => {
    expect(Object.keys(FAQ).sort()).toEqual([...slugs].sort());
  });

  it("uses real photos that are on disk", () => {
    const files = ["ygic", "awards"].flatMap((d) => readdirSync(`public/media/${d}`));
    for (const p of POSTS) expect(files, p.slug).toContain(`${p.image}.webp`);
  });

  it("has no broken internal links", () => {
    for (const p of POSTS) for (const [, href] of p.body.matchAll(/\]\((\/[^)]*)\)/g)) expect(exists(href!), `${p.slug} → ${href}`).toBe(true);
  });
});
