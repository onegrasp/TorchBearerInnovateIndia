import "server-only";

// Simple fixed-window limiter for a single Node process. Use Redis/Upstash when running more than one instance.
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  if (process.env.NODE_ENV !== "production" && process.env.DISABLE_RATE_LIMIT === "1") return { ok: true };
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true };
  }
  b.count += 1;
  return { ok: b.count <= limit, retryInSeconds: Math.ceil((b.reset - now) / 1000) };
}
