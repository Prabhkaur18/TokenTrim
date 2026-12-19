import { describe, expect, it } from "vitest";
import { analyseLine, buildReport } from "../engine";
import { BIG, CATALOG, SMALL, line } from "./fixtures";

const sumLevers = (l: ReturnType<typeof analyseLine>["levers"]) =>
  l.downgrade + l.routing + l.caching + l.batch;

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 100k req * (1000 in * $10 + 200 out * $30) / 1M = 1000 + 600
    const r = analyseLine(line(), CATALOG);
    expect(r.currentMonthly).toBeCloseTo(1600);
  });

  it("downgrades to the cheapest model meeting the quality tier", () => {
    const r = analyseLine(line({ quality: "good-enough" }), CATALOG);
    expect(r.recommendedModelId).toBe("mid");
    // mid: 100k * (1000*2 + 200*8)/1M = 360
    expect(r.levers.downgrade).toBeCloseTo(1600 - 360);
  });

  it("never recommends a model below the required tier", () => {
    const r = analyseLine(line({ quality: "frontier" }), CATALOG);
    expect(r.recommendedModelId).toBe("big");
    expect(r.levers.downgrade).toBe(0);
  });

  it("routes an easy share to a small model only when no downgrade is possible", () => {
    const frontier = analyseLine(line({ quality: "frontier" }), CATALOG);
    expect(frontier.routing?.toModelId).toBe("small");
    const downgraded = analyseLine(line({ quality: "good-enough" }), CATALOG);
    expect(downgraded.routing).toBeNull();
    expect(downgraded.levers.routing).toBe(0);
  });

  it("prices caching on the recommended model, not the replaced one", () => {
    const l = line({ quality: "good-enough", cachedPrefixShare: 0.5, taskType: "summarisation" });
    const r = analyseLine(l, CATALOG);
    expect(r.recommendedModelId).toBe("mid");
    // On mid: prefix 50M tokens; 45M reads at 0.2 instead of 2, 5M writes at 2.5 instead of 2
    const expected = (45e6 * (2 - 0.2) - 5e6 * (2.5 - 2)) / 1e6;
    expect(r.levers.caching).toBeCloseTo(expected);
  });

  it("does not count levers twice: lever savings sum exactly to current - optimised", () => {
    const l = line({ cachedPrefixShare: 0.6, batchableShare: 0.4, quality: "frontier" });
    const r = analyseLine(l, CATALOG);
    expect(sumLevers(r.levers)).toBeCloseTo(r.currentMonthly - r.optimisedMonthly);
    expect(r.levers.committed).toBeCloseTo(r.optimisedMonthly - r.withCommittedMonthly);
    expect(r.optimisedMonthly).toBeGreaterThan(0);
  });

  it("applies batch discount only to the batchable share", () => {
    const l = line({ quality: "good-enough", batchableShare: 0.5 });
    const r = analyseLine(l, CATALOG);
    // mid list cost 360, half of it at 50% off
    expect(r.levers.batch).toBeCloseTo(360 * 0.5 * 0.5);
  });

  it("applies the 20% committed discount on top of the optimised cost", () => {
    const r = analyseLine(line({ quality: "good-enough" }), CATALOG);
    expect(r.withCommittedMonthly).toBeCloseTo(r.optimisedMonthly * 0.8);
  });

  it("flags tiny savings as already efficient instead of inventing savings", () => {
    const l = line({ modelId: "small", quality: "cheapest", requestsPerMonth: 1000 });
    const rep = buildReport([l], CATALOG);
    expect(rep.totals.monthlySavings).toBe(0);
    expect(rep.verdict).toBe("already-efficient");
  });

  it("flags savings over $1,000/month as high-savings", () => {
    const rep = buildReport([line({ quality: "good-enough" })], CATALOG);
    expect(rep.totals.monthlySavings).toBeGreaterThan(1000);
    expect(rep.verdict).toBe("high-savings");
  });

  it("returns at most three options, cheapest first", () => {
    const r = analyseLine(line({ quality: "cheapest" }), CATALOG);
    expect(r.topOptions).toHaveLength(3);
    expect(r.topOptions.map((o) => o.modelId)).toEqual(["small", "mid", "big"]);
  });
});

describe("model choice uses cost after caching and batch", () => {
  it("prefers a model with a batch API over a cheaper-per-token model without one", () => {
    // NOBATCH is cheaper per token, BATCHY has a 50% batch discount.
    const NOBATCH = { ...SMALL, id: "nobatch", name: "NoBatch", inputPerM: 0.1, outputPerM: 0.4, batchDiscount: null };
    const BATCHY = { ...SMALL, id: "batchy", name: "Batchy", inputPerM: 0.12, outputPerM: 0.48, batchDiscount: 0.5 };
    const l = line({ quality: "cheapest", batchableShare: 1 });
    const r = analyseLine(l, [BIG, NOBATCH, BATCHY]);
    expect(r.recommendedModelId).toBe("batchy");
    expect(r.levers.batch).toBeGreaterThan(0);
    expect(r.levers.downgrade + r.levers.routing + r.levers.caching + r.levers.batch)
      .toBeCloseTo(r.currentMonthly - r.optimisedMonthly);
  });
});

describe("model availability", () => {
  it("never recommends a model the provider no longer offers to new users", () => {
    const RETIRED = { ...SMALL, id: "retired", inputPerM: 0.01, outputPerM: 0.01, availableToNewUsers: false };
    const r = analyseLine(line({ quality: "cheapest" }), [BIG, SMALL, RETIRED]);
    expect(r.recommendedModelId).toBe("small");
    expect(r.topOptions.map((o) => o.modelId)).not.toContain("retired");
  });
});

describe("ties", () => {
  it("prefers the higher quality tier when two models cost the same", () => {
    const LOW = { ...SMALL, id: "low", inputPerM: 1, outputPerM: 1, tiers: { ...SMALL.tiers, chat: 1 as const } };
    const HIGH = { ...SMALL, id: "high", inputPerM: 1, outputPerM: 1, tiers: { ...SMALL.tiers, chat: 2 as const } };
    const r = analyseLine(line({ quality: "cheapest" }), [BIG, LOW, HIGH]);
    expect(r.topOptions[0].modelId).toBe("high");
  });
});
