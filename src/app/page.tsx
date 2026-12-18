import { CalculatorLoader } from "@/components/CalculatorLoader";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <p className="font-display text-4xl font-extrabold tracking-tight text-emerald-700 sm:text-5xl">TokenTrim</p>
        <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
          Find out how much you&apos;re overpaying for LLM APIs
        </h1>
        <p className="mt-3 max-w-2xl text-zinc-700">
          Describe your workloads and get an instant breakdown: cheaper models that meet your quality bar, caching and batch
          savings you&apos;re missing, and what it adds up to over a year. No login.
        </p>
      </header>

      <CalculatorLoader />
    </main>
  );
}
