import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "./types";

// Validates both manual form input and the LLM intake output.
// The LLM output is never trusted until it passes this schema.

export const workloadLineSchema = z.object({
  label: z.string().min(1).max(80),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().positive().max(200_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const intakeOutputSchema = z.object({
  lines: z
    .array(
      workloadLineSchema.extend({
        /** Field names the model guessed rather than read from the user's text. */
        inferred: z.array(z.string()).default([]),
      }),
    )
    .min(1)
    .max(10),
});

export type IntakeOutput = z.infer<typeof intakeOutputSchema>;

/** Parse raw LLM text. Returns null on any failure so the caller can fall back to the manual form. */
export function parseIntake(raw: string, knownModelIds: Set<string>): IntakeOutput | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = intakeOutputSchema.safeParse(json);
  if (!result.success) return null;
  if (!result.data.lines.every((l) => knownModelIds.has(l.modelId))) return null;
  return result.data;
}

/** A saved report: only workload inputs, so it is safe to show publicly. */
export const savedLinesSchema = z.array(workloadLineSchema.extend({ id: z.string().max(64) })).min(1).max(10);

export const SPEND_BANDS = ["under-1k", "1k-10k", "10k-50k", "50k-plus"] as const;

export const leadSchema = z.object({
  reportId: z.string(),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().optional().default(false),
  intent: z.enum(["save", "price-alert"]),
  /** Honeypot: hidden from people, bots fill it in. */
  website: z.string().max(500).optional().default(""),
});
