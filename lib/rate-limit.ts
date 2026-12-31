// Simple in-memory token bucket (per instance). For production scale, front with
// Vercel Edge Middleware + Upstash. Keeps the demo honest in a single server.
type Bucket = { tokens: number; last: number };
const buckets = new Map<string, Bucket>();

export function allow(key: string, ratePerMinute = 120): boolean {
  const now = Date.now();
  const refill = ratePerMinute / 60_000;
  const b = buckets.get(key) ?? { tokens: ratePerMinute, last: now };
  const elapsed = now - b.last;
  b.tokens = Math.min(ratePerMinute, b.tokens + elapsed * refill);
  b.last = now;
  if (b.tokens < 1) {
    buckets.set(key, b);
    return false;
  }
  b.tokens -= 1;
  buckets.set(key, b);
  return true;
}
