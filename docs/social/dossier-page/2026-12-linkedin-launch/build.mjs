// Renders the December 2026 LinkedIn kit (logo, cover, 5 posts, carousel PDF) with headless Chrome.
// Run from the repo root: node docs/social/dossier-page/2026-12-linkedin-launch/build.mjs
// Brand rules: docs/brand/BRAND_DIRECTION.md. Look shots: public/looks (sample people, not customers).
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, "../../../..")
const OUT = join(HERE, "out")
const SRC = join(HERE, "html")
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdirSync(OUT, { recursive: true })
mkdirSync(SRC, { recursive: true })

const INK = "#0b0b0c", SOFT = "#f3f3f4", INK2 = "#5c5c62"
const COBALT = "#2148d9", PINK = "#ffb7da", SUN = "#ffd84a", FOREST = "#14432f", RED = "#e8344a"
const look = (f) => `file://${ROOT}/public/looks/${f}.webp`

const LANES = ["M3.5 3.5H15.5a12.5 12.5 0 0 1 0 25H3.5", "M3.5 10H15.5a6 6 0 0 1 0 12H3.5", "M3.5 16H15.5"]
const LINK_LANES = ["M3.5 3.5V16a14 14 0 0 0 14 14h11", "M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11", "M16.5 3.5V16a1 1 0 0 0 1 1h11"]
const svgMark = (lanes, color, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 32 32"><g fill="none" stroke="${color}" stroke-width="4.2" stroke-linecap="round">${lanes.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`
const mark = (color, size) => svgMark(LANES, color, size)
// Wordmark: mark + "dossier" in Funnel Display 700, sized like the email logo (mark 58 : text 60).
const wordmark = (color, h) => `<span style="display:inline-flex;align-items:center;gap:${h * 0.27}px;color:${color}">${mark(color, h)}<span style="font:700 ${h * 1.03}px/1 'Funnel Display';letter-spacing:-0.055em">dossier</span></span>`
const linksLogo = (color, h) => `<span style="display:inline-flex;align-items:center;gap:${h * 0.25}px;color:${color}">${svgMark(LINK_LANES, color, h)}<span style="font:600 ${h * 1.05}px/1 'Fraunces';letter-spacing:-0.04em">links</span></span>`

const phone = (src, w, extra = "") =>
  `<div style="width:${w}px;aspect-ratio:585/1266;border-radius:${w * 0.13}px;border:${Math.max(6, w * 0.035)}px solid ${INK};overflow:hidden;background:${INK};box-shadow:0 30px 60px rgba(0,0,0,.25);flex:none;${extra}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block"></div>`
const pill = (text, bg, fg, size = 34, extra = "") => `<span style="display:inline-flex;align-items:center;gap:16px;padding:${size * 0.6}px ${size * 0.95}px;border-radius:999px;background:${bg};color:${fg};font:600 ${size}px/1 'Funnel Sans';${extra}">${text}</span>`

const page = (w, h, body, bg, fg = "#fff") => `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;600;700;800&family=Funnel+Sans:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,800&family=Fraunces:opsz,wght@9..144,600&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}html,body{width:${w}px;height:${h}px;overflow:hidden}body{background:${bg};color:${fg};font-family:'Funnel Sans';-webkit-font-smoothing:antialiased}
.d{font-family:'Funnel Display';font-weight:600;letter-spacing:-0.045em;line-height:.95}.lead{font:400 36px/1.35 'Funnel Sans'}</style></head><body>${body}</body></html>`

// Post frame: wordmark top left, handle top right, content, nothing else.
const post = (bg, fg, inner, wm = fg) =>
  page(1080, 1350, `<div style="position:relative;width:1080px;height:1350px;padding:72px 80px;overflow:hidden">
  <div style="display:flex;justify-content:space-between;align-items:center">${wordmark(wm, 40)}<span style="font:500 26px 'Funnel Sans';opacity:.75">dossier-cv.com</span></div>${inner}</div>`, bg, fg)

const assets = {
  "01-profile-logo-ink": page(400, 400, `<div style="display:grid;place-items:center;height:400px">${mark("#fff", 210)}</div>`, INK),
  "01-profile-logo-white": page(400, 400, `<div style="display:grid;place-items:center;height:400px">${mark(INK, 210)}</div>`, "#fff"),

  // LinkedIn company cover, 1128x191. The page logo overlaps the bottom left on desktop, so the left 300px stay empty.
  "02-cover": page(1128, 191, `<div style="position:relative;height:191px;overflow:hidden">
    <div style="position:absolute;left:270px;top:30px">
      <div class="d" style="font-size:46px">Turn your resume<br>into a website.</div>
      <div style="margin-top:12px;font:500 17px 'Funnel Sans';opacity:.85">Portfolio sites, resumes and link pages &nbsp;·&nbsp; dossier-cv.com</div>
    </div>
    <div style="position:absolute;right:24px;top:22px;display:flex;gap:12px">
      ${["big-noise-phone", "sugar-rush-phone", "driftglass-phone", "night-shift-phone"].map((f, i) => phone(look(f), 84, `transform:translateY(${i % 2 ? 26 : 0}px)`)).join("")}
    </div></div>`, COBALT),

  // 1. The rebrand. Ink page, colour only from the looks peeking up from the bottom.
  "03-post-1-new-look": post(INK, "#fff", `
    <div style="margin-top:150px;display:flex;flex-direction:column;align-items:flex-start;gap:40px">
      ${mark("#fff", 220)}
      <div class="d" style="font-size:118px">Dossier has<br>a new look.</div>
      <div class="lead" style="max-width:820px;color:#c9c9ce">Same job as before: upload the resume you already have and get a website you can share as one link.</div>
    </div>
    <div style="position:absolute;left:60px;right:60px;bottom:-130px;display:flex;gap:26px;justify-content:center">
      ${["true-north-phone", "sugar-rush-phone", "big-noise-phone", "paper-trail-phone", "soft-signal-phone"].map((f, i) => phone(look(f), 172, `transform:translateY(${[40, 0, 60, 10, 50][i]}px)`)).join("")}
    </div>`),

  // 2. Resume in, link out.
  "04-post-2-pdf-to-link": post(COBALT, "#fff", `
    <div class="d" style="margin-top:70px;font-size:122px">One PDF in.<br>One link out.</div>
    <div style="position:absolute;left:80px;right:80px;bottom:90px;display:flex;align-items:flex-end;justify-content:space-between">
      <div style="width:330px;height:440px;background:#fff;border-radius:18px;padding:38px 34px;color:${INK};box-shadow:0 30px 60px rgba(0,0,0,.25);transform:rotate(-4deg);margin-bottom:120px">
        <div style="font:700 30px 'Funnel Sans'">Arjun Mehta</div><div style="font:500 20px 'Funnel Sans';color:${INK2};margin:6px 0 26px">Motion Designer</div>
        ${[92, 80, 86, 60, 0, 90, 74, 84, 52, 0, 88, 66].map((w) => (w ? `<div style="height:11px;width:${w}%;background:#dcdce0;border-radius:6px;margin:0 0 13px"></div>` : `<div style="height:18px"></div>`)).join("")}
        <div style="position:absolute;left:34px;bottom:-62px;font:600 24px 'Funnel Sans';color:#fff">resume.pdf</div>
      </div>
      <svg width="110" height="40" viewBox="0 0 110 40" style="margin-bottom:330px"><path d="M4 20H100M84 5l16 15-16 15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div style="display:flex;flex-direction:column;align-items:center;gap:30px">
        ${phone(look("big-noise-phone"), 300)}
        ${pill("dossier-cv.com/u/arjun", "#fff", INK, 28)}
      </div>
    </div>
    <div style="position:absolute;left:80px;bottom:36px;font:500 20px 'Funnel Sans';opacity:.7">Arjun is a sample person.</div>`),

  // 3. One resume, three looks.
  "05-post-3-same-resume-three-looks": post(PINK, INK, `
    <div class="d" style="margin-top:70px;font-size:116px">Same resume.<br>Three looks.</div>
    <div class="lead" style="margin-top:30px;max-width:840px;color:#4a2133">Switch the look any time. Every word stays where you put it.</div>
    <div style="margin-top:14px;font:500 20px 'Funnel Sans';color:#4a2133">Meera Iyer is a sample person.</div>
    <div style="position:absolute;left:0;right:0;bottom:-40px;display:flex;gap:34px;justify-content:center;align-items:flex-end">
      ${phone(look("meera-big-noise"), 290, "transform:rotate(-5deg) translateY(40px)")}${phone(look("meera-driftglass"), 290, "transform:translateY(-10px)")}${phone(look("meera-true-north"), 290, "transform:rotate(5deg) translateY(40px)")}
    </div>`),

  // 4. Dossier Links. Its own red and its own logo, like the product site.
  "06-post-4-dossier-links": page(1080, 1350, `<div style="position:relative;width:1080px;height:1350px;padding:72px 80px;overflow:hidden">
    <div style="display:flex;justify-content:space-between;align-items:center">${linksLogo("#fff", 46)}<span style="font:500 26px 'Funnel Sans';opacity:.8">by dossier</span></div>
    <div style="margin-top:70px;font:800 132px/.9 'Bricolage Grotesque';font-stretch:85%;letter-spacing:-0.025em">All your <span style="color:#1a0508">work</span><br>behind one link.</div>
    <div class="lead" style="margin-top:34px;max-width:820px;color:#ffe3e6">A free link-in-bio page at dossier-cv.com/@you. Paste your links, pick a look, use one address in every bio.</div>
    <div style="position:absolute;left:50%;bottom:-120px;transform:translateX(-50%);width:520px;height:720px;border-radius:64px;background:#fff;border:12px solid #1a0508;padding:60px 44px;display:flex;flex-direction:column;align-items:center;gap:20px;color:#1a0508;box-shadow:0 40px 80px rgba(0,0,0,.25)">
      <div style="width:110px;height:110px;border-radius:50%;background:${RED};color:#fff;display:grid;place-items:center;font:700 40px 'Funnel Sans'">MS</div>
      <div style="font:700 32px 'Funnel Sans'">Maya Sen</div><div style="font:500 22px 'Funnel Sans';color:${INK2};margin:-12px 0 8px">Illustrator · Pune</div>
      ${["My portfolio", "Shop the summer prints", "Book a 20-minute call", "Latest video"].map((t, i) => `<div style="width:100%;padding:24px;border-radius:999px;background:${i === 0 ? "#1a0508" : "#fdeef0"};color:${i === 0 ? "#fff" : "#1a0508"};font:600 26px 'Funnel Sans';text-align:center">${t}</div>`).join("")}
    </div></div>`, RED),

  // 5. Where to put a portfolio link. Plain advice, no product claims.
  "07-post-5-three-places": post(SUN, "#1a1303", `
    <div class="d" style="margin-top:70px;font-size:96px">Have a portfolio link?<br>Put it in these<br>3 places.</div>
    <div style="margin-top:64px;display:flex;flex-direction:column;gap:24px">
      ${[
        ["LinkedIn Featured", "Profile, Add section, Featured, Add a link. It sits right under your headline."],
        ["Every application", "The “website” field on job forms, and your email signature."],
        ["Your resume header", "Next to your phone number, so the PDF points to the site."],
      ]
        .map(([t, d], i) => `<div style="display:flex;gap:34px;align-items:flex-start;background:#fff;border-radius:36px;padding:38px 44px">
          <div style="flex:none;width:76px;height:76px;border-radius:50%;background:#1a1303;color:${SUN};display:grid;place-items:center;font:700 38px 'Funnel Display'">${i + 1}</div>
          <div><div style="font:700 40px/1.1 'Funnel Display';letter-spacing:-0.03em">${t}</div><div style="margin-top:10px;font:400 28px/1.35 'Funnel Sans';color:#4b4320">${d}</div></div></div>`)
        .join("")}
    </div>`, "#1a1303"),
}

// Carousel: one template for every inner slide (white page, soft panel), forest for the first and last.
const N = 7
const slide = (i, title, body, visual) => `<section style="position:relative;width:1080px;height:1350px;padding:72px 80px;overflow:hidden;background:#fff;color:${INK}">
  <div style="display:flex;justify-content:space-between;align-items:center">${wordmark(INK, 36)}<span style="font:600 26px 'Funnel Sans';color:${INK2}">${i} / ${N}</span></div>
  <div class="d" style="margin-top:72px;font-size:88px">${title}</div>
  <div class="lead" style="margin-top:26px;max-width:860px;color:${INK2}">${body}</div>
  <div style="position:absolute;left:80px;right:80px;bottom:80px;top:${i === 6 ? 640 : 690}px;border-radius:48px;background:${SOFT};overflow:hidden;display:flex;align-items:center;justify-content:center">${visual}</div></section>`
const stage = (inner) => `<section style="position:relative;width:1080px;height:1350px;padding:72px 80px;overflow:hidden;background:${FOREST};color:#fff">${inner}</section>`
const slides = [
  stage(`${wordmark("#fff", 40)}
    <div class="d" style="margin-top:110px;font-size:112px">How to turn your resume into a website</div>
    <div class="lead" style="margin-top:34px;color:#cfe0d6;max-width:780px">Five steps, a few minutes, free to publish. You can do all of it on your phone.</div>
    <div style="position:absolute;right:-30px;bottom:-140px;display:flex;gap:28px">${phone(look("soft-signal-phone"), 260, "transform:rotate(-6deg)")}${phone(look("sugar-rush-phone"), 260, "transform:rotate(4deg) translateY(-60px)")}</div>
    <div style="position:absolute;left:80px;bottom:80px">${pill("Swipe &rarr;", "#fff", FOREST, 32)}</div>`),
  slide(2, "1. Upload the PDF you already have", "No new form to fill. Dossier reads the resume you send to jobs today.",
    `<div style="display:flex;flex-direction:column;align-items:center;gap:26px">${pill(`Upload my resume <span style="display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:${INK};color:#fff;font-size:34px">&uarr;</span>`, "#fff", INK, 40, "padding:18px 18px 18px 48px;box-shadow:0 14px 40px rgba(0,0,0,.1)")}<div style="font:500 26px 'Funnel Sans';color:${INK2}">PDF, up to 4 MB</div></div>`),
  slide(3, "2. Pick a look", "Calm, loud, dark or printed. Dossier can pick one from your resume, and you can switch later.",
    `<div style="display:flex;gap:22px;transform:translateY(70px)">${["true-north-phone", "big-noise-phone", "driftglass-phone", "night-shift-phone", "pixel-dust-phone"].map((f) => phone(look(f), 162)).join("")}</div>`),
  slide(4, "3. Change any line", "Your words, your order. Edit on a laptop or on your phone, and see the real page while you type.",
    `<img src="${look("paper-trail-desk")}" style="width:86%;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.18)">`),
  slide(5, "4. Publish and copy your link", "One site is free to publish, with no card. You can unpublish any time.",
    `<div style="display:flex;flex-direction:column;align-items:center;gap:34px">${pill("Publish", INK, "#fff", 40, "padding:28px 70px")}${pill("dossier-cv.com/u/yourname", "#fff", INK, 34, "box-shadow:0 14px 40px rgba(0,0,0,.1)")}</div>`),
  slide(6, "5. Put the link where people look", "A link nobody sees does nothing.",
    `<div style="width:100%;padding:0 56px;display:flex;flex-direction:column;gap:22px">${["LinkedIn: Featured section", "Job forms: the “website” field", "Resume header: next to your phone number"].map((t, i) => `<div style="display:flex;gap:26px;align-items:center;background:#fff;border-radius:999px;padding:24px 34px;font:600 32px 'Funnel Sans'"><span style="flex:none;width:56px;height:56px;border-radius:50%;background:${INK};color:#fff;display:grid;place-items:center">${i + 1}</span>${t}</div>`).join("")}</div>`),
  stage(`${wordmark("#fff", 40)}
    <div class="d" style="margin-top:140px;font-size:120px">Try it with your own resume.</div>
    <div class="lead" style="margin-top:34px;color:#cfe0d6">Free to publish. No card.</div>
    <div style="margin-top:60px">${pill("dossier-cv.com", "#fff", FOREST, 44)}</div>
    <div style="position:absolute;right:60px;bottom:-200px">${phone(look("true-north-phone"), 300, "transform:rotate(-5deg)")}</div>
    <div style="position:absolute;left:80px;bottom:80px;font:500 24px 'Funnel Sans';color:#cfe0d6">Follow Dossier for resume and portfolio tips.</div>`),
]

const shoot = (name, w, h, html) => {
  const file = join(SRC, `${name}.html`)
  writeFileSync(file, html)
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=2", "--virtual-time-budget=10000", `--window-size=${w},${h}`, `--screenshot=${join(OUT, `${name}.png`)}`, `file://${file}`], { stdio: "ignore" })
}

for (const [name, html] of Object.entries(assets)) {
  const [w, h] = name.startsWith("01-") ? [400, 400] : name === "02-cover" ? [1128, 191] : [1080, 1350]
  shoot(name, w, h, html)
}
slides.forEach((s, i) => shoot(`08-carousel-slide-${i + 1}`, 1080, 1350, page(1080, 1350, s, "#fff")))

// The carousel as one PDF: LinkedIn document posts take PDFs.
const deck = join(SRC, "08-carousel.html")
writeFileSync(deck, page(1080, 1350 * N, slides.join(""), "#fff").replace("</style>", "@page{size:1080px 1350px;margin:0}html,body{height:auto!important;overflow:visible!important}section{break-after:page}</style>"))
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=10000", "--no-pdf-header-footer", `--print-to-pdf=${join(OUT, "08-carousel.pdf")}`, `file://${deck}`], { stdio: "ignore" })
console.log("done:", OUT)
