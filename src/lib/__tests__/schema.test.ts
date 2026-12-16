import { describe, expect, it } from "vitest";
import { parseIntake } from "../schema";

const known = new Set(["big", "mid"]);
const valid = {
  lines: [
    {
      label: "Support bot", modelId: "big", requestsPerMonth: 40000,
      avgInputTokens: 3000, avgOutputTokens: 300, taskType: "chat", quality: "good-enough",
      cachedPrefixShare: 0.7, batchableShare: 0, inferred: ["avgInputTokens"],
    },
  ],
};

describe("LLM intake validation", () => {
  it("accepts well-formed output", () => {
    expect(parseIntake(JSON.stringify(valid), known)?.lines[0].label).toBe("Support bot");
  });

  it("rejects non-JSON text", () => {
    expect(parseIntake("Sure! Here is your workload: ...", known)).toBeNull();
  });

  it("rejects out-of-range values", () => {
    const bad = structuredClone(valid);
    bad.lines[0].cachedPrefixShare = 1.7;
    expect(parseIntake(JSON.stringify(bad), known)).toBeNull();
  });

  it("rejects models not in the catalog", () => {
    const bad = structuredClone(valid);
    bad.lines[0].modelId = "gpt-imaginary";
    expect(parseIntake(JSON.stringify(bad), known)).toBeNull();
  });

  it("rejects an unknown task type", () => {
    const bad = structuredClone(valid) as { lines: Record<string, unknown>[] };
    bad.lines[0].taskType = "poetry";
    expect(parseIntake(JSON.stringify(bad), known)).toBeNull();
  });
});
