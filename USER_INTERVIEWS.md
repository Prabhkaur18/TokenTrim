# User interviews

The brief asked for this file as CUSTOMER_CONVERSATIONS.md; the same notes are copied here so both names work.


## 1. Nishanth — Architect, individual learning and experimentation
**Date:** 2026-12-17 · **Format:** written Q&A over LinkedIn · **Monthly LLM spend:** ~$5–10

**Summary:** Uses the OpenAI and Gemini APIs to test models and see how they
fit into real-world applications. Spend is small because usage is mostly
learning and experimentation. Picks models on response quality, speed and
price, and switches provider depending on the task. Has looked into prompt
caching for apps that resend the same instructions, but has never used
batch pricing.

**Quotes:**
- "I don't think one model is the best choice for every use case."
- "I'd like to see a practical comparison using the same prompts and
  workloads, including response quality, accuracy, latency and token usage."
- "Saving 40% sounds good, but not if it comes at the cost of response quality."

**Most surprising:** Even at $5–10 a month he wouldn't trust a savings
figure on its own. He'd want proof on his own prompts before switching.

**What it changed in my product:** Added a "trade-off" column to the top-3
model comparison, plus a "test on your own prompts before switching" note
on every recommendation, so the report never presents savings without the
quality cost.

## 2. Sekshey — Project Manager (Senior Manager), Successive Digital (digital services company)
**Date:** 2026-12-17 · **Format:** phone call · **Length:** 18 min · **Monthly LLM spend:** ~$1,500–2,000 (one project)

**Summary:** His team uses different LLM providers depending on the
project. In one project they generate sports content automatically,
about 50 articles a day, with Claude. They started on Perplexity's Sonar,
but output quality and hallucinations pushed them to evaluate Claude,
ChatGPT and Gemini. The deciding factor was how well each model followed
guardrails. Because the work is article generation rather than
conversation, they use batch pricing.

**Quotes:**
- "How the models were obeying the guardrails was the main criterion for us."
- "Benchmarks!! Performance benchmark vs cost."
- "A tool may perform bad but if it gives me response in 2 tries and still
  cost less, i would switch."

**Most surprising:** He'd accept a weaker model if it needs two tries and
still costs less overall. For him, cost per usable output matters more
than quality per single call.

**What it changed in my product:** Each model's quality tier in the
comparison links to the public benchmark behind it, so teams can see
"benchmark vs cost" side by side instead of taking the tier on trust.
(Sources in MODEL_TIERS.md.)

## 3. Arjun — Senior Manager, early-stage startup (HR tech)
**Date:** 2026-12-20 · **Format:** written Q&A over LinkedIn · **Monthly LLM spend:** ~$500–1,000

**Summary:** Uses OpenAI (GPT-4.1 / GPT-4o) for candidate screening, resume
analysis, interview question generation and internal HR automation, and
Claude for long documents, technical assessment summaries and analysing
candidate responses. Picks models per task on accuracy, speed, reliability
and price, and has switched some workflows to get a better cost balance.
Uses prompt caching for repeated system instructions; hasn't adopted batch
pricing because most recruitment workflows need real-time answers, but is
considering it for non-urgent bulk jobs.

**Quotes:**
- "We use different models depending on the complexity of the task."
- "We haven't fully adopted batch pricing because some of our recruitment
  workflows require real-time responses."
- "Saving 40% sounds attractive, but not if it compromises the quality of
  our hiring decisions."

**Most surprising:** He wouldn't switch all at once even with proof. He
wants to pilot the cheaper model on a small slice of production traffic
first.

**What it changed in my product:** The "before switching" note on each
recommendation, and the report email, now suggest a pilot: test on your own
prompts, then move a small share of live traffic (around 10%) before
switching fully.
