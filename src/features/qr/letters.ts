import { f, rnd } from "./code"
import GLYPHS from "./glyphs.json"

/**
 * Words as outlines, so an SVG opens the same in any program. Three voices: "hand", our own wonky capitals drawn as
 * strokes; "grot" and "soft", outlines made by scripts/qr/glyphs.swift. `fat` adds a round stroke, which turns
 * "soft" into a plump poster serif.
 */
export type Voice = "hand" | "grot" | "soft"
export type Ink = { voice?: Voice; size: number; fill: string; fat?: number; track?: number; bounce?: number; max?: number; anchor?: "start" | "middle" | "end" }

const dots = (y: number) => `M0.5 ${y}h0.01`
/** Width and strokes on a 14-high grid, top at 0. */
const HAND: Record<string, [number, string]> = {
  A: [10, "M0 14L5 0L10 14M2 9.5H8"], B: [8.9, "M0 0V14H5.2A3.7 3.7 0 0 0 5.2 6.6H0M0 0H4.6A3.3 3.3 0 0 1 4.6 6.6"], C: [10, "M10 2.8A6 7 0 1 0 10 11.2"],
  D: [9.5, "M0 0V14H3.5A6 7 0 0 0 3.5 0Z"], E: [8, "M8 0H0V14H8M0 6.8H6.5"], F: [7.6, "M7.6 0H0V14M0 7H6.2"], G: [11, "M10 2.8A6 7 0 1 0 11.1 8H6.6"], H: [9.5, "M0 0V14M9.5 0V14M0 7H9.5"],
  I: [0.4, "M0.2 0V14"], J: [6.5, "M6.5 0V10A3.6 4 0 0 1 0 10.5"], K: [9, "M0 0V14M8.6 0L0.3 8M3.4 5.4L9 14"], L: [7.2, "M0 0V14H7.2"], M: [12, "M0 14L1 0L6 9L11 0L12 14"], N: [9.5, "M0 14V0L9.5 14V0"],
  O: [12, "M6 0A6 7 0 1 0 6 14A6 7 0 1 0 6 0Z"], P: [8.6, "M0 14V0H4.6A4 4 0 0 1 4.6 8H0"], Q: [12, "M6 0A6 7 0 1 0 6 14A6 7 0 1 0 6 0ZM7.8 9.6L11.8 14.4"], R: [9, "M0 14V0H4.6A3.9 3.9 0 0 1 4.6 7.8H0M4.6 7.8L9 14"],
  S: [8.5, "M8.2 2.6C7.4 0.9 5.9 0 4.2 0C1.8 0 0.3 1.5 0.3 3.4C0.3 8 8.5 5.6 8.5 10.4C8.5 12.6 6.7 14 4.3 14C2.2 14 0.6 13 0 11"], T: [10, "M0 0H10M5 0V14"], U: [9.5, "M0 0V9A4.75 5 0 0 0 9.5 9V0"],
  V: [10, "M0 0L5 14L10 0"], W: [15, "M0 0L3.6 14L7.5 2.5L11.4 14L15 0"], X: [9.5, "M0 0L9.5 14M9.5 0L0 14"], Y: [10, "M0 0L5 7.2L10 0M5 7.2V14"], Z: [9, "M0 0H9L0 14H9"],
  "0": [10, "M5 0A5 7 0 1 0 5 14A5 7 0 1 0 5 0Z"], "1": [3.4, "M0 2.6L3.4 0V14"], "2": [8.8, "M0.3 3.6C0.6 1.3 2.3 0 4.4 0C6.8 0 8.4 1.5 8.4 3.7C8.4 7 2.5 9.5 0 14H8.8"],
  "3": [8.6, "M0.3 0H8L3.8 5.4C6.8 5.2 8.6 7 8.6 9.6C8.6 12.2 6.6 14 4.1 14C2.2 14 0.7 13.1 0 11.5"], "4": [9, "M6.5 14V0L0 10H9"], "5": [8.6, "M8 0H1.2L0.5 6.3C1.6 5.4 2.9 5.1 4.2 5.1C6.8 5.1 8.6 6.9 8.6 9.5C8.6 12.2 6.6 14 4.1 14C2.2 14 0.7 13.2 0 11.6"],
  "6": [8.8, "M7.2 0C3.5 2.4 0 5.6 0 9.6A4.4 4.4 0 1 0 4.4 5.2C2.6 5.2 0.9 6.2 0.2 8"], "7": [8.6, "M0 0H8.6L3 14"], "8": [8.4, "M4.3 6.5A3.3 3.25 0 1 0 4.3 0A3.3 3.25 0 1 0 4.3 6.5A4.1 3.75 0 1 0 4.3 14A4.1 3.75 0 1 0 4.3 6.5"],
  "9": [8.8, "M1.6 14C5.3 11.6 8.8 8.4 8.8 4.4A4.4 4.4 0 1 0 4.4 8.8C6.2 8.8 7.9 7.8 8.6 6"], " ": [4, ""], ".": [1, dots(14)], ",": [1, "M0.8 13.6L0 16"], "!": [1, `M0.5 0V9${dots(14)}`],
  "?": [7.8, "M0 3.2C0.4 1.2 2 0 4 0C6.2 0 7.8 1.4 7.8 3.6C7.8 6.4 4 6.4 4 9.6M4 14h0.01"], "'": [0.6, "M0.3 0V3.2"], "’": [0.6, "M0.3 0V3.2"], "-": [5, "M0 8H5"], _: [8, "M0 15H8"], "/": [6, "M0 15.5L6 -1.5"],
  ":": [1, `${dots(5)}${dots(13)}`], "&": [10, "M10 14L3 4.6C1.6 2.6 2.6 0 4.9 0C7 0 8.1 2.4 6.6 4.2C5 6 0 6.6 0 10.3C0 12.6 1.7 14 4 14C7 14 9 11.6 9.6 8"], "+": [8, "M0 8H8M4 4V12"], "@": [13, "M8.6 9.2V5M8.6 7.2A2.8 3 0 1 0 8.6 7.3C8.6 10.6 13 10.8 13 7A6.5 7 0 1 0 9.6 13.2"],
}
const CUT = GLYPHS as unknown as Record<"grot" | "soft", { g: Record<string, [number, string]>; k: Record<string, number> }>
const CAP = { hand: 14, grot: 660, soft: 652 }

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const SYSTEM = "system-ui, -apple-system, 'Segoe UI', 'Noto Sans', sans-serif"

