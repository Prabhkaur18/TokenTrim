# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Read the brief and planned the week. Set up a Next.js + TypeScript project and the first version of the cost engine (scaffolded with an AI coding assistant, then reviewed). Pushed it with 16 tests covering lever ordering, no double-counting, verdict thresholds and LLM output validation. Added a GitHub Actions workflow for lint, type-check and tests, and fixed two CI failures. Started reaching out for customer interviews.
**Learned:** Tests passed locally but CI failed: `next-env.d.ts` is gitignored, so on a clean checkout TypeScript could not find Next.js's generated `LayoutProps` type. Fixed by running `next typegen` before `tsc`. My first fix then broke `package.json` with a trailing comma, so now I run the CI commands locally before pushing.
**Stuck on:** CI was red twice even though everything passed on my laptop (missing generated types on a clean checkout, then invalid JSON in package.json). Also lost time running npm from the wrong folder and setting up the git remote. Finding people who actually pay for LLM APIs to interview is harder than expected; no calls booked yet.
**Tomorrow:** Add official prices for 6 providers with sources, start the quality tiers, build the workload form, book at least one interview.
