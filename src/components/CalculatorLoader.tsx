"use client";

import dynamic from "next/dynamic";

// The form reads saved state from localStorage, which only exists in the browser,
// so it is not server-rendered. The page header still is, which keeps first paint fast.
const Calculator = dynamic(() => import("./Calculator"), {
  ssr: false,
  loading: () => <div className="h-96 animate-pulse rounded-xl bg-zinc-100" aria-label="Loading calculator" />,
});

export function CalculatorLoader() {
  return <Calculator />;
}
