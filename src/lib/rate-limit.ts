interface Bucket {
  tokens: number;
  lastRefill: number;
  capacity: number;
  refillPerMs: number;
}

const buckets = new Map<string, Bucket>();

export function configureBucket(host: string, ratePerSec: number): void {
  buckets.set(host, {
    tokens: ratePerSec,
    lastRefill: Date.now(),
    capacity: ratePerSec,
    refillPerMs: ratePerSec / 1000,
  });
}

export async function acquire(host: string): Promise<void> {
  const bucket = buckets.get(host);
  if (!bucket) return;
  while (true) {
    const now = Date.now();
    const elapsed = now - bucket.lastRefill;
    bucket.tokens = Math.min(bucket.capacity, bucket.tokens + elapsed * bucket.refillPerMs);
    bucket.lastRefill = now;
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return;
    }
    const waitMs = Math.ceil((1 - bucket.tokens) / bucket.refillPerMs);
    await new Promise((r) => setTimeout(r, waitMs));
  }
}
