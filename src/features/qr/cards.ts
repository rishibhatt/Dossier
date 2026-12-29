import { f, rnd } from "./code"
import { arc, line, trail, twoLines, widthOf, type Ink } from "./letters"
import { C, E, G, has, P, plate, R, S, type Pt, type Template } from "./shapes"

/* Labels, tickets and business cards: flat colour, set type and plenty of room. */

/** Spaced capitals, the voice of a printed label. */
const caps = (size: number, fill: string, more?: Partial<Ink>): Ink => ({ voice: "grot", size, fill, track: 0.22, ...more })
const up = (s: string) => s.trim().toUpperCase()
const rowsOf = (more = "") => more.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 3)

const star = (cx: number, cy: number, r: number, inner: number, points: number, turn = 0) =>
  `M${Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2 + (turn * Math.PI) / 180
    const k = i % 2 ? inner : r
    return `${f(cx + Math.cos(a) * k)} ${f(cy + Math.sin(a) * k)}`
  }).join("L")}Z`
const heart = (x: number, y: number, s: number, fill: string) => P(`M${f(x)} ${f(y + s * 0.9)}C${f(x - s * 1.5)} ${f(y - s * 0.1)} ${f(x - s * 0.8)} ${f(y - s)} ${f(x)} ${f(y - s * 0.3)}C${f(x + s * 0.8)} ${f(y - s)} ${f(x + s * 1.5)} ${f(y - s * 0.1)} ${f(x)} ${f(y + s * 0.9)}Z`, fill)
const spark = (x: number, y: number, r: number, fill: string) => P(`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`, fill)
/** Printer's dots inside a shape: `size(x, y)` from 0 (none) to 1 (touching), both -1 to 1 across the box. */
function halftone(cx: number, cy: number, r: number, step: number, fill: string, size: (x: number, y: number) => number) {
  let d = ""
  const n = Math.ceil(r / step) * 1.5
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const [x, y] = [((i - j) * step) / Math.SQRT2, ((i + j) * step) / Math.SQRT2]
    const k = Math.max(0, Math.min(1, size(x / r, y / r))) * step * 0.6
    if (k > 0.8) d += `M${f(cx + x - k)} ${f(cy + y)}a${f(k)} ${f(k)} 0 1 0 ${f(k * 2)} 0a${f(k)} ${f(k)} 0 1 0 ${f(-k * 2)} 0Z`
  }
  return P(d, fill)
}
const inBall = (x: number, y: number) => (x * x + y * y < 1 ? 0.35 + 0.65 * Math.hypot(x + 0.4, y + 0.45) * 0.8 : 0)

/** Words repeated right round a circle with a dot between, however long they are. */
function ring(text: string, cx: number, cy: number, r: number, o: Ink, dot: string) {
  const t = text.trim()
  if (!t) return ""
  const gap = o.size * 2.2
  const round = Math.PI * 2 * r
  const n = Math.max(1, Math.min(6, Math.floor(round / (widthOf(t, o) + gap))))
  return Array.from({ length: n }, (_, i) => {
    const at = -90 + (i * 360) / n
    const a = ((at + 180 / n) * Math.PI) / 180
    return arc(t, cx, cy, r, at, { ...o, max: round / n - gap }) + C(cx + Math.cos(a) * (r + o.size / 2), cy + Math.sin(a) * (r + o.size / 2), o.size * 0.2, dot)
  }).join("")
}

