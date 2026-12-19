import "server-only";
import { cacheLife } from "next/cache";
import { MODELS } from "@/data/models";
import { buildReport } from "@/lib/engine";
import { savedLinesSchema } from "@/lib/schema";
import { isReportId } from "@/lib/ids";
import type { Report, WorkloadLine } from "@/lib/types";
import { getDb } from "./db";

const KNOWN_IDS = new Set(MODELS.map((m) => m.id));

/**
 * Load a saved report and recompute it with today's engine and prices.
 * Reports never change once saved, so the lookup is cached.
 */
export async function getReport(id: string): Promise<{ lines: WorkloadLine[]; report: Report } | null> {
  "use cache";
  cacheLife("hours");
  if (!isReportId(id)) return null;
  const db = getDb();
  if (!db) return null;
  const { data, error } = await db.from("reports").select("lines").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const parsed = savedLinesSchema.safeParse(data.lines);
  if (!parsed.success || !parsed.data.every((l) => KNOWN_IDS.has(l.modelId))) return null;
  return { lines: parsed.data, report: buildReport(parsed.data, MODELS) };
}
