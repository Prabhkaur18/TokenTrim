# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor's browser] -->|plain-English description| I[/api/intake/]
  I -->|guards: length, rate limit, daily cap| G[Gemini 3.5 Flash-Lite<br/>structured JSON output]
  G --> V[zod validation + post-processing<br/>in code]
  V -->|fields marked Estimated| F[Workload form<br/>saved in localStorage]
  U --> F
  F -->|Calculate| E[Cost engine<br/>deterministic, runs in browser]
  C[(Model catalog<br/>prices + quality tiers)] --> E
  E --> R[Results page]
  R -->|Copy share link| RP[/api/reports/]
  R -->|email form| L[/api/leads/]
  RP --> DB[(Supabase Postgres<br/>reports, leads)]
  L --> DB
  L --> M[Resend email<br/>with report link]
  S[/r/:id public report/] --> DB
  S --> E
  S --> OG[Open Graph image<br/>with savings figure]
```

## Data flow: plain English to final report

1. **Describe.** The visitor types a description, e.g. "support bot on GPT-4o, 40k chats a month, long system prompt".
2. **Guard.** `/api/intake` rejects empty or over-2,000-character input, applies a per-IP rate limit (5 per 10 minutes) and a daily call cap (500), all before any LLM call.
3. **Extract.** Gemini returns JSON constrained by a response schema: model ids and task types are enums, so it can't invent values. It also lists which fields it guessed.
4. **Check in code.** zod validates every field and range and checks the model id exists. Then `postprocessIntake` applies the rules the model didn't follow reliably: estimated output tokens use per-task defaults, and any request count the user never typed is marked Estimated. If anything fails, the user gets a clear message and the manual form.
5. **Review.** The form is filled, guessed fields carry an "Estimated" tag, old results are cleared, and nothing is calculated until the user presses Calculate.
6. **Calculate.** The cost engine (`src/lib/engine.ts`) runs in the browser, with no network call. For each workload it picks the cheapest model that meets the quality tier *after* caching and batch, then books savings in a fixed order: model switch → routing (only if no switch) → caching (priced on the new model) → batch → Meterline's 20%. Each saving is "cost before the step minus cost after", so they add up exactly.
7. **Share and capture.** "Copy share link" stores only the workload inputs in `reports` and returns `/r/<id>`. The email form stores the lead separately in `leads` and sends the link with Resend.
8. **Public report.** `/r/<id>` loads the inputs and recomputes the report with the current engine and prices. Its Open Graph image shows the yearly savings, so the link previews well when shared.

## Why this stack

| Choice | Why |
|---|---|
| **Next.js (App Router) + TypeScript** | One codebase for pages and server endpoints, so the LLM key and database key stay on the server. Built-in Open Graph image generation for the share loop. Deploys to Vercel with no setup. TypeScript catches mismatches between the form, the LLM schema and the engine. |
| **Cost engine in the browser** | Results are instant, cost nothing to serve and work even if every API is down. |
| **Tailwind CSS** | Fast to build a custom, accessible UI without a template. |
| **zod** | One schema validates manual input, LLM output and saved reports. |
| **Gemini 3.5 Flash-Lite** | Cheap, fast, supports schema-constrained JSON. The task is extraction, not reasoning. |
| **Supabase (Postgres)** | Real database with row level security; free tier is enough. |
| **Resend** | Simple HTTP API for one transactional email. |

## Keeping LLM cost and latency bounded

- **One LLM call per description, never for maths.** Calculations and recommendations are plain code.
- **Smallest suitable model**, `temperature: 0`, and `maxOutputTokens: 2048`.
- **Hard limits before the call:** 2,000-character input cap, 5 requests per IP per 10 minutes, 500 calls per day. Worst case per call ≈ 1.5k input + 2,048 output tokens ≈ $0.0056, so 500 calls ≈ $2.80/day, under the $5/day limit. A spend limit on the Google AI Studio project is a second line of defence.
- **12-second timeout**, after which the user gets the manual form.
- **What happens at the cap:** the endpoint returns "The AI helper has hit today's limit. Fill in the form below; it works the same." The manual form and everything else keep working.
- **Known limit:** the rate limiter and daily counter live in server memory, so each serverless instance counts separately. Acceptable at MVP traffic; see below.

## What I'd change for 10,000 reports a day

1. **Shared counters.** Move rate limits and the daily LLM cap to a shared store (Upstash Redis or a Supabase table with an atomic increment), so limits hold across all instances.
2. **Cache intake results.** Hash the normalised description and reuse earlier extractions. Many people paste the example text.
3. **Prices in the database, not in code.** A prices table with a "checked on" date, updated by a scheduled job that diffs provider pricing pages, so a price change doesn't need a deploy. The same job powers price-change alerts to saved leads.
4. **Queue emails** (e.g. a Supabase queue or Vercel Queues) so a slow email provider never slows the form, with retries.
5. **Cache report pages and images at the edge.** Reports never change once saved, so `/r/<id>` and its image can be cached long-term. They are already cached per instance with `use cache`.
6. **Indexes and retention:** index `leads(email)` and `leads(created_at)`, and a retention policy for old anonymous reports.
7. **Observability:** log intake failures by type (timeout, invalid JSON, schema fail) and track the share-link → new-report rate, the growth loop's key number.
8. **A verified sending domain** for email, so reports reach any address (the free Resend setup only sends to the account owner).
