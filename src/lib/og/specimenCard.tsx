import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { LOOKS } from "@/components/marketing/looks"
import { DOSSIER_LANES } from "@/lib/brand/mark"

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

/** The Dossier logo for share cards: the lane mark and "dossier" in the display face (needs the "Display" font). */
export function Lockup({ size, color }: { size: number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.26, color, fontSize: size, fontWeight: 600, letterSpacing: -size * 0.055, lineHeight: 1 }}>
      <svg width={size * 0.92} height={size * 0.92} viewBox="0 0 32 32">
        <g fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round">
          {DOSSIER_LANES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
      <div style={{ display: "flex" }}>dossier</div>
    </div>
  )
}

/** A look's phone shot as a data URL (ImageResponse cannot read webp; `public/og/looks` holds JPEG copies). Null if missing. */
async function phoneShot(id: string): Promise<string | null> {
  const jpg = await readFile(join(process.cwd(), "public", "og", "looks", `${id}.jpg`)).catch(() => null)
  return jpg ? `data:image/jpeg;base64,${jpg.toString("base64")}` : null
}

/** A phone in a black frame, its screen the shot. Positioned and turned by the caller. */
function Phone({ src, style }: { src: string; style: React.CSSProperties }) {
  return (
    <div style={{ position: "absolute", display: "flex", width: 330, height: 714, borderRadius: 56, background: "#0b0b0c", padding: 11, boxShadow: "0 40px 80px rgba(11,11,12,0.35)", ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
      <img src={src} width={308} height={667} alt="" style={{ borderRadius: 46, objectFit: "cover", objectPosition: "top" }} />
    </div>
  )
}

/**
 * Share card: one look's colour edge to edge with a soft light across it, the headline very large on the left, and
 * the product on the right: two real sites on phones, cropped by the bottom edge, with the live link as a chip.
 * The look follows the title, so a page always gets the same one. Used by the home page, blog posts, tools and link pages.
 */
export async function specimenCard({ title, running, footnote }: { title: string; running: string; footnote: string }) {
  const n = [...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const look = LOOKS[n % LOOKS.length]!
  const back = LOOKS[(n + 7) % LOOKS.length]!
  const [display, front, behind] = await Promise.all([
    loadFont("Funnel Display", 600),
    phoneShot(look.id),
    phoneShot(back.id),
  ])
  const { stage, ink } = look
  const size = title.length > 60 ? 64 : title.length > 34 ? 80 : 100
  const slug = look.person.toLowerCase().replace(/[^a-z]+/g, "-")

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: stage, color: ink, fontFamily: display ? "Display" : undefined }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", backgroundImage: "linear-gradient(125deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 45%, rgba(11,11,12,0.12) 100%)" }} />
        {behind ? <Phone src={behind} style={{ left: 930, top: 150, transform: "rotate(9deg)" }} /> : null}
        {front ? <Phone src={front} style={{ left: 720, top: 96, transform: "rotate(-5deg)" }} /> : null}
        {front ? (
          <div style={{ position: "absolute", left: 640, top: 470, display: "flex", alignItems: "center", gap: 12, borderRadius: 999, background: "#ffffff", color: "#0b0b0c", padding: "14px 24px", fontSize: 24, boxShadow: "0 18px 40px rgba(11,11,12,0.25)" }}>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: "#1f9d55", display: "flex" }} />
            dossier-cv.com/p/{slug}
          </div>
        ) : null}

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: front ? 640 : 1080, padding: "52px 0 52px 60px" }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", borderRadius: 999, background: "rgba(255,255,255,0.22)", border: `2px solid ${ink}`, padding: "8px 22px", fontSize: 26 }}>{running}</div>
          </div>
          <div style={{ display: "flex", fontSize: size, fontWeight: 600, letterSpacing: -size * 0.04, lineHeight: 0.98 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Lockup size={46} color={ink} />
            <div style={{ display: "flex", fontSize: 26, opacity: 0.8, marginLeft: 10 }}>{footnote}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        ...(display ? [{ name: "Display", data: display, weight: 600 as const, style: "normal" as const }] : []),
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
