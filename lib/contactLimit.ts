import { createHmac } from "node:crypto";

const windowSeconds = 600;
const maxHits = 5;

export function localLimiter(capacity = 10000) {
  const hits = new Map<string, { count: number; expires: number }>();
  return (key: string, now = Date.now()) => {
    // Fixed expiry keeps insertion order equal to expiry order.
    for (const [id, entry] of hits) {
      if (entry.expires > now) break;
      hits.delete(id);
    }
    const current = hits.get(key);
    if (current) return ++current.count > maxHits;
    if (hits.size >= capacity) return true;
    hits.set(key, { count: 1, expires: now + windowSeconds * 1000 });
    return false;
  };
}

const local = localLimiter();
const increment = `
  local count = redis.call('INCR', KEYS[1])
  if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
  return count
`;

export async function isRateLimited(ip: string) {
  // Keep credentials paired when both integration and manual settings exist.
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  const [url, token] = kvUrl || kvToken
    ? [kvUrl, kvToken]
    : [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN];
  if (!url && !token) return local(ip);
  if (!url || !token) throw new Error("Incomplete Redis settings");

  const key = createHmac("sha256", token).update(ip).digest("hex");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", increment, 1, `contact:${key}`, windowSeconds]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Redis unavailable");
  const { result } = await response.json();
  if (!Number.isInteger(result) || result < 1) throw new Error("Invalid Redis count");
  return result > maxHits;
}
