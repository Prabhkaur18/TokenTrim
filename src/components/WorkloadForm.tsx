"use client";

import { MODELS } from "@/data/models";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type QualityRequirement, type TaskType, type WorkloadLine } from "@/lib/types";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Open-weight (Together AI)",
};

let counter = 0;
export function newLine(): WorkloadLine {
  counter += 1;
  return {
    id: `line-${Date.now()}-${counter}`,
    label: "",
    modelId: "gpt-4o",
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 300,
    taskType: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
  };
}

const inputClass =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30";

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onSubmit: () => void;
}

export function WorkloadForm({ lines, onChange, onSubmit }: Props) {
  const update = (id: string, patch: Partial<WorkloadLine>) =>
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const providers = [...new Set(MODELS.map((m) => m.provider))];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-6"
    >
      {lines.map((line, i) => {
        const p = (field: string) => `${line.id}-${field}`;
        return (
          <fieldset key={line.id} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <legend className="px-1 text-sm font-semibold text-zinc-700">Workload {i + 1}</legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-700" htmlFor={p("label")}>
                What is it?
                <input id={p("label")} className={inputClass} placeholder="e.g. Support chatbot"
                  value={line.label} maxLength={80}
                  onChange={(e) => update(line.id, { label: e.target.value })} />
              </label>

              <label className="block text-sm font-medium text-zinc-700" htmlFor={p("model")}>
                Current model
                <select id={p("model")} className={inputClass} value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}>
                  {providers.map((prov) => (
                    <optgroup key={prov} label={PROVIDER_LABELS[prov] ?? prov}>
                      {MODELS.filter((m) => m.provider === prov).map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <NumberField id={p("requests")} label="Requests per month" value={line.requestsPerMonth}
                onChange={(v) => update(line.id, { requestsPerMonth: v })} />
              <div className="grid grid-cols-2 gap-3">
                <NumberField id={p("in")} label="Avg input tokens" value={line.avgInputTokens}
                  onChange={(v) => update(line.id, { avgInputTokens: v })} />
                <NumberField id={p("out")} label="Avg output tokens" value={line.avgOutputTokens}
                  onChange={(v) => update(line.id, { avgOutputTokens: v })} />
              </div>

              <label className="block text-sm font-medium text-zinc-700" htmlFor={p("task")}>
                Task type
                <select id={p("task")} className={inputClass} value={line.taskType}
                  onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}>
                  {TASK_TYPES.map((t) => <option key={t} value={t}>{TASK_LABELS[t]}</option>)}
                </select>
              </label>

              <label className="block text-sm font-medium text-zinc-700" htmlFor={p("quality")}>
                Quality requirement
                <select id={p("quality")} className={inputClass} value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}>
                  {QUALITY_REQUIREMENTS.map((q) => <option key={q} value={q}>{QUALITY_LABELS[q]}</option>)}
                </select>
              </label>

              <ShareSlider id={p("cache")} label="Repeated prefix (system prompt, shared context)"
                hint="Share of each prompt that is the same every time"
                value={line.cachedPrefixShare} onChange={(v) => update(line.id, { cachedPrefixShare: v })} />
              <ShareSlider id={p("batch")} label="Requests that can wait 24h"
                hint="Nightly jobs, backfills, offline tagging"
                value={line.batchableShare} onChange={(v) => update(line.id, { batchableShare: v })} />
            </div>

            {lines.length > 1 && (
              <button type="button" onClick={() => onChange(lines.filter((l) => l.id !== line.id))}
                className="mt-4 text-sm font-medium text-red-700 underline-offset-2 hover:underline">
                Remove workload {i + 1}
              </button>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap gap-3">
        {lines.length < 10 && (
          <button type="button" onClick={() => onChange([...lines, newLine()])}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50">
            + Add another workload
          </button>
        )}
        <button type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
          Calculate my savings
        </button>
      </div>
    </form>
  );
}

function NumberField({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm font-medium text-zinc-700" htmlFor={id}>
      {label}
      <input id={id} type="number" inputMode="numeric" min={1} step={1} required className={inputClass}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(Math.max(1, Math.round(Number(e.target.value) || 1)))} />
    </label>
  );
}

function ShareSlider({ id, label, hint, value, onChange }: { id: string; label: string; hint: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="flex justify-between text-sm font-medium text-zinc-700" htmlFor={id}>
        <span>{label}</span>
        <span className="tabular-nums text-zinc-600">{Math.round(value * 100)}%</span>
      </label>
      <input id={id} type="range" min={0} max={100} step={5} className="mt-2 w-full accent-emerald-700"
        value={Math.round(value * 100)} aria-describedby={`${id}-hint`}
        onChange={(e) => onChange(Number(e.target.value) / 100)} />
      <p id={`${id}-hint`} className="text-xs text-zinc-600">{hint}</p>
    </div>
  );
}
