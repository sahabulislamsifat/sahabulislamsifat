import crypto from "node:crypto";

const PROCESS_RATE_LIMIT_SALT = crypto.randomBytes(32);

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface WindowRateLimitOptions {
  windowMs: number;
  maxRequests: number;
  maxBuckets?: number;
}

/**
 * Derive a non-reversible, per-process ephemeral identifier digest so
 * in-memory burst rate limiters never hold raw client IP addresses.
 */
export function hashEphemeralIdentifier(rawIdentifier: string): string {
  const normalized = rawIdentifier.trim() || "anonymous";
  return crypto
    .createHmac("sha256", PROCESS_RATE_LIMIT_SALT)
    .update(normalized)
    .digest("hex")
    .slice(0, 24);
}

export function createWindowRateLimiter(options: WindowRateLimitOptions) {
  const buckets = new Map<string, RateLimitBucket>();
  const maxBuckets = options.maxBuckets ?? 500;

  return function allowRequest(rawKey: string, now = Date.now()): boolean {
    if (buckets.size >= maxBuckets) {
      for (const [key, entry] of buckets) {
        if (entry.resetAt <= now) {
          buckets.delete(key);
        }
      }
      if (buckets.size >= maxBuckets) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) {
          buckets.delete(oldestKey);
        }
      }
    }

    const existing = buckets.get(rawKey);
    if (!existing || existing.resetAt <= now) {
      buckets.set(rawKey, {
        count: 1,
        resetAt: now + options.windowMs,
      });
      return true;
    }

    if (existing.count >= options.maxRequests) {
      return false;
    }

    existing.count += 1;
    return true;
  };
}
