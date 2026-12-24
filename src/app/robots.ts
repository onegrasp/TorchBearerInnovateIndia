import type { MetadataRoute } from "next";

const SITE_URL = "https://torchbearerinnovateindia.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/api", "/auth", "/guardian-consent"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
