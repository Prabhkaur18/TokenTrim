import { ImageResponse } from "next/og";
import { money } from "@/lib/format";
import { getReport } from "@/lib/server/reports";

export const alt = "TokenTrim LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The link preview people see when a report is shared: the savings number, big. */
export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const saved = await getReport(id);
  const totals = saved?.report.totals;
  const saving = totals && totals.monthlySavings >= 50;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#047857", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 40, opacity: 0.9 }}>{saving ? "This team could save" : totals ? "This LLM setup is" : "LLM cost report"}</div>
          <div style={{ fontSize: 128, fontWeight: 800, lineHeight: 1.1 }}>
            {saving ? `${money(totals.annualSavings)}/yr` : totals ? "already efficient" : "TokenTrim"}
          </div>
          {saving && (
            <div style={{ fontSize: 36, opacity: 0.9 }}>
              {`${money(totals.currentMonthly)}/mo → ${money(totals.optimisedMonthly)}/mo on LLM APIs`}
            </div>
          )}
        </div>
        <div style={{ fontSize: 30, opacity: 0.85 }}>Check your own LLM bill free, no login</div>
      </div>
    ),
    size,
  );
}
