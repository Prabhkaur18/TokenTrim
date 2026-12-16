import type { QualityRequirement, TaskType, Tier } from "./types";

// Every number the engine assumes rather than reads from a price sheet lives here,
// so it can be documented in one place (README "Decisions" / ARCHITECTURE).

/** Meterline committed-use discount, flat, as stated in the brief. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of a repeated prefix that is served from cache. The rest is a cache write
 * (first request after the cache expires). 0.9 assumes steady traffic.
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Share of requests assumed "easy" enough to route to a small model when the user
 * insists on staying on a frontier model. Conservative on purpose: agentic and code
 * tasks rarely have a cleanly separable easy tail.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  classification: 0.5,
  summarisation: 0.2,
  code: 0.1,
  rag: 0.25,
  agentic: 0.05,
};

/** Minimum quality tier a model needs for each requirement. */
export const MIN_TIER: Record<QualityRequirement, Tier> = {
  frontier: 3,
  "good-enough": 2,
  cheapest: 1,
};

/** Verdict thresholds from the brief (USD / month, self-serve savings). */
export const HIGH_SAVINGS_THRESHOLD = 1000;
export const LOW_SAVINGS_THRESHOLD = 50;
