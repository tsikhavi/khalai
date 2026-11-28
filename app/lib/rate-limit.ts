// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface RateLimitResult {
  ok: boolean;
  /** Max requests allowed in the window */
  limit: number;
  /** Requests left in the current window */
  remaining: number;
  /** Seconds until the window resets (0 if ok) */
  retryAfter: number;
  /** Unix ms timestamp when the window resets */
  resetAt: number;
}

// ---------------------------------------------------------------------------
// Backend abstraction
// ---------------------------------------------------------------------------

interface Backend {
  limit(key: string, max: number): Promise<RateLimitResult>;
}

// ---------------------------------------------------------------------------
// Upstash backend (production)
// ---------------------------------------------------------------------------

class UpstashBackend implements Backend {
  private readonly ratelimit: Ratelimit;

  constructor(redis: Redis, windowSeconds: number) {
    this.ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, `${windowSeconds} s`),
      analytics: false,
      prefix: 'rl',
    });
  }

  async limit(key: string, max: number): Promise<RateLimitResult> {
    // Upstash's `limit()` uses the limiter config's max (20).
    // For a per-call max, we override by constructing the limiter lazily.
    // Simpler: cache one limiter per max. In practice `max` is constant
    // (env.SCAN_RATE_LIMIT_PER_HOUR), so this is a single instance.
    const rl =
      max === 20
        ? this.ratelimit
        : new Ratelimit({
            redis: (this.ratelimit as unknown as { redis: Redis }).redis,
            limiter: Ratelimit.slidingWindow(max, '1 h'),
            analytics: false,
            prefix: 'rl',
          });
    const res = await rl.limit(key);
    return {
      ok: res.success,
      limit: max,
      remaining: res.remaining,
      retryAfter: res.success
        ? 0
        : Math.max(1, Math.ceil((res.reset - Date.now()) / 1000)),
      resetAt: res.reset,
    };
  }
}

// ---------------------------------------------------------------------------
// In-memory backend (dev, single-instance, or when Redis is absent)
// ---------------------------------------------------------------------------

interface Entry {
  count: number;
  resetAt: number;
}

const MEMORY_WINDOW_MS = 60 * 60 * 1000; // 1 hour, matches env default
const MEMORY_MAX_ENTRIES = 10_000;       // LRU cap so a leak doesn't OOM

class MemoryBackend implements Backend {
  private readonly store = new Map<string, Entry>();

  async limit(key: string, max: number): Promise<RateLimitResult> {
    const now = Date.now();
    let entry = this.store.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + MEMORY_WINDOW_MS };
      this.store.set(key, entry);
    }

    // LRU: move key to the end on every access
    this.store.delete(key);
    this.store.set(key, entry);

    if (entry.count >= max) {
      return {
        ok: false,
        limit: max,
        remaining: 0,
        retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        resetAt: entry.resetAt,
      };
    }

    entry.count += 1;

    // Evict oldest if over the cap
    if (this.store.size > MEMORY_MAX_ENTRIES) {
      const firstKey = this.store.keys().next().value;
      if (firstKey) this.store.delete(firstKey);
    }

    return {
      ok: true,
      limit: max,
      remaining: Math.max(0, max - entry.count),
      retryAfter: 0,
      resetAt: entry.resetAt,
    };
  }
}

// ---------------------------------------------------------------------------
// Backend selection
// ---------------------------------------------------------------------------

let backend: Backend | null = null;

function getBackend(): Backend {
  if (backend) return backend;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    const redis = new Redis({ url, token });
    backend = new UpstashBackend(redis, 3600);
  } else {
    if (process.env.NODE_ENV === 'production') {
      // Fail loud in production — you don't want an in-memory limiter
      // silently disabling rate limiting across multiple instances.
      console.warn(
        '[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN not set — falling back to in-memory limiter. ' +
          'This is NOT safe for multi-instance deployments.',
      );
    }
    backend = new MemoryBackend();
  }

  return backend;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Sliding-window rate limit. Returns `ok: true` when the request is allowed.
 *
 * `key` should be namespaced by route, e.g. `scan:${ip}` or `audit-scan:${ip}`.
 * `max` is the per-hour allowance.
 */
export async function rateLimit(
  key: string,
  max: number,
): Promise<RateLimitResult> {
  if (max <= 0) {
    return {
      ok: true,
      limit: max,
      remaining: 0,
      retryAfter: 0,
      resetAt: Date.now(),
    };
  }
  return getBackend().limit(key, max);
}

/** For tests. Not exported to app code. */
export function __resetRateLimitForTests(): void {
  backend = null;
}