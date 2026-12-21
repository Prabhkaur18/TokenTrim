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

## Day 3 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Fixed yesterday's batch bug: models are now ranked on what you'd actually pay after caching and batch, not on list price. Replaced the placeholder quality tiers with tiers based on the Artificial Analysis Intelligence Index v5.0.2, with every judgment call written up in MODEL_TIERS.md. Added a trade-off column, benchmark links and a "test on your own prompts before switching" note to the results (changes from interviews #1 and #2). Switched the brand font to Sora. Built the plain-English AI intake: Gemini fills the form using a JSON schema, the output is validated with zod, guessed fields are tagged "Estimated", and the manual form still works if the AI fails. Added abuse protection (2,000-character limit, 5 requests per IP per 10 minutes, 500 AI calls per day). Started deploying to Vercel. 33 tests passing.
**Learned:** The first real AI call failed with only a generic message. After adding server-side logging, the error showed that gemini-2.5-flash-lite is no longer available to new users, and the engine was also recommending that same retired model, so retired models are now never recommended. Testing the brief's example showed the AI ignoring the prompt's rules (300 output tokens for a tagging job instead of 30, and an interpreted request count not flagged). Rewording the prompt didn't fix it, so those rules are now enforced in code after the AI responds. A rule that has to hold every time belongs in code, not in the prompt.
**Stuck on:** The generic AI error until I added logging. The AI not following the prompt's token defaults. Small issue left: when two models cost the same, the lower quality tier can be listed first.
**Tomorrow:** Tie-break fix, save leads in Supabase, report email with Resend, shareable report link with a preview image, README, third interview.

## Day 4 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Shareable report links: each report gets a public URL that shows models, volumes and savings, never email or company. Link preview image (Open Graph and X card) showing the yearly savings. Email capture after the results, stored in Supabase, with the report link sent by Resend. A "Book a call with Meterline" option when savings are over $1,000/month, and a "tell me when prices drop" signup when savings are under $50. Rate limits on saving and on the email form, plus a hidden honeypot field for bots. Tie-break so the higher quality tier wins when two models cost the same. Set up Supabase (tables with row level security, access only from the server key) and Resend, added all keys to Vercel. 40 tests passing.
**Learned:** Supabase can keep new tables hidden from its public API, so I granted access only to the server's secret key. The link preview image worked locally but crashed live: the image renderer needs each line of text as one piece, and the "$2,700/mo → $90/mo" line was built from several. My local test only hit the "report not found" case, so it never rendered that line.
**Stuck on:** The preview image crash, found only by opening the live image URL. Resend's free plan without a custom domain only sends to my own email address.
**Tomorrow:** README with screenshots, ARCHITECTURE, TESTS, Lighthouse check on the live site, third interview, start the GTM and unit economics files.

## Day 5 — 2026-12-20
**Hours worked:** 3.5
**Shipped today:** Wrote README (screenshots, quick start, environment variables, 7 decisions), ARCHITECTURE (diagram, data flow, cost controls, scaling to 10,000 reports a day), TESTS (all 40 tests), LANDING_COPY, METRICS, GTM, UNIT_ECONOMICS and RETRO. Got the third customer conversation (Arjun) and shipped the change it led to: every recommendation and the report email now suggest piloting on about 10% of live traffic before switching fully. Ran Lighthouse on the live site (mobile): Performance 91, Accessibility 100, Best Practices 100.
**Learned:** Writing the unit economics showed that at launch-week volumes only Show HN pays back within a year; the manual channels cost the same effort whatever the reach, so the shared-report loop matters more than any single channel. All three interviewees asked for proof on their own prompts before switching, not a bigger savings number.
**Stuck on:** Finding a third real interviewee took until today. I didn't use answers made up from published case studies, because they weren't real conversations.
**Tomorrow:** Record the demo video, add its link to the README, final check of every file, submit.

## Day 6 — 2026-12-21
**Hours worked:** 2
**Shipped today:** Designed and added the TokenTrim logo (a token with a slice trimmed off) as the browser tab icon and next to the name on the home and shared report pages, and removed the leftover starter images. Recorded the demo video and added it to the README, along with the Lighthouse scores. Checked every required file for missing pieces, then submitted.
**Learned:** A finished product still needs a last pass on the details people see first (tab icon, README, video). Checking every file for placeholders before submitting caught gaps I would otherwise have missed.
**Stuck on:** Nothing blocking.
**Tomorrow:** Submitted. If shortlisted for Round 2: move the rate limits and daily cap to a shared store, and add the live spot-check (run one real prompt through both models).
