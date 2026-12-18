# Pricing sources

Every price in `src/data/models.ts`, with the official page it comes from.
All prices are USD per 1M tokens, standard tier, short-context rates.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing
- gpt-6.3-astra: input $8.00 / output $40.00, cached input $0.40, cache write (30m) $10.00 — checked 2026-12-16
- gpt-6.2-sol: input $2.00 / output $10.00, cached input $0.10, cache write (30m) $2.50 — checked 2026-12-16
- gpt-6.1-terra: input $1.00 / output $5.00, cached input $0.05, cache write (30m) $1.25 — checked 2026-12-16
- gpt-6-luna: input $0.10 / output $0.50, cached input $0.01, cache write (30m) $0.125 — checked 2026-12-16
- gpt-5.4 (<272K context): input $2.50 / output $15.00, cached input $0.25 — checked 2026-12-16
- gpt-4o: input $2.50 / output $10.00, cached input $1.25 — checked 2026-12-16
- Batch API: 50% of standard for input, cached input, cache writes and output — checked 2026-12-16

## Anthropic
Source: https://platform.claude.com/docs/about-claude/pricing
- Claude Fable 5.2: input $8 / output $40, cache write (5m) $10, cache hit $0.20 — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20, cache write (5m) $5, cache hit $0.20 — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10, cache write (5m) $2.50, cache hit $0.10 — checked 2026-12-16
- Claude Haiku 5.5 (≤100k prompt tokens): input $0.10 / output $0.50, cache write $0.125, cache hit $0.01 — checked 2026-12-16
- Claude Sonnet 4.6: input $3 / output $15, cache write (5m) $3.75, cache hit $0.30 — checked 2026-12-16
- Batch API: 50% off input and output; stacks with prompt caching — checked 2026-12-16

## Google (Gemini API)
Source: https://ai.google.dev/gemini-api/docs/pricing (redirects to https://aistudio.google.com/docs/pricing)
- gemini-4-carbon: input $4.00 / output $20.00, context caching $0.20 (implicit only) — checked 2026-12-16
- gemini-4-hydrogen: input $1.50 / output $7.50, context caching $0.075 (implicit only) — checked 2026-12-16
- gemini-3.8-flash: input $0.75 / output $3.75, context caching $0.075 — checked 2026-12-16
  - Note: these double on 2027-01-01 ($1.50 / $7.50 / $0.15).
- gemini-3.5-flash-lite: input $0.30 / output $2.50, context caching $0.03 — checked 2026-12-18
- gemini-2.5-flash-lite: input $0.10 / output $0.40, context caching $0.01 — checked 2026-12-16
  - Note: the Gemini API now answers "no longer available to new users" for this model (2026-12-18), so it is only offered as a *current* model, never recommended.
- Batch: 50% of standard for these models — checked 2026-12-16
- Note: from 2027-01-12, Gemini 4 cache writes cost 1.25x input (5-min TTL). Not modelled yet.

## Mistral
Source: https://docs.mistral.ai/models/pricing
- Mistral Medium 3.5: input $1.50 / output $7.50, cached input $0.15 — checked 2026-12-16
- Mistral Large 3: input $0.50 / output $1.50, cached input $0.05 — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60, cached input $0.015 — checked 2026-12-16
- Ministral 3 3B: input $0.10 / output $0.10, cached input $0.01 — checked 2026-12-16
- Batch: no discount listed on this page, so the engine assumes none — checked 2026-12-16

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing
Peak-hour prices are used (conservative). Off-peak is 50% of peak.
- deepseek-v4-pro: cache-miss input $1.32 / output $3.96, cache-hit input $0.044 — checked 2026-12-16
- deepseek-flash (V4.1 Flash): cache-miss input $0.30 / output $1.20, cache-hit input $0.006 — checked 2026-12-16
- Batch API: none listed — checked 2026-12-16
- DeepSeek only offers two models, so there is no separate mid-tier model.

## Open-weight models on Together AI
Source: https://docs.together.ai/docs/serverless/models
Groq's pricing page (https://groq.com/pricing) no longer lists per-model prices, so Together AI is used as the hosted open-weight provider.
- moonshotai/Kimi-K3: input $3.00 / output $15.00, cached input $0.30 — checked 2026-12-16
- meta-models/Muse-Spark-Open-816B-A42B: input $1.25 / output $4.25, cached input $0.15 — checked 2026-12-16
- meta-models/Muse-Glimmer-30B: input $0.35 / output $1.50, cached input $0.04 — checked 2026-12-16
- Qwen/Qwen3.5-9B: input $0.17 / output $0.25, no cached price — checked 2026-12-16
- Batch: billed at real-time rates except a few discounted models (https://docs.together.ai/docs/serverless/overview), so the engine assumes none — checked 2026-12-16

## Meterline committed capacity
- Flat 20% off list price, as stated in the assignment brief.
