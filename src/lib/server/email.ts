import "server-only";
import { money } from "@/lib/format";

// Transactional email via Resend's HTTP API. Returns false instead of throwing, so a
// failed email never loses a saved lead.
export async function sendReportEmail(to: string, reportUrl: string, monthlySavings: number): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.EMAIL_FROM ?? "TokenTrim <onboarding@resend.dev>";
  const headline =
    monthlySavings >= 50
      ? `You could save ${money(monthlySavings)} a month on LLM APIs`
      : "Your LLM setup is already efficient";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject: `${headline} — your TokenTrim report`,
        html: `<p>${headline}.</p>
<p><a href="${reportUrl}">Open your report</a>. The link is public but contains no personal details, so you can share it with your team.</p>
<p>Before switching models, run a sample of your real prompts through the recommended model and compare the answers, then move a small share of live traffic (around 10%) before switching fully.</p>
<p>— TokenTrim</p>`,
      }),
    });
    if (!res.ok) console.error(`[email] Resend returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return res.ok;
  } catch {
    return false;
  }
}
