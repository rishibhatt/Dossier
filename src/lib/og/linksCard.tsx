import { ImageResponse } from "next/og"

import { loadFont, OG_SIZE } from "@/lib/og/specimenCard"

const RED = "#e8344a"
const INK = "#160c10"
/** The three-lane mark, same paths as LinksMark on the site. */
const LANES = ["M3.5 3.5V16a14 14 0 0 0 14 14h11", "M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11", "M16.5 3.5V16a1 1 0 0 0 1 1h11"]

export function LinksMarkSvg({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <g fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round">
        {LANES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}

/**
 * Share card for the Links site: the red sky with white clouds banked along the bottom, the headline in white, a stack
 * of three link buttons on the right, and the Links logotype. Separate from Dossier's specimen card on purpose.
 */
export async function linksCard({ title, kicker, buttons }: { title: string; kicker: string; buttons: string[] }) {
  const [display, serif, body] = await Promise.all([
    loadFont("Bricolage Grotesque", 800, title),
    loadFont("Fraunces", 600, "links"),
    loadFont("Bricolage Grotesque", 600, `${kicker}${buttons.join("")}dossier-cv.com/links`),
  ])
  const clouds = [
    "radial-gradient(ellipse 520px 160px at 12% 104%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)",
    "radial-gradient(ellipse 600px 190px at 52% 112%, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)",
    "radial-gradient(ellipse 480px 150px at 92% 100%, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)",
    "radial-gradient(ellipse 360px 90px at 32% 88%, rgba(255,255,255,0.45), rgba(255,255,255,0) 70%)",
  ].join(", ")

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: RED, backgroundImage: clouds, color: "#fff", padding: "52px 60px", fontFamily: body ? "Body" : undefined }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 690 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px 10px 16px", borderRadius: 999, background: "#fff", color: INK, alignSelf: "flex-start" }}>
            <LinksMarkSvg size={38} color={RED} />
            <div style={{ display: "flex", fontSize: 44, lineHeight: 1, letterSpacing: -2, fontFamily: serif ? "Serif" : undefined, marginTop: -6 }}>links</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", fontSize: 28, opacity: 0.9 }}>{kicker}</div>
            <div style={{ display: "flex", fontSize: title.length > 44 ? 70 : 86, fontWeight: 800, letterSpacing: -3.5, lineHeight: 0.98, fontFamily: display ? "Display" : undefined }}>{title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: INK }}>dossier-cv.com/links</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, marginLeft: "auto", width: 360 }}>
          {buttons.map((b, i) => (
            <div key={b} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 22px 12px 12px", borderRadius: 999, background: i === 0 ? INK : "#fff", color: i === 0 ? "#fff" : INK, fontSize: 25, boxShadow: "0 18px 30px -18px rgba(22,12,16,0.6)", transform: `rotate(${[-3, 2, -1][i % 3]}deg)` }}>
              <div style={{ display: "flex", width: 46, height: 46, borderRadius: 999, alignItems: "center", justifyContent: "center", background: i === 0 ? RED : "#f8dfe5", color: i === 0 ? "#fff" : INK, fontSize: 22 }}>{b[0]}</div>
              {b}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        ...(display ? [{ name: "Display", data: display, weight: 800 as const, style: "normal" as const }] : []),
        ...(serif ? [{ name: "Serif", data: serif, weight: 600 as const, style: "normal" as const }] : []),
        ...(body ? [{ name: "Body", data: body, weight: 600 as const, style: "normal" as const }] : []),
      ],
    }
  )
}
