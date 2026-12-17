import { describe, expect, it } from "vitest";
import { MODELS } from "../models";
import { PROVIDERS } from "@/lib/types";

describe("model catalog", () => {
  it("covers all six providers with a flagship and a small model each", () => {
    for (const p of PROVIDERS) {
      const own = MODELS.filter((m) => m.provider === p);
      expect(own.some((m) => m.sizeClass === "flagship"), `${p} flagship`).toBe(true);
      expect(own.some((m) => m.sizeClass === "small"), `${p} small`).toBe(true);
    }
  });

  it("has unique ids and sane prices", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.inputPerM).toBeGreaterThan(0);
      expect(m.outputPerM).toBeGreaterThanOrEqual(m.inputPerM * 0.9);
      if (m.cacheReadPerM !== null) expect(m.cacheReadPerM).toBeLessThan(m.inputPerM);
    }
  });
});
