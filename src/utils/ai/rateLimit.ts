/**
 * Sliding-window limit held in memory. It covers a single server instance, which is enough to stop one
 * visitor from draining the Groq quota; a multi-instance deployment would need a shared store.
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();

  return function take(key: string, now = Date.now()) {
    const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return { allowed: false as const, retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
    }

    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > maxKeys) hits.delete(hits.keys().next().value as string);
    return { allowed: true as const, retryAfterSeconds: 0 };
  };
}
