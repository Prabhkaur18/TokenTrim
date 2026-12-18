import { describe, expect, it } from "vitest";
import { mentionedNumbers, postprocessIntake } from "../intake/postprocess";

const base = {
  label: "nightly job", modelId: "gpt-4o", requestsPerMonth: 6_000_000, avgInputTokens: 600,
  avgOutputTokens: 300, taskType: "classification" as const, quality: "cheapest" as const,
  cachedPrefixShare: 0, batchableShare: 1, inferred: ["avgOutputTokens"],
};
const TEXT = "We run a support bot on GPT-4o, about 40k chats a month, and a nightly job that tags 200k tickets.";

describe("intake post-processing (LLM output is checked in code)", () => {
  it("reads numbers with k/m suffixes", () => {
    const n = mentionedNumbers("40k chats, 1.5m requests, 2,000 users, 3 lakh docs");
    expect([...n]).toEqual(expect.arrayContaining([40_000, 1_500_000, 2_000, 300_000]));
  });

  it("replaces an estimated output token count with the task default", () => {
    const [line] = postprocessIntake([base], TEXT);
    expect(line.avgOutputTokens).toBe(30);
  });

  it("keeps a token count the user stated", () => {
    const [line] = postprocessIntake([{ ...base, avgOutputTokens: 50, inferred: [] }], TEXT);
    expect(line.avgOutputTokens).toBe(50);
  });

  it("flags a request count the user never wrote", () => {
    const [line] = postprocessIntake([base], TEXT);
    expect(line.inferred).toContain("requestsPerMonth");
  });

  it("does not flag a request count the user wrote", () => {
    const [line] = postprocessIntake([{ ...base, requestsPerMonth: 40_000, inferred: [] }], TEXT);
    expect(line.inferred).not.toContain("requestsPerMonth");
  });
});
