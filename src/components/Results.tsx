import { MODELS } from "@/data/models";
import { money, percent } from "@/lib/format";
import { tierName, tradeoff } from "@/lib/tradeoffs";
import type { LeverSavings, Report, WorkloadLine } from "@/lib/types";

const byId = new Map(MODELS.map((m) => [m.id, m]));
const nameOf = (id: string) => byId.get(id)?.name ?? id;

const LEVERS: { key: keyof LeverSavings; label: string; color: string }[] = [
  { key: "downgrade", label: "Cheaper model", color: "bg-emerald-600" },
  { key: "routing", label: "Routing easy requests", color: "bg-teal-500" },
  { key: "caching", label: "Prompt caching", color: "bg-sky-600" },
  { key: "batch", label: "Batch pricing", color: "bg-indigo-500" },
];

export function Results({ report, lines }: { report: Report; lines: WorkloadLine[] }) {
  const { totals, verdict } = report;
  const labelOf = (id: string) => lines.find((l) => l.id === id)?.label || "Workload";

  return (
    <section aria-labelledby="results-heading" className="space-y-8">
      <h2 id="results-heading" className="sr-only">Your results</h2>

      {/* Headline numbers */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="You spend today" value={`${money(totals.currentMonthly)}/mo`} />
        <Stat label="Optimised spend" value={`${money(totals.optimisedMonthly)}/mo`} />
        <Stat label="Annual savings" value={money(totals.annualSavings)} highlight />
      </div>

      {verdict === "already-efficient" && (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-zinc-800">
          Good news: your setup is already efficient. We found less than $50/month to save, and we won&apos;t invent savings that
          aren&apos;t there.
        </p>
      )}
      {verdict === "high-savings" && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          You could save over $1,000 every month. With Meterline&apos;s committed capacity you&apos;d pay{" "}
          <strong>{money(totals.withCommittedMonthly)}/mo</strong> instead of {money(totals.optimisedMonthly)}/mo.
        </p>
      )}

      {/* Lever contribution chart */}
      <LeverChart levers={totals.levers} />

      {/* Per-line breakdown */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-zinc-900">Line by line</h3>
        {report.lines.map((r) => (
          <article key={r.lineId} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h4 className="font-semibold text-zinc-900">{labelOf(r.lineId)}</h4>
            <p className="mt-1 text-sm text-zinc-700">
              {nameOf(r.currentModelId)} at {money(r.currentMonthly)}/mo →{" "}
              <strong>{nameOf(r.recommendedModelId)}</strong>
              {r.routing && <> + {percent(r.routing.share)} routed to {nameOf(r.routing.toModelId)}</>} at{" "}
              {money(r.optimisedMonthly)}/mo
              <span className="ml-2 font-semibold text-emerald-800">
                saves {money(r.currentMonthly - r.optimisedMonthly)}/mo
              </span>
            </p>
            <p className="mt-2 text-sm text-zinc-600">{r.reason}</p>
            {r.recommendedModelId !== r.currentModelId && (
              <p className="mt-2 text-sm font-medium text-amber-800">
                Before switching, run a sample of your real prompts through {nameOf(r.recommendedModelId)} and compare the answers, then move a small share of live traffic (around 10%) before switching fully.
              </p>
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <caption className="sr-only">Top model options for {labelOf(r.lineId)}</caption>
                <thead className="text-xs uppercase text-zinc-600">
                  <tr>
                    <th className="py-1 pr-3">Model</th>
                    <th className="pr-3">Your cost/mo</th>
                    <th className="pr-3">Quality tier</th>
                    <th>Trade-off</th>
                  </tr>
                </thead>
                <tbody>
                  {r.topOptions.map((o) => {
                    const m = byId.get(o.modelId)!;
                    const lineInput = lines.find((l) => l.id === r.lineId)!;
                    return (
                      <tr key={o.modelId} className="border-t border-zinc-100 align-top">
                        <td className="py-2 pr-3 font-medium text-zinc-900">{m.name}</td>
                        <td className="py-2 pr-3 tabular-nums">{money(o.monthlyCost)}</td>
                        <td className="py-2 pr-3">
                          {tierName(o.tier)}
                          <a href={m.benchmark.url} target="_blank" rel="noopener noreferrer"
                            className="block text-xs text-emerald-800 underline underline-offset-2">
                            {m.benchmark.score === null ? "Judgment call" : `AA index ${m.benchmark.score}`}
                          </a>
                        </td>
                        <td className="py-2 text-zinc-700">{tradeoff(m, byId.get(r.currentModelId)!, lineInput)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-5 ${highlight ? "bg-emerald-700 text-white" : "border border-zinc-200 bg-white"}`}>
      <p className={`text-sm ${highlight ? "text-emerald-50" : "text-zinc-600"}`}>{label}</p>
      <p className="mt-1 font-display text-3xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function LeverChart({ levers }: { levers: LeverSavings }) {
  const max = Math.max(...LEVERS.map((l) => levers[l.key]), 0.01);
  return (
    <figure className="rounded-xl border border-zinc-200 bg-white p-5">
      <figcaption className="mb-4 text-lg font-semibold text-zinc-900">Where the savings come from (per month)</figcaption>
      <ul className="space-y-3">
        {LEVERS.map((l) => (
          <li key={l.key} className="grid grid-cols-[10rem_1fr_5rem] items-center gap-3 text-sm">
            <span className="text-zinc-700">{l.label}</span>
            <span className="h-3 rounded-full bg-zinc-100" aria-hidden="true">
              <span className={`block h-3 rounded-full ${l.color}`} style={{ width: `${(levers[l.key] / max) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums text-zinc-900">{money(levers[l.key])}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
