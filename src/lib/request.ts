import { createHash } from "node:crypto";

/**
 * Best-effort client IP. On Vercel `x-forwarded-for` is set by the platform
 * and the left-most entry is the real client; behind another proxy you may
 * need to adjust which entry you trust.
 */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Salted hash, so abuse triage is possible without keeping a raw IP address
 * at rest beside someone's medical history.
 */
export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET ?? "fitness-charii";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Fixed-window in-memory limiter.
 *
 * Good enough for one coach's intake form: it stops a single client hammering
 * submit or a naive script looping. It is per-instance, so a serverless
 * platform that scales out gives each instance its own window — if the site
 * ever needs a hard global guarantee, swap this for Upstash Redis without
 * changing any caller.
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  existing.count += 1;
  if (existing.count > limit) {
    return { ok: false, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

/** Drop expired buckets so a long-lived instance doesn't grow unbounded. */
export function sweepRateLimits(now = Date.now()): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
