import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Results } from "@/components/Results";
import { Logo } from "@/components/Logo";
import { money } from "@/lib/format";
import { getReport } from "@/lib/server/reports";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const saved = await getReport(id);
  if (!saved) return { title: "Report not found — TokenTrim" };
  const { annualSavings, monthlySavings } = saved.report.totals;
  const title = monthlySavings >= 50
    ? `This team could save ${money(annualSavings)} a year on LLM APIs`
    : "This LLM setup is already efficient";
  const description = "See the cheaper models, caching and batch savings behind it, and check your own setup in 30 seconds. Free, no login.";
  return {
    title: `${title} — TokenTrim`,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function SharedReportPage({ params }: Params) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 font-display text-3xl font-extrabold tracking-tight text-emerald-700">
        <Logo className="h-9 w-9" />
        TokenTrim
      </Link>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-zinc-100" />}>
        <SharedReport params={params} />
      </Suspense>
    </main>
  );
}

async function SharedReport({ params }: Params) {
  const { id } = await params;
  const saved = await getReport(id);
  if (!saved) notFound();
  return (
    <>
      <h1 className="mt-4 mb-8 font-display text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
        A shared LLM cost report
      </h1>
      <Results report={saved.report} lines={saved.lines} />
      <div className="mt-10 rounded-xl bg-emerald-700 p-6 text-white">
        <p className="font-display text-xl font-semibold">How much could your team save?</p>
        <p className="mt-1 text-emerald-50">Describe your setup in plain English and get your own report in 30 seconds. Free, no login.</p>
        <Link href="/" className="mt-4 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
          Check my LLM bill
        </Link>
      </div>
    </>
  );
}
