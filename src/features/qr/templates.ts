import { drawCode, f, rnd, type Code } from "./code"
import { CARDS } from "./cards"
import { arc, line, twoLines, widthOf } from "./letters"
import { blob, C, E, flower, G, has, leaf, P, plate, R, S, sheet, tulip, wonky, type Look, type Pt, type Template, type Words } from "./shapes"

export type { Template, Words } from "./shapes"

/** The printed-card designs first, then the drawn ones. */
export const TEMPLATES: Template[] = [
  ...CARDS,
  {
    id: "cat",
    name: "Cat with a sign",
    use: "Shops, stickers, anything friendly",
    words: { big: "Scan me", small: "" },
    looks: [
      { name: "Marmalade", p: { bg: "#bfe3f2", cat: "#f58a2c", mark: "#d9631a", in: "#ffc2c7", sign: "#fff8e6", ink: "#1d1a2b", word: "#d6402b", eyes: "#d6402b", mouth: "#1d1a2b" } },
      { name: "Midnight", p: { bg: "#ffcf3d", cat: "#2a2540", mark: "#453d66", in: "#ff8fab", sign: "#fffdf5", ink: "#1b1730", word: "#7a2fd0", eyes: "#7a2fd0", mouth: "#ffd9e4" } },
      { name: "Strawberry milk", p: { bg: "#e23d4f", cat: "#ffd3da", mark: "#f6a5b4", in: "#e23d4f", sign: "#ffffff", ink: "#3b0f1a", word: "#c22039", eyes: "#c22039", mouth: "#3b0f1a" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const foot = (t.big ? 120 : 0) + (t.small ? 62 : 0)
      const h = 1090 + foot
      const signH = 560 + foot
      const stripe = (x: number, y: number, k: number) => S(`M${x} ${y}q${k * 40} 14 ${k * 74} 2`, p.mark!, 20)
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          S(`M850 ${h - 60}C1010 ${h - 160} 960 ${h - 420} 880 ${h - 470}`, p.cat!, 76) +
          P(blob([[500, 300], [800, 390], [905, 700], [915, h + 60], [500, h + 90], [85, h + 60], [95, 700], [200, 390]]), p.cat!) +
          P("M262 300L236 92Q240 60 272 78L430 176Z M738 300L764 92Q760 60 728 78L570 176Z", p.cat!, `stroke="${p.cat}" stroke-width="22" stroke-linejoin="round"`) +
          P("M284 236L274 134L362 192Z M716 236L726 134L638 192Z", p.in!, `stroke="${p.in}" stroke-width="12" stroke-linejoin="round"`) +
          P(blob([[500, 142], [690, 176], [772, 300], [700, 420], [500, 452], [300, 420], [228, 300], [310, 176]]), p.cat!) +
          S("M500 156V206M452 162V196M548 162V196", p.mark!, 20) +
          stripe(118, 620, 1) + stripe(104, 700, 1) + stripe(112, 780, 1) + stripe(882, 620, -1) + stripe(896, 700, -1) + stripe(888, 780, -1) +
          E(394, 296, 34, 42, "#ffffff") + E(606, 296, 34, 42, "#ffffff") + E(400, 302, 17, 30, p.ink!) + E(600, 302, 17, 30, p.ink!) + C(406, 288, 7, "#fff") + C(606, 288, 7, "#fff") +
          E(330, 356, 36, 20, p.in!) + E(670, 356, 36, 20, p.in!) +
          P("M476 344Q500 332 524 344Q518 368 500 374Q482 368 476 344Z", p.in!) + S("M500 374V388Q482 412 456 396M500 388Q518 412 544 396", p.mouth!, 9) +
          S("M250 330L170 312M252 356L166 362M750 330L830 312M748 356L834 362", p.ink!, 7) +
          P(sheet(220, 460, 560, signH, 4, 9), p.sign!) +
          plate(code, 230, 464, 540, p.ink!, "soft", "soft", p.eyes) +
          (t.big ? line(w.big, 500, 1094, { size: 78, fat: 0.24, fill: p.word!, max: 480, bounce: 0.1 }) : "") +
          (t.small ? line(w.small, 500, t.big ? 1158 : 1048, { voice: "grot", size: 32, fill: p.ink!, max: 480 }) : "") +
          // Paws hold the sign by its edges, clear of the code.
          [[212, 690], [788, 690]].map(([x, y], i) => E(x!, y!, 46, 62, p.cat!, i ? 14 : -14) + S(`M${x! + (i ? -26 : 26)} ${y! - 18}h${i ? -10 : 10}M${x! + (i ? -28 : 28)} ${y! + 10}h${i ? -10 : 10}`, p.mark!, 9)).join(""),
      }
    },
  },
  {
    id: "daisy",
    name: "Big daisy",
    use: "Studios, florists, wedding tables",
    words: { big: "Come say hi", small: "" },
    looks: [
      { name: "Meadow", p: { bg: "#3f7fe0", petal: "#ffffff", petal2: "#dce9ff", mid: "#ffd23e", hill: "#1f8a55", hill2: "#176b41", word: "#ffffff", ink: "#2a1c05" } },
      { name: "Bubblegum", p: { bg: "#ff9ccb", petal: "#e5322d", petal2: "#c41f23", mid: "#fff0c2", hill: "#ffd84a", hill2: "#f3bd1d", word: "#a3141b", ink: "#4a0d14" } },
      { name: "Evening", p: { bg: "#241a4d", petal: "#ff8a3d", petal2: "#ff6b6b", mid: "#ffeec4", hill: "#5b3fc4", hill2: "#4730a3", word: "#ffeec4", ink: "#241a4d" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const h = t.big || t.small ? 1300 : 1000
      let petals = ""
      for (let i = 0; i < 13; i++) petals += G(`rotate(${f((i / 13) * 360 + rnd(i) * 6)} 500 500)`, P(`M${430 - rnd(i + 5) * 14} 260C${388 - rnd(i) * 20} 120 440 ${22 + rnd(i + 9) * 30} 506 ${20 + rnd(i + 9) * 30}C566 26 ${610 + rnd(i + 2) * 18} 130 570 260Z`, i % 2 ? p.petal2! : p.petal!))
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          (h > 1000 ? S("M500 800C520 960 480 1040 505 1180", p.hill2!, 34) + leaf(500, 1040, 210, -24, p.hill2!) + leaf(500, 1064, -210, 26, p.hill2!) + P(`M-10 1090Q260 1000 520 1060T1010 1040V1310H-10Z`, p.hill!) : "") +
          petals +
          P(wonky(500, 500, 330, 326, 7, 0.018, 11), p.mid!) +
          plate(code, 250, 250, 500, p.ink!, "dot", "circle") +
          (t.big ? line(w.big, 500, t.small ? 1196 : 1222, { size: 88, fat: 0.24, fill: p.word!, max: 880, bounce: 0.14 }) : "") +
          (t.small ? line(w.small, 500, t.big ? 1262 : 1210, { voice: "grot", size: t.big ? 34 : 48, fill: p.word!, max: 860 }) : ""),
      }
    },
  },
  {
    id: "stall",
    name: "Market stall",
    use: "Sellers, cafes, order here",
    words: { big: "Order here", small: "Fresh every morning" },
    looks: [
      { name: "Tomato", p: { bg: "#fbe6c8", a: "#e8402a", b: "#fff7ea", post: "#7a3b1d", wall: "#ffffff", ink: "#2b130a", board: "#1f6b4a", word: "#fff7ea", f1: "#ff9a1f", f2: "#e8402a", f3: "#7fb53a", counter: "#f6b73c" } },
      { name: "Seaside", p: { bg: "#ffd9e2", a: "#1f5fd1", b: "#ffffff", post: "#173a86", wall: "#fffdf2", ink: "#0e1f4d", board: "#ffd23e", word: "#0e1f4d", f1: "#ff6b57", f2: "#ffd23e", f3: "#2fa37a", counter: "#ff8fa8" } },
      { name: "Lime", p: { bg: "#2d2a6e", a: "#c5e84a", b: "#fdfbe8", post: "#fdfbe8", wall: "#fdfbe8", ink: "#1b1950", board: "#ff6f9f", word: "#1b1950", f1: "#ff6f9f", f2: "#c5e84a", f3: "#ffb13d", counter: "#a49cff" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const y = t.big ? 210 : 60
      const h = y + 1010
      const cols = 8
      const cw = 900 / cols
      let awning = ""
      for (let i = 0; i < cols; i++) awning += P(`M${f(110 + i * 97.5)} ${y}H${f(110 + (i + 1) * 97.5)}L${f(50 + (i + 1) * cw)} ${y + 150}V${y + 172}A${f(cw / 2)} ${f(cw / 2)} 0 0 1 ${f(50 + i * cw)} ${y + 172}V${y + 150}Z`, i % 2 ? p.b! : p.a!)
      const fruit = Array.from({ length: 9 }, (_, i) => {
        const fill = [p.f1, p.f2, p.f3][i % 3]!
        const [x, r] = [152 + i * 87, 30 + rnd(i) * 7]
        return P(wonky(x, y + 826 - r * 0.7, r, r * 0.95, i * 5, 0.05), fill) + (i % 3 === 0 ? leaf(x, y + 826 - r * 1.6, 30, -30, p.f3!) : i % 3 === 1 ? S(`M${f(x)} ${f(y + 826 - r * 1.6)}l8 -20`, p.post!, 7) : "")
      }).join("")
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          (t.big ? R(210, 150, 16, 80, 0, p.post!) + R(774, 150, 16, 80, 0, p.post!) + P(sheet(120, 46, 760, 124, 12, 8), p.board!) + line(w.big, 500, 142, { voice: "soft", size: 68, fat: 0.11, fill: p.word!, max: 690 }) : "") +
          R(96, y + 100, 34, 900, 0, p.post!) + R(870, y + 100, 34, 900, 0, p.post!) +
          R(130, y + 100, 740, 740, 0, p.wall!) +
          plate(code, 226, y + 214, 548, p.ink!, "square", "soft", p.ink) +
          awning + R(104, y - 14, 792, 28, 14, p.post!) +
          fruit +
          P(sheet(40, y + 826, 920, 200, 21, 5), p.counter!) + R(28, y + 812, 944, 34, 10, p.post!) +
          (t.small
            ? line(w.small, 500, y + 946, { voice: "soft", size: 50, fat: 0.1, fill: p.ink!, max: 820 })
            : Array.from({ length: 7 }, (_, i) => P(`M${120 + i * 126} ${y + 930}l34 -44l34 44l-34 44Z`, i % 2 ? p.b! : p.a!)).join("")),
      }
    },
  },
  {
    id: "house",
    name: "Little house",
    use: "Rentals, guest Wi-Fi pages, estate agents",
    words: { big: "Home sweet page", small: "" },
    looks: [
      { name: "Village", p: { sky: "#ffe9b8", roof: "#d8432f", tile: "#b93222", wall: "#fffaf0", door: "#2c62c9", grass: "#5aa04a", tree: "#2f7a43", sun: "#ff9a3c", ink: "#2b1a12", word: "#ffffff" } },
      { name: "Snow day", p: { sky: "#a9d3f5", roof: "#30467f", tile: "#23356a", wall: "#fffdf8", door: "#e84a5f", grass: "#ffffff", tree: "#2f8f83", sun: "#ffd75e", ink: "#17233f", word: "#30467f" } },
      { name: "Sorbet", p: { sky: "#ffc3d8", roof: "#7a49c9", tile: "#643ab0", wall: "#fff6de", door: "#ff7f3f", grass: "#ffd447", tree: "#ef4f7d", sun: "#ffffff", ink: "#2f1a52", word: "#5b2ea6" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const h = t.big || t.small ? 1230 : 1090
      const tiles = [0, 1, 2, 3].map((r) => {
        const y = 196 + r * 58
        const half = 90 + r * 88
        const n = 3 + r * 2
        const s = (half * 2) / n
        return S(Array.from({ length: n }, (_, i) => `M${f(500 - half + i * s)} ${y}a${f(s / 2)} ${f(s / 2.2)} 0 0 0 ${f(s)} 0`).join(""), p.tile!, 11)
      }).join("")
      const tree = (x: number, y: number, r: number, seed: number) => R(x - 9, y, 18, 150, 6, p.tile!) + P(wonky(x, y - r * 0.4, r, r * 1.3, seed, 0.07), p.tree!)
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.sky!) +
          P(wonky(142, 158, 74, 72, 3, 0.05), p.sun!) + Array.from({ length: 9 }, (_, i) => G(`rotate(${i * 40 + 8} 142 158)`, S("M142 60V34", p.sun!, 13))).join("") +
          R(690, 110, 70, 180, 4, p.door!) + R(676, 96, 98, 30, 6, p.tile!) + S("M724 74c-26 -22 22 -34 0 -58", p.wall!, 13) +
          P(`M-10 976Q240 900 520 950T1010 930V${h + 10}H-10Z`, p.grass!) +
          tree(92, 830, 62, 2) + tree(912, 812, 70, 9) +
          P(sheet(190, 380, 620, 640, 6, 6), p.wall!) +
          P("M500 92L876 414Q892 440 858 442L142 442Q108 440 124 414Z", p.roof!, `stroke="${p.roof}" stroke-width="18" stroke-linejoin="round"`) + tiles +
          plate(code, 218, 452, 564, p.ink!, "cut", "square", p.ink) +
          S("M214 1020H786", p.door!, 16) +
          [250, 340, 660, 750].map((x, i) => S(`M${x} 1018v-0`, p.tree!, 12) + flower(x, 1040, 24, 5, i % 2 ? p.roof! : p.sun!, p.wall!, i)).join("") +
          (t.big ? line(w.big, 500, t.small ? 1140 : 1166, { size: 70, fat: 0.24, fill: p.word!, max: 880, bounce: 0.12 }) : "") +
          (t.small ? line(w.small, 500, t.big ? 1196 : 1156, { voice: "grot", size: t.big ? 32 : 46, fill: p.word!, max: 860 }) : ""),
      }
    },
  },
  {
    id: "telly",
    name: "Telly",
    use: "Videos, shows, music",
    words: { big: "Watch this", small: "" },
    looks: [
      { name: "Tangerine", p: { bg: "#ffd1e3", set: "#ff6a26", side: "#d94c0f", eyes: "#b53c08", screen: "#fffbea", ink: "#24110a", knob: "#ffe08a", word: "#fffbea", leg: "#24110a", dot: "#ff9dc4" } },
      { name: "Mint", p: { bg: "#fff1bf", set: "#2fb594", side: "#1b8a6f", eyes: "#0d6b55", screen: "#ffffff", ink: "#0d2f28", knob: "#ff7d6b", word: "#ffffff", leg: "#0d2f28", dot: "#ffdf74" } },
      { name: "Grape", p: { bg: "#b9f0d2", set: "#5a35c8", side: "#43229f", eyes: "#43229f", screen: "#fdfaff", ink: "#1e0f4a", knob: "#ffd23e", word: "#ffd23e", leg: "#1e0f4a", dot: "#93e2b6" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const foot = (t.big ? 116 : 0) + (t.small ? 56 : 0)
      const h = 1010 + foot
      const base = 890 + foot
      let spots = ""
      for (let j = 0; j < Math.ceil(h / 110); j++) for (let i = 0; i < 10; i++) spots += C(i * 110 + (j % 2 ? 60 : 5), j * 110 + 20, 15, p.dot!)
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) + spots +
          S("M470 190L330 52M520 190L690 36", p.leg!, 13) + C(326, 48, 24, p.set!) + C(694, 32, 24, p.set!) + P("M400 200Q490 116 590 200Z", p.leg!) +
          S(`M210 ${base - 10}L170 ${base + 76}M790 ${base - 10}L830 ${base + 76}`, p.leg!, 26) +
          P(blob([[500, 176], [850, 184], [948, 240], [956, (base + 180) / 2], [944, base - 50], [850, base], [500, base + 8], [150, base], [56, base - 50], [44, (base + 180) / 2], [52, 240], [150, 184]], 5), p.set!) +
          P(sheet(92, 232, 624, 610, 5, 4), p.side!, `stroke="${p.side}" stroke-width="30" stroke-linejoin="round"`) +
          P(blob([[404, 234], [680, 246], [702, 280], [712, 537], [702, 800], [680, 830], [404, 842], [128, 830], [106, 800], [96, 537], [106, 280], [128, 246]], 6), p.screen!) +
          plate(code, 124, 258, 560, p.ink!, "soft", "circle", p.eyes) +
          P(wonky(836, 330, 60, 60, 3, 0.03), p.knob!) + S("M836 330L864 294", p.leg!, 13) + P(wonky(836, 490, 60, 60, 8, 0.03), p.knob!) + S("M836 490L806 456", p.leg!, 13) +
          S("M786 620H886M786 662H886M786 704H886M786 746H886M786 788H886", p.side!, 16) +
          (t.big ? line(w.big, 500, 962, { voice: "soft", size: 72, fat: 0.12, fill: p.word!, max: 800 }) : "") +
          (t.small ? line(w.small, 500, t.big ? 1024 : 898, { voice: "grot", size: 34, fill: p.word!, max: 760 }) : ""),
      }
    },
  },
  {
    id: "vase",
    name: "Kitchen vase",
    use: "Makers, ceramics, thank-you cards",
    words: { big: "Thank you", small: "Come back soon" },
    looks: [
      { name: "Tablecloth", p: { bg: "#f7c6d4", vase: "#2f56c8", band: "#fff4dc", ink: "#142a6e", cloth: "#fff4dc", check: "#e8412f", stem: "#25784a", f1: "#e8412f", f2: "#ffb52b", f3: "#ffffff", word: "#142a6e" } },
      { name: "Olive", p: { bg: "#f3dfa6", vase: "#d2562c", band: "#fff8e8", ink: "#46160a", cloth: "#fff8e8", check: "#7d8f35", stem: "#55692a", f1: "#7b3fa0", f2: "#ff8d7a", f3: "#ffffff", word: "#46160a" } },
      { name: "Night shift", p: { bg: "#17395c", vase: "#ff9fb6", band: "#fffaf0", ink: "#401226", cloth: "#fffaf0", check: "#ff9fb6", stem: "#59c08f", f1: "#ffd23e", f2: "#ff6a4d", f3: "#ffffff", word: "#17395c" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const h = t.big || t.small ? 1470 : 1270
      const stems = "M500 470C500 330 480 260 500 170M470 480C440 360 330 330 300 200M530 480C570 360 690 330 710 190M450 490C380 420 220 420 170 370M550 490C620 420 790 430 838 366"
      const checks = Array.from({ length: 2 }, (_, j) => Array.from({ length: 11 }, (_, i) => ((i + j) % 2 ? "" : R(i * 91 - 1, h - 60 + j * 32, 91, 32, 0, p.check!))).join("")).join("")
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          P(sheet(-20, 1130, 1040, h - 1100, 3, 6), p.cloth!) + checks +
          S(stems, p.stem!, 15) + leaf(486, 330, -120, 34, p.stem!) + leaf(618, 366, 130, 12, p.stem!) + leaf(372, 372, -120, 60, p.stem!) + leaf(716, 420, 120, 26, p.stem!) +
          flower(500, 150, 112, 9, p.f3!, p.f2!, 3) + tulip(296, 196, 1.25, p.f1!) + tulip(712, 184, 1.3, p.f2!) + flower(166, 352, 84, 7, p.f2!, p.f1!, 8) + flower(842, 350, 88, 6, p.f1!, p.f3!, 14) +
          P(`M404 452Q500 432 596 452L590 520Q812 590 818 830Q822 1090 664 1196Q500 1226 336 1196Q178 1090 182 830Q188 590 410 520Z`, p.vase!) +
          S("M398 456Q500 436 602 456", p.band!, 26) +
          P(sheet(236, 594, 528, 528, 9, 9), p.band!) +
          plate(code, 240, 598, 520, p.ink!, "leaf", "leaf", p.ink) +
          S("M372 1158q22 -24 44 0t44 0t44 0t44 0t44 0t44 0", p.band!, 11) +
          (t.big ? line(w.big, 500, t.small ? 1316 : 1350, { voice: "soft", size: t.small ? 76 : 88, fat: 0.11, fill: p.word!, max: 880 }) : "") +
          (t.small ? line(w.small, 500, t.big ? 1378 : 1336, { voice: "soft", size: t.big ? 33 : 56, fat: t.big ? 0.04 : 0.1, fill: p.word!, max: 860 }) : ""),
      }
    },
  },
  {
    id: "toast",
    name: "Toast",
    use: "Cafes, menus, breakfast deals",
    words: { big: "See the menu", small: "Made with butter" },
    looks: [
      { name: "Diner", p: { rim: "#2b62d9", plate: "#ffffff", ring: "#d5e2ff", crust: "#b8642a", crumb: "#ffe2a8", ink: "#3d1a07", butter: "#ffd02e", shine: "#fff2a8", word: "#ffffff" } },
      { name: "Jam", p: { rim: "#e23b4e", plate: "#fff6f0", ring: "#ffd0d0", crust: "#a4502a", crumb: "#ffe6bd", ink: "#4a1010", butter: "#ff7d94", shine: "#ffd3da", word: "#fff6f0" } },
      { name: "Matcha", p: { rim: "#c9e265", plate: "#fffef2", ring: "#e8f1b8", crust: "#8a5a2c", crumb: "#fbe8b9", ink: "#24330d", butter: "#ffd44d", shine: "#fff3b8", word: "#24330d" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const ring = t.big || t.small ? "" : Array.from({ length: 24 }, (_, i) => G(`rotate(${i * 15} 500 500)`, i % 2 ? C(500, 54, 13, p.word!) : E(500, 54, 11, 26, p.word!))).join("")
      const side = t.big || t.small ? flower(60, 500, 40, 6, p.word!, p.rim!, 2) + flower(940, 500, 40, 6, p.word!, p.rim!, 5) : ""
      const slice = (g: number) => `M${200 - g} ${300 - g * 0.6}C${180 - g} ${188 - g} ${340} ${150 - g} 500 ${158 - g}C660 ${150 - g} ${820 + g} ${188 - g} ${800 + g} ${300 - g * 0.6}C${796 + g} 352 ${772 + g} 366 ${770 + g} 392L${778 + g} ${786 + g * 0.6}Q${776 + g} ${826 + g} ${736 + g * 0.6} ${828 + g}L${264 - g * 0.6} ${828 + g}Q${224 - g} ${826 + g} ${222 - g} ${786 + g * 0.6}L${230 - g} 392C${228 - g} 366 ${204 - g} 352 ${200 - g} 300Z`
      return {
        w: 1000,
        h: 1000,
        body:
          P(wonky(500, 500, 496, 496, 5, 0.006, 13), p.rim!) + ring + side +
          C(500, 500, 402, p.plate!) + `<circle cx="500" cy="500" r="384" fill="none" stroke="${p.ring}" stroke-width="10"/>` +
          G("translate(500 500) scale(0.86) translate(-500 -492)", P(slice(34), p.crust!) + P(slice(0), p.crumb!) +
            plate(code, 226, 266, 548, p.ink!, "soft", "soft") +
            G("rotate(9 690 214)", R(610, 158, 150, 88, 18, p.butter!) + S("M632 180H700", p.shine!, 12))) +
          arc(w.big, 500, 500, 424, -90, { size: 50, fat: 0.24, track: 0.2, fill: p.word!, max: 1080 }) +
          arc(w.small, 500, 500, 424, 90, { size: t.big ? 40 : 50, fat: 0.22, track: 0.2, fill: p.word!, max: 1080, under: true }),
      }
    },
  },
  {
    id: "fish",
    name: "Big fish",
    use: "Portfolios, link pages, laptop stickers",
    words: { big: "Good catch", small: "" },
    looks: [
      { name: "Lagoon", p: { bg: "#9fe0d6", body: "#ff6f4e", fin: "#e04a2b", belly: "#fff6e3", ink: "#2c0f08", wave: "#5fc3b8", word: "#0f5a5c", spot: "#ffb09c", eye: "#fff" } },
      { name: "Goldfish bowl", p: { bg: "#1f49c4", body: "#ffb21e", fin: "#ff7a1a", belly: "#fffbea", ink: "#2b1a00", wave: "#4c74ea", word: "#ffd98a", spot: "#ffd98a", eye: "#fff" } },
      { name: "Sardine", p: { bg: "#f4d7e6", body: "#3a5fa8", fin: "#e84e7f", belly: "#ffffff", ink: "#12224a", wave: "#e9b3cf", word: "#12224a", spot: "#7f9fdb", eye: "#fff" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const h = 900 + (t.big ? 130 : 0) + (t.small ? 60 : 0)
      const wave = (y: number, x: number) => S(`M${x} ${y}q35 -36 70 0t70 0t70 0`, p.wave!, 13)
      const scales = [[990, 380], [1010, 460], [990, 540], [250, 640], [262, 560], [270, 300]].map(([x, y]) => S(`M${x} ${y}a30 30 0 0 1 0 60`, p.spot!, 11)).join("")
      return {
        w: 1300,
        h,
        body:
          R(0, 0, 1300, h, 0, p.bg!) + wave(90, 70) + wave(150, 960) + wave(820, 60) + wave(850, 900) + wave(60, 560) +
          P("M960 470C1060 400 1130 250 1236 236C1270 330 1180 420 1190 474C1180 540 1276 640 1232 726C1130 700 1060 560 960 480Z", p.fin!) +
          P("M420 190C500 40 760 30 840 180Z M520 760C560 890 720 890 760 750Z", p.fin!) +
          S("M560 92L590 170M650 76L660 160M740 96L730 170", p.body!, 11) +
          P(blob([[70, 480], [180, 280], [420, 150], [700, 128], [930, 240], [1070, 460], [930, 690], [700, 808], [420, 786], [180, 672]]), p.body!) + scales +
          P(wonky(640, 468, 336, 330, 12, 0.012, 12), p.belly!) +
          plate(code, 386, 214, 508, p.ink!, "dot", "circle") +
          C(206, 408, 52, p.eye!) + C(194, 412, 27, p.ink!) + C(184, 402, 9, "#fff") +
          S("M92 528Q130 580 190 562", p.ink!, 13) + E(240, 512, 30, 18, p.spot!) +
          C(52, 330, 20, p.wave!) + C(86, 262, 13, p.wave!) + C(44, 210, 9, p.wave!) +
          (t.big ? line(w.big, 650, h - (t.small ? 112 : 60), { size: 92, fat: 0.25, fill: p.word!, max: 1140, bounce: 0.2 }) : "") +
          (t.small ? line(w.small, 650, h - 48, { voice: "grot", size: 40, fill: p.word!, max: 1100 }) : ""),
      }
    },
  },
  {
    id: "matchbox",
    name: "Matchbox",
    use: "Bars, events, invites",
    words: { big: "Light it up", small: "One scan, all my links" },
    looks: [
      { name: "Safety red", p: { bg: "#f7e3b5", box: "#d93a26", label: "#fff3d6", ink: "#1f2a5c", stick: "#e9bd7c", head: "#1f2a5c", ray: "#ffc23c", word: "#1f2a5c", trim: "#1f2a5c" } },
      { name: "Hot pink", p: { bg: "#ffc21f", box: "#ef3f8f", label: "#fffaf0", ink: "#3a0a28", stick: "#fff0d0", head: "#c3202f", ray: "#ffd9ea", word: "#c01765", trim: "#3a0a28" } },
      { name: "Forest", p: { bg: "#ffb9a3", box: "#17614a", label: "#fdf6dc", ink: "#0d3428", stick: "#ffe3b0", head: "#e5432d", ray: "#c9e2a4", word: "#d23a22", trim: "#0d3428" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const top = 210
      const head = t.big ? 150 : 50
      const foot = t.small ? 96 : 50
      const boxH = head + 580 + foot + 60
      const h = top + boxH + 70
      const sticks = [250, 338, 430, 516, 604, 690, 764].map((x, i) => {
        const y = 64 + rnd(i + 2) * 78
        return G(`rotate(${f((rnd(i) - 0.5) * 9)} ${x} 300)`, R(x - 13, y, 26, 320, 4, p.stick!) + P(wonky(x, y, 27, 38, i, 0.05), p.head!))
      }).join("")
      const cy = top + 30 + head + 290
      const id = "mb"
      const rays = Array.from({ length: 20 }, (_, i) => `M500 ${cy}L${f(500 + Math.cos((i * 18 - 4) * (Math.PI / 180)) * 1200)} ${f(cy + Math.sin((i * 18 - 4) * (Math.PI / 180)) * 1200)}L${f(500 + Math.cos((i * 18 + 5) * (Math.PI / 180)) * 1200)} ${f(cy + Math.sin((i * 18 + 5) * (Math.PI / 180)) * 1200)}Z`).join("")
      return {
        w: 1000,
        h,
        body:
          `<clipPath id="${id}"><rect x="152" y="${top + 32}" width="696" height="${boxH - 64}" rx="8"/></clipPath>` +
          R(0, 0, 1000, h, 0, p.bg!) + R(168, 180, 664, 120, 0, p.trim!) + sticks +
          P(sheet(120, top, 760, boxH, 8, 6), p.box!) +
          (`<g clip-path="url(#${id})">${R(152, top + 32, 696, boxH - 64, 0, p.label!)}${P(rays, p.ray!)}</g>`) +
          (t.big ? line(w.big, 500, top + 132, { voice: "soft", size: 76, fat: 0.12, fill: p.word!, max: 620 }) : "") +
          P(sheet(216, cy - 284, 568, 568, 14, 7), p.trim!) + P(sheet(230, cy - 270, 540, 540, 17, 5), p.label!) +
          plate(code, 232, cy - 268, 536, p.ink!, "square", "soft", p.word) +
          (t.small ? line(w.small, 500, cy + 290 + 66, { size: 34, fat: 0.24, track: 0.24, fill: p.word!, max: 620 }) : ""),
      }
    },
  },
  {
    id: "pop",
    name: "Pop star",
    use: "Launches, offers, packaging stickers",
    words: { big: "Tap or scan", small: "" },
    looks: [
      { name: "Comic", p: { star: "#ffd21f", shade: "#101010", ring: "#ff3b6b", disc: "#ffffff", ink: "#101010", tag: "#2b5cff", word: "#ffffff" } },
      { name: "Lolly", p: { star: "#ff7ab8", shade: "#5a0f3c", ring: "#ffe15a", disc: "#fffdf4", ink: "#5a0f3c", tag: "#e5291f", word: "#fffdf4" } },
      { name: "Lagoon", p: { star: "#23c4b0", shade: "#0b2e4a", ring: "#ff8b3d", disc: "#fffef6", ink: "#0b2e4a", tag: "#0b2e4a", word: "#ffe67a" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const h = 1040 + (t.big ? 40 : 0)
      const star = (cx: number, cy: number) => {
        const pts = Array.from({ length: 28 }, (_, i): Pt => {
          const a = (i / 28) * Math.PI * 2 - Math.PI / 2
          const r = i % 2 ? 410 : 472 + rnd(i) * 22
          return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
        })
        return `M${pts.map((q) => `${f(q[0])} ${f(q[1])}`).join("L")}Z`
      }
      const tw = Math.max(320, Math.min(860, widthOf(w.big, { voice: "soft", size: 84, fat: 0.12, fill: "", max: 760 }) + 120))
      const sw = Math.max(200, Math.min(700, widthOf(w.small, { size: 34, fill: "", max: 600 }) + 90))
      return {
        w: 1040,
        h,
        body:
          P(star(534, 536), p.shade!, `stroke="${p.shade}" stroke-width="16" stroke-linejoin="round"`) + P(star(508, 506), p.star!, `stroke="${p.star}" stroke-width="16" stroke-linejoin="round"`) +
          C(508, 506, 392, p.ring!) + C(508, 506, 366, p.disc!) +
          plate(code, 218, 216, 580, p.ink!, "dot", "circle", p.ink) +
          (t.small ? G("rotate(-5 508 120)", R(508 - sw / 2 + 8, 84, sw, 78, 39, p.shade!) + R(508 - sw / 2, 76, sw, 78, 39, p.disc!, `stroke="${p.shade}" stroke-width="8"`) + line(w.small, 508, 132, { size: 34, fat: 0.22, fill: p.ink!, max: 600 })) : "") +
          (t.big ? G("rotate(-4 508 930)", P(sheet(508 - tw / 2 + 14, 862, tw, 150, 3, 6), p.shade!) + P(sheet(508 - tw / 2, 848, tw, 150, 3, 6), p.tag!) + line(w.big, 508, 952, { voice: "soft", size: 84, fat: 0.12, fill: p.word!, max: 760 })) : ""),
      }
    },
  },
  {
    id: "cutouts",
    name: "Paper cut-outs",
    use: "Posters, exhibitions, art fairs",
    words: { big: "Look closer", small: "" },
    looks: [
      { name: "Gallery", p: { bg: "#fff3dc", a: "#1f4fd8", b: "#f0452f", c: "#ffb81f", d: "#13845b", e: "#ff9fc4", sheet: "#ffffff", ink: "#131a3a", word: "#131a3a" } },
      { name: "Fruit bowl", p: { bg: "#ff8a5c", a: "#fff0c9", b: "#8c1f4f", c: "#ffd23e", d: "#2f7d4f", e: "#ffc1d6", sheet: "#fffaf0", ink: "#4c0f2b", word: "#4c0f2b" } },
      { name: "Pool", p: { bg: "#1673c7", a: "#ffde59", b: "#ff7096", c: "#ffffff", d: "#0b3f80", e: "#8fe3e0", sheet: "#ffffff", ink: "#0a2c59", word: "#ffffff" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const y = t.big ? 210 : 0
      const h = y + 1000 + (t.small ? 90 : 0)
      const seaweed = (x: number, b: number, turn: number, fill: string, s = 1) =>
        G(`translate(${x} ${b}) rotate(${turn}) scale(${s})`, P("M-14 0C-30 -60 -90 -40 -104 -92C-70 -84 -40 -96 -26 -112C-44 -160 -100 -148 -108 -204C-66 -184 -34 -200 -20 -218C-26 -262 -64 -272 -56 -322C-20 -304 -6 -290 2 -262C14 -300 38 -310 66 -318C66 -270 34 -256 24 -216C44 -196 76 -196 106 -210C96 -156 46 -156 26 -110C46 -92 76 -90 104 -100C90 -44 34 -56 14 0Z", fill))
      return {
        w: 1000,
        h,
        body:
          R(0, 0, 1000, h, 0, p.bg!) +
          P(blob([[-40, y + (y ? 16 : -30)], [260, y + (y ? 22 : -20)], [300, y + 190], [150, y + 330], [-40, y + 300]]), y ? p.e! : p.a!) +
          P(blob([[1040, y + 560], [860, y + 600], [760, y + 800], [830, y + 1010], [1040, y + 1030]]), p.b!) +
          P(blob([[700, y + 20], [860, y - 10], [1040, y + 60], [1030, y + 330], [900, y + 260]]), p.c!) +
          P(blob([[-30, y + 700], [120, y + 720], [250, y + 880], [180, y + 1040], [-30, y + 1040]]), p.d!) +
          seaweed(118, y + 610, -8, p.b!, 0.98) + seaweed(900, y + 560, 10, p.a!, 0.92) + seaweed(520, y + 1030, 86, p.e!, 0.8) + seaweed(470, y - 22, 178, p.d!, 0.62) +
          P(wonky(818, y + 126, 48, 46, 6, 0.08), p.b!) + P(wonky(112, y + 900, 50, 54, 2, 0.08), p.c!) + P(wonky(906, y + 880, 40, 46, 21, 0.1), p.sheet!) +
          P(sheet(186, y + 186, 628, 628, 23, 16), p.sheet!) +
          plate(code, 206, y + 206, 588, p.ink!, "cut", "square") +
          (t.big ? line(w.big, 500, 166, { voice: "grot", size: 120, fat: 0.07, fill: p.word!, max: 900 }) : "") +
          (t.small ? R(0, h - 90, 1000, 90, 0, p.bg!) + line(w.small, 500, h - 32, { voice: "grot", size: 36, fill: p.word!, max: 900 }) : ""),
      }
    },
  },
  {
    id: "snail",
    name: "Snail mail",
    use: "Parcels, newsletters, letters",
    words: { big: "Take your time", small: "Scan when you're ready" },
    looks: [
      { name: "Garden path", p: { bg: "#cfe8a5", shell: "#e2562f", eyes: "#b93c18", swirl: "#ffb03a", face: "#fff8e4", body: "#f4c89a", ink: "#331408", cheek: "#ef8f6d", ground: "#3d7a40", word: "#1f4a24", low: "#fff8e4" } },
      { name: "Lilac", p: { bg: "#d9c8ff", shell: "#4527a8", eyes: "#4527a8", swirl: "#ff8fbf", face: "#fffdf8", body: "#ffd9a8", ink: "#1f0f57", cheek: "#ff8fbf", ground: "#ffd23e", word: "#2f1685", low: "#2f1685" } },
      { name: "After rain", p: { bg: "#2a5d8f", shell: "#ffd23e", eyes: "#10314f", swirl: "#ff7a45", face: "#fffef4", body: "#bfe8df", ink: "#10314f", cheek: "#ff9f8a", ground: "#17416a", word: "#ffeeb0", low: "#ffeeb0" } },
    ],
    draw(code, w, p) {
      const t = has(w)
      const cx = 930
      const cy = 470
      const petals = Array.from({ length: 16 }, (_, i) => G(`rotate(${f(i * 22.5)} ${cx} ${cy})`, S(`M${cx - 40} ${cy - 396}q44 26 82 0`, p.swirl!, 15))).join("")
      return {
        w: 1450,
        h: 1010,
        body:
          R(0, 0, 1450, 1010, 0, p.bg!) + P("M-10 900Q360 860 760 894T1460 880V1020H-10Z", p.ground!) +
          Array.from({ length: t.small ? 0 : 7 }, (_, i) => S(`M${70 + i * 212} ${970 + (i % 2) * 14}l-10 -34m10 34l12 -30`, p.bg!, 9)).join("") +
          // Body: a tail to the right, a neck rising to the head on the left.
          P("M1410 908C1290 800 1180 800 900 800C680 800 560 800 516 690C486 610 500 560 470 520C430 470 330 480 306 560C280 660 330 780 420 850C500 908 700 916 900 914Z", p.body!) +
          S("M372 520C350 440 330 410 304 372M428 514C436 440 446 410 456 376", p.body!, 24) + C(300, 356, 36, "#fff") + C(458, 358, 36, "#fff") + C(294, 358, 18, p.ink!) + C(452, 360, 18, p.ink!) +
          S("M340 640Q372 676 414 648", p.ink!, 12) + E(326, 600, 26, 17, p.cheek!) + E(438, 604, 26, 17, p.cheek!) +
          P(wonky(cx, cy, 438, 432, 4, 0.012, 12), p.shell!) + petals + P(wonky(cx, cy, 356, 352, 9, 0.014, 12), p.face!) +
          plate(code, cx - 256, cy - 256, 512, p.ink!, "soft", "circle", p.eyes) +
          (t.big ? w.big.trim().split(/\s+/).length > 1
            ? twoLines(w.big).map((row, i) => line(row, 60, 122 + i * 104, { voice: "soft", size: Math.min(72, ...twoLines(w.big).map((x) => (72 * 430) / widthOf(x, { voice: "soft", size: 72, fat: 0.12, fill: "" }))), fat: 0.12, fill: p.word!, max: 500, anchor: "start" })).join("")
            : line(w.big, 60, 150, { voice: "soft", size: 84, fat: 0.12, fill: p.word!, max: 480, anchor: "start" }) : "") +
          (t.small ? line(w.small, 725, 978, { voice: "grot", size: 44, fill: p.low!, max: 1300 }) : ""),
      }
    },
  },
]

export const PLAIN_LOOKS = [
  { name: "Black", p: { ink: "#160c10" } },
  { name: "Red", p: { ink: "#c61f36" } },
  { name: "Blue", p: { ink: "#2148d9" } },
] satisfies Look[]

/** The basic code, black on white, with an optional line under it. Always offered next to the designs. */
export const PLAIN: Template = {
  id: "plain",
  name: "Plain",
  use: "Invoices, forms, anywhere it has to be quiet",
  words: { big: "", small: "" },
  looks: PLAIN_LOOKS as unknown as Template["looks"],
  draw(code, w, p) {
    const t = has(w)
    const h = 1000 + (t.big ? 90 : 0) + (t.small ? 60 : 0)
    const pad = 4000 / (code.n + 8)
    return {
      w: 1000,
      h,
      body:
        R(0, 0, 1000, h, 0, "#ffffff") + drawCode(code, pad, pad, 1000 - pad * 2, { dark: p.ink! }) +
        (t.big ? line(w.big, 500, 1024, { voice: "grot", size: 64, fill: p.ink!, max: 880 }) : "") +
        (t.small ? line(w.small, 500, t.big ? 1092 : 1010, { voice: "grot", size: 34, fill: p.ink!, max: 880 }) : ""),
    }
  },
}
export const ALL = [PLAIN, ...TEMPLATES]

/** A finished design as one SVG file. */
export function render(t: Template, code: Code, words: Words, look = 0): { svg: string; w: number; h: number } {
  const { w, h, body } = t.draw(code, words, (t.looks[look] ?? t.looks[0]).p)
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>` }
}
