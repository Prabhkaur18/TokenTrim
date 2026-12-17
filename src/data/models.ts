import type { ModelInfo, TaskType, Tier } from "@/lib/types";

/*
 * Model catalog. Every price traces to a row in PRICING_SOURCES.md.
 * USD per 1M tokens, standard (non-batch) list price, short-context rates.
 *
 * TIERS ARE PROVISIONAL: placed by size class until MODEL_TIERS.md is written
 * with a benchmark source for each placement.
 */

const tiers = (base: Tier, overrides: Partial<Record<TaskType, Tier>> = {}): Record<TaskType, Tier> => ({
  chat: base,
  classification: base,
  summarisation: base,
  code: base,
  rag: base,
  agentic: base,
  ...overrides,
});

const FLAGSHIP = tiers(3);
const MID = tiers(2, { classification: 3, summarisation: 3 });
const SMALL = tiers(1, { classification: 2 });

export const MODELS: ModelInfo[] = [
  // ---- OpenAI (batch = 50% of standard) ----
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchDiscount: 0.5, tiers: FLAGSHIP },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, tiers: MID },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", sizeClass: "mid",
    inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1.25, batchDiscount: 0.5, tiers: MID },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, tiers: SMALL },
  // Older models many teams still run (useful as "current model" inputs)
  { id: "gpt-5.4", provider: "openai", name: "GPT-5.4", sizeClass: "mid",
    inputPerM: 2.5, outputPerM: 15, cacheReadPerM: 0.25, cacheWritePerM: null, batchDiscount: 0.5, tiers: MID },
  { id: "gpt-4o", provider: "openai", name: "GPT-4o", sizeClass: "mid",
    inputPerM: 2.5, outputPerM: 10, cacheReadPerM: 1.25, cacheWritePerM: null, batchDiscount: 0.5, tiers: MID },

  // ---- Anthropic (batch = 50%, stacks with caching; cache write = 5-min TTL) ----
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10, batchDiscount: 0.5, tiers: FLAGSHIP },
  { id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", sizeClass: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5, tiers: FLAGSHIP },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, tiers: MID },
  // Haiku 5.5 price is for prompts <= 100k tokens; above that it is 5x.
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, tiers: SMALL },
  { id: "claude-sonnet-4.6", provider: "anthropic", name: "Claude Sonnet 4.6", sizeClass: "mid",
    inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: 3.75, batchDiscount: 0.5, tiers: MID },

  // ---- Google Gemini (batch = 50%; Gemini 4 caching is implicit, no write fee) ----
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", sizeClass: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null, batchDiscount: 0.5, tiers: FLAGSHIP },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", sizeClass: "mid",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: null, batchDiscount: 0.5, tiers: MID },
  // Price doubles on 2027-01-01 (see PRICING_SOURCES.md)
  { id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", sizeClass: "mid",
    inputPerM: 0.75, outputPerM: 3.75, cacheReadPerM: 0.075, cacheWritePerM: null, batchDiscount: 0.5, tiers: MID },
  { id: "gemini-2.5-flash-lite", provider: "google", name: "Gemini 2.5 Flash-Lite", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: 0.01, cacheWritePerM: null, batchDiscount: 0.5, tiers: SMALL },

  // ---- Mistral (no batch discount on the official pricing page).
  // Medium 3.5 is newer and pricier than Large 3, so it is treated as the flagship; revisit in MODEL_TIERS.md. ----
  { id: "mistral-medium-3.5", provider: "mistral", name: "Mistral Medium 3.5", sizeClass: "flagship",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: null, tiers: FLAGSHIP },
  { id: "mistral-large-3", provider: "mistral", name: "Mistral Large 3", sizeClass: "mid",
    inputPerM: 0.5, outputPerM: 1.5, cacheReadPerM: 0.05, cacheWritePerM: null, batchDiscount: null, tiers: MID },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", sizeClass: "small",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.015, cacheWritePerM: null, batchDiscount: null, tiers: SMALL },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: 0.01, cacheWritePerM: null, batchDiscount: null, tiers: tiers(1) },

  // ---- DeepSeek (peak-hour prices used: conservative; off-peak is 50% off. Only two models offered.) ----
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", sizeClass: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null, batchDiscount: null, tiers: FLAGSHIP },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", sizeClass: "small",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null, batchDiscount: null, tiers: MID },

  // ---- Open-weight on Together AI (batch is full price except a few models) ----
  { id: "together/kimi-k3", provider: "together", name: "Kimi K3 (Together)", sizeClass: "flagship",
    inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: null, batchDiscount: null, tiers: FLAGSHIP },
  { id: "together/muse-spark-open", provider: "together", name: "Meta Muse Spark Open (Together)", sizeClass: "flagship",
    inputPerM: 1.25, outputPerM: 4.25, cacheReadPerM: 0.15, cacheWritePerM: null, batchDiscount: null, tiers: FLAGSHIP },
  { id: "together/muse-glimmer-30b", provider: "together", name: "Meta Muse Glimmer 30B (Together)", sizeClass: "mid",
    inputPerM: 0.35, outputPerM: 1.5, cacheReadPerM: 0.04, cacheWritePerM: null, batchDiscount: null, tiers: MID },
  { id: "together/qwen3.5-9b", provider: "together", name: "Qwen3.5 9B (Together)", sizeClass: "small",
    inputPerM: 0.17, outputPerM: 0.25, cacheReadPerM: null, cacheWritePerM: null, batchDiscount: null, tiers: SMALL },
];
