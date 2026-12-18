import { NextResponse } from "next/server";
import { MODELS } from "@/data/models";
import { parseIntake } from "@/lib/schema";
import { checkRateLimit, MAX_INPUT_CHARS, takeDailyBudget } from "@/lib/intake/guards";
import { responseSchema, systemPrompt } from "@/lib/intake/prompt";
import { postprocessIntake } from "@/lib/intake/postprocess";

// Server-only: the API key never reaches the browser.
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const TIMEOUT_MS = 12_000;
const KNOWN_IDS = new Set(MODELS.map((m) => m.id));

type Fail = { ok: false; reason: string };
const fail = (reason: string, status: number) => NextResponse.json<Fail>({ ok: false, reason }, { status });

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail("The AI helper is switched off right now. Fill in the form below instead.", 503);

  let text: unknown;
  try {
    ({ text } = await req.json());
  } catch {
    return fail("Couldn't read that request.", 400);
  }
  if (typeof text !== "string" || text.trim().length < 10) {
    return fail("Describe your workload in a sentence or two first.", 400);
  }
  if (text.length > MAX_INPUT_CHARS) {
    return fail(`Keep the description under ${MAX_INPUT_CHARS} characters.`, 400);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(ip)) {
    return fail("You've used the AI helper a few times already. Try again in 10 minutes, or fill in the form below.", 429);
  }
  if (!takeDailyBudget()) {
    return fail("The AI helper has hit today's limit. Fill in the form below; it works the same.", 503);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt() }] },
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 2048,
          responseMimeType: "application/json",
          responseSchema: responseSchema(),
        },
      }),
    });
    if (!res.ok) {
      // Log the provider's error on the server only (never the key), so failures can be debugged.
      console.error(`[intake] Gemini returned ${res.status}: ${(await res.text()).slice(0, 500)}`);
      return fail("The AI helper didn't respond. Fill in the form below instead.", 502);
    }

    const data = await res.json();
    const raw: unknown = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = typeof raw === "string" ? parseIntake(raw, KNOWN_IDS) : null;
    if (!parsed) return fail("The AI helper returned something we couldn't check. Fill in the form below instead.", 502);

    return NextResponse.json({ ok: true, lines: postprocessIntake(parsed.lines, text) });
  } catch {
    return fail("The AI helper took too long. Fill in the form below instead.", 504);
  } finally {
    clearTimeout(timer);
  }
}
