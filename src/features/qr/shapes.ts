import { drawCode, f, rnd, type Code, type Eye, type Mod } from "./code"

/** `more` is for the card designs: up to three short lines, such as a phone number and a city. */
export type Words = { big: string; small: string; more?: string }
export type Look = { name: string; p: Record<string, string> }
export type Template = {
  id: string
  name: string
  /** What it suits, in a few words. */
  use: string
  words: Words
  looks: [Look, ...Look[]]
  draw: (code: Code, w: Words, p: Record<string, string>) => { w: number; h: number; body: string }
}

/* ---- Paper and scissors: the few shapes everything is cut from */

export const R = (x: number, y: number, w: number, h: number, r: number, fill: string, more = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" ${more}/>`
export const C = (x: number, y: number, r: number, fill: string) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`
export const E = (x: number, y: number, rx: number, ry: number, fill: string, turn = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${turn ? ` transform="rotate(${turn} ${f(x)} ${f(y)})"` : ""}/>`
export const P = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`
export const S = (d: string, stroke: string, w: number) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const G = (place: string, body: string) => `<g transform="${place}">${body}</g>`

export type Pt = [number, number]
/** A soft closed shape through the points. */
export function blob(pts: Pt[], tight = 6): string {
  const n = pts.length
  const at = (i: number) => pts[(i + n) % n]!
  let d = `M${f(pts[0]![0])} ${f(pts[0]![1])}`
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(b[0] + (c[0] - a[0]) / tight)} ${f(b[1] + (c[1] - a[1]) / tight)} ${f(c[0] - (e[0] - b[0]) / tight)} ${f(c[1] - (e[1] - b[1]) / tight)} ${f(c[0])} ${f(c[1])}`
  }
  return `${d}Z`
}
/** A circle nobody drew with a compass. */
export const wonky = (cx: number, cy: number, rx: number, ry: number, seed: number, amount = 0.05, n = 9) =>
  blob(Array.from({ length: n }, (_, i): Pt => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    const k = 1 + (rnd(seed + i) - 0.5) * 2 * amount
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]
  }))
/** A sheet cut by hand: straight enough, corners a little off, sides a little bowed. */
export function sheet(x: number, y: number, w: number, h: number, seed: number, off = 8): string {
  const j = (i: number) => (rnd(seed + i) - 0.5) * 2 * off
  const q: Pt[] = [[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]]
  const bow = (a: Pt, b: Pt, i: number) => `Q${f((a[0] + b[0]) / 2 + j(i))} ${f((a[1] + b[1]) / 2 + j(i + 1))} ${f(b[0])} ${f(b[1])}`
  return `M${f(q[0]![0])} ${f(q[0]![1])}${bow(q[0]!, q[1]!, 9)}${bow(q[1]!, q[2]!, 11)}${bow(q[2]!, q[3]!, 13)}${bow(q[3]!, q[0]!, 15)}Z`
}
export function flower(cx: number, cy: number, r: number, petals: number, fill: string, middle: string, seed = 1): string {
  let out = ""
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * 360 + rnd(seed + i) * 8
    out += E(cx, cy - r * 0.62, r * (1.75 / petals + 0.04), r * (0.4 + rnd(seed + i * 3) * 0.05), fill).replace("/>", ` transform="rotate(${f(a)} ${f(cx)} ${f(cy)})"/>`)
  }
  return out + P(wonky(cx, cy, r * 0.34, r * 0.32, seed + 40, 0.06), middle)
}
export const tulip = (x: number, y: number, s: number, fill: string) => P(`M${f(x - 50 * s)} ${f(y - 60 * s)}Q${f(x - 22 * s)} ${f(y - 40 * s)} ${f(x - 24 * s)} ${f(y - 74 * s)}Q${f(x + 2 * s)} ${f(y - 104 * s)} ${f(x + 24 * s)} ${f(y - 72 * s)}Q${f(x + 24 * s)} ${f(y - 40 * s)} ${f(x + 52 * s)} ${f(y - 62 * s)}Q${f(x + 62 * s)} ${f(y + 24 * s)} ${f(x)} ${f(y + 26 * s)}Q${f(x - 62 * s)} ${f(y + 22 * s)} ${f(x - 50 * s)} ${f(y - 60 * s)}Z`, fill)
export const leaf = (x: number, y: number, len: number, turn: number, fill: string) => G(`translate(${f(x)} ${f(y)}) rotate(${turn})`, P(`M0 0Q${f(len * 0.3)} ${f(-len * 0.36)} ${f(len)} ${f(-len * 0.06)}Q${f(len * 0.52)} ${f(len * 0.3)} 0 0Z`, fill))
export const has = (w: Words) => ({ big: Boolean(w.big.trim()), small: Boolean(w.small.trim()) })

/** The code on its light ground, with the empty margin scanners need (three modules and more) inside `box`. */
export function plate(code: Code, x: number, y: number, box: number, dark: string, mod: Mod, eye: Eye, eyes?: string): string {
  const size = (box * code.n) / (code.n + 6)
  return drawCode(code, x + (box - size) / 2, y + (box - size) / 2, size, { dark, eyes, mod, eye })
}
