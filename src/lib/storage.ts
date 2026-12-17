import { z } from "zod";
import { workloadLineSchema } from "./schema";
import type { WorkloadLine } from "./types";

// Form state persists across reloads (brief requirement). Saved data is
// re-validated on load, so an old or edited value can never crash the form.

const KEY = "tokentrim.workload.v1";
const storedSchema = z.array(workloadLineSchema.extend({ id: z.string() })).min(1).max(10);

export function loadLines(knownModelIds: Set<string>): WorkloadLine[] | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    if (!parsed.data.every((l) => knownModelIds.has(l.modelId))) return null;
    return parsed.data;
  } catch {
    return null; // storage blocked (private mode) or corrupt JSON
  }
}

export function saveLines(lines: WorkloadLine[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage full or blocked: the form still works, it just won't persist.
  }
}