type Set = { glyphs: { w: number; d: string; gap: number }[]; width: number; scale: number }

/** Letters with their widths at `size` (the height of a capital), or null when a character has no outline here. */
function set(text: string, o: Ink, size: number): Set | null {
  const voice = o.voice ?? "hand"
  const s = voice === "hand" ? text.toUpperCase() : text
  const scale = size / CAP[voice]
  const fat = (o.fat ?? 0) * size
  const track = (o.track ?? (voice === "hand" ? 0.12 : 0)) * size + fat * (voice === "soft" ? 0.35 : 1)
  const glyphs: Set["glyphs"] = []
  let width = 0
  const all = [...s]
  for (let i = 0; i < all.length; i++) {
    const c = all[i]!
    const g = voice === "hand" ? HAND[c] : CUT[voice].g[c]
    if (!g) return null
    const kern = voice === "hand" ? 0 : (CUT[voice].k[c + (all[i + 1] ?? "")] ?? 0)
    const gap = i === all.length - 1 ? 0 : track + kern * scale
    glyphs.push({ w: g[0] * scale, d: g[1], gap })
    width += g[0] * scale + gap
  }
  return { glyphs, width: width + fat, scale }
}

/** The size that fits `max`, at most `size`. */
function fit(text: string, o: Ink): { size: number; row: Set | null } {
  const row = set(text, o, o.size)
  if (!row || !o.max || row.width <= o.max) return { size: o.size, row }
  const size = (o.size * o.max) / row.width
  return { size, row: set(text, o, size) }
}

function draw(d: string, o: Ink, size: number, scale: number, place: string) {
  if (!d) return ""
  const paint = (o.voice ?? "hand") === "hand"
    ? `fill="none" stroke="${o.fill}" stroke-width="${f((o.fat ?? 0.2) * 14)}" stroke-linecap="round" stroke-linejoin="round"`
    : `fill="${o.fill}"${o.fat ? ` stroke="${o.fill}" stroke-width="${f((o.fat * size) / scale)}" stroke-linejoin="round"` : ""}`
  return `<path transform="${place} scale(${scale.toFixed(4)})" d="${d}" ${paint}/>`
}
// Hand letters hang from their top, the outlines stand on their baseline.
const drop = (o: Ink, size: number) => ((o.voice ?? "hand") === "hand" ? -size : 0)

