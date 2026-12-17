# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Read the brief and planned the week. Set up a Next.js + TypeScript project and the first version of the cost engine (scaffolded with an AI coding assistant, then reviewed). Pushed it with 16 tests covering lever ordering, no double-counting, verdict thresholds and LLM output validation. Added a GitHub Actions workflow for lint, type-check and tests, and fixed two CI failures. Started reaching out for customer interviews.
**Learned:** Tests passed locally but CI failed: `next-env.d.ts` is gitignored, so on a clean checkout TypeScript could not find Next.js's generated `LayoutProps` type. Fixed by running `next typegen` before `tsc`. My first fix then broke `package.json` with a trailing comma, so now I run the CI commands locally before pushing.
**Stuck on:** CI was red twice even though everything passed on my laptop (missing generated types on a clean checkout, then invalid JSON in package.json). Also lost time running npm from the wrong folder and setting up the git remote. Finding people who actually pay for LLM APIs to interview is harder than expected; no calls booked yet.
**Tomorrow:** Add official prices for 6 providers with sources, start the quality tiers, build the workload form, book at least one interview.

## Day 2 — 2026-12-17
**Hours worked:** 2.5
**Shipped today:** Added official prices for 25 models across 6 providers, each traced to the provider's pricing page in PRICING_SOURCES.md (checked the OpenAI prices against the live page myself). Built the workload form (multiple workloads, saved across page reloads) and the results page with headline numbers, a savings-by-lever chart, a per-workload breakdown and a top-3 model comparison. Got two customer interviews (one phone call, one written Q&A over LinkedIn).
**Learned:** Groq no longer publishes per-model prices, so I used Together AI as the hosted open-weight provider. DeepSeek prices change by time of day, so I used the peak price to avoid overstating savings. Both interviewees care more about proof of quality (benchmarks, testing on their own prompts) than about the savings number itself.
**Stuck on:** Testing the brief's example (nightly job tagging 200k tickets, 100% batchable) showed $0 batch savings. The engine picks the cheapest model by list price before applying discounts, so it chose a model with no batch API over one that would be cheaper after batch. Quality tiers are still placeholders based on model size.
**Tomorrow:** Compare models on cost after discounts, research benchmarks for MODEL_TIERS.md, add a trade-off column, switch the font to Sora, start the plain-English AI intake, get the third interview.
