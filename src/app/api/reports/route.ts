import { NextResponse } from "next/server";
import { MODELS } from "@/data/models";
import { newReportId } from "@/lib/ids";
import { createRateLimiter, clientIp } from "@/lib/intake/guards";
import { savedLinesSchema } from "@/lib/schema";
import { getDb } from "@/lib/server/db";

const KNOWN_IDS = new Set(MODELS.map((m) => m.id));
const limit = createRateLimiter({ requests: 20, windowMs: 10 * 60 * 1000 });

/** Save the workload inputs and return a public share URL. No personal data is stored here. */
export async function POST(req: Request) {
  if (!limit(clientIp(req))) {
    return NextResponse.json({ ok: false, reason: "Too many saved reports. Try again in a few minutes." }, { status: 429 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ ok: false, reason: "Saving is switched off right now." }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Couldn't read that request." }, { status: 400 });
  }
  const parsed = savedLinesSchema.safeParse((body as { lines?: unknown })?.lines);
  if (!parsed.success || !parsed.data.every((l) => KNOWN_IDS.has(l.modelId))) {
    return NextResponse.json({ ok: false, reason: "That report has invalid values." }, { status: 400 });
  }

  const id = newReportId();
  const { error } = await db.from("reports").insert({ id, lines: parsed.data });
  if (error) {
    console.error(`[reports] insert failed: ${error.message}`);
    return NextResponse.json({ ok: false, reason: "Couldn't save the report. Try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id, url: `${new URL(req.url).origin}/r/${id}` });
}