/** One line of words standing on y. Scripts we have no outlines for (Hindi, Arabic, Japanese) use the device's font. */
export function line(text: string, x: number, y: number, o: Ink): string {
  const t = text.trim()
  if (!t) return ""
  const { size, row } = fit(t, o)
  const anchor = o.anchor ?? "middle"
  if (!row) {
    const px = Math.min(o.size * 1.3, o.max ? (o.max / [...t].length) * 1.7 : Infinity)
    return `<text x="${f(x)}" y="${f(y)}" fill="${o.fill}" font-family="${SYSTEM}" font-weight="800" font-size="${f(px)}" text-anchor="${anchor}">${escape(t)}</text>`
  }
  let at = x - (anchor === "middle" ? row.width / 2 : anchor === "end" ? row.width : 0) + ((o.fat ?? 0) * size) / 2
  return row.glyphs
    .map((g, i) => {
      const b = o.bounce ?? 0
      const out = draw(g.d, o, size, row.scale, `translate(${f(at)} ${f(y + drop(o, size) + (rnd(i + 3) - 0.5) * b * size)}) rotate(${f((rnd(i + 11) - 0.5) * b * 40)})`)
      at += g.w + g.gap
      return out
    })
    .join("")
}

type Along = (s: number) => [x: number, y: number, deg: number]

/** Words along any path: `at` gives the point and direction `s` units along it. Starts at 0. */
export function trail(text: string, at: Along, o: Ink): string {
  const t = text.trim()
  if (!t) return ""
  const { size, row } = fit(t, o)
  if (!row) return line(t, at(0)[0], at(0)[1], { ...o, anchor: "start" })
  let s = 0
  return row.glyphs
    .map((g) => {
      const [x, y, deg] = at(s + g.w / 2)
      s += g.w + g.gap
      return draw(g.d, o, size, row.scale, `translate(${f(x)} ${f(y)}) rotate(${f(deg)}) translate(${f(-g.w / 2)} ${f(drop(o, size))})`)
    })
    .join("")
}

/** Words around a circle, centred on `at` degrees (-90 is the top). `under` keeps them upright along the bottom. */
export function arc(text: string, cx: number, cy: number, r: number, at: number, o: Ink & { under?: boolean }): string {
  const t = text.trim()
  if (!t) return ""
  const { size, row } = fit(t, o)
  if (!row) return line(t, cx, cy + Math.sin((at * Math.PI) / 180) * r + (o.under ? size : 0), { ...o, max: Math.min(o.max ?? Infinity, r) })
  const dir = o.under ? -1 : 1
  const base = o.under ? r + size : r
  const deg = 180 / Math.PI / (o.under ? r + size / 2 : r)
  let a = at - (dir * (row.width - (o.fat ?? 0) * size) * deg) / 2
  return row.glyphs
    .map((g) => {
      const mid = a + (dir * g.w * deg) / 2
      a += dir * (g.w + g.gap) * deg
      const rad = (mid * Math.PI) / 180
      return draw(g.d, o, size, row.scale, `translate(${f(cx + Math.cos(rad) * base)} ${f(cy + Math.sin(rad) * base)}) rotate(${f(mid + 90 * dir)}) translate(${f(-g.w / 2)} ${f(drop(o, size))})`)
    })
    .join("")
}
/** How wide a line will be, for a ribbon or a sign that hugs its words. */
export const widthOf = (text: string, o: Ink) => fit(text.trim(), o).row?.width ?? Math.min(o.max ?? Infinity, [...text.trim()].length * o.size * 0.8)

/** Splits words into two rows of similar length. */
export function twoLines(s: string): [string, string] {
  const words = s.trim().split(/\s+/)
  let best = 1
  const gap = (i: number) => Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length)
  for (let i = 2; i < words.length; i++) if (gap(i) < gap(best)) best = i
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")]
}
