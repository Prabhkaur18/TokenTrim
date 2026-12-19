import { NextResponse } from "next/server";
import { createRateLimiter, clientIp } from "@/lib/intake/guards";
import { leadSchema } from "@/lib/schema";
import { getDb } from "@/lib/server/db";
import { sendReportEmail } from "@/lib/server/email";
import { getReport } from "@/lib/server/reports";

const limit = createRateLimiter({ requests: 5, windowMs: 10 * 60 * 1000 });

export async function POST(req: Request) {
  if (!limit(clientIp(req))) {
    return NextResponse.json({ ok: false, reason: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ ok: false, reason: "Saving is switched off right now." }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Couldn't read that request." }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "Enter a valid email address." }, { status: 400 });
  }
  const lead = parsed.data;
  // Bots fill in the hidden field. Pretend it worked so they don't retry.
  if (lead.website) return NextResponse.json({ ok: true, emailSent: true });

  const saved = await getReport(lead.reportId);
  if (!saved) return NextResponse.json({ ok: false, reason: "That report no longer exists." }, { status: 404 });
  const monthlySavings = saved.report.totals.monthlySavings;

  const { error } = await db.from("leads").insert({
    report_id: lead.reportId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand ?? null,
    wants_call: lead.wantsCall,
    intent: lead.intent,
    monthly_savings: Math.round(monthlySavings * 100) / 100,
  });
  if (error) {
    console.error(`[leads] insert failed: ${error.message}`);
    return NextResponse.json({ ok: false, reason: "Couldn't save your details. Try again." }, { status: 500 });
  }

  const reportUrl = `${new URL(req.url).origin}/r/${lead.reportId}`;
  const emailSent = await sendReportEmail(lead.email, reportUrl, monthlySavings);
  return NextResponse.json({ ok: true, emailSent, url: reportUrl });
}
