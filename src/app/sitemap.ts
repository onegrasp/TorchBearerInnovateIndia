import type { MetadataRoute } from "next";

const SITE_URL = "https://torchbearerinnovateindia.com";
const PAGES = [
  "", "/about", "/ygic", "/ygic/how-it-works", "/events", "/awards", "/torchbearer-programme", "/institutions",
  "/investors", "/individuals", "/have-an-idea", "/discover-your-idea", "/media", "/stories", "/contact", "/register",
  "/privacy", "/terms", "/refund-policy", "/safeguarding",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE_URL}${path}` }));
}
