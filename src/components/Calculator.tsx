"use client";

import { useEffect, useRef, useState } from "react";
import { MODELS } from "@/data/models";
import { buildReport } from "@/lib/engine";
import { loadLines, saveLines } from "@/lib/storage";
import type { Report, WorkloadLine } from "@/lib/types";
import { WorkloadForm, newLine } from "./WorkloadForm";
import { Results } from "./Results";
import { IntakeBox } from "./IntakeBox";
import { SaveAndShare } from "./SaveAndShare";
import type { IntakeOutput } from "@/lib/schema";

const KNOWN_IDS = new Set(MODELS.map((m) => m.id));

// Rendered client-only (see CalculatorLoader), so localStorage is safe to read on first render.
export default function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => loadLines(KNOWN_IDS) ?? [newLine()]);
  // Keep the lines the report was built from, so editing the form doesn't relabel old results.
  const [result, setResult] = useState<{ report: Report; lines: WorkloadLine[] } | null>(null);
  // Which fields the AI estimated, per line, so the form can mark them for review.
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  function applyIntake(extracted: IntakeOutput["lines"]) {
    const marks: Record<string, string[]> = {};
    const next = extracted.map(({ inferred: guessed, ...fields }) => {
      const line = { ...newLine(), ...fields };
      marks[line.id] = guessed;
      return line;
    });
    setLines(next);
    setInferred(marks);
    setResult(null); // costs are only calculated after the user reviews the fields
  }

  useEffect(() => saveLines(lines), [lines]);

  function calculate() {
    setResult({ report: buildReport(lines, MODELS), lines });
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }));
  }

  return (
    <>
      <IntakeBox onExtracted={applyIntake} />
      <WorkloadForm
        lines={lines}
        inferred={inferred}
        onChange={setLines}
        onFieldEdited={(id, field) =>
          setInferred((prev) => ({ ...prev, [id]: (prev[id] ?? []).filter((f) => f !== field) }))
        }
        onSubmit={calculate}
      />
      <div ref={resultsRef} className="mt-12 scroll-mt-8">
        {result && (
          <div className="space-y-8">
            <Results report={result.report} lines={result.lines} />
            <SaveAndShare key={JSON.stringify(result.lines)} lines={result.lines} verdict={result.report.verdict} />
          </div>
        )}
      </div>
    </>
  );
}
