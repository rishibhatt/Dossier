// Personal proof-of-work posts: brand guideline boards and mockups for Dossier and Links, posted from the owner's own profile.
// Run from the repo root: node docs/social/personal/2026-12-brand-guidelines/build.mjs  (needs Google Chrome + internet for fonts)
// Each board is a set of 1200x750 panels. X gets one grid image per board, LinkedIn gets the same panels as a 4:5 PDF carousel.
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, "../../../..")
const SRC = join(HERE, "html")
const OUT_X = join(HERE, "out/x")
const OUT_LI = join(HERE, "out/linkedin")
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for (const d of [SRC, OUT_X, OUT_LI]) mkdirSync(d, { recursive: true })

// Dossier tokens: docs/brand/BRAND_DIRECTION.md. Links tokens: src/styles/links-site.css.
const INK = "#0b0b0c", SOFT = "#f3f3f4", LINE = "#e3e3e6", INK2 = "#5c5c62"
const COBALT = "#2148d9", PINK = "#ffb7da", SUN = "#ffd84a", FOREST = "#14432f", MIST = "#c3cde0"
const RED = "#e8344a", RED_DEEP = "#c61f36", LK_INK = "#160c10", BLUSH = "#f8dfe5", LK_MIST = "#f4f2f3"
const look = (f) => `file://${ROOT}/public/looks/${f}.webp`

