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

/** Cuts at a word, not mid-word, and marks the cut. */
export const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, Math.max(s.lastIndexOf(" ", n), n * 0.6)).replace(/[\s,.;:–-]+$/, "")}…`)

/** Relative luminance of a #rrggbb colour, 0 (black) to 1 (white). */
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
/** Text colour that reads on `bg`: black or white. */
export const onColour = (bg: string) => (lum(bg) > 0.4 ? "#0b0b0c" : "#ffffff")
/** `#rrggbb` plus alpha as a hex pair, for gradients. */
const alpha = (hex: string, a: number) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`

type SiteCardInput = {
  style: "name" | "line" | "photo"
  name: string
  role: string
  line: string
  /** The site's own colours (#rrggbb). */
  bg: string
  ink: string
  muted: string
  surface: string
  accent: string
  font: string
  photo: string | null
  /** Public address without the protocol, such as dossier-cv.com/u/asha. */
  address: string
}

/**
 * A person's share card in their own site's colours and display face, made to stand out in a feed: a soft glow of
 * their accent across the page, the name (or tagline) very large on the left, and their site itself on the right as
 * a browser window cropped by the card's edge, the way product launches show an app. `photo` puts their picture in
 * that window. The live address sits in a pill at the bottom, so the card says where it leads.
 */
export async function siteCard({ style, name, role, line, bg, ink, muted, surface, accent, font, photo, address }: SiteCardInput) {
  const big = style === "line" && line ? clip(line, 90) : name
  const tag = clip(line, big.length > 14 ? 84 : 120)
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "·"
  const [display, body] = await Promise.all([
    loadFont(font || "Funnel Display", 700, `${big}${name}${initials}`).then((f) => f ?? loadFont("Funnel Display", 600)),
    loadFont("Funnel Sans", 500),
  ])
  const size = big.length > 64 ? 58 : big.length > 40 ? 72 : big.length > 22 ? 88 : big.length > 14 ? 108 : 124
  const onAccent = onColour(accent)
  const dark = lum(bg) < 0.25
  const shot = style === "photo" ? photo : null

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: bg, color: ink, fontFamily: body ? "Body" : undefined }}>
        {/* The glow: the accent as two soft lights, the way launch cards light a dark stage. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: [
              `radial-gradient(circle at 88% 18%, ${alpha(accent, dark ? 0.55 : 0.4)} 0%, ${alpha(accent, 0)} 46%)`,
              `radial-gradient(circle at 62% 112%, ${alpha(accent, dark ? 0.35 : 0.22)} 0%, ${alpha(accent, 0)} 42%)`,
            ].join(", "),
          }}
        />
        {/* A faint grid, like a sheet the site was laid out on. */}
        <div style={{ position: "absolute", inset: 0, display: "flex", opacity: dark ? 0.08 : 0.06, backgroundImage: `linear-gradient(${ink} 1px, transparent 1px), linear-gradient(90deg, ${ink} 1px, transparent 1px)`, backgroundSize: "60px 60px" }} />

        {/* The site, in a browser window that runs off the right and bottom edges. */}
        <div style={{ position: "absolute", left: 700, top: 112, width: 620, height: 600, display: "flex", flexDirection: "column", borderRadius: 26, background: surface, border: `2px solid ${alpha(ink, 0.12)}`, boxShadow: `0 50px 100px ${alpha("#000000", dark ? 0.55 : 0.22)}`, transform: "rotate(-4deg)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "18px 22px", borderBottom: `2px solid ${alpha(ink, 0.08)}` }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 14, height: 14, borderRadius: 999, background: alpha(ink, 0.18), display: "flex" }} />
            ))}
            <div style={{ display: "flex", marginLeft: 16, padding: "6px 16px", borderRadius: 999, background: alpha(ink, 0.06), color: muted, fontSize: 17 }}>{address}</div>
          </div>
          {shot ? (
            // eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img
            <img src={shot} width={620} height={540} alt="" style={{ objectFit: "cover", objectPosition: "top" }} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", padding: "38px 40px", gap: 18 }}>
              <div style={{ display: "flex", width: 84, height: 84, borderRadius: 999, background: accent, color: onAccent, alignItems: "center", justifyContent: "center", fontSize: 34, fontFamily: display ? "Display" : undefined, fontWeight: 700 }}>{initials}</div>
              <div style={{ display: "flex", fontFamily: display ? "Display" : undefined, fontWeight: 700, fontSize: 52, letterSpacing: -1.5, lineHeight: 1, color: ink }}>{clip(name, 26)}</div>
              <div style={{ display: "flex", fontSize: 24, color: muted }}>{clip(role || "Portfolio", 40)}</div>
              <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                <div style={{ display: "flex", padding: "12px 24px", borderRadius: 999, background: accent, color: onAccent, fontSize: 20 }}>Get in touch</div>
                <div style={{ display: "flex", padding: "12px 24px", borderRadius: 999, border: `2px solid ${alpha(ink, 0.2)}`, fontSize: 20 }}>See work</div>
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
                {[0, 1].map((i) => (
                  <div key={i} style={{ display: "flex", flex: 1, height: 150, borderRadius: 18, background: alpha(i ? ink : accent, i ? 0.07 : 0.22) }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: 660, padding: "56px 0 52px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", width: 52, height: 52, borderRadius: 999, background: accent, color: onAccent, alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700 }}>{initials}</div>
            <div style={{ display: "flex", fontSize: 28, color: muted }}>{clip(style === "line" ? name : role || "Portfolio", 34)}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", fontFamily: display ? "Display" : undefined, fontSize: size, fontWeight: 700, letterSpacing: -size * 0.035, lineHeight: 0.98 }}>{big}</div>
            {style !== "line" && tag ? <div style={{ display: "flex", fontSize: 27, lineHeight: 1.35, color: muted, maxWidth: 580 }}>{tag}</div> : null}
            {style === "line" && role ? <div style={{ display: "flex", fontSize: 27, color: muted }}>{clip(role, 50)}</div> : null}
          </div>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 999, background: dark ? alpha("#ffffff", 0.1) : "#ffffff", border: `2px solid ${alpha(ink, 0.1)}`, fontSize: 23, color: ink }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, background: "#1f9d55", display: "flex" }} />
              {address}
            </div>
          </div>
        </div>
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
