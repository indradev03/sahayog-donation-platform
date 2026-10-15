/**
 * In-memory sliding-window rate limiter.
 * State lives in this process only — with several backend instances each one
 * keeps its own counts (they would also need the Socket.IO Redis adapter).
 */
export class SlidingWindowRateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  // Records a hit and returns false when the key is over its limit
  tryConsume(key: string, now: number = Date.now()): boolean {
    const windowStart = now - this.windowMs;
    const recent = (this.hits.get(key) || []).filter((t) => t > windowStart);

    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      return false;
    }

    recent.push(now);
    this.hits.set(key, recent);

    // Opportunistic cleanup so idle keys don't accumulate
    if (this.hits.size > 1000) {
      for (const [k, times] of this.hits) {
        if (times.every((t) => t <= windowStart)) this.hits.delete(k);
      }
    }

    return true;
  }

  reset(key?: string) {
    if (key) this.hits.delete(key);
    else this.hits.clear();
  }
}
