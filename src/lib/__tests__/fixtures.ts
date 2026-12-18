import type { ModelInfo, TaskType, Tier, WorkloadLine } from "../types";

// Round-number test models. NOT real prices — real prices live in src/data and PRICING_SOURCES.md.

const allTasks = (t: Tier): Record<TaskType, Tier> => ({
  chat: t, classification: t, summarisation: t, code: t, rag: t, agentic: t,
});

export const BIG: ModelInfo = {
  id: "big", provider: "openai", name: "Big", sizeClass: "flagship",
  inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, cacheWritePerM: null, batchDiscount: 0.5,
  tiers: allTasks(3), benchmark: { name: "test", score: null, url: "" },
};
export const MID: ModelInfo = {
  id: "mid", provider: "anthropic", name: "Mid", sizeClass: "mid",
  inputPerM: 2, outputPerM: 8, cacheReadPerM: 0.2, cacheWritePerM: 2.5, batchDiscount: 0.5,
  tiers: { ...allTasks(2), classification: 3 }, benchmark: { name: "test", score: null, url: "" },
};
export const SMALL: ModelInfo = {
  id: "small", provider: "google", name: "Small", sizeClass: "small",
  inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: null,
  tiers: allTasks(1), benchmark: { name: "test", score: null, url: "" },
};
export const CATALOG = [BIG, MID, SMALL];

export const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1", label: "test", modelId: "big",
  requestsPerMonth: 100_000, avgInputTokens: 1000, avgOutputTokens: 200,
  taskType: "chat", quality: "frontier", cachedPrefixShare: 0, batchableShare: 0,
  ...over,
});
