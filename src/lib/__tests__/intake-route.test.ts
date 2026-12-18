import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/intake/route";
import { resetGuards } from "../intake/guards";

const geminiReply = (text: string) =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });

const request = (text: string) =>
  new Request("http://localhost/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "9.9.9.9" },
    body: JSON.stringify({ text }),
  });

const validLine = {
  label: "Support bot", modelId: "gpt-4o", requestsPerMonth: 40000, avgInputTokens: 3500,
  avgOutputTokens: 300, taskType: "chat", quality: "good-enough", cachedPrefixShare: 0.6,
  batchableShare: 0, inferred: ["avgInputTokens", "avgOutputTokens"],
};

describe("intake endpoint", () => {
  beforeEach(() => {
    resetGuards();
    vi.stubEnv("GEMINI_API_KEY", "test-key");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns validated lines when the LLM output matches the schema", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(geminiReply(JSON.stringify({ lines: [validLine] })));
    const body = await (await POST(request("We run a support bot on GPT-4o, 40k chats a month"))).json();
    expect(body.ok).toBe(true);
    expect(body.lines[0].inferred).toContain("avgInputTokens");
  });

  it("falls back to the manual form when the LLM returns invalid data", async () => {
    const bad = { lines: [{ ...validLine, cachedPrefixShare: 3 }] };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(geminiReply(JSON.stringify(bad)));
    const res = await POST(request("We run a support bot on GPT-4o, 40k chats a month"));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });

  it("works with the AI switched off (no key) by telling the user to use the form", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const res = await POST(request("We run a support bot on GPT-4o, 40k chats a month"));
    expect(res.status).toBe(503);
  });

  it("rejects input over the length limit without calling the LLM", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const res = await POST(request("x".repeat(2001)));
    expect(res.status).toBe(400);
    expect(spy).not.toHaveBeenCalled();
  });
});
