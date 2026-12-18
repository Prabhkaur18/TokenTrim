import { MODELS } from "@/data/models";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/lib/types";
import { TOKEN_DEFAULTS } from "./postprocess";

// The full prompt and output schema are copied into PROMPTS.md.
// The LLM only fills in the form. It never calculates costs or picks models.

export const INTAKE_FIELDS = [
  "label",
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;

export function systemPrompt(): string {
  const models = MODELS.map((m) => `- ${m.id}: ${m.name}`).join("\n");
  return `You convert a plain-English description of an LLM workload into structured form fields.
You do NOT estimate costs, recommend models or give advice. You only fill in fields.

Split the description into one line per distinct workload (e.g. "a support bot" and "a nightly tagging job" are two lines). At most 10 lines.

For each line return:
- label: a short name for the workload, 2-5 words, taken from the user's words.
- modelId: the model they use NOW, chosen from this list. If they name a family ("GPT-4-class", "Claude"), pick the closest match. If they name nothing, use "gpt-4o".
${models}
- requestsPerMonth: integer. Convert per day x 30, per week x 4.3. A job that runs every night over N items is N x 30 per month. If you converted, multiplied or interpreted a count in any way, list "requestsPerMonth" in inferred.
- avgInputTokens / avgOutputTokens: integers per request. If not stated, use exactly these defaults for the line's taskType (output first matters: a tag or label is a few words, not a paragraph):
${Object.entries(TOKEN_DEFAULTS).map(([t, d]) => `    ${t}: ${d.input} in, ${d.output} out`).join("\n")}
  A "long system prompt" adds 2000 input tokens.
- taskType: one of ${TASK_TYPES.join(", ")}.
- quality: one of ${QUALITY_REQUIREMENTS.join(", ")}. Use "frontier" only if they say quality must stay top or the task is hard reasoning/code; "cheapest" for tagging/extraction they describe as simple; otherwise "good-enough".
- cachedPrefixShare: 0 to 1, share of each prompt that repeats (system prompt, shared context). "Long system prompt" means about 0.6. Unknown means 0.
- batchableShare: 0 to 1, share of requests that can wait 24 hours. Nightly/offline/backfill jobs are 1. Live chat is 0.
- inferred: list the field names you estimated rather than read directly from the text.

Return only JSON that matches the schema.`;
}

/** JSON schema passed to Gemini's structured output (responseSchema). */
export function responseSchema() {
  return {
    type: "OBJECT",
    properties: {
      lines: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            label: { type: "STRING" },
            modelId: { type: "STRING", enum: MODELS.map((m) => m.id) },
            requestsPerMonth: { type: "INTEGER" },
            avgInputTokens: { type: "INTEGER" },
            avgOutputTokens: { type: "INTEGER" },
            taskType: { type: "STRING", enum: [...TASK_TYPES] },
            quality: { type: "STRING", enum: [...QUALITY_REQUIREMENTS] },
            cachedPrefixShare: { type: "NUMBER" },
            batchableShare: { type: "NUMBER" },
            inferred: { type: "ARRAY", items: { type: "STRING", enum: [...INTAKE_FIELDS] } },
          },
          required: [...INTAKE_FIELDS, "inferred"],
        },
      },
    },
    required: ["lines"],
  };
}
