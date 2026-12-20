# Metrics

TokenTrim is a lead-generation tool that most people use a few times a year: when a bill spikes, before a budget review, or when a new model launches. Daily active users would reward the wrong thing. What matters is whether the tool finds teams with big, fixable bills and gets them talking to Meterline.

## North Star: qualified leads per week

**A qualified lead = a report showing over $1,000/month in savings where the user left their email.**

Why this one:
- It counts the only users who matter to Meterline's business: teams with large, inefficient workloads.
- It needs both halves of the product to work: the report has to be believable enough that someone with a real bill hands over their email.
- It can't be gamed by traffic alone. A Hacker News spike of hobbyists with $20 bills doesn't move it.

## Input metrics that drive it

1. **Reports calculated per week, split by savings band** (<$50, $50–1k, $1k+). Top of the funnel, and the share in the $1k+ band shows whether we're reaching the right audience.
2. **Share loop rate: new reports started from a shared link ÷ share links created.** This is the growth loop. Each shared report should bring in new reports from the same team or its network.
3. **Email capture rate on $1k+ reports.** The trust check. If people with big savings don't leave an email, the numbers or the "test first" framing aren't convincing them.

Also watched: plain-English intake success rate (valid, unedited form fill), because the intake is the easiest way in for people who don't know their token counts.

## What I'd instrument first

Seven events, each tagged with the report's savings band and the traffic source (UTM or "shared link"):

`intake_submitted` · `intake_failed` (reason) · `report_calculated` · `share_link_created` · `shared_report_viewed` · `lead_submitted` (with `wants_call`) · `call_booked`

Leads and reports are already in Supabase, so the North Star can be counted from day one with one SQL query. The events add the funnel steps in between.

## The number that would change direction

**If, after the first 500 reports, fewer than 10% show $1,000+/month in savings**, we're attracting the wrong audience (hobbyists, not teams with real bills). I'd change distribution before changing the product: less Hacker News and X, more engineering leads at funded startups through newsletters and Meterline's own sales list.

**If $1k+ reports are common but fewer than 5% leave an email**, the problem is trust, not reach. I'd ship the live spot-check (run one real prompt through both models) before doing any more marketing.
