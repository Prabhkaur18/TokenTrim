import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, DAILY_CALL_CAP, RATE_LIMIT, resetGuards, takeDailyBudget } from "../intake/guards";

describe("intake abuse protection", () => {
  beforeEach(resetGuards);

  it("blocks an IP after the rate limit and frees it after the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < RATE_LIMIT.requests; i++) expect(checkRateLimit("1.2.3.4", t)).toBe(true);
    expect(checkRateLimit("1.2.3.4", t)).toBe(false);
    expect(checkRateLimit("5.6.7.8", t)).toBe(true);
    expect(checkRateLimit("1.2.3.4", t + RATE_LIMIT.windowMs + 1)).toBe(true);
  });

  it("stops LLM calls at the daily cap and resets the next day", () => {
    const today = new Date("2026-12-18T10:00:00Z");
    for (let i = 0; i < DAILY_CALL_CAP; i++) takeDailyBudget(today);
    expect(takeDailyBudget(today)).toBe(false);
    expect(takeDailyBudget(new Date("2026-12-19T00:01:00Z"))).toBe(true);
  });
});
