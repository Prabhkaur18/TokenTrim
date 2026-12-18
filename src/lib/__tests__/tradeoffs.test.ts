import { describe, expect, it } from "vitest";
import { tradeoff } from "../tradeoffs";
import { BIG, MID, SMALL, line } from "./fixtures";

describe("trade-off text", () => {
  it("warns when an option is below the current model's tier", () => {
    expect(tradeoff(SMALL, MID, line())).toMatch(/One tier below/);
  });
  it("flags a missing batch discount only when the workload can be batched", () => {
    expect(tradeoff(SMALL, BIG, line({ batchableShare: 0.5 }))).toMatch(/no batch discount/);
    expect(tradeoff(SMALL, BIG, line({ batchableShare: 0 }))).not.toMatch(/no batch discount/);
  });
});
