<img src="public/logo.svg" alt="" width="64" height="64">

# TokenTrim

TokenTrim is a free web tool that shows teams how much they're overpaying for LLM APIs. Describe your workloads in plain English or in a short form, and it shows the cheapest models that still meet your quality bar, the caching and batch discounts you're missing, and what it all adds up to over a year. It's for engineers and founders whose API bill keeps growing and who don't have time to compare 25 models across 6 providers.

**Live:** https://tokentrim-pink.vercel.app

**Demo video:** https://youtu.be/Q050NCnrMjc

**Lighthouse (mobile):** Performance 91 · Accessibility 100 · Best Practices 100 ([report](https://pagespeed.web.dev/analysis/https-tokentrim-pink-vercel-app/x02cwpoxjdxjlsra7c0uy1?form_factor=mobile))

## Screenshots

| Describe your workload | Results | Model comparison with trade-offs |
|---|---|---|
| ![Home page with the plain-English box and workload form](docs/screenshots/1-home.png) | ![Headline savings, Meterline offer and savings chart](docs/screenshots/2-results.png) | ![Top three models with cost, benchmark tier and trade-off](docs/screenshots/3-comparison.png) |

## What it does

1. **Describe** your workloads in plain English. Gemini fills in the form and marks every guess as **Estimated**, or you fill in the form yourself.
2. **Calculate.** Deterministic code (no AI) compares 25 models from OpenAI, Anthropic, Google, Mistral, DeepSeek and open-weight models on Together AI, then applies model switching, routing, prompt caching, batch pricing and Meterline's committed-capacity discount without double counting.
3. **Share** a public link with a preview image showing the savings, or **email** yourself the report. Teams saving over $1,000/month are offered a call with Meterline. Teams already under $50/month are told so honestly and can sign up for price-drop alerts instead.

## Quick start

Requirements: Node.js 22+.

```
git clone https://github.com/Prabhkaur18/TokenTrim.git
cd TokenTrim
npm install
npm run dev          # http://localhost:3000
npm test             # 40 tests
npm run lint
npm run typecheck
```

The calculator works with **no keys at all**. Each key below switches on one feature.

### Environment variables

Create `.env.local` in the project root:

| Variable | Needed for | Where to get it |
|---|---|---|
| `GEMINI_API_KEY` | Plain-English intake | aistudio.google.com → Get API key |
| `GEMINI_MODEL` | Optional; defaults to `gemini-3.5-flash-lite` | |
| `SUPABASE_URL` | Share links and lead capture | Supabase → Project Settings → Data API |
| `SUPABASE_SERVICE_ROLE_KEY` | Same (server only, never sent to the browser) | Supabase → Project Settings → API Keys → Secret key |
| `RESEND_API_KEY` | Report email | resend.com → API Keys |
| `EMAIL_FROM` | Optional sender, defaults to `TokenTrim <onboarding@resend.dev>` | Needs a verified domain in Resend |
| `NEXT_PUBLIC_SITE_URL` | Optional base URL for preview images, e.g. a custom domain | |

Create the database tables once: Supabase → SQL Editor → paste [`supabase/schema.sql`](supabase/schema.sql) → Run.

Note: without a verified domain, Resend only delivers to the email address that owns the Resend account.

### Deploy

1. Import the GitHub repo in Vercel (Next.js preset, no build settings to change).
2. Add the environment variables above in **Settings → Environment Variables**.
3. Every push to `main` deploys automatically. GitHub Actions runs lint, type-check and tests on every push.

## Decisions

1. **The LLM only fills in the form. It never calculates or recommends.** Prices, savings and model choices are plain TypeScript that gives the same answer every time and can be tested. The LLM does the one thing code can't: read "40k chats a month with a long system prompt". The cost: users without an API key, or when the daily cap is hit, fill in the form by hand.
2. **Rules the model kept breaking are enforced in code, not in the prompt.** In testing, Gemini gave a tagging job 300 output tokens instead of 30 and didn't flag numbers it had converted. Rewording the prompt didn't help, so code now applies per-task token defaults and flags any request count the user never typed. The cost: those defaults are fixed rather than smart, which is why they're always marked Estimated.
3. **Models are ranked on what you'd actually pay, and savings are booked in a fixed order.** A model with a 50% batch discount can beat a cheaper-per-token model without one, so ranking uses cost after caching and batch. Savings are then booked as model switch → routing → caching → batch → Meterline, each as "cost before minus cost after", so they add up exactly and nothing is counted twice. The cost: the "cheaper model" bar can look bigger than people expect, because it's measured at list price.
4. **Quality tiers come from one independent benchmark plus written-down judgment.** Every model is placed using the Artificial Analysis Intelligence Index, and every judgment call (classification is one tier easier, unlisted models go one tier lower for code) is explained in [MODEL_TIERS.md](MODEL_TIERS.md) and labelled "Judgment call" in the app. The cost: it doesn't measure guardrails, tone or a team's own prompts, so every switch says "test on your own prompts, then pilot on a small share of traffic". All three interviewees asked for this.
5. **Prices are conservative, so savings are never overstated.** DeepSeek uses its peak price, not the 50% off-peak price. Providers with no published batch discount get none. A model the provider no longer offers to new users is never recommended. The cost: some real savings are left out of the number.
6. **Public reports store only workload inputs and are recalculated on every view.** Email and company go in a separate table that the public page never reads. Recalculating means a shared report always uses current prices. The cost: an old link can show a different number after a price change.
7. **Rate limits and the daily LLM cap live in server memory for now.** Simple and free, with the worst case still under $5/day and a provider-side spend limit as backup. The cost: limits are per server instance. [ARCHITECTURE.md](ARCHITECTURE.md) explains what changes at scale.

## Project files

| File | What's in it |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Diagram, data flow, stack, cost controls, scaling |
| [BUILD_LOG.md](BUILD_LOG.md) | Daily log |
| [TESTS.md](TESTS.md) | Every test and how to run them |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price with its official source and date |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Quality tiers, sources and judgment calls |
| [PROMPTS.md](PROMPTS.md) | The LLM prompt, schema and what didn't work |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Notes from real user conversations |
| [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [LANDING_COPY.md](LANDING_COPY.md), [METRICS.md](METRICS.md) | Go-to-market, economics, copy and metrics |
| [RETRO.md](RETRO.md) | Retrospective |

Meterline is a fictional company created for this assignment.
