# Tests

40 automated tests, all run with Vitest. CI (`.github/workflows/ci.yml`) runs lint, type-check and these tests on every push to `main`.

## How to run

```
npm install
npm test            # all tests once
npx vitest          # watch mode
npm run typecheck   # TypeScript
npm run lint        # ESLint
```

No API keys or database are needed: the LLM, Supabase and Resend are mocked in the tests that touch them.

## Cost engine — `src/lib/__tests__/engine.test.ts` (14 tests)

| Test | What it proves |
|---|---|
| computes current monthly cost from per-token prices | Basic maths: requests × (input × price + output × price) / 1M |
| downgrades to the cheapest model meeting the quality tier | Model switch saving is booked at list price |
| never recommends a model below the required tier | "Must stay frontier" never gets a smaller model |
| routes an easy share to a small model only when no downgrade is possible | Routing and downgrading are never both applied |
| prices caching on the recommended model, not the replaced one | Caching savings use the new model's cache prices |
| **does not count levers twice: lever savings sum exactly to current − optimised** | **The no-double-counting check** |
| applies batch discount only to the batchable share | Batch maths |
| applies the 20% committed discount on top of the optimised cost | Meterline discount is applied last |
| flags tiny savings as already efficient instead of inventing savings | Under $50/month gives the honest verdict |
| flags savings over $1,000/month as high-savings | Meterline call-to-action threshold |
| returns at most three options, cheapest first | Top-3 comparison |
| prefers a model with a batch API over a cheaper-per-token model without one | Models are ranked on cost after caching and batch (Day 3 fix) |
| never recommends a model the provider no longer offers to new users | Retired models stay selectable as "current" but are never recommended |
| prefers the higher quality tier when two models cost the same | Tie-break |

## LLM output validation — `src/lib/__tests__/schema.test.ts` (5 tests)

| Test | What it proves |
|---|---|
| accepts well-formed output | Valid JSON passes the zod schema |
| rejects non-JSON text | A chatty answer instead of JSON is rejected |
| rejects out-of-range values | e.g. a cached share of 1.7 |
| rejects models not in the catalog | The LLM can't invent a model |
| rejects an unknown task type | Enums are enforced in code, not only in the prompt |

## LLM output post-processing — `src/lib/__tests__/postprocess.test.ts` (5 tests)

| Test | What it proves |
|---|---|
| reads numbers with k/m suffixes | "40k", "1.5m", "3 lakh" are understood |
| replaces an estimated output token count with the task default | Fixes the model giving tagging jobs 300 output tokens instead of 30 |
| keeps a token count the user stated | Defaults only replace guesses |
| flags a request count the user never wrote | "200k nightly" → 6,000,000/month is marked Estimated |
| does not flag a request count the user wrote | No false alarms |

## Intake endpoint — `src/lib/__tests__/intake-route.test.ts` (4 tests, LLM mocked)

| Test | What it proves |
|---|---|
| returns validated lines when the LLM output matches the schema | Happy path |
| falls back to the manual form when the LLM returns invalid data | Invalid output never reaches the user |
| works with the AI switched off (no key) | The tool still works without the LLM |
| rejects input over the length limit without calling the LLM | No cost for abusive input |

## Abuse protection — `src/lib/__tests__/guards.test.ts` (2 tests)

| Test | What it proves |
|---|---|
| blocks an IP after the rate limit and frees it after the window | 5 intake requests per IP per 10 minutes |
| stops LLM calls at the daily cap and resets the next day | Hard daily cap on LLM spend |

## Share links and lead capture — `src/lib/__tests__/share-and-leads.test.ts` (6 tests, database and email mocked)

| Test | What it proves |
|---|---|
| makes short, unguessable report ids | 10-character random ids |
| saves a report with workload inputs only and returns its public URL | No personal data in the public report |
| rejects a report with an unknown model | Input validation |
| rejects an invalid email | Lead form validation |
| silently drops bots that fill the honeypot | Bot protection |
| stores a real lead and reports whether the email was sent | Lead saved with savings figure; email failure doesn't lose the lead |

## Model catalog — `src/data/__tests__/models.test.ts` (2 tests)

| Test | What it proves |
|---|---|
| covers all six providers with a flagship and a small model each | Brief requirement |
| has unique ids and sane prices | Catches typos in the price table |

## Trade-off text — `src/lib/__tests__/tradeoffs.test.ts` (2 tests)

| Test | What it proves |
|---|---|
| warns when an option is below the current model's tier | Quality cost is shown, not hidden |
| flags a missing batch discount only when the workload can be batched | No irrelevant warnings |
