import type { ModelInfo, TaskType, Tier } from "@/lib/types";

/*
 * Model catalog. Every price traces to a row in PRICING_SOURCES.md.
 * USD per 1M tokens, standard (non-batch) list price, short-context rates.
 *
 * Quality tiers come from MODEL_TIERS.md:
 *   general tier = Artificial Analysis Intelligence Index v5.0.2
 *     (>= 55 Frontier, 35-54 Strong, < 35 Basic), checked 2026-12-18
 *   classification/extraction: +1 tier (easier task; judgment, see MODEL_TIERS.md)
 *   models not on the index: placed by judgment, and one tier lower for code/agentic
 */

const AA_URL = "https://artificialanalysis.ai/leaderboards/models";

function ranked(score: number): Pick<ModelInfo, "tiers" | "benchmark"> {
  const general: Tier = score >= 55 ? 3 : score >= 35 ? 2 : 1;
  return {
    tiers: build(general, false),
    benchmark: { name: "AA Intelligence Index v5.0.2", score, url: AA_URL },
  };
}

function unranked(general: Tier): Pick<ModelInfo, "tiers" | "benchmark"> {
  return {
    tiers: build(general, true),
    benchmark: { name: "Not on AA index — judgment, see MODEL_TIERS.md", score: null, url: AA_URL },
  };
}

function build(general: Tier, unrankedModel: boolean): Record<TaskType, Tier> {
  const up = Math.min(3, general + 1) as Tier;
  const down = (unrankedModel ? Math.max(1, general - 1) : general) as Tier;
  return { chat: general, classification: up, summarisation: general, code: down, rag: general, agentic: down };
}

export const MODELS: ModelInfo[] = [
  // ---- OpenAI (batch = 50% of standard) ----
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchDiscount: 0.5, ...ranked(64) },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, ...ranked(57) },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", sizeClass: "mid",
    inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1.25, batchDiscount: 0.5, ...ranked(51) },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, ...ranked(28) },
  // Older models many teams still run (useful as "current model" inputs)
  { id: "gpt-5.4", provider: "openai", name: "GPT-5.4", sizeClass: "mid",
    inputPerM: 2.5, outputPerM: 15, cacheReadPerM: 0.25, cacheWritePerM: null, batchDiscount: 0.5, ...unranked(2) },
  { id: "gpt-4o", provider: "openai", name: "GPT-4o", sizeClass: "mid",
    inputPerM: 2.5, outputPerM: 10, cacheReadPerM: 1.25, cacheWritePerM: null, batchDiscount: 0.5, ...unranked(2) },

  // ---- Anthropic (batch = 50%, stacks with caching; cache write = 5-min TTL) ----
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10, batchDiscount: 0.5, ...ranked(65) },
  { id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", sizeClass: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5, ...ranked(59) },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, ...ranked(55) },
  // Haiku 5.5 price is for prompts <= 100k tokens; above that it is 5x.
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, ...ranked(37) },
  { id: "claude-sonnet-4.6", provider: "anthropic", name: "Claude Sonnet 4.6", sizeClass: "mid",
    inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: 3.75, batchDiscount: 0.5, ...unranked(2) },

  // ---- Google Gemini (batch = 50%; Gemini 4 caching is implicit, no write fee) ----
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", sizeClass: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null, batchDiscount: 0.5, ...ranked(60) },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", sizeClass: "mid",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: null, batchDiscount: 0.5, ...ranked(54) },
  // Price doubles on 2027-01-01 (see PRICING_SOURCES.md)
  { id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", sizeClass: "mid",
    inputPerM: 0.75, outputPerM: 3.75, cacheReadPerM: 0.075, cacheWritePerM: null, batchDiscount: 0.5, ...unranked(2) },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", sizeClass: "small",
    inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null, batchDiscount: 0.5, ...unranked(1) },
  // Gemini API returns "no longer available to new users" for this model (seen 2026-12-18).
  // Kept so existing users can select it as their current model; never recommended.
  { id: "gemini-2.5-flash-lite", provider: "google", name: "Gemini 2.5 Flash-Lite", sizeClass: "small", availableToNewUsers: false,
    inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: 0.01, cacheWritePerM: null, batchDiscount: 0.5, ...unranked(1) },

  // ---- Mistral (no batch discount on the official pricing page). ----
  { id: "mistral-medium-3.5", provider: "mistral", name: "Mistral Medium 3.5", sizeClass: "flagship",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: null, ...ranked(5) },
  { id: "mistral-large-3", provider: "mistral", name: "Mistral Large 3", sizeClass: "mid",
    inputPerM: 0.5, outputPerM: 1.5, cacheReadPerM: 0.05, cacheWritePerM: null, batchDiscount: null, ...unranked(1) },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", sizeClass: "small",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.015, cacheWritePerM: null, batchDiscount: null, ...ranked(4) },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: 0.01, cacheWritePerM: null, batchDiscount: null, ...unranked(1) },

  // ---- DeepSeek (peak-hour prices used: conservative; off-peak is 50% off. Only two models offered.) ----
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", sizeClass: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null, batchDiscount: null, ...ranked(23) },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", sizeClass: "small",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null, batchDiscount: null, ...ranked(41) },

  // ---- Open-weight on Together AI (batch is full price except a few models) ----
  { id: "together/kimi-k3", provider: "together", name: "Kimi K3 (Together)", sizeClass: "flagship",
    inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: null, batchDiscount: null, ...unranked(2) },
  { id: "together/muse-spark-open", provider: "together", name: "Meta Muse Spark Open (Together)", sizeClass: "flagship",
    inputPerM: 1.25, outputPerM: 4.25, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: null, ...ranked(25) },
  { id: "together/muse-glimmer-30b", provider: "together", name: "Meta Muse Glimmer 30B (Together)", sizeClass: "mid",
    inputPerM: 0.35, outputPerM: 1.5, cacheReadPerM: 0.04, cacheWritePerM: null, batchDiscount: null, ...unranked(1) },
  { id: "together/qwen3.5-9b", provider: "together", name: "Qwen3.5 9B (Together)", sizeClass: "small",
    inputPerM: 0.17, outputPerM: 0.25, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: null, ...unranked(1) },
];
