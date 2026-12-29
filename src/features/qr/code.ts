import QRCode from "qrcode"

/** The squares of a QR code: side length in modules, and which are dark. */
export type Code = { n: number; on: (x: number, y: number) => boolean }

/** Quartile correction for short links (a scuffed print still scans), medium once that would make the squares small. */
export function encode(text: string): Code {
  const { size: n, data } = QRCode.create(text, { errorCorrectionLevel: text.length > 60 ? "M" : "Q" }).modules
  return { n, on: (x, y) => x >= 0 && y >= 0 && x < n && y < n && Boolean(data[y * n + x]) }
}

export type Mod = "square" | "dot" | "soft" | "leaf" | "cut"
export type Eye = "square" | "soft" | "circle" | "leaf"

/** The same "random" number every time, so a design never changes between preview and download. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const f = (n: number) => String(Math.round(n * 100) / 100)

/** One square with its own corner radii: top left, top right, bottom right, bottom left. */
function corners(x: number, y: number, s: number, [a, b, c, d]: [number, number, number, number]) {
  const arc = (r: number, ex: number, ey: number) => (r ? `A${f(r)} ${f(r)} 0 0 1 ${f(ex)} ${f(ey)}` : "")
  return `M${f(x + a)} ${f(y)}H${f(x + s - b)}${arc(b, x + s, y + b)}V${f(y + s - c)}${arc(c, x + s - c, y + s)}H${f(x + d)}${arc(d, x, y + s - d)}V${f(y + a)}${arc(a, x + a, y)}Z`
}
const circle = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`

function eye(x: number, y: number, u: number, kind: Eye, spin: number): string {
  // The outer ring is drawn as two shapes under fill-rule evenodd: 7 modules wide with a 5-module hole.
  const box = (inset: number, r: number) => {
    const all: [number, number, number, number] = [r, r, r, r]
    // "leaf": the corner that points to the middle of the code stays sharp.
    if (kind === "leaf") all[spin] = 0
    return corners(x + inset * u, y + inset * u, (7 - inset * 2) * u, all.map((v) => v * u) as typeof all)
  }
  const mid = 3.5 * u
  if (kind === "circle") return circle(x + mid, y + mid, mid) + circle(x + mid, y + mid, 2.5 * u) + circle(x + mid, y + mid, 1.55 * u)
  if (kind === "square") return box(0, 0) + box(1, 0) + box(2, 0)
  if (kind === "soft") return box(0, 2) + box(1, 1.2) + box(2, 0.8)
  if (kind === "leaf") return box(0, 2.6) + box(1, 1.8) + box(2, 1.1)
  return box(0, 2.4) + box(1, 1.6) + box(2, 1.1)
}

/** The whole code as SVG, `size` wide with its top left at x, y. The caller leaves the empty margin around it. */
export function drawCode(code: Code, x: number, y: number, size: number, o: { dark: string; eyes?: string; mod?: Mod; eye?: Eye }): string {
  const { n, on } = code
  const u = size / n
  const mod = o.mod ?? "square"
  const inEye = (i: number, j: number) => (i < 7 && j < 7) || (i >= n - 7 && j < 7) || (i < 7 && j >= n - 7)
  const free = (i: number, j: number) => on(i, j) && !inEye(i, j)
  let d = ""
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      if (!free(i, j)) continue
      const px = x + i * u
      const py = y + j * u
      if (mod === "dot") d += circle(px + u / 2, py + u / 2, u * 0.47)
      else if (mod === "leaf") d += corners(px + u * 0.02, py + u * 0.02, u * 0.96, [u * 0.46, 0, u * 0.46, 0])
      else if (mod === "soft") {
        const [t, r, b, l] = [free(i, j - 1), free(i + 1, j), free(i, j + 1), free(i - 1, j)]
        const c = (p: boolean, q: boolean) => (p || q ? 0 : u * 0.48)
        d += corners(px, py, u + (r ? 0.3 : 0), [c(t, l), c(t, r), c(b, r), c(b, l)])
      } else if (mod === "cut") {
        // Snipped with scissors: every corner is a little off.
        const k = (s: number) => (rnd(i * 31 + j * 57 + s) - 0.42) * u * 0.16
        d += `M${f(px - k(1))} ${f(py - k(2))}L${f(px + u + k(3))} ${f(py - k(4))}L${f(px + u + k(5))} ${f(py + u + k(6))}L${f(px - k(7))} ${f(py + u + k(8))}Z`
      } else {
        // Runs in a row become one bar: no hairlines between squares, and a much smaller file.
        let w = 1
        while (free(i + w, j)) w++
        d += `M${f(px)} ${f(py)}h${f(w * u)}v${f(u + 0.2)}h${f(-w * u)}Z`
        i += w - 1
      }
    }
  }
  const far = x + (n - 7) * u
  const low = y + (n - 7) * u
  const eyes = eye(x, y, u, o.eye ?? "square", 2) + eye(far, y, u, o.eye ?? "square", 3) + eye(x, low, u, o.eye ?? "square", 1)
  return `<path fill="${o.dark}" d="${d}"/><path fill="${o.eyes ?? o.dark}" fill-rule="evenodd" d="${eyes}"/>`
}
