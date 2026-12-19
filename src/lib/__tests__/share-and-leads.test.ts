import { beforeEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn();
vi.mock("@/lib/server/db", () => ({ getDb: () => ({ from: () => ({ insert }) }) }));
vi.mock("@/lib/server/email", () => ({ sendReportEmail: vi.fn().mockResolvedValue(true) }));
vi.mock("@/lib/server/reports", () => ({
  getReport: vi.fn().mockResolvedValue({ lines: [], report: { totals: { monthlySavings: 1200 } } }),
}));

import { POST as saveReport } from "@/app/api/reports/route";
import { POST as saveLead } from "@/app/api/leads/route";
import { isReportId, newReportId } from "@/lib/ids";
import { resetGuards } from "@/lib/intake/guards";

const post = (url: string, body: unknown) =>
  new Request(`https://tokentrim.test${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "7.7.7.7" },
    body: JSON.stringify(body),
  });

const line = {
  id: "l1", label: "Support bot", modelId: "gpt-4o", requestsPerMonth: 40000, avgInputTokens: 3500,
  avgOutputTokens: 300, taskType: "chat", quality: "good-enough", cachedPrefixShare: 0.6, batchableShare: 0,
};

describe("share links and lead capture", () => {
  beforeEach(() => {
    resetGuards();
    insert.mockReset().mockResolvedValue({ error: null });
  });

  it("makes short, unguessable report ids", () => {
    const id = newReportId();
    expect(isReportId(id)).toBe(true);
    expect(newReportId()).not.toBe(id);
  });

  it("saves a report with workload inputs only and returns its public URL", async () => {
    const body = await (await saveReport(post("/api/reports", { lines: [line] }))).json();
    expect(body.url).toMatch(/^https:\/\/tokentrim\.test\/r\/[0-9a-zA-Z]{10}$/);
    const stored = insert.mock.calls[0][0];
    expect(Object.keys(stored).sort()).toEqual(["id", "lines"]);
  });

  it("rejects a report with an unknown model", async () => {
    const res = await saveReport(post("/api/reports", { lines: [{ ...line, modelId: "made-up" }] }));
    expect(res.status).toBe(400);
    expect(insert).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const res = await saveLead(post("/api/leads", { reportId: "abcdefghij", email: "not-an-email", intent: "save" }));
    expect(res.status).toBe(400);
  });

  it("silently drops bots that fill the honeypot", async () => {
    const res = await saveLead(post("/api/leads", { reportId: "abcdefghij", email: "a@b.co", intent: "save", website: "spam" }));
    expect((await res.json()).ok).toBe(true);
    expect(insert).not.toHaveBeenCalled();
  });

  it("stores a real lead and reports whether the email was sent", async () => {
    const res = await saveLead(post("/api/leads", { reportId: "abcdefghij", email: "Dev@Startup.io", intent: "save", wantsCall: true }));
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, emailSent: true });
    expect(insert.mock.calls[0][0]).toMatchObject({ email: "dev@startup.io", wants_call: true, monthly_savings: 1200 });
  });
});
