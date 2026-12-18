"use client";

import { useState } from "react";
import type { IntakeOutput } from "@/lib/schema";

const EXAMPLE =
  "We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

interface Props {
  onExtracted: (lines: IntakeOutput["lines"]) => void;
}

export function IntakeBox({ onExtracted }: Props) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit() {
    if (text.trim().length < 10) {
      setStatus("error");
      setMessage("Describe your workload in a sentence or two first.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.reason);
      onExtracted(data.lines);
      setStatus("done");
      setMessage("Form filled. Check the values below, especially the ones marked Estimated, then calculate.");
    } catch (e) {
      setStatus("error");
      setMessage(e instanceof Error && e.message ? e.message : "The AI helper didn't respond. Fill in the form below instead.");
    }
  }

  return (
    <section aria-labelledby="intake-heading" className="mb-8 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
      <h2 id="intake-heading" className="font-display text-lg font-semibold text-zinc-900">Describe it in plain English</h2>
      <p className="mt-1 text-sm text-zinc-700">Don&apos;t know your token counts? Describe your setup and we&apos;ll fill in the form for you to check.</p>
      <label htmlFor="intake-text" className="sr-only">Describe your LLM workload</label>
      <textarea
        id="intake-text"
        rows={3}
        maxLength={2000}
        value={text}
        placeholder={EXAMPLE}
        onChange={(e) => {
          setText(e.target.value);
          if (status === "error") setStatus("idle");
        }}
        className="mt-3 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={status === "loading"}
          className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-60"
        >
          {status === "loading" ? "Reading your description…" : "Fill the form for me"}
        </button>
        <span className="text-xs text-zinc-600">{text.length}/2000</span>
      </div>
      <p role="status" aria-live="polite"
        className={`mt-3 text-sm ${status === "error" ? "text-red-700" : "text-emerald-800"}`}>
        {status === "done" || status === "error" ? message : ""}
      </p>
    </section>
  );
}
