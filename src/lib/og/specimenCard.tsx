import { ImageResponse } from "next/og"

import { LOOKS } from "@/components/marketing/looks"

export const OG_SIZE = { width: 1200, height: 630 }

/**
 * Fetches a Google font as TrueType for ImageResponse (an old Safari user agent makes Google serve TTF).
 * Any failure returns null and the card falls back to the default sans, so the image always renders.
 */
export async function loadFont(family: string, weight: number, text?: string): Promise<ArrayBuffer | null> {
  try {
    const q = `family=${family.replace(/\s+/g, "+")}:wght@${weight}${text ? `&text=${encodeURIComponent(text)}` : ""}`
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?${q}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1" },
      })
    ).text()
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) return null
    return await (await fetch(url)).arrayBuffer()
  } catch {
    return null
  }
}

export function Glyph() {
  return (
    <svg width="52" height="52" viewBox="0 0 40 40">
      <rect width="40" height="40" rx="10" fill="#0b0c11" />
      <g stroke="#f5f3ff" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 8.2 31.6 13.1 20 18 8.4 13.1 20 8.2Z" fill="#f5f3ff" strokeWidth="1.6" />
        <path d="M8.4 20.1 20 25l11.6-4.9" fill="none" strokeWidth="2.75" />
        <path d="M8.4 27.3 20 32.2l11.6-4.9" fill="none" strokeWidth="2.75" />
      </g>
    </svg>
  )
}

/**
 * Share card: one look's colour edge to edge, the headline very large, the script wordmark. The colour follows the
 * title, so a page always gets the same one. Used by the site card, blog posts, tools, link pages and user sites.
 */
export async function specimenCard({ title, running, footnote }: { title: string; running: string; footnote: string }) {
  const [display, script] = await Promise.all([loadFont("Funnel Display", 600), loadFont("Mr Dafoe", 400, "Dossier")])
  const { stage, ink } = LOOKS[[...title].reduce((n, ch) => n + ch.charCodeAt(0), 0) % LOOKS.length]!

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: stage, color: ink, padding: "56px 64px", fontFamily: display ? "Display" : undefined }}>
        <div style={{ display: "flex", fontSize: 30 }}>{running}</div>
        <div style={{ display: "flex", fontSize: title.length > 60 ? 78 : title.length > 34 ? 94 : 124, fontWeight: 600, letterSpacing: -4.5, lineHeight: 0.96, maxWidth: 1060 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Glyph />
            <div style={{ display: "flex", fontSize: 54, lineHeight: 1, fontFamily: script ? "Script" : undefined }}>Dossier</div>
          </div>
          <div style={{ display: "flex", fontSize: 30 }}>{footnote}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        ...(display ? [{ name: "Display", data: display, weight: 600 as const, style: "normal" as const }] : []),
        ...(script ? [{ name: "Script", data: script, weight: 400 as const, style: "normal" as const }] : []),
      ],
    }
  )
}

/**
 * A person's share card in their own site's colours and display face. `name` sets the name large, `line` their
 * tagline, `photo` puts their picture beside the name (falls back to `name` without one).
 */
export async function siteCard({ style, name, role, line, bg, ink, font, photo }: { style: "name" | "line" | "photo"; name: string; role: string; line: string; bg: string; ink: string; font: string; photo: string | null }) {
  const big = style === "line" && line ? line : name
  const [display, body] = await Promise.all([loadFont(font || "Funnel Display", 700, `${big}${name}`).then((f) => f ?? loadFont("Funnel Display", 600)), loadFont("Funnel Sans", 500)])
  const withPhoto = style === "photo" && photo
  const size = big.length > 70 ? 62 : big.length > 40 ? 78 : big.length > 18 ? 104 : 136
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: bg, color: ink, fontFamily: body ? "Body" : undefined }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 64px" }}>
          <div style={{ display: "flex", fontSize: 32, opacity: 0.85 }}>{style === "line" ? name : role}</div>
          <div style={{ display: "flex", fontFamily: display ? "Display" : undefined, fontSize: withPhoto ? Math.min(size, 104) : size, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{big}</div>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>{style === "line" ? role : line.slice(0, 80)}</div>
        </div>
        {withPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img
          <img src={photo} width={440} height={630} alt="" style={{ objectFit: "cover" }} />
        ) : null}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        ...(display ? [{ name: "Display", data: display, weight: 700 as const, style: "normal" as const }] : []),
        ...(body ? [{ name: "Body", data: body, weight: 500 as const, style: "normal" as const }] : []),
      ],
    }
  )
}
