"use client";

import { useEffect, useRef, useState } from "react";
import { MODELS } from "@/data/models";
import { buildReport } from "@/lib/engine";
import { loadLines, saveLines } from "@/lib/storage";
import type { Report, WorkloadLine } from "@/lib/types";
import { WorkloadForm, newLine } from "./WorkloadForm";
import { Results } from "./Results";

const KNOWN_IDS = new Set(MODELS.map((m) => m.id));

// Rendered client-only (see CalculatorLoader), so localStorage is safe to read on first render.
export default function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => loadLines(KNOWN_IDS) ?? [newLine()]);
  // Keep the lines the report was built from, so editing the form doesn't relabel old results.
  const [result, setResult] = useState<{ report: Report; lines: WorkloadLine[] } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => saveLines(lines), [lines]);

  function calculate() {
    setResult({ report: buildReport(lines, MODELS), lines });
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }));
  }

  return (
    <>
      <WorkloadForm lines={lines} onChange={setLines} onSubmit={calculate} />
      <div ref={resultsRef} className="mt-12 scroll-mt-8">
        {result && <Results report={result.report} lines={result.lines} />}
      </div>
    </>
  );
}
