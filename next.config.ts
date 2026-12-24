import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Content Security Policy and security headers (plan section 14).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseUrl} https://*.razorpay.com`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseUrl} https://api.razorpay.com https://lumberjack.razorpay.com`,
  "frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com",
  `media-src 'self' ${supabaseUrl}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Classic dynamic rendering: pages read the session cookie on the server.
  cacheComponents: false,
  devIndicators: false,
  partialPrefetching: false,
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  // Permanent redirects: one canonical host, and short or commonly guessed addresses.
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "www.torchbearerinnovateindia.com" }], destination: "https://torchbearerinnovateindia.com/:path*", permanent: true },
      { source: "/blog", destination: "/blogs", permanent: true },
      { source: "/blog/:slug", destination: "/blogs/:slug", permanent: true },
      { source: "/news", destination: "/media", permanent: true },
      { source: "/press", destination: "/media", permanent: true },
      { source: "/gallery", destination: "/media", permanent: true },
      { source: "/championship", destination: "/ygic", permanent: true },
      { source: "/programme", destination: "/torchbearer-programme", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
