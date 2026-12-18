import type { Metadata } from "next";
import "@fontsource-variable/sora/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenTrim — find out how much you're overpaying for LLM APIs",
  description: "Free tool: see cheaper models, caching and batch savings for your LLM workload in seconds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-zinc-50">{children}</body>
    </html>
  );
}
