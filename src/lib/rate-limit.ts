import { headers } from "next/headers";

/**
 * Lightweight in-memory IP rate limiter for auth / contact endpoints.
 * NOTE: on serverless platforms each instance has its own memory, so this is a
 * best-effort first line of defence. Database triggers enforce hard per-user
 * limits on reports, claims and messages. For stricter global limits, swap the
 * `hit` function for Upstash Redis (@upstash/ratelimit) — the call sites stay the same.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function clientIp(): string {
  const h = headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const id = `${key}:${clientIp()}`;
  const b = buckets.get(id);
  if (!b || b.resetAt < now) {
    buckets.set(id, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of Array.from(buckets.entries())) if (v.resetAt < now) buckets.delete(k);
    }
    return { ok: true, retryAfterSec: 0 };
  }
  b.count += 1;
  if (b.count > limit) return { ok: false, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
  return { ok: true, retryAfterSec: 0 };
}
