# Model quality tiers

Every recommendation only considers models whose tier for the task meets the user's requirement:
"Must stay frontier" needs tier 3, "Good enough is fine" needs tier 2 or higher, "Cheapest that works" accepts tier 1.

## Source

**Artificial Analysis Intelligence Index v5.0.2**: https://artificialanalysis.ai/leaderboards/models (checked 2026-12-18).
An independent benchmark suite that runs every model through the same evaluations, including agentic, coding and knowledge-work tasks.
Methodology: https://artificialanalysis.ai/methodology/intelligence-benchmarking

The highest reasoning setting listed for each model is used.

## Rule

| Index score | General tier |
|---|---|
| 55 or more | 3 — Frontier |
| 35 to 54 | 2 — Strong |
| Below 35 | 1 — Basic |

The general tier applies to chat, summarisation and RAG/Q&A.

## Placements

| Model | Index score | General tier | Classification | Code / agentic |
|---|---|---|---|---|
| Claude Fable 5.2 | 65 | Frontier | Frontier | Frontier |
| GPT-6.3 Astra | 64 | Frontier | Frontier | Frontier |
| Gemini 4 Carbon | 60 | Frontier | Frontier | Frontier |
| Claude Opus 5.5 | 59 | Frontier | Frontier | Frontier |
| GPT-6.2 Sol | 57 | Frontier | Frontier | Frontier |
| Claude Sonnet 5.5 | 55 | Frontier | Frontier | Frontier |
| Gemini 4 Hydrogen | 54 | Strong | Frontier | Strong |
| GPT-6.1 Terra | 51 | Strong | Frontier | Strong |
| DeepSeek V4.1 Flash | 41 | Strong | Frontier | Strong |
| Claude Haiku 5.5 | 37 | Strong | Frontier | Strong |
| GPT-6 Luna | 28 | Basic | Strong | Basic |
| Meta Muse Spark Open | 25 | Basic | Strong | Basic |
| DeepSeek V4 Pro | 23 | Basic | Strong | Basic |
| Mistral Medium 3.5 | 5 | Basic | Strong | Basic |
| Mistral Small 4 | 4 | Basic | Strong | Basic |
| GPT-5.4 | not listed | Strong* | Frontier* | Basic* |
| GPT-4o | not listed | Strong* | Frontier* | Basic* |
| Claude Sonnet 4.6 | not listed | Strong* | Frontier* | Basic* |
| Gemini 3.8 Flash | not listed | Strong* | Frontier* | Basic* |
| Kimi K3 (Together) | not listed | Strong* | Frontier* | Basic* |
| Gemini 3.5 Flash-Lite | not listed | Basic* | Strong* | Basic* |
| Gemini 2.5 Flash-Lite (not offered to new users, never recommended) | not listed | Basic* | Strong* | Basic* |
| Mistral Large 3 | not listed | Basic* | Strong* | Basic* |
| Ministral 3 3B | not listed | Basic* | Strong* | Basic* |
| Meta Muse Glimmer 30B (Together) | not listed | Basic* | Strong* | Basic* |
| Qwen3.5 9B (Together) | not listed | Basic* | Strong* | Basic* |

\* = judgment, explained below.

## Where I used judgment

1. **Classification and extraction are one tier easier.** Short, structured outputs (labels, fields) are where smaller models close most of the gap with frontier models, so every model is placed one tier higher for this task, capped at Frontier. This is the assumption that most affects the savings for tagging and extraction workloads, which is why the results page tells users to test on their own prompts before switching.
2. **Models not on the current index.** GPT-5.4, GPT-4o, Claude Sonnet 4.6, Gemini 3.8 Flash and Kimi K3 are previous-generation or not yet benchmarked under v5. They were strong general models in their generation, so they are placed at Strong. The small models (Gemini 3.5 and 2.5 Flash-Lite, Mistral Large 3, Ministral 3 3B, Muse Glimmer 30B, Qwen3.5 9B) are placed at Basic. Without a current score, all of them drop one tier for code and agentic work, where the gap between models is largest. The results page labels these as "Judgment call" instead of showing a score.
3. **Code and agentic use the general score.** The index already includes agentic and coding evaluations, and the Artificial Analysis Capability Index "Engineering" ranks agree with the order at the top (Fable 5.2 #1, GPT-6.3 Astra #2, Gemini 4 Carbon #4, Opus 5.5 #5, GPT-6.2 Sol #6). A dedicated coding benchmark per model would be better and is a known gap.
4. **DeepSeek V4 Pro scores below V4.1 Flash.** The listed V4 Pro is an older snapshot (0813). I kept the benchmark result instead of assuming "Pro" means better.
5. **Mistral Medium 3.5 and Small 4 score very low (5 and 4).** Index v5 is much harder than earlier versions, and these models were not built for its agentic tasks. They stay at Basic, so they are still recommended for "Cheapest that works" and classification.

## What this does not measure

Benchmarks do not measure guardrail adherence, tone, latency or performance on a specific company's prompts. Interviewees asked for exactly these (see CUSTOMER_CONVERSATIONS.md), so every recommendation that switches models tells the user to run a sample of their own prompts first.
