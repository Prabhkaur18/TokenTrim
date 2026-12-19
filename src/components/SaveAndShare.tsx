"use client";

import { useState } from "react";
import { SPEND_BANDS } from "@/lib/schema";
import type { Verdict, WorkloadLine } from "@/lib/types";

const BAND_LABELS: Record<(typeof SPEND_BANDS)[number], string> = {
  "under-1k": "Under $1k / month",
  "1k-10k": "$1k–10k / month",
  "10k-50k": "$10k–50k / month",
  "50k-plus": "Over $50k / month",
};

const field =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30";

interface Props {
  lines: WorkloadLine[];
  verdict: Verdict;
}

/** Share link + email capture, shown only after the user has seen their results. */
export function SaveAndShare({ lines, verdict }: Props) {
  const [reportId, setReportId] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "working" | "copied" | "error">("idle");
  const [formState, setFormState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const efficient = verdict === "already-efficient";
  const highSavings = verdict === "high-savings";

  async function ensureReport(): Promise<{ id: string; url: string }> {
    if (reportId && shareUrl) return { id: reportId, url: shareUrl };
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.reason);
    setReportId(data.id);
    setShareUrl(data.url);
    return { id: data.id, url: data.url };
  }

  async function share() {
    setCopyState("working");
    try {
      const { url } = await ensureReport();
      try {
        await navigator.clipboard.writeText(url);
        setCopyState("copied");
      } catch {
        setCopyState("idle"); // clipboard blocked: the link is still shown below
      }
    } catch {
      setCopyState("error");
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFormState("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setFormState("working");
    try {
      const { id } = await ensureReport();
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: id,
          email,
          company: String(form.get("company") ?? ""),
          role: String(form.get("role") ?? ""),
          spendBand: form.get("spendBand") || undefined,
          wantsCall: form.get("wantsCall") === "on",
          intent: efficient ? "price-alert" : "save",
          website: String(form.get("website") ?? ""),
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.reason);
      setFormState("done");
      setMessage(
        efficient
          ? "Done. We'll email you if prices drop for your stack."
          : data.emailSent
            ? "Saved. Check your inbox for the link to your report."
            : "Saved. We couldn't send the email right now, but your report link is above.",
      );
    } catch (err) {
      setFormState("error");
      setMessage(err instanceof Error && err.message ? err.message : "Something went wrong. Try again.");
    }
  }

  return (
    <section aria-labelledby="save-heading" className="space-y-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div>
        <h3 id="save-heading" className="font-display text-lg font-semibold text-zinc-900">Share this report</h3>
        <p className="mt-1 text-sm text-zinc-700">Get a public link for your team. It shows models, volumes and savings, never your email or company.</p>
        <button type="button" onClick={share} disabled={copyState === "working"}
          className="mt-3 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-60">
          {copyState === "working" ? "Creating link…" : copyState === "copied" ? "Link copied" : "Copy share link"}
        </button>
        {shareUrl && (
          <p className="mt-2 break-all text-sm">
            <a href={shareUrl} className="text-emerald-800 underline underline-offset-2">{shareUrl}</a>
          </p>
        )}
        {copyState === "error" && <p className="mt-2 text-sm text-red-700">Couldn&apos;t create a link right now. Try again.</p>}
      </div>

      <form onSubmit={submit} noValidate className="border-t border-zinc-100 pt-5">
        <h3 className="font-display text-lg font-semibold text-zinc-900">
          {efficient ? "Tell me when prices drop for my stack" : "Email me this report"}
        </h3>
        <p className="mt-1 text-sm text-zinc-700">
          {efficient
            ? "Your setup is already efficient. We'll only email you if a price change would save you money."
            : "We'll send you the link so you can come back to it."}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-zinc-700">
            Work email
            <input name="email" type="email" required autoComplete="email" placeholder="name@company.com" className={field} />
          </label>
          <label className="block text-sm font-medium text-zinc-700">
            Company <span className="font-normal text-zinc-500">(optional)</span>
            <input name="company" autoComplete="organization" maxLength={100} className={field} />
          </label>
          <label className="block text-sm font-medium text-zinc-700">
            Role <span className="font-normal text-zinc-500">(optional)</span>
            <input name="role" autoComplete="organization-title" maxLength={100} className={field} />
          </label>
          <label className="block text-sm font-medium text-zinc-700">
            Monthly LLM spend <span className="font-normal text-zinc-500">(optional)</span>
            <select name="spendBand" defaultValue="" className={field}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((b) => <option key={b} value={b}>{BAND_LABELS[b]}</option>)}
            </select>
          </label>
        </div>
        {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {highSavings && (
          <label className="mt-4 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
            <input name="wantsCall" type="checkbox" className="mt-0.5 accent-emerald-700" />
            <span><strong>Book a call with Meterline.</strong> Committed capacity takes another 20% off, and a 20-minute call shows how to capture the rest.</span>
          </label>
        )}
        <button type="submit" disabled={formState === "working" || formState === "done"}
          className="mt-4 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
          {formState === "working" ? "Saving…" : efficient ? "Notify me" : "Email me the report"}
        </button>
        <p role="status" aria-live="polite" className={`mt-3 text-sm ${formState === "error" ? "text-red-700" : "text-emerald-800"}`}>
          {formState === "done" || formState === "error" ? message : ""}
        </p>
      </form>
    </section>
  );
}