export const CARDS: Template[] = [
  {
    id: "label",
    name: "Round label",
    use: "Jar lids, parcels, thank-you stickers",
    words: { big: "Thank you for your order", small: "Your shop name" },
    looks: [
      { name: "Mint", p: { bg: "#7ddcca", ink: "#12353a", pill: "#ffffff" } },
      { name: "Butter", p: { bg: "#ffdc7a", ink: "#3d2307", pill: "#ffffff" } },
      { name: "Sky", p: { bg: "#a9cdf6", ink: "#10264f", pill: "#ffffff" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const on = t.big || t.small
      const pill = (y: number) => R(382, y, 236, 66, 33, p.pill!) + line("SCAN", 500, y + 48, caps(30, p.ink!))
      return {
        w: 1000,
        h: 1000,
        body:
          C(500, 500, 494, p.bg!) +
          (on ? plate(code, 262, 262, 476, p.ink!, "square", "circle") + pill(186) + pill(748) : plate(code, 184, 184, 632, p.ink!, "square", "circle")) +
          arc(up(w.big), 500, 500, 404, -90, caps(46, p.ink!, { max: 1150 })) +
          arc(up(w.small), 500, 500, 404, 90, { ...caps(46, p.ink!, { max: 900 }), under: true }),
      }
    },
  },
  {
    id: "ticket",
    name: "Ticket",
    use: "Events, bookings, packaging",
    words: { big: "Scan the QR to learn more", small: "" },
    looks: [
      { name: "Coral", p: { bg: "#ff8560", ink: "#23110c", word: "#fff6ec" } },
      { name: "Lemon", p: { bg: "#f4e04d", ink: "#1c1a08", word: "#1c1a08" } },
      { name: "Lilac", p: { bg: "#c9b4f7", ink: "#22123f", word: "#22123f" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const left = t.big || t.small ? 760 : 0
      const W = left + 580
      const notch = left ? `M40 0H${left - 26}a26 26 0 0 0 52 0H${W - 40}Q${W} 0 ${W} 40V540Q${W} 580 ${W - 40} 580H${left + 26}a26 26 0 0 0 -52 0H40Q0 580 0 540V40Q0 0 40 0Z` : `M40 0H540Q580 0 580 40V540Q580 580 540 580H40Q0 580 0 540V40Q0 0 40 0Z`
      // Three rows that step across the ticket: left, middle, right.
      const words = up(w.big).split(/\s+/)
      const [first, rest] = words.length > 2 ? twoLines(up(w.big)) : [words[0] ?? "", words[1] ?? ""]
      const rows = words.length > 3 ? [first, rest.split(" ")[0]!, rest.split(" ").slice(1).join(" ")] : words.length > 1 ? [first, rest] : [first]
      const bottom = t.small ? 410 : 512
      const size = Math.min(66, ...rows.filter(Boolean).map((r) => (66 * 620) / widthOf(r, caps(66, ""))))
      return {
        w: W,
        h: 580,
        body:
          P(notch, p.bg!) +
          (left ? `<path d="M${left} 52V528" stroke="${p.ink}" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round" fill="none"/>` : "") +
          plate(code, left + 14, 14, 552, p.ink!, "square", "soft") +
          rows.map((r, i) => {
            const y = rows.length === 1 ? 290 + size / 2 : 68 + size + ((bottom - 68 - size) * i) / (rows.length - 1)
            const anchor = i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle"
            return line(r, anchor === "start" ? 64 : anchor === "end" ? 700 : 382, y, caps(size, p.word!, { anchor }))
          }).join("") +
          (t.small ? R(64, 450, 636, 4, 2, p.word!) + line(w.small, 64, 514, { voice: "grot", size: 34, fill: p.word!, max: 636, anchor: "start" }) : ""),
      }
    },
  },
  {
    id: "diamond",
    name: "Diamond",
    use: "Menus, studio doors, premium packaging",
    words: { big: "Scan the QR", small: "And discover" },
    looks: [
      { name: "Bottle green", p: { bg: "#17362f", paper: "#f6f1e4", ink: "#17362f" } },
      { name: "Ink", p: { bg: "#14141a", paper: "#ffffff", ink: "#14141a" } },
      { name: "Oxblood", p: { bg: "#5a1420", paper: "#fdeee4", ink: "#4a0f1a" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const s = t.big && t.small ? 520 : 590
      const cy = t.big === t.small ? 500 : t.big ? 540 : 460
      return {
        w: 1000,
        h: 1000,
        body:
          R(0, 0, 1000, 1000, 84, p.bg!) +
          G(`rotate(45 500 ${cy})`, R(500 - s / 2, cy - s / 2, s, s, 34, p.paper!) + plate(code, 500 - s / 2, cy - s / 2, s, p.ink!, "square", "soft")) +
          line(up(w.big), 500, 116, caps(58, p.paper!, { max: 830 })) +
          line(up(w.small), 500, 942, caps(58, p.paper!, { max: 830 })),
      }
    },
  },
  {
    id: "orbit",
    name: "Orbit sticker",
    use: "Laptop stickers, cups, tote bags",
    words: { big: "Scan me", small: "" },
    looks: [
      { name: "Pink", p: { bg: "#f7acd4", ink: "#2b1226", word: "#ffffff" } },
      { name: "Tomato", p: { bg: "#ff7a5c", ink: "#2c0c08", word: "#fff3df" } },
      { name: "Cobalt ink", p: { bg: "#e9edff", ink: "#1c3fc4", word: "#ff5a3c" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const on = t.big || t.small
      const b = up(w.big) || up(w.small)
      const s = up(w.small) || b
      return {
        w: 1000,
        h: 1000,
        body:
          C(500, 500, 494, p.bg!) +
          (on ? plate(code, 196, 196, 608, p.ink!, "dot", "circle") : plate(code, 164, 164, 672, p.ink!, "dot", "circle")) +
          [b, s, b, s].map((word, i) => arc(word, 500, 500, 408, -90 + i * 90, caps(50, i % 2 ? p.ink! : p.word!, { track: 0.12, max: 560 }))).join(""),
      }
    },
  },
  {
    id: "stamp",
    name: "Collage stamp",
    use: "Posters, cafes, instagram stories",
    words: { big: "Scan here!", small: "good things are one tap away" },
    looks: [
      { name: "Two-colour print", p: { bg: "#dfdcc6", a: "#3f6fd0", b: "#ee5a2a", paper: "#ffffff", ink: "#2f5fc4" } },
      { name: "Riso green", p: { bg: "#f6dfe0", a: "#1f7a5a", b: "#f0568c", paper: "#ffffff", ink: "#14563f" } },
      { name: "Night market", p: { bg: "#f3c94b", a: "#2a2140", b: "#e2402b", paper: "#fffdf6", ink: "#2a2140" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const [x0, y0, side, n] = [212, 212, 776, 11]
      const hole = side / n / 2
      const edge = (dx: number, dy: number) => Array.from({ length: n }, () => `l${f(dx * hole * 0.5)} ${f(dy * hole * 0.5)}a${f(hole / 2)} ${f(hole / 2)} 0 0 0 ${f(dx * hole)} ${f(dy * hole)}l${f(dx * hole * 0.5)} ${f(dy * hole * 0.5)}`).join("")
      const stamp = `M${x0} ${y0}${edge(1, 0)}${edge(0, 1)}${edge(-1, 0)}${edge(0, -1)}Z`
      const words = w.big.trim().split(/\s+/)
      const [head, tail] = words.length > 1 ? twoLines(w.big) : [w.big.trim(), ""]
      const big = (text: string, x: number, y: number, anchor: "start" | "end") => {
        const o: Ink = { voice: "soft", size: 128, fat: 0.02, fill: p.a!, max: 620, anchor }
        return line(text, x, y, { ...o, fat: 0.2, fill: p.paper!, track: -0.063 }) + line(text, x, y, o)
      }
      // Each small word is its own cut-out strip, dealt around the stamp.
      const spots: Pt[] = [[1050, 300], [1090, 392], [1044, 484], [118, 668], [96, 760], [140, 852], [1080, 690], [300, 1090]]
      const strips = w.small.trim().split(/\s+/).filter(Boolean).slice(0, 8).map((word, i) => {
        const o: Ink = { voice: "grot", size: 34, fill: p.b!, max: 210 }
        const W = widthOf(word, o) + 40
        const [x, y] = spots[i]!
        const cx = Math.max(W / 2 + 14, Math.min(1186 - W / 2, x))
        return G(`rotate(${f((rnd(i + 4) - 0.5) * 9)} ${f(cx)} ${y})`, R(cx - W / 2, y - 36, W, 72, 3, p.paper!, `stroke="${p.b}" stroke-width="3"`) + line(word, cx, y + 13, o))
      }).join("")
      const coin = (i: number) => E(150, 1080 - i * 38, 118, 40, p.b!) + E(150, 1068 - i * 38, 118, 40, p.bg!) + E(150, 1068 - i * 38, 104, 33, p.b!)
      return {
        w: 1200,
        h: 1200,
        body:
          R(0, 0, 1200, 1200, 0, p.bg!) +
          halftone(600, 600, 860, 30, p.paper!, (x, y) => 0.12 + 0.2 * Math.abs(x + y)) +
          P(star(600, 610, 800, 330, 5, 8), p.a!) + halftone(600, 610, 800, 17, p.bg!, (x, y) => (Math.hypot(x, y) > 0.5 && Math.hypot(x, y) < 1 ? 0.24 : 0)) +
          C(1010, 1010, 178, p.bg!) + halftone(1010, 1010, 178, 15, p.b!, inBall) +
          S("M832 1010H1188M852 930H1168M852 1090H1168M1010 832V1188M1010 832C880 900 880 1120 1010 1188M1010 832C1140 900 1140 1120 1010 1188", p.bg!, 5) +
          P(star(1062, 158, 104, 44, 5, -12), p.b!) + halftone(1062, 158, 104, 13, p.bg!, () => 0.32) +
          coin(0) + coin(1) + coin(2) + halftone(150, 992, 96, 11, p.bg!, (x, y) => (x * x + y * y * 9 < 1 ? 0.4 * (x + 1) * 0.6 : 0)) +
          G("translate(8 12)", P(stamp, p.a!, 'opacity="0.35"')) + P(stamp, p.paper!) +
          R(262, 262, 676, 676, 4, p.b!) + R(269, 269, 662, 662, 2, p.paper!) +
          plate(code, 270, 270, 660, p.ink!, "square", "square") +
          (t.big ? (tail ? big(head, 64, 214, "start") + big(tail, 1140, 1090, "end") : big(head, 64, 214, "start")) : "") +
          strips,
      }
    },
  },
  {
    id: "social",
    name: "Retro social card",
    use: "Business cards, counters, market tables",
    words: { big: "Let's get social", small: "Scan here", more: "@yourhandle" },
    looks: [
      { name: "Pink and red", p: { a: "#fb9ac6", b: "#f8492c", arch: "#fdc3dc", word: "#ffffff", text: "#e0341a", ink: "#120608", pill: "#f8492c", on: "#ffffff" } },
      { name: "Seventies", p: { a: "#f2a63b", b: "#8f3a1c", arch: "#fbe3b8", word: "#fff8e6", text: "#8f3a1c", ink: "#2b1007", pill: "#8f3a1c", on: "#fff8e6" } },
      { name: "Pool party", p: { a: "#8fd3f4", b: "#1c49c9", arch: "#d9f0fb", word: "#ffffff", text: "#1c49c9", ink: "#0a1c52", pill: "#ff6a4d", on: "#2b0a04" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const handle = rowsOf(w.more)[0] ?? ""
      // Without the big words the arch takes the whole card.
      const [cx, r] = t.big ? [330, 330] : [450, 390]
      const top = t.big ? 720 : 470
      const inner = top - r
      const code0 = t.small ? top + 30 : top - 150
      const side = t.big ? 540 : 620
      const h = code0 + side + (handle ? 190 : 110)
      const out = r + 34
      const start = -112
      const bend = (out * -start * Math.PI) / 180
      return {
        w: 900,
        h,
        body:
          R(0, 0, 900, h, 0, p.b!) +
          P(`M110 -10H260C210 130 330 250 250 420L-10 620V430C190 330 60 130 110 -10Z`, p.a!) +
          P(`M620 -10H910V270C800 330 720 380 730 560C740 740 860 800 850 1000C840 1160 740 1200 760 ${h + 10}H560V300C560 180 640 120 620 -10Z`, p.a!) +
          P(`M910 330C820 380 790 450 800 570C815 740 910 790 910 860Z`, p.b!) +
          P(`M${cx - r} ${h + 10}V${top}A${r} ${r} 0 0 1 ${cx + r} ${top}V${h + 10}Z`, p.arch!) +
          (t.big ? trail(w.big, (s) => (s < bend ? ((a) => [cx + Math.cos(a) * out, top + Math.sin(a) * out, (a * 180) / Math.PI + 90] as [number, number, number])(((start * Math.PI) / 180) + s / out) : [cx + out, top + s - bend, 90]), { voice: "soft", size: 118, fat: 0.1, fill: p.word!, max: bend + h - top - 70 }) : "") +
          (t.small ? ((rows) => rows.map((x, i) => line(x, cx, inner + (rows.length > 1 ? 178 : 220) + i * 104, { voice: "soft", size: 78, fat: 0.1, fill: p.text!, max: r * 1.35 })).join(""))(w.small.trim().includes(" ") ? twoLines(w.small) : [w.small]) : "") +
          R(cx - side / 2 - 8, code0, side + 16, side + 16, 44, "#ffffff") +
          plate(code, cx - side / 2, code0 + 8, side, p.ink!, "square", "square") +
          (handle ? R(cx - side / 2 + 30, code0 + side + 40, side - 60, 82, 41, p.pill!) + line(handle, cx, code0 + side + 94, { voice: "grot", size: 34, track: 0.06, fill: p.on!, max: side - 130 }) : ""),
      }
    },
  },
  {
    id: "calling",
    name: "Calling card",
    use: "Freelancers, studios, consultants",
    words: { big: "Your name", small: "Brand and web design", more: "you@yoursite.com\n@yourhandle\nYour city" },
    looks: [
      { name: "Rose", p: { bg: "#fbc7dc", a: "#f8492c", b: "#fb9ac6", ink: "#17080c", disc: "#fff3f7" } },
      { name: "Clay", p: { bg: "#efe4d2", a: "#b4532a", b: "#dca06d", ink: "#24140b", disc: "#fffaf1" } },
      { name: "Slate", p: { bg: "#dfe6ee", a: "#23395b", b: "#7f9cc0", ink: "#0f1b2d", disc: "#ffffff" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const rows = rowsOf(w.more)
      const h = 1010 + (t.big ? 130 : 0) + (rows.length ? 40 + rows.length * 62 : 0)
      const y = 1000 + (t.big ? 100 : 0)
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          P(`M-10 -10H330C300 90 170 70 130 190C100 290 40 290 -10 300Z`, p.b!) + P(`M-10 -10H230C210 60 100 60 80 150C64 220 20 220 -10 226Z`, p.a!) +
          P(`M1010 ${h - 330}C920 ${h - 310} 940 ${h - 200} 860 ${h - 150}C780 ${h - 100} 800 ${h - 40} 740 ${h + 10}H1010Z`, p.b!) + P(`M1010 ${h - 240}C950 ${h - 220} 960 ${h - 130} 890 ${h - 90}C840 ${h - 60} 860 ${h - 20} 820 ${h + 10}H1010Z`, p.a!) +
          C(500, 510, t.small ? 372 : 420, p.disc!) +
          (t.small ? plate(code, 252, 262, 496, p.ink!, "soft", "circle") + ring(up(w.small), 500, 510, 396, { voice: "grot", size: 32, track: 0.3, fill: p.ink! }, p.a!) : plate(code, 214, 224, 572, p.ink!, "soft", "circle")) +
          (t.big ? line(w.big, 500, 1080, { voice: "soft", size: 104, fat: 0.06, fill: p.ink!, max: 840 }) : "") +
          rows.map((x, i) => line(x, 500, y + 66 + i * 62, { voice: "grot", size: 32, track: 0.04, fill: p.ink!, max: 620 })).join(""),
      }
    },
  },
  {
    id: "shop",
    name: "Checkerboard shop card",
    use: "Handmade shops, bakeries, small brands",
    words: { big: "Your little shop", small: "Handmade happiness", more: "Your phone number\nyour@email.com\nYour city" },
    looks: [
      { name: "Crochet green", p: { bg: "#f6ead6", check: "#3d6847", pop: "#eda3b4", deep: "#1f3d28", ink: "#15100c" } },
      { name: "Diner red", p: { bg: "#fff4e4", check: "#c8322b", pop: "#f7b733", deep: "#5a100d", ink: "#210706" } },
      { name: "Blueberry", p: { bg: "#f1f0fb", check: "#3b4fa8", pop: "#f59ab5", deep: "#1a2560", ink: "#0d1333" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const rows = rowsOf(w.more)
      const left = t.big || t.small || rows.length ? 800 : 0
      const W = left + 900
      const h = 900
      const cell = 112.5
      let checks = ""
      for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) checks += R(left + (i - 1) * cell + (left ? 0 : cell / 2), j * cell, cell + 0.5, cell + 0.5, 0, p.check!)
      const bumps = (x: number, r: number) => Array.from({ length: 8 }, (_, i) => C(x, (i + 0.5) * cell, r, p.bg!)).join("")
      const names = w.big.trim().split(/\s+/).length > 1 ? twoLines(w.big) : [w.big.trim()]
      const size = Math.min(names.length > 1 ? 122 : 150, ...names.map((x) => (122 * 600) / Math.max(1, widthOf(x, { voice: "soft", size: 122, fat: 0.13, fill: "" }))))
      const o = (fill: string): Ink => ({ voice: "soft", size, fat: 0.13, fill, anchor: "start" })
      const bigH = t.big ? names.length * size * 1.28 : 0
      const total = bigH + (t.small ? 110 : 0) + rows.length * 84
      let y = (h - total) / 2 + (t.big ? 0 : 10)
      const parts: string[] = []
      if (t.big) {
        names.forEach((x, i) => {
          const at = y + size + i * size * 1.28
          parts.push(line(x, 80, at + 8, o(p.deep!)) + line(x, 72, at, o(p.pop!)))
        })
        y += bigH + 14
      }
      if (t.small) {
        parts.push(R(72, y, 590, 72, 36, p.check!) + heart(116, y + 35, 15, p.pop!) + heart(618, y + 35, 15, p.pop!) + line(up(w.small), 367, y + 49, caps(29, p.bg!, { track: 0.16, max: 420 })))
        y += 110
      }
      rows.forEach((x, i) => {
        parts.push(C(100, y + 34 + i * 84, 27, p.pop!) + heart(100, y + 33 + i * 84, 11, p.deep!) + line(x, 150, y + 47 + i * 84, { voice: "grot", size: 36, fill: p.deep!, max: 500, anchor: "start" }) + (i < rows.length - 1 ? `<path d="M150 ${f(y + 76 + i * 84)}H660" stroke="${p.pop}" stroke-width="4" stroke-dasharray="12 10" fill="none"/>` : ""))
      })
      const cx = left + 460 - (left ? 0 : 10)
      return {
        w: W,
        h,
        body:
          `<clipPath id="sc"><rect width="${W}" height="${h}" rx="44"/></clipPath><g clip-path="url(#sc)">` +
          R(0, 0, W, h, 0, p.bg!) + checks +
          (left ? R(0, 0, left - 40, h, 0, p.bg!) + G("", Array.from({ length: 8 }, (_, i) => C(left - 40, (i + 0.5) * cell, 65, p.check!)).join("")) + R(0, 0, left - 40, h, 0, p.bg!) + bumps(left - 40, 54) + Array.from({ length: 8 }, (_, i) => `<path d="M${left - 38} ${f(i * cell + 14)}A42 42 0 0 1 ${left - 38} ${f((i + 1) * cell - 14)}" fill="none" stroke="${p.pop}" stroke-width="4" stroke-dasharray="10 8"/>`).join("") : "") +
          R(cx - 330, 120, 660, 660, 48, p.bg!, `stroke="${p.check}" stroke-width="7"`) + R(cx - 290, 160, 580, 580, 34, p.check!) + R(cx - 283, 167, 566, 566, 28, "#ffffff") +
          plate(code, cx - 280, 170, 560, p.ink!, "dot", "soft") +
          (left && t.big ? spark(676, 150, 34, p.pop!) + spark(722, 92, 22, p.pop!) + spark(628, 96, 18, p.pop!) : "") +
          parts.join("") + "</g>",
      }
    },
  },
]
