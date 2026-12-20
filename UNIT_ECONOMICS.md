# Unit economics

Rough numbers, all assumptions stated. The point is to see which inputs matter, not to predict exactly.

## 1. What a converted customer is worth to Meterline

**Assumptions**
- A customer commits their LLM spend through Meterline for **12 months** and pays list price minus 20%.
- Average customer: **$3,000/month at list price after following TokenTrim's advice.** My target user spends $2k–50k a month before optimising, and TokenTrim's own recommendations shrink that bill, so I use a conservative figure after the cut.
- Meterline buys capacity in bulk at about 32% below list, so its **gross margin is about 15% of revenue**.
- **70%** of customers renew for a second year.

**Maths**
- Revenue per customer: $3,000 × 0.8 = **$2,400/month = $28,800/year**
- Gross profit: 15% × $28,800 = **$4,320/year**
- Over two years with 70% renewal: $4,320 + 0.7 × $4,320 ≈ **$7,300 lifetime gross profit**

The honest tension: TokenTrim tells customers to spend *less*. Meterline earns on what's left, and on trust. A team that saved $8k/month because of our report is more likely to commit the remaining $3k through us.

## 2. Customer acquisition cost by channel

No ad spend, so the cost is time. I value it at **$50/hour** and add **$900 of sales time per customer** (calls at $180 each, and 1 in 5 calls closes).

Funnel assumption: **10%** of reports are qualified leads ($1k+/month savings plus email) → **30%** book a call → **20%** of calls close. That's **0.6%** of reports, or **1 customer per ~170 reports**.

| GTM channel | Hours | Reports | Cost per report | Marketing cost per customer (× 170) | + sales | **CAC** |
|---|---|---|---|---|---|---|
| Show HN | 8 | 40 | $10 | $1,700 | $900 | **$2,600** |
| Price-change post + Product Hunt | 12 | 20 | $30 | $5,100 | $900 | **$6,000** |
| My network + LinkedIn | 10 | 20 | $25 | $4,250 | $900 | **$5,150** |
| Answering Reddit/HN threads | 15 | 25 | $30 | $5,100 | $900 | **$6,000** |

**Takeaway:** at launch-week volumes only Show HN pays back within a year ($2,600 CAC against $4,320 first-year gross profit). The other channels cost about the same effort whether 20 or 200 people come, so they only work at higher reach. That's why the shared-report growth loop matters: every report shared brings new reports at close to zero cost.

## 3. Conversion rates needed to be profitable

For CAC to stay under first-year gross profit ($4,320), with $900 of sales cost per customer:

- Marketing cost per customer must stay under $3,420.
- At **$10 per report** (Show HN): report → customer must be at least **0.3%**, e.g. 10% qualified × 30% call × 10% close.
- At **$30 per report** (manual channels): it must be at least **0.9%**, e.g. 15% qualified × 30% call × 20% close.
- At **~$2 per report** (reports coming from shared links): **0.06%** is enough. Almost any conversion works.

So the business depends on the share loop bringing cost per report down, more than on a high close rate.

## 4. What would have to be true for $1M ARR in 18 months

$1,000,000 ÷ $28,800 per customer ≈ **35 customers**.

Working back through the funnel (0.6% of reports):
- **~5,800 reports in 18 months**, about **320 per month**
- ~580 qualified leads → ~175 calls → 35 customers

For that to happen:
1. **The tool keeps reaching teams with real bills:** at least 10% of reports show $1k+/month savings. If most users are hobbyists, the funnel breaks at step one.
2. **The share loop works:** each shared report brings at least 0.3 new reports, so growth doesn't depend only on launches.
3. **Customers' usage grows after they commit.** If committed spend rises 30% a year as features grow, fewer than 35 customers are needed. Arjun's spend already moves with hiring volume, so usage-linked growth is plausible but unproven.
4. **Meterline's sales team can close 1 in 5 calls** with a report that already shows the number.

The 18-month target looks reachable with about 320 reports a month. The riskiest assumption is #1. METRICS.md tracks it first.
