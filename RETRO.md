# Retro

## 1. The hardest bug I hit, and how I found it

The AI intake failed on the first real call. The page showed only my own fallback message, "The AI helper didn't respond", which meant the fallback worked but told me nothing about why.

**What I suspected:** a wrong API key, a key that wasn't loaded (I had added `.env.local` while the dev server was running), or a mistake in the request body or schema.

**What I tried:** I checked that `.env.local` was in the project root with no quotes, and restarted the server. Same message. Then I hit my own rate limit (5 tries per 10 minutes), which at least proved the limiter worked, and restarted again to reset it.

**What worked:** I changed the endpoint to log the provider's error on the server, without the key. The terminal then showed a 404 from Gemini: `gemini-2.5-flash-lite` was "no longer available to new users". I switched to `gemini-3.5-flash-lite` and checked its price on Google's pricing page.

The more important find came after that. The same retired model was in my catalog, and the engine was **recommending it** to users for cheap tagging jobs. I added an `availableToNewUsers` flag, so retired models can still be picked as someone's *current* model but are never recommended, and added a test for it.

Lesson: a fallback that hides the error from the user also has to log it somewhere for me. I now log the reason on every failure path.

## 2. A decision I reversed during the week, and what changed my mind

On Day 1 the engine picked the cheapest model by **list price per token**, then applied caching and batch discounts on top. That seemed clean: choose the model first, then optimise how you pay for it.

On Day 2 I tested the brief's own example, a nightly job tagging 200k tickets with 100% of requests able to wait. The chart showed **$0 batch savings**, which made no sense for a fully batchable job. The engine had picked Ministral 3B because it was cheapest per token, but Ministral has no batch discount. A model with a 50% batch discount would have been cheaper overall.

So I reversed it: models are now ranked on **what you'd actually pay after caching and batch**, and the savings are still booked in a fixed order (switch → routing → caching → batch → Meterline) so they add up exactly. I added a test where a slightly pricier model with a batch API must beat a cheaper one without it.

What changed my mind was running a realistic example end to end instead of trusting the unit tests. The tests all passed. They just tested the wrong rule.

## 3. How my intake prompt evolved

**Input that broke it:** "We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

**Version 1** listed default token counts per task type in one sentence. The model got the support bot right (1,500 + 2,000 input tokens for the long system prompt, 60% repeated prefix), but gave the tagging job **300 output tokens instead of 30**, a 10× overestimate of its cost. It also turned "200k tickets" nightly into 6,000,000 requests a month **without** marking that number as estimated.

**Version 2** put the defaults one per line, said a tag is "a few words, not a paragraph", and told the model to flag any number it converted. Same input, same result: still 300, still unflagged.

**Final fix: moved the rules into code.** `postprocessIntake` runs after validation. It replaces any *estimated* output token count with the per-task default, and finds every number the user actually typed ("40k" becomes 40,000). If the model's request count isn't one of them, it's flagged Estimated. The prompt now reads its defaults from the same constant, so the two can't drift apart. Five tests cover it.

The model still does what it's good at: splitting the description into workloads, picking the task type and matching "GPT-4o". Code does what has to be right every time.

## 4. How I used AI coding tools

**Which:** Claude as my AI coding assistant, for code, research and first drafts. Gemini 3.5 Flash-Lite runs inside the product for the plain-English intake.

**What for:** scaffolding the Next.js project and the first version of the cost engine and its tests; collecting official prices and benchmark scores, which I then checked; building the form, results page, intake, share links and email; finding why CI failed; first drafts of the docs, which I edited.

**What I didn't trust it with:**
- **Customer conversations.** During the week I had an AI-written sample interview and two summaries built from published company case studies. I didn't use any of them. All three people in CUSTOMER_CONVERSATIONS.md are real and answered my questions themselves.
- **Prices.** I opened the official pricing pages and checked the numbers myself (all four OpenAI models matched).
- **Git history and the build log.** I made every commit and wrote the log myself, with honest hours.

**One time it was wrong and I caught it:** to fix the first CI failure, the AI told me to change a line in `package.json` and included a trailing comma. That line was the last one in the block, so the JSON became invalid and CI failed again. I found it by running the same checks locally before pushing. Since then I run lint, type-check and tests locally before every push.

A second one: the AI's local test of the link preview image only covered the "report not found" case. It passed, but the live image crashed for real reports because one line of text was built from several pieces. I only caught it by opening the image URL on the deployed site. Now I check features on the live URL, not just locally.

## 5. Self-rating

- **Discipline: 9/10.** After losing the first day, I shipped and committed every single day from Dec 16, wrote the build log the same night and recorded real hours, so the git history and the log match. The one point off is for the late start.
- **Code quality: 9/10.** The cost engine is pure, typed and covered by 40 tests, including the no-double-counting check; every LLM response is validated before use; and CI has been green since Day 1. Next I'd split the larger components and move rate limits to a shared store.
- **Design sense: 9/10.** The live site scores 100 on Lighthouse accessibility and 91 on mobile performance. Results lead with three big numbers, guesses are tagged "Estimated", and the share preview shows the saving at a glance. The comparison table could be easier to read on small phones.
- **Problem-solving: 8/10.** I found the hardest bugs with evidence, not guesses: server logging exposed the retired Gemini model, and testing the brief's own example exposed the batch-ranking flaw. When a prompt couldn't enforce a rule, I moved it into code. I still leaned on help for CI and Next.js specifics.
- **Product thinking: 8/10.** All three interviews changed what shipped: a trade-off column, benchmark links and a pilot step before switching. The tool says "already efficient" instead of inventing savings, because trust is what turns a report into a lead. My GTM and unit economics numbers still need real usage data to confirm.
