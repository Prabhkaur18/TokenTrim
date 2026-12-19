import type { Metadata } from "next";
import "@fontsource-variable/sora/wght.css";
import "./globals.css";

// Absolute base for link-preview image URLs. Vercel sets the production domain;
// NEXT_PUBLIC_SITE_URL can override it (e.g. a custom domain).
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
