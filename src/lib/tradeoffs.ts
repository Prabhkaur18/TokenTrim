import type { ModelInfo, WorkloadLine } from "./types";

const TIER_NAMES = ["", "Basic", "Strong", "Frontier"] as const;

export function tierName(tier: 1 | 2 | 3): string {
  return TIER_NAMES[tier];
}

/**
 * One short, deterministic sentence on what you give up (or gain) by picking this model
 * instead of the current one. Added after interview #1: savings alone don't earn trust.
 */
export function tradeoff(option: ModelInfo, current: ModelInfo, line: WorkloadLine): string {
  const notes: string[] = [];
  const diff = option.tiers[line.taskType] - current.tiers[line.taskType];

  if (option.id === current.id) notes.push("Your current model");
  else if (diff > 0) notes.push("Higher quality tier than your current model");
  else if (diff === 0) notes.push("Same quality tier as your current model");
  else notes.push(`${diff === -1 ? "One tier" : "Two tiers"} below your current model, so test on your own prompts`);

  if (line.batchableShare > 0 && option.batchDiscount === null) notes.push("no batch discount");
  if (option.provider === "deepseek") notes.push("price is lower off-peak, higher at peak");
  if (option.provider === "together") notes.push("open-weight, hosted by Together AI");
  if (option.benchmark.score === null) notes.push("tier is a judgment call");

  const [first, ...rest] = notes;
  return rest.length ? `${first}; ${rest.slice(0, 2).join("; ")}.` : `${first}.`;
}
