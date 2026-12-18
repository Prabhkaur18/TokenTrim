import type { TaskType } from "@/lib/types";
import type { IntakeOutput } from "@/lib/schema";

// Deterministic clean-up of the LLM's intake output.
// Testing showed the model ignores the default token counts in the prompt (it gave a
// tagging job 300 output tokens instead of 30) and doesn't always flag numbers it
// interpreted. Rules that must hold every time live here, in code, not in the prompt.

/** Default tokens per request when the user doesn't state them. Also listed in the prompt. */
export const TOKEN_DEFAULTS: Record<TaskType, { input: number; output: number }> = {
  chat: { input: 1500, output: 300 },
  classification: { input: 600, output: 30 },
  summarisation: { input: 3000, output: 300 },
  rag: { input: 4000, output: 400 },
  code: { input: 2500, output: 800 },
  agentic: { input: 8000, output: 1000 },
};

const SUFFIX: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, lakh: 1e5, lakhs: 1e5, cr: 1e7, crore: 1e7 };

/** Every number the user wrote, with k/m/lakh/crore suffixes expanded: "40k" -> 40000. */
export function mentionedNumbers(text: string): Set<number> {
  const found = new Set<number>();
  const re = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|mn|m|million|lakhs?|cr|crore)?\b/gi;
  for (const [, num, suffix] of text.matchAll(re)) {
    const value = Number(num.replace(/,/g, "")) * (suffix ? SUFFIX[suffix.toLowerCase()] : 1);
    if (Number.isFinite(value)) found.add(Math.round(value));
  }
  return found;
}

export function postprocessIntake(lines: IntakeOutput["lines"], text: string): IntakeOutput["lines"] {
  const stated = mentionedNumbers(text);
  return lines.map((line) => {
    const inferred = new Set(line.inferred);
    const fixed = { ...line };

    // Estimated output tokens always use our per-task default.
    if (inferred.has("avgOutputTokens")) fixed.avgOutputTokens = TOKEN_DEFAULTS[line.taskType].output;

    // A request count the user never wrote (e.g. 200k nightly -> 6,000,000/month) is an
    // interpretation, so it is flagged for review even if the model didn't flag it.
    if (!stated.has(line.requestsPerMonth)) inferred.add("requestsPerMonth");

    return { ...fixed, inferred: [...inferred] };
  });
}
