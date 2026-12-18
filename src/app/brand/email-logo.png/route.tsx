import { ImageResponse } from "next/og"

import { DOSSIER_LANES } from "@/lib/brand/mark"
import { loadFont } from "@/lib/og/specimenCard"

/** The Dossier logo as a PNG for email. Mail clients block SVG, so this renders the lane mark and wordmark to a bitmap. */
export const dynamic = "force-static"

export async function GET() {
  const display = await loadFont("Funnel Display", 700, "dossier")
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%" }}>
        <svg width="58" height="58" viewBox="0 0 32 32">
          <g fill="none" stroke="#0b0b0c" strokeWidth="4.2" strokeLinecap="round">
            {DOSSIER_LANES.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>
        <div style={{ marginLeft: 16, fontSize: 60, fontWeight: 700, color: "#0b0b0c", letterSpacing: -3.3, fontFamily: display ? "Display" : undefined }}>dossier</div>
      </div>
    ),
    { width: 300, height: 70, fonts: display ? [{ name: "Display", data: display, weight: 700 as const, style: "normal" as const }] : [], headers: { "cache-control": "public, max-age=86400, s-maxage=604800" } }
  )
}