const D_LANES = ["M3.5 3.5H15.5a12.5 12.5 0 0 1 0 25H3.5", "M3.5 10H15.5a6 6 0 0 1 0 12H3.5", "M3.5 16H15.5"]
const L_LANES = ["M3.5 3.5V16a14 14 0 0 0 14 14h11", "M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11", "M16.5 3.5V16a1 1 0 0 0 1 1h11"]
const svgMark = (lanes, color, size, sw = 4.2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 32 32" style="overflow:visible;flex:none"><g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round">${lanes.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`
const dWord = (c, h) => `<span style="display:inline-flex;align-items:center;gap:${h * 0.27}px;color:${c}">${svgMark(D_LANES, c, h)}<span style="font:700 ${h * 1.03}px/1 'Funnel Display';letter-spacing:-0.055em">dossier</span></span>`
const lWord = (c, h, m = c) => `<span style="display:inline-flex;align-items:center;gap:${h * 0.25}px;color:${c}">${svgMark(L_LANES, m, h)}<span style="font:600 ${h * 1.05}px/1 'Fraunces';letter-spacing:-0.04em">links</span></span>`

// Links sky: the site's SVG-noise clouds and grain (.lk-sky), as inline SVG so headless Chrome paints the filters.
const sky = (inner) => `<div style="position:absolute;inset:0;background:${RED};overflow:hidden">
  <svg width="1600" height="700" style="position:absolute;left:-200px;bottom:-60px;-webkit-mask:linear-gradient(transparent,#000 55%)"><filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0018 0.0042" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.4 0 0 0 -1.55"/><feGaussianBlur stdDeviation="5"/></filter><rect width="100%" height="100%" filter="url(#c)"/></svg>
  <svg width="100%" height="100%" style="position:absolute;inset:0;mix-blend-mode:overlay;opacity:.22"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>${inner}</div>`

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;600;700&family=Funnel+Sans:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400;12..96,75..100,600;12..96,75..100,800&family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=block" rel="stylesheet">`
const page = (w, h, body, bg = INK) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}
<style>*{box-sizing:border-box;margin:0}html,body{width:${w}px;height:${h}px;overflow:hidden}body{background:${bg};font-family:'Funnel Sans';-webkit-font-smoothing:antialiased}
.p{position:relative;width:1200px;height:750px;overflow:hidden;background:#fff;color:${INK}}
.meta{position:absolute;left:44px;right:44px;top:30px;display:flex;justify-content:space-between;font:500 12px 'Funnel Sans';color:${INK2}}
.foot{position:absolute;left:44px;right:44px;bottom:30px;display:flex;justify-content:space-between;align-items:center;font:500 12px 'Funnel Sans';color:${INK2};border-top:1px solid ${LINE};padding-top:12px}
.h{font:500 34px/1.05 'Funnel Display';letter-spacing:-0.03em}.t{font:400 14px/1.6 'Funnel Sans';color:#3b3b40}
.mono{font-family:'JetBrains Mono';font-size:12px}
.lk .h{font:600 34px/1 'Bricolage Grotesque';font-stretch:86%;letter-spacing:-0.02em}.lk .t{font-family:Inter;color:#4a3a40}.lk .meta,.lk .foot{font-family:Inter;color:#7a6870}</style></head><body>${body}</body></html>`

// Panel chrome, like a guidelines spread: path top left, system version centre, date right, a rule and label at the foot.
const panel = (brand, section, foot, inner, cls = "") => `<div class="p ${cls}">${inner}
  <div class="meta"><span>${brand} / Brand guidelines / ${section}</span><span>Identity system v1.0</span><span>December 2026</span></div>
  <div class="foot"><span>${foot}</span><span>${brand}</span></div></div>`
const textCol = (title, body) => `<div style="position:absolute;left:44px;top:96px;width:330px"><div class="h">${title}</div><div class="t" style="margin-top:18px">${body}</div></div>`
const phone = (inner, w, extra = "") => `<div style="width:${w}px;aspect-ratio:9/19.5;border-radius:${w * 0.14}px;border:${w * 0.035}px solid ${INK};overflow:hidden;background:#fff;box-shadow:0 24px 50px rgba(0,0,0,.18);flex:none;position:relative;${extra}">${inner}</div>`
const shot = (f) => `<img src="${look(f)}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block">`
const pill = (t, bg, fg, h = 44, extra = "") => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:10px;height:${h}px;padding:0 ${h * 0.5}px;border-radius:999px;background:${bg};color:${fg};font:600 ${h * 0.34}px 'Funnel Sans';white-space:nowrap;${extra}">${t}</span>`

// 32-unit construction grid with the lanes on top, used by both mark panels and the family post.
const grid = (lanes, color, size) => {
  const lines = [0, 3.5, 10, 16, 22, 28.5, 32].map((v) => `<line x1="${v}" y1="0" x2="${v}" y2="32"/><line x1="0" y1="${v}" x2="32" y2="${v}"/>`).join("")
  return `<svg width="${size}" height="${size}" viewBox="-1 -1 34 34" style="overflow:visible">
    <rect x="0" y="0" width="32" height="32" fill="none" stroke="#d0d0d6" stroke-width=".06"/>
    <g stroke="#e2e2e6" stroke-width=".05">${lines}</g>
    <g fill="none" stroke="${color}" stroke-width="4.2" stroke-linecap="round" opacity=".92">${lanes.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g fill="none" stroke="#ff2d55" stroke-width=".07" stroke-dasharray=".3 .25">${lanes.map((d) => `<path d="${d}"/>`).join("")}</g>
  </svg>`.replace(/\s+</g, "<")
}

/* ------------------------------------------------------------------ Dossier: guidelines */
const dossierGuide = [
  // 1. Cover: cobalt stage, the mark huge and cropped, the wordmark small.
  `<div class="p" style="background:${COBALT};color:#fff">
    <div style="position:absolute;right:-170px;top:-60px;opacity:.16">${svgMark(D_LANES, "#fff", 720)}</div>
    <div style="position:absolute;left:44px;top:34px;font:500 13px 'Funnel Sans';opacity:.8">Identity system v1.0</div>
    <div style="position:absolute;right:44px;top:30px">${dWord("#fff", 28)}</div>
    <div style="position:absolute;left:40px;bottom:46px;font:500 150px/.86 'Funnel Display';letter-spacing:-0.055em">Brand<br>guidelines</div>
    <div style="position:absolute;right:44px;bottom:52px;font:500 14px 'Funnel Sans'">Portfolio sites from your resume &nbsp;&rarr;</div></div>`,

  // 2. Primary logo, four grounds.
  panel("Dossier", "Logo", "Logo design", `${textCol("Primary logo", "Three lanes that run right and bend back into a D: a stack of pages read as one letter. The word is set lowercase in Funnel Display 700 with tight tracking, so mark and word share one stroke weight at text size. On a coloured stage it takes the stage's text colour and nothing else.")}
    <div style="position:absolute;left:430px;top:96px;right:44px;bottom:84px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
      ${[[COBALT, "#fff"], [INK, "#fff"], ["#fff", INK, `inset 0 0 0 1px ${LINE}`], [PINK, INK]].map(([b, c, s]) => `<div style="background:${b};box-shadow:${s || "none"};display:grid;place-items:center">${dWord(c, 46)}</div>`).join("")}
    </div>`),

  // 3. Mark construction.
  panel("Dossier", "Mark", "Grid construction", `${textCol("Icon system", "Drawn on a 32 unit grid with one 4.2 unit round stroke. The lanes sit at 3.5, 10 and 16, and the arcs share a centre, so the gaps stay even when the mark shrinks to a 16px tab icon. One path array in code feeds the site logo, favicons, share cards, emails and the badge on every portfolio.")}
    <div style="position:absolute;left:470px;top:92px">${grid(D_LANES, INK, 420)}</div>
    <div style="position:absolute;right:60px;top:110px;display:flex;flex-direction:column;align-items:center;gap:30px">
      ${[64, 40, 24, 16].map((s) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${svgMark(D_LANES, INK, s)}<span class="mono" style="color:${INK2}">${s}px</span></div>`).join("")}
    </div>
    <div style="position:absolute;left:44px;bottom:80px;display:flex;gap:28px;font:500 13px 'Funnel Sans';color:${INK}"><span>Clear space: 1 lane</span><span>Stroke: 4.2 / 32</span><span>Minimum: 16px</span></div>`),

  // 4. Typography.
  panel("Dossier", "Typography", "Type scale", `<div style="position:absolute;left:44px;top:96px;width:620px">
      <div class="h">Typography</div>
      <div style="margin-top:12px;font:600 108px/1 'Funnel Display';letter-spacing:-0.045em">Funnel Display</div>
      <div class="t" style="margin-top:14px;max-width:560px">Display at 600 with -0.045em tracking for headings, Funnel Sans for everything you read. Both are free on Google Fonts. Nothing on the site is smaller than 15px.</div>
      <div style="margin-top:28px;display:grid;grid-template-columns:auto auto;gap:10px 40px;align-items:baseline">
        ${[["Hero", 46, "52 to 104px"], ["Section", 32, "38 to 76px"], ["Card", 22, "24px"], ["Body", 17, "17px"]].map(([n, s, v]) => `<div style="font:600 ${s}px/1 'Funnel Display';letter-spacing:-0.035em">${n}</div><div class="mono" style="color:${INK2}">${v}</div>`).join("")}
      </div></div>
    <div style="position:absolute;left:720px;top:96px;bottom:84px;right:44px;display:grid;grid-template-columns:1fr 1fr;border-left:1px solid ${LINE}">
      ${[["Display 600", "'Funnel Display'", 600], ["Sans 400", "'Funnel Sans'", 400]].map(([n, f, w]) => `<div style="position:relative;border-right:1px solid ${LINE};padding:0 14px"><span style="font:500 12px 'Funnel Sans';color:${INK2}">${n}</span>
        <div style="position:absolute;left:4px;bottom:-14px;font:${w} 240px/1 ${f};letter-spacing:-0.06em">a</div></div>`).join("")}
    </div>`),

  // 5. Colour.
  panel("Dossier", "Colour", "Colour palette", `${textCol("Colour", "The interface is ink, white and one grey. Every other colour comes from the portfolio looks, and a stage colour fills a whole section or nothing: no tints, no gradients, no coloured text on white. Orange was tried and dropped.")}
    <div style="position:absolute;left:430px;top:96px;right:44px;bottom:84px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px">
      ${[["Ink", INK, "#fff"], ["Soft", SOFT, INK], ["Cobalt", COBALT, "#fff"], ["Pink", PINK, INK], ["Sun", SUN, INK]].map(([n, h, c], i) => `<div style="display:flex;flex-direction:column">
        <div style="flex:1;background:${h};color:${c};padding:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)"><span class="mono">${h.toUpperCase()}</span></div>
        <div style="height:46px;background:${[FOREST, "#fff", MIST, INK2, LINE][i]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)"></div>
        <div style="margin-top:10px;font:600 13px 'Funnel Sans'">${n}</div><div style="font:400 12px 'Funnel Sans';color:${INK2}">${i < 2 ? "Interface" : "Stage"}</div></div>`).join("")}
    </div>`),

  // 6. Buttons and motion: the press spec drawn as a curve.
  panel("Dossier", "Components", "Buttons and motion", `${textCol("Buttons", "One pill. 60px for the main action, 44px for the rest, one filled button per screen. The words say the result. On press it shrinks to 95.5% in 80ms and springs back in 350ms on a CSS linear() spring, with an 8ms buzz on Android.")}
    <div style="position:absolute;left:430px;top:110px;display:flex;flex-direction:column;gap:22px;align-items:flex-start">
      ${pill(`Upload my resume <span style="display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:${PINK};color:${INK};font-size:20px">&uarr;</span>`, INK, "#fff", 60, "padding:0 8px 0 28px")}
      <div style="display:flex;gap:12px">${pill("Use this look", "#fff", INK, 44, `box-shadow:inset 0 0 0 1.5px ${INK}`)}${pill("Publish", "#fff", INK, 44, `box-shadow:inset 0 0 0 1.5px ${INK}`)}</div>
      <div style="display:flex;gap:12px;align-items:center;margin-top:6px">${["Rest", "Pressed"].map((s, i) => `<div style="text-align:center">${pill("Publish", INK, "#fff", 44, i ? "transform:scale(.955)" : "")}<div class="mono" style="margin-top:8px;color:${INK2}">${s}${i ? " 95.5%" : ""}</div></div>`).join("")}</div>
    </div>
    <svg width="300" height="230" viewBox="0 0 300 230" style="position:absolute;right:50px;top:110px">
      <g stroke="${LINE}" stroke-width="1"><line x1="20" y1="40" x2="290" y2="40"/><line x1="20" y1="170" x2="290" y2="170"/><line x1="20" y1="10" x2="20" y2="200"/></g>
      <path d="M20 40 L52 170 C 90 170, 100 20, 140 28 S 190 52, 220 38 S 260 42, 290 40" fill="none" stroke="${COBALT}" stroke-width="3" stroke-linecap="round"/>
      <g font-family="JetBrains Mono" font-size="11" fill="${INK2}"><text x="26" y="32">100%</text><text x="26" y="188">95.5%</text><text x="44" y="218">80ms</text><text x="200" y="218">+350ms spring</text></g>
    </svg>`),
]

/* ------------------------------------------------------------------ Dossier: in use */
const browser = (url, inner, extra = "") => `<div style="border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.18);${extra}">
  <div style="height:38px;background:#ececef;display:flex;align-items:center;gap:7px;padding:0 14px">${["#ff5f57", "#febc2e", "#28c840"].map((c) => `<i style="width:11px;height:11px;border-radius:50%;background:${c}"></i>`).join("")}
  <div style="margin-left:18px;flex:1;max-width:360px;height:24px;border-radius:8px;background:#fff;font:500 12px/24px 'Funnel Sans';color:${INK2};padding:0 12px">${url}</div></div>${inner}</div>`
const dossierUse = [
  // 1. Website hero.
  `<div class="p" style="background:${SOFT}">
    <div style="position:absolute;left:60px;right:60px;top:48px">${browser("dossier-cv.com", `<div style="position:relative;height:600px;background:${COBALT};color:#fff;padding:22px 34px;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center">${dWord("#fff", 24)}<div style="display:flex;gap:26px;font:500 14px 'Funnel Sans'"><span>Looks</span><span>Resume</span><span>Links</span><span>Pricing</span></div>${pill("Upload my resume", "#fff", INK, 40)}</div>
      <div style="margin-top:80px;font:600 64px/.92 'Funnel Display';letter-spacing:-0.05em">Turn your resume<br>into a website.</div>
      <div style="margin-top:22px;font:400 18px/1.4 'Funnel Sans';max-width:420px;opacity:.9">Upload one PDF, see your own words in every look, share a link.</div>
      <div style="margin-top:28px">${pill(`Upload my resume <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:${PINK};color:${INK}">&uarr;</span>`, "#fff", INK, 56, "padding:0 8px 0 26px")}</div>
      <div style="position:absolute;right:60px;top:110px;display:flex;gap:18px">${phone(shot("true-north-phone"), 190, "transform:rotate(-4deg)")}${phone(shot("sugar-rush-phone"), 190, "transform:translateY(60px) rotate(3deg)")}</div>
    </div>`)}</div>
    <div style="position:absolute;left:60px;bottom:14px;font:500 12px 'Funnel Sans';color:${INK2}">Website / hero</div></div>`,

  // 2. A customer's site on a phone with the badge, and its link preview.
  `<div class="p" style="background:${PINK}">
    <div style="position:absolute;left:110px;top:60px">${phone(`${shot("big-noise-phone")}<div style="position:absolute;left:50%;bottom:26px;transform:translateX(-50%)">${pill(`${svgMark(D_LANES, "#fff", 14)} Made with dossier`, INK, "#fff", 34)}</div>`, 300)}</div>
    <div style="position:absolute;left:520px;top:120px;width:560px;display:flex;flex-direction:column;gap:14px;align-items:flex-start">
      <div style="background:#fff;border-radius:22px 22px 22px 6px;padding:14px 18px;font:400 17px 'Funnel Sans';color:${INK}">Here's my portfolio, made it this weekend</div>
      <div style="background:#fff;border-radius:22px 22px 22px 6px;overflow:hidden;width:440px">
        <div style="height:230px;background:${INK};color:#fff;padding:26px;position:relative">${dWord("#fff", 22)}
          <div style="position:absolute;left:26px;bottom:24px;font:600 44px/.95 'Funnel Display';letter-spacing:-0.045em">Arjun Mehta<br><span style="opacity:.6">Motion Designer</span></div></div>
        <div style="padding:14px 18px"><div style="font:600 15px 'Funnel Sans';color:${INK}">Arjun Mehta, Motion Designer</div><div style="font:400 13px 'Funnel Sans';color:${INK2};margin-top:3px">dossier-cv.com/u/arjun</div></div></div>
      <div style="font:500 12px 'Funnel Sans';color:#5a2a40">Arjun is a sample person.</div>
    </div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px 'Funnel Sans';color:#5a2a40">Portfolio badge + share card</div></div>`,

  // 3. Email.
  `<div class="p" style="background:${SUN}">
    <div style="position:absolute;left:160px;right:160px;top:90px;bottom:150px;background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.12);overflow:hidden">
      <div style="padding:20px 30px;border-bottom:1px solid ${LINE};display:flex;justify-content:space-between;font:500 13px 'Funnel Sans';color:${INK2}"><span><b style="color:${INK}">Dossier</b> &nbsp;hello@dossier-cv.com</span><span>9:41</span></div>
      <div style="padding:44px 70px">${dWord(INK, 30)}
        <div style="margin-top:44px;font:600 50px/1 'Funnel Display';letter-spacing:-0.045em">Your site is live.</div>
        <div style="margin-top:16px;font:400 17px/1.55 'Funnel Sans';color:#3b3b40;max-width:520px">Anyone with the link can see it now. Put it in your LinkedIn Featured section and the website field of the next form you fill.</div>
        <div style="margin-top:28px;display:flex;gap:12px">${pill("Open my site", INK, "#fff", 52)}${pill("dossier-cv.com/u/arjun", SOFT, INK, 52)}</div>
      </div></div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px 'Funnel Sans';color:#5b4a00">Lifecycle email</div></div>`,

  // 4. Small sizes: tabs, app icons, avatar.
  `<div class="p" style="background:${INK};color:#fff">
    <div style="position:absolute;left:60px;right:60px;top:70px;height:46px;background:#2a2a2e;border-radius:12px 12px 0 0;display:flex;align-items:flex-end;padding:0 10px;gap:4px">
      ${[["Dossier · Studio", 1], ["Arjun Mehta, Motion", 1], ["Inbox", 0]].map(([t, on], i) => `<div style="height:38px;width:250px;border-radius:10px 10px 0 0;background:${i === 0 ? "#fff" : "#3a3a3f"};color:${i === 0 ? INK : "#ddd"};display:flex;align-items:center;gap:10px;padding:0 14px;font:500 13px 'Funnel Sans'">${on ? svgMark(D_LANES, i === 0 ? INK : "#fff", 14) : `<i style="width:14px;height:14px;border-radius:3px;background:#888"></i>`}${t}</div>`).join("")}
    </div>
    <div style="position:absolute;left:60px;right:60px;top:116px;height:8px;background:#fff"></div>
    <div style="position:absolute;left:60px;right:60px;top:200px;display:flex;justify-content:space-around;align-items:flex-end">
      ${[[180, INK, "#fff", 40, "1px solid #333", "app icon"], [180, "#fff", INK, 40, "", "app icon, light"], [120, COBALT, "#fff", 28, "", "on stage"], [80, PINK, INK, 18, "", "small"]].map(([s, b, c, r, br, n]) => `<div style="text-align:center"><div style="width:${s}px;height:${s}px;border-radius:${r}px;background:${b};border:${br || "none"};display:grid;place-items:center">${svgMark(D_LANES, c, s * 0.5)}</div><div class="mono" style="margin-top:12px;color:#9a9aa2">${n}</div></div>`).join("")}
      <div style="text-align:center"><div style="width:140px;height:140px;border-radius:50%;background:#fff;display:grid;place-items:center">${svgMark(D_LANES, INK, 70)}</div><div class="mono" style="margin-top:12px;color:#9a9aa2">avatar</div></div>
    </div>
    <div style="position:absolute;left:60px;bottom:52px;font:400 15px/1.5 'Funnel Sans';color:#b8b8be;max-width:640px">At 14px the three lanes still read as three. That size decided the stroke weight, not the hero.</div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px 'Funnel Sans';color:#77777e">Favicon, app icon, profile</div></div>`,
]

/* ------------------------------------------------------------------ Links: guidelines */
const LK = "lk"
const lkPill = (t, bg, fg, h = 50, extra = "") => `<span style="display:flex;align-items:center;justify-content:center;height:${h}px;padding:0 ${h * 0.5}px;border-radius:999px;background:${bg};color:${fg};font:600 ${h * 0.32}px Inter;white-space:nowrap;${extra}">${t}</span>`
const linksGuide = [
  `<div class="p">${sky(`
    <div style="position:absolute;left:44px;top:34px;font:500 13px Inter;color:#fff;opacity:.85">Identity system v1.0</div>
    <div style="position:absolute;right:44px;top:28px">${lWord("#fff", 30)}</div>
    <div style="position:absolute;left:40px;bottom:44px;color:#fff;font:800 168px/.84 'Bricolage Grotesque';font-stretch:80%;letter-spacing:-0.035em">Brand<br>guidelines</div>
    <div style="position:absolute;right:44px;bottom:52px;font:500 14px Inter;color:#fff">One link for all your work &nbsp;&rarr;</div>`)}</div>`,

  panel("Links", "Logo", "Logo design", `${textCol("Primary logo", "Links is the link-in-bio product inside Dossier, so it gets its own face. The mark is three lanes that run down and turn right together: an l drawn as three link rows heading somewhere. The word is Fraunces 600, a soft serif that feels like a creator's page rather than a SaaS dashboard.")}
    <div style="position:absolute;left:430px;top:96px;right:44px;bottom:84px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div style="position:relative">${sky(`<div style="position:absolute;inset:0;display:grid;place-items:center">${lWord("#fff", 50)}</div>`)}</div>
      ${[[LK_INK, "#fff", RED], ["#fff", LK_INK, RED, `inset 0 0 0 1px ${LINE}`], [BLUSH, LK_INK, RED_DEEP]].map(([b, c, m, s]) => `<div style="background:${b};box-shadow:${s || "none"};display:grid;place-items:center">${lWord(c, 50, m)}</div>`).join("")}
    </div>`, LK),

  panel("Links", "Mark", "Grid construction", `${textCol("A sibling mark", "Same 32 unit grid and 4.2 stroke as the Dossier D, with the lanes turned ninety degrees. The two marks are drawn from the same rule so they sit together in a footer without either looking borrowed. The ghost behind is the Dossier mark on the same grid.")}
    <div style="position:absolute;left:470px;top:92px">${grid(L_LANES, RED, 420)}</div>
    <div style="position:absolute;left:470px;top:92px;opacity:.07;pointer-events:none"><svg width="420" height="420" viewBox="-1 -1 34 34"><g fill="none" stroke="${LK_INK}" stroke-width="4.2" stroke-linecap="round">${D_LANES.map((d) => `<path d="${d}"/>`).join("")}</g></svg></div>
    <div style="position:absolute;right:60px;top:110px;display:flex;flex-direction:column;align-items:center;gap:30px">
      ${[64, 40, 24, 16].map((s) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${svgMark(L_LANES, RED, s)}<span class="mono" style="color:#7a6870">${s}px</span></div>`).join("")}
    </div>
    <div style="position:absolute;left:44px;bottom:80px;display:flex;gap:28px;font:500 13px Inter;color:${LK_INK}"><span>Clear space: 1 lane</span><span>Stroke: 4.2 / 32</span><span>Mark in red, always</span></div>`, LK),

  panel("Links", "Typography", "Type scale", `<div style="position:absolute;left:44px;top:96px;width:640px">
      <div class="h">Typography</div>
      <div style="margin-top:10px;font:800 118px/.95 'Bricolage Grotesque';font-stretch:86%;letter-spacing:-0.03em;color:${RED}">Bricolage</div>
      <div class="t" style="margin-top:14px;max-width:560px">Bricolage Grotesque at 800, squeezed to 86% width, for headlines that feel loud on a poster. Fraunces only for the logotype. Inter for buttons and body, because link labels have to read at a glance on a phone.</div>
      <div style="margin-top:26px;display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:baseline;gap:20px"><span style="font:800 40px/1 'Bricolage Grotesque';font-stretch:86%">All your work, one link</span><span class="mono" style="color:#7a6870">Display 800 / wdth 86</span></div>
        <div style="display:flex;align-items:baseline;gap:20px"><span style="font:600 34px/1 Fraunces;letter-spacing:-0.04em">links</span><span class="mono" style="color:#7a6870">Logotype, Fraunces 600</span></div>
        <div style="display:flex;align-items:baseline;gap:20px"><span style="font:500 18px/1 Inter">Book a 20-minute call</span><span class="mono" style="color:#7a6870">UI, Inter 500</span></div>
      </div></div>
    <div style="position:absolute;left:740px;top:96px;bottom:84px;right:44px;display:grid;grid-template-columns:1fr 1fr 1fr;border-left:1px solid ${LINE}">
      ${[["Bricolage", "'Bricolage Grotesque'", 800, "font-stretch:80%"], ["Fraunces", "Fraunces", 600, ""], ["Inter", "Inter", 500, ""]].map(([n, f, w, x]) => `<div style="position:relative;border-right:1px solid ${LINE};padding:0 10px;overflow:hidden"><span style="font:500 12px Inter;color:#7a6870">${n}</span>
        <div style="position:absolute;left:0;bottom:-12px;font:${w} 170px/1 ${f};${x};letter-spacing:-0.05em;color:${LK_INK}">a</div></div>`).join("")}
    </div>`, LK),

  panel("Links", "Colour", "Colour palette", `${textCol("Colour", "Dossier keeps its own site black and white. Links is the opposite: one confident red, used on whole grounds, with a near-black ink that leans warm so the red never looks cold next to it. Blush and mist are for quiet cards on the editor.")}
    <div style="position:absolute;left:430px;top:96px;right:44px;bottom:84px;display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;gap:10px">
      ${[["Links red", RED, "#fff"], ["Red deep", RED_DEEP, "#fff"], ["Ink", LK_INK, "#fff"], ["Blush", BLUSH, LK_INK], ["Mist", LK_MIST, LK_INK]].map(([n, h, c]) => `<div style="display:flex;flex-direction:column">
        <div style="flex:1;background:${h};color:${c};padding:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)"><span class="mono">${h.toUpperCase()}</span></div>
        <div style="margin-top:10px;font:600 13px Inter;color:${LK_INK}">${n}</div></div>`).join("")}
    </div>`, LK),

  panel("Links", "Components", "Buttons and interaction", `${textCol("Everything is a pill", "Every row on a link page is a pill, so every button on the product is one too. The claim control is a slider: you drag your name into place, which makes taking a handle feel like a small decision. Hover rolls the letters one after another.")}
    <div style="position:absolute;left:440px;top:100px;width:330px;display:flex;flex-direction:column;gap:12px">
      ${lkPill("My portfolio", LK_INK, "#fff")}${lkPill("Shop the summer prints", BLUSH, LK_INK)}${lkPill("Book a 20-minute call", BLUSH, LK_INK)}${lkPill("Latest video", "#fff", LK_INK, 50, `box-shadow:inset 0 0 0 1.5px ${LK_INK}`)}
    </div>
    <div style="position:absolute;left:810px;top:100px;right:44px;display:flex;flex-direction:column;gap:22px">
      <div style="position:relative;height:64px;border-radius:999px;background:${RED};padding:6px;display:flex;align-items:center">
        <div style="width:52px;height:52px;border-radius:50%;background:#fff;display:grid;place-items:center;color:${RED};font:700 20px Inter">&rarr;</div>
        <span style="margin-left:16px;font:500 15px Inter;color:#fff;opacity:.92">slide to claim /@maya</span></div>
      <div class="mono" style="color:#7a6870;margin-top:-12px">Claim slider, rest</div>
      <div style="display:flex;gap:6px;font:600 22px Inter;color:${LK_INK}">${[..."Studio"].map((c, i) => `<span style="display:inline-block;transform:translateY(${[-10, -6, -2, 0, 0, 0][i]}px);opacity:${[0.35, 0.6, 0.85, 1, 1, 1][i]}">${c}</span>`).join("")}</div>
      <div class="mono" style="color:#7a6870;margin-top:-12px">Hover: letters roll in turn</div>
    </div>`, LK),
]

/* ------------------------------------------------------------------ Links: in use */
const linkPage = (o) => `<div style="height:100%;background:${o.bg};color:${o.fg};padding:46px 18px 0;display:flex;flex-direction:column;align-items:center;gap:10px;position:relative">
  <div style="width:74px;height:74px;border-radius:50%;background:${o.av};color:${o.avFg || "#fff"};display:grid;place-items:center;font:700 26px Inter">${o.ini}</div>
  <div style="font:${o.nameFont};margin-top:4px;text-align:center">${o.name}</div><div style="font:500 12px Inter;opacity:.7;margin:-4px 0 8px">${o.role}</div>
  ${o.links.map((t, i) => `<div style="width:100%;padding:13px;border-radius:999px;text-align:center;font:600 13px Inter;${i === 0 ? o.first : o.rest}">${t}</div>`).join("")}
  <div style="position:absolute;bottom:18px;display:flex;align-items:center;gap:6px;font:500 10px Inter;opacity:.6">${svgMark(L_LANES, o.fg, 10)} links</div></div>`
const linksUse = [
  // 1. Three creators, three verticals.
  `<div class="p" style="background:${LK_MIST}">
    <div style="position:absolute;left:44px;top:40px;font:600 30px/1 'Bricolage Grotesque';font-stretch:86%;color:${LK_INK}">One product, three kinds of people</div>
    <div style="position:absolute;left:44px;top:80px;font:400 13px Inter;color:#7a6870">Sample people. Paper, Ink and Field looks.</div>
    <div style="position:absolute;left:0;right:0;bottom:-120px;display:flex;justify-content:center;gap:56px;align-items:flex-end">
      ${phone(linkPage({ bg: "#fff", fg: LK_INK, av: RED, ini: "MS", name: "Maya Sen", role: "Illustrator · Pune", nameFont: "600 24px Fraunces", links: ["My portfolio", "Shop the summer prints", "Commission me", "Instagram"], first: `background:${LK_INK};color:#fff`, rest: `background:${BLUSH};color:${LK_INK}` }), 250, "transform:translateY(-20px)")}
      ${phone(linkPage({ bg: LK_INK, fg: "#fff", av: "#fff", avFg: LK_INK, ini: "KD", name: "Kabir Das", role: "Musician · new EP out", nameFont: "800 26px 'Bricolage Grotesque';font-stretch:86%", links: ["Listen to Monsoon Tapes", "Tour dates", "Merch", "Booking"], first: `background:${RED};color:#fff`, rest: "background:#2a1d22;color:#fff" }), 250, "transform:translateY(-70px)")}
      ${phone(linkPage({ bg: "#e9efe3", fg: "#1f3318", av: "#3f6b2f", ini: "RA", name: "Ritu's Kitchen", role: "Home chef · recipes", nameFont: "600 24px Fraunces", links: ["This week's recipe", "Order a tiffin", "Cooking classes", "YouTube"], first: "background:#1f3318;color:#fff", rest: "background:#fff;color:#1f3318" }), 250, "transform:translateY(-20px)")}
    </div></div>`,

  // 2. In a social bio.
  `<div class="p" style="background:${BLUSH}">
    <div style="position:absolute;left:330px;top:50px;width:540px;background:#fff;border-radius:24px;padding:30px;box-shadow:0 24px 60px rgba(22,12,16,.12);font-family:Inter;color:${LK_INK}">
      <div style="display:flex;align-items:center;gap:26px"><div style="width:110px;height:110px;border-radius:50%;background:${RED};color:#fff;display:grid;place-items:center;font:700 38px Inter;box-shadow:0 0 0 4px #fff,0 0 0 6px ${RED}">MS</div>
        <div style="flex:1;display:flex;justify-content:space-around;text-align:center">${["Posts", "Followers", "Following"].map((s) => `<div><div style="width:44px;height:16px;border-radius:4px;background:${LK_MIST};margin:0 auto 6px"></div><div style="font:500 13px Inter;color:#7a6870">${s}</div></div>`).join("")}</div></div>
      <div style="margin-top:18px;font:600 16px Inter">Maya Sen</div>
      <div style="margin-top:4px;font:400 15px/1.5 Inter">Illustrator. Picture books, posters, a lot of cats.<br>Commissions open for March.</div>
      <div style="margin-top:8px;display:inline-flex;align-items:center;gap:8px;font:600 15px Inter;color:#1d4ed8">${svgMark(L_LANES, "#1d4ed8", 14)} dossier-cv.com/@maya</div>
      <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${[RED, "#f7b9c3", LK_INK, "#f1d3a1", RED_DEEP, "#ead7dc"].map((c) => `<div style="aspect-ratio:1;background:${c}"></div>`).join("")}</div>
    </div>
    <div style="position:absolute;left:44px;top:96px;width:250px;font:400 14px/1.6 Inter;color:#4a3a40"><div style="font:600 30px/1 'Bricolage Grotesque';font-stretch:86%;color:${LK_INK};margin-bottom:14px">Where it lives</div>The whole product is one short address in a bio. The /@name format came from how people already say their handle out loud.</div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px Inter;color:#7a6870">Social bio · sample person</div></div>`,

  // 3. Offline: a café table card with a QR-style code.
  `<div class="p">${sky(`
    <div style="position:absolute;left:50%;top:70px;transform:translateX(-50%) rotate(-3deg);width:360px;height:520px;background:#fff;border-radius:20px;padding:34px;box-shadow:0 40px 80px rgba(0,0,0,.25);color:${LK_INK};text-align:center;font-family:Inter">
      <div style="font:600 30px Fraunces;letter-spacing:-0.03em">Chai &amp; Co.</div>
      <div style="font:500 13px Inter;color:#7a6870;margin-top:4px">Menu, reviews, bookings</div>
      <div style="margin:26px auto 0;width:210px;height:210px;display:grid;grid-template-columns:repeat(21,1fr)">${Array.from({ length: 441 }, (_, i) => { const x = i % 21, y = (i / 21) | 0; const ex = x < 7 ? x : x > 13 ? x - 14 : -1, ey = y < 7 ? y : y > 13 ? y - 14 : -1; const inEye = ex >= 0 && ey >= 0 && !(x > 13 && y > 13); const nearEye = (x < 8 || x > 12) && (y < 8 || y > 12) && !(x > 12 && y > 12); const on = inEye ? ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex > 1 && ex < 5 && ey > 1 && ey < 5) : !nearEye && (x * 31 + y * 17 + x * y * 7) % 7 < 3; return `<i style="background:${on ? LK_INK : "transparent"}"></i>` }).join("")}</div>
      <div style="margin-top:26px;display:inline-flex;align-items:center;gap:8px;font:600 16px Inter">${svgMark(L_LANES, RED, 16)} dossier-cv.com/@chaiandco</div>
      <div style="position:absolute;left:34px;right:34px;bottom:30px;height:50px;border-radius:999px;background:${RED};color:#fff;display:grid;place-items:center;font:600 15px Inter">Scan to see today's specials</div></div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px Inter;color:#fff;opacity:.85">Table card · sample business · decorative code</div>`)}</div>`,

  // 4. Business card front and back.
  `<div class="p" style="background:${LK_INK}">
    <div style="position:absolute;left:120px;top:150px;width:460px;height:270px;border-radius:14px;overflow:hidden;transform:rotate(-6deg);box-shadow:0 40px 80px rgba(0,0,0,.4)">${sky(`<div style="position:absolute;left:34px;top:30px">${svgMark(L_LANES, "#fff", 56)}</div><div style="position:absolute;left:34px;bottom:28px;font:600 40px/1 Fraunces;color:#fff;letter-spacing:-0.04em">links</div>`)}</div>
    <div style="position:absolute;left:600px;top:250px;width:460px;height:270px;border-radius:14px;background:#fff;transform:rotate(4deg);box-shadow:0 40px 80px rgba(0,0,0,.4);padding:34px;font-family:Inter;color:${LK_INK}">
      <div style="font:800 34px/1 'Bricolage Grotesque';font-stretch:86%">Maya Sen</div><div style="font:500 14px Inter;color:#7a6870;margin-top:6px">Illustrator</div>
      <div style="position:absolute;left:34px;bottom:30px;right:34px;height:50px;border-radius:999px;background:${BLUSH};display:flex;align-items:center;gap:10px;padding:0 20px;font:600 16px Inter">${svgMark(L_LANES, RED, 16)} dossier-cv.com/@maya</div></div>
    <div style="position:absolute;left:44px;top:50px;font:600 30px/1 'Bricolage Grotesque';font-stretch:86%;color:#fff">One address on paper too</div>
    <div style="position:absolute;left:44px;bottom:20px;font:500 12px Inter;color:#8a7880">Business card · sample person</div></div>`,
]

/* ------------------------------------------------------------------ Family post: both marks, one rule, the code */
const family = page(1200, 1200, `<div style="position:relative;width:1200px;height:1200px;background:#fff;color:${INK};padding:70px">
  <div style="display:flex;justify-content:space-between;font:500 14px 'Funnel Sans';color:${INK2}"><span>Two products, one drawing rule</span><span>32 × 32 grid · 4.2 stroke · round caps</span></div>
  <div style="margin-top:60px;display:flex;justify-content:space-between">
    <div>${grid(D_LANES, INK, 460)}<div style="margin-top:22px">${dWord(INK, 40)}</div></div>
    <div>${grid(L_LANES, RED, 460)}<div style="margin-top:22px">${lWord(LK_INK, 40, RED)}</div></div>
  </div>
  <pre style="margin-top:80px;background:${SOFT};border-radius:18px;padding:28px 30px;font:400 15px/1.8 'JetBrains Mono';color:#2b2b30;white-space:pre"><span style="color:${INK2}">// one grid, lanes turned 90°</span>
<b style="color:${COBALT};font-weight:500">D</b> = ["M3.5 3.5H15.5a12.5 12.5 0 0 1 0 25H3.5", "M3.5 10H15.5a6 6 0 0 1 0 12H3.5", "M3.5 16H15.5"]
<b style="color:${RED};font-weight:500">L</b> = ["M3.5 3.5V16a14 14 0 0 0 14 14h11", "M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11", "M16.5 3.5V16a1 1 0 0 0 1 1h11"]</pre>
</div>`, "#fff")

/* ------------------------------------------------------------------ Render */
const chrome = (args) => execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=12000", ...args], { stdio: "ignore" })
const shoot = (out, name, w, h, html, scale = 2) => {
  const file = join(SRC, `${name}.html`)
  writeFileSync(file, html)
  chrome([`--force-device-scale-factor=${scale}`, `--window-size=${w},${h}`, `--screenshot=${join(out, `${name}.png`)}`, `file://${file}`])
}

// X: one grid like a guidelines spread, ink frame and gutters. 2 columns, 16px gutters.
const xGrid = (panels) => {
  const rows = Math.ceil(panels.length / 2), G = 16, w = 1200 * 2 + G * 3, h = 750 * rows + G * (rows + 1)
  return [w, h, page(w, h, `<div style="display:grid;grid-template-columns:1200px 1200px;gap:${G}px;padding:${G}px">${panels.join("")}</div>`)]
}
// LinkedIn: 1080x1350 slides, panel scaled to full width, a short note on the decision under it.
const liSlide = (p, i, n, title, note, dark = false) => `<section style="position:relative;width:1080px;height:1350px;background:${dark ? INK : "#fff"};color:${dark ? "#fff" : INK};overflow:hidden">
  <div style="position:absolute;left:0;top:200px;width:1200px;height:750px;transform:scale(.9);transform-origin:0 0">${p}</div>
  <div style="position:absolute;left:60px;right:60px;top:70px;display:flex;justify-content:space-between;font:500 22px 'Funnel Sans';opacity:.7"><span>${title}</span><span>${i} / ${n}</span></div>
  <div style="position:absolute;left:60px;right:60px;top:950px;font:400 34px/1.4 'Funnel Sans'">${note}</div></section>`
const carousel = (name, panels, title, notes) => {
  const slides = panels.map((p, i) => liSlide(p, i + 1, panels.length, title, notes[i]))
  const deck = join(SRC, `${name}.html`)
  writeFileSync(deck, page(1080, 1350, slides.join(""), "#fff").replace("</style>", "@page{size:1080px 1350px;margin:0}html,body{height:auto!important;overflow:visible!important}section{break-after:page}</style>"))
  chrome(["--no-pdf-header-footer", `--print-to-pdf=${join(OUT_LI, `${name}.pdf`)}`, `file://${deck}`])
  shoot(OUT_LI, `${name}-cover`, 1080, 1350, page(1080, 1350, slides[0], "#fff"))
}

const boards = {
  "01-dossier-guidelines": [dossierGuide, "Dossier · brand guidelines", [
    "Dossier turns a resume into a portfolio site. The interface had to step back so the portfolio designs could be loud.",
    "Four grounds, one rule: the logo takes the text colour of whatever it sits on.",
    "The mark started at 16px, not at hero size. If three lanes read in a browser tab, they read everywhere.",
    "Funnel Display for headings, Funnel Sans for reading. Nothing on the site is smaller than 15px.",
    "Ink, white and one grey. Colour fills a whole section or stays out.",
    "One pill, one filled button per screen, and a press you can feel: 95.5% in 80ms, back in 350ms.",
  ]],
  "02-dossier-in-use": [dossierUse, "Dossier · in use", [
    "The hero. Cobalt is borrowed from one of the portfolio looks, because the work is meant to bring the colour.",
    "The badge on every free portfolio, and the card people see when the link is shared in a chat.",
    "Lifecycle email. Same wordmark, same pill, and copy that tells you what to do next.",
    "Small sizes decided the stroke weight. A 14px tab icon is the hardest test the mark gets.",
  ]],
  "03-links-guidelines": [linksGuide, "Links · brand guidelines", [
    "Links is a link-in-bio product inside Dossier. It needed its own face, and it still had to feel related.",
    "Fraunces for the word, red for the mark. Softer than Dossier on purpose.",
    "Same grid, same stroke as the Dossier D. The lanes just turn the other way.",
    "Bricolage squeezed to 86% width for posters, Inter for anything you tap.",
    "One confident red on whole grounds, with a warm ink so it never looks cold.",
    "Every row on a link page is a pill, so every button in the product is one too.",
  ]],
  "04-links-in-use": [linksUse, "Links · in use", [
    "An illustrator, a musician and a home cook. Same product, three looks. All sample people.",
    "The whole product ends up as one short line in a bio.",
    "It works offline too: a table card for a café, pointing to one page.",
    "And on paper. The address is short enough to print on a business card.",
  ]],
}

for (const [name, [panels, title, notes]] of Object.entries(boards)) {
  const [w, h, html] = xGrid(panels)
  shoot(OUT_X, name, w, h, html, 1)
  carousel(name, panels, title, notes)
}
shoot(OUT_X, "05-two-marks-one-rule", 1200, 1200, family)
shoot(OUT_LI, "05-two-marks-one-rule", 1200, 1200, family)
console.log("done:", OUT_X, OUT_LI)
