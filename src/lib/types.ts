// Core domain types shared by the form, the LLM intake, and the cost engine.

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = ["frontier", "good-enough", "cheapest"] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
] as const;
export type ProviderId = (typeof PROVIDERS)[number];

/** 3 = frontier, 2 = strong, 1 = basic. Placement per task lives in MODEL_TIERS.md. */
export type Tier = 1 | 2 | 3;

export interface ModelInfo {
  id: string;
  provider: ProviderId;
  name: string;
  sizeClass: "flagship" | "mid" | "small";
  /** USD per 1M tokens, list price. */
  inputPerM: number;
  outputPerM: number;
  /** USD per 1M cached input tokens read. null = provider offers no prompt caching. */
  cacheReadPerM: number | null;
  /** USD per 1M tokens written to cache. null = writes billed at normal input price. */
  cacheWritePerM: number | null;
  /** Fractional discount for batch API, e.g. 0.5. null = no batch API. */
  batchDiscount: number | null;
  tiers: Record<TaskType, Tier>;
  /** false = provider no longer offers it to new users, so it is never recommended. */
  availableToNewUsers?: boolean;
  /** Where the quality tier comes from (shown next to each option in the results). */
  benchmark: { name: string; score: number | null; url: string };
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix (system prompt, shared context). */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchableShare: number;
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committed: number;
}

export interface ModelOption {
  modelId: string;
  /** Monthly cost at list price, no caching or batch. */
  listMonthly: number;
  /** Monthly cost after caching and batch: what the user would actually pay. */
  monthlyCost: number;
  tier: Tier;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routing: { toModelId: string; share: number } | null;
  currentMonthly: number;
  /** After downgrade/routing/caching/batch: what the user can do alone. */
  optimisedMonthly: number;
  /** After Meterline committed-capacity discount on top. */
  withCommittedMonthly: number;
  levers: LeverSavings;
  topOptions: ModelOption[];
  reason: string;
}

export type Verdict = "high-savings" | "normal" | "already-efficient";

export interface Report {
  lines: LineResult[];
  totals: {
    currentMonthly: number;
    optimisedMonthly: number;
    withCommittedMonthly: number;
    monthlySavings: number;
    annualSavings: number;
    levers: LeverSavings;
  };
  verdict: Verdict;
}
