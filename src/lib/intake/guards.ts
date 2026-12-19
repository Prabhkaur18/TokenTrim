// Abuse and cost protection for the intake endpoint.
//
// These counters live in server memory, so on a serverless host each instance keeps its
// own count. That is acceptable for an MVP because the daily cap is set far below the
// $5/day limit (see ARCHITECTURE.md), and the Google AI Studio project also has a spend
// limit as a second line of defence. At scale these would move to a shared store.

export const MAX_INPUT_CHARS = 2000;
export const RATE_LIMIT = { requests: 5, windowMs: 10 * 60 * 1000 }; // 5 per IP per 10 min
/**
 * Hard daily cap on LLM calls. Worst case per call on gemini-3.5-flash-lite
 * ($0.30 input / $2.50 output per 1M): ~1.5k input + the 2,048-token output limit
 * = about $0.0056. 500 calls is about $2.80, under the $5/day limit.
 */
export const DAILY_CALL_CAP = 500;

let day = "";
let callsToday = 0;
const limiters: Map<string, number[]>[] = [];

/** Sliding-window limiter per IP. Each endpoint gets its own. */
export function createRateLimiter(limit: { requests: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  limiters.push(hits);
  return (ip: string, now = Date.now()): boolean => {
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < limit.windowMs);
    if (recent.length >= limit.requests) {
      hits.set(ip, recent);
      return false;
    }
    recent.push(now);
    hits.set(ip, recent);
    return true;
  };
}

export const checkRateLimit = createRateLimiter(RATE_LIMIT);

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function takeDailyBudget(now = new Date()): boolean {
  const today = now.toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    callsToday = 0;
  }
  if (callsToday >= DAILY_CALL_CAP) return false;
  callsToday += 1;
  return true;
}

/** Test helper. */
export function resetGuards(): void {
  for (const hits of limiters) hits.clear();
  day = "";
  callsToday = 0;
}
