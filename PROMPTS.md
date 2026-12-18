# Prompts

TokenTrim uses an LLM in exactly one place: turning a plain-English description of a workload into form fields.
Cost maths and model recommendations are deterministic code (`src/lib/engine.ts`). The LLM never sees prices and never recommends anything.

Code: `src/lib/intake/prompt.ts` (prompt and schema), `src/app/api/intake/route.ts` (call, validation, fallback).

## Model and settings

- Model: `gemini-3.5-flash-lite` (override with `GEMINI_MODEL`). A small, cheap Gemini model with structured output; the task is extraction, not reasoning. (I started on `gemini-2.5-flash-lite`, but the API now rejects it for new users with a 404.)
- `temperature: 0`: the same description should give the same fields.
- `maxOutputTokens: 2048`: enough for 10 workload lines; caps cost per call.
- `responseMimeType: application/json` plus a `responseSchema` (below).
- 12-second timeout.

## System prompt

The model list is generated from the catalog at runtime (`- <id>: <name>` per model).

```
You convert a plain-English description of an LLM workload into structured form fields.
You do NOT estimate costs, recommend models or give advice. You only fill in fields.

Split the description into one line per distinct workload (e.g. "a support bot" and "a nightly tagging job" are two lines). At most 10 lines.

For each line return:
- label: a short name for the workload, 2-5 words, taken from the user's words.
- modelId: the model they use NOW, chosen from this list. If they name a family ("GPT-4-class", "Claude"), pick the closest match. If they name nothing, use "gpt-4o".
<model list>
- requestsPerMonth: integer. Convert per day x 30, per week x 4.3. A job that runs every night over N items is N x 30 per month. If you converted, multiplied or interpreted a count in any way, list "requestsPerMonth" in inferred.
- avgInputTokens / avgOutputTokens: integers per request. If not stated, use exactly these defaults for the line's taskType (output first matters: a tag or label is a few words, not a paragraph):
    chat: 1500 in, 300 out
    classification (tagging, labelling, extraction): 600 in, 30 out
    summarisation: 3000 in, 300 out
    rag: 4000 in, 400 out
    code: 2500 in, 800 out
    agentic: 8000 in, 1000 out
  A "long system prompt" adds 2000 input tokens.
- taskType: one of chat, classification, summarisation, code, rag, agentic.
- quality: one of frontier, good-enough, cheapest. Use "frontier" only if they say quality must stay top or the task is hard reasoning/code; "cheapest" for tagging/extraction they describe as simple; otherwise "good-enough".
- cachedPrefixShare: 0 to 1, share of each prompt that repeats (system prompt, shared context). "Long system prompt" means about 0.6. Unknown means 0.
- batchableShare: 0 to 1, share of requests that can wait 24 hours. Nightly/offline/backfill jobs are 1. Live chat is 0.
- inferred: list the field names you estimated rather than read directly from the text.

Return only JSON that matches the schema.
```

The user's description is sent as the user message, unchanged.

## Output schema

Sent as Gemini's `responseSchema`:

```json
{
  "type": "OBJECT",
  "properties": {
    "lines": {
      "type": "ARRAY",
      "items": {
        "type": "OBJECT",
        "properties": {
          "label": { "type": "STRING" },
          "modelId": { "type": "STRING", "enum": ["<every model id in the catalog>"] },
          "requestsPerMonth": { "type": "INTEGER" },
          "avgInputTokens": { "type": "INTEGER" },
          "avgOutputTokens": { "type": "INTEGER" },
          "taskType": { "type": "STRING", "enum": ["chat", "classification", "summarisation", "code", "rag", "agentic"] },
          "quality": { "type": "STRING", "enum": ["frontier", "good-enough", "cheapest"] },
          "cachedPrefixShare": { "type": "NUMBER" },
          "batchableShare": { "type": "NUMBER" },
          "inferred": { "type": "ARRAY", "items": { "type": "STRING", "enum": ["<field names>"] } }
        },
        "required": ["<all fields>"]
      }
    }
  },
  "required": ["lines"]
}
```

## Post-processing in code

After validation, `postprocessIntake` (in `src/lib/intake/postprocess.ts`) enforces two rules the model didn't follow reliably (see below): estimated output tokens use the per-task defaults, and a request count the user never wrote is always flagged as Estimated. Tests: `src/lib/__tests__/postprocess.test.ts`.

## Validation in code (never trust the LLM)

Gemini's schema mode makes valid JSON likely, not certain, so every response is checked again with zod (`src/lib/schema.ts`) before the user sees it:

- the text must parse as JSON
- 1 to 10 lines, every field present with the right type
- shares between 0 and 1, token counts and request counts positive integers within sane maximums
- `modelId` must exist in the catalog

If any check fails, the endpoint returns a clear message and the user fills in the form manually. Tests: `src/lib/__tests__/schema.test.ts` and `src/lib/__tests__/intake-route.test.ts`.

## Why it's written this way

- **Enums in the schema** stop the model from inventing model names or task types.
- **Default token estimates in the prompt** because users almost never know their token counts. That's the whole reason this feature exists. Each estimate is marked `inferred`, and the form shows an "Estimated" tag on those fields until the user edits them.
- **Costs are never calculated before review.** Filling the form clears any old results; the user has to press Calculate.
- **"You do NOT estimate costs"** is stated because early drafts of similar prompts tend to add commentary or savings guesses.

## What I tried that didn't work

**1. `gemini-2.5-flash-lite` was retired for new users.** The first real call failed with the generic fallback message. I added server-side logging of the provider's error and found a 404 saying the model is "no longer available to new users". Switched to `gemini-3.5-flash-lite`, and stopped the engine from recommending the retired model too.

**2. Tagging jobs got chat-sized outputs.** Input: the brief's example, *"We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."*
The first prompt listed the default token estimates in one sentence. The model got the support bot right (1,500 + 2,000 = 3,500 input tokens, 60% repeated prefix) but gave the tagging job **300 output tokens instead of 30**, which made its cost about 10x too high.
First fix: listed the defaults one per task type and said that a tag or label is a few words. **It made no difference**: the same input still returned 300.
Final fix: moved the rule into code. `src/lib/intake/postprocess.ts` replaces any *estimated* output token count with the per-task default. The model still decides the task type and whether the user stated a number; code applies the numbers. Lesson: a rule that must hold every time belongs in code, not in the prompt.

**3. A reading of the user's numbers wasn't flagged.** The same input turned "a nightly job that tags 200k tickets" into 6,000,000 requests a month (200k x 30) but did not mark `requestsPerMonth` as estimated. That reading is reasonable, but it is an interpretation, and the user should check it.
First fix: told the model to flag converted counts. It still didn't.
Final fix: code finds every number the user actually wrote ("40k" becomes 40,000) and flags `requestsPerMonth` as Estimated whenever the model's count isn't one of them.
