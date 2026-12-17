import type { ReactNode } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { contactModule } from "@/components/portfolio/sections/contact"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, has, Meta } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"
import type { PortfolioSectionType } from "@/types/dossier"

import { nameVars, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

/* ---------- the sea ---------- */

/** One swell line across the 1200-wide scene, from two summed sines, closed to the bottom edge. */
function swell(y: number, amp: number, length: number, phase: number) {
  let d = ""
  for (let x = -80; x <= 1280; x += 20) {
    const h = y + Math.sin(x / length + phase) * amp + Math.sin(x / (length * 0.43) + phase * 2.1) * amp * 0.35
    d += `${d ? "L" : "M"}${x} ${h.toFixed(1)}`
  }
  return `${d}V480H-80Z`
}

const SWELLS = [
  { y: 262, amp: 3, len: 90, phase: 0.4, mix: 30 },
  { y: 292, amp: 6, len: 120, phase: 2.2, mix: 46 },
  { y: 330, amp: 9, len: 150, phase: 4.1, mix: 62 },
  { y: 378, amp: 12, len: 190, phase: 1.3, mix: 80 },
  { y: 424, amp: 14, len: 220, phase: 3.2, mix: 100 },
]
const wash = (pct: number) => `color-mix(in oklab,var(--de-primary) ${pct}%,var(--de-bg))`

/** Drawn, not a stand-in picture: it belongs to the template and takes its palette. A photo replaces it. */
function Sea({ low }: { low?: boolean }) {
  return (
    <svg className="dg-sea" viewBox={low ? "0 210 1200 250" : "0 0 1200 460"} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="dg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: wash(26) }} />
          <stop offset=".6" style={{ stopColor: "color-mix(in oklab,var(--de-accent) 34%,var(--de-bg))" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab,var(--de-accent) 62%,var(--de-bg))" }} />
        </linearGradient>
      </defs>
      {low ? null : (
        <>
          <rect width="1200" height="300" fill="url(#dg-sky)" />
          <g data-dg-depth="6" data-dg-sun="">
            <circle cx="820" cy="206" r="56" style={{ fill: "var(--de-accent)" }} />
          </g>
          <g data-dg-depth="10" fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: wash(58) }}>
            <path d="M300 120q11-11 22 0q11-11 22 0M372 92q8-8 16 0q8-8 16 0M250 82q6-6 12 0q6-6 12 0" />
          </g>
          <path data-dg-depth="4" d="M-80 264C40 214 120 206 220 232S360 262 470 264Z" style={{ fill: wash(40) }} />
          <path data-dg-depth="7" d="M-80 268C-10 236 60 226 140 248S250 266 320 268Z" style={{ fill: wash(54) }} />
        </>
      )}
      {SWELLS.map((s, i) => (
        <g key={i} data-dg-depth={10 + i * 7}>
          <path className="dg-swell" d={swell(s.y, s.amp, s.len, s.phase)} style={{ fill: wash(s.mix), animationDuration: `${15 - i * 2}s`, animationDelay: `${-i * 3}s` }} />
          {i === 2 && !low ? (
            <g className="dg-boat">
              <path d="M520 322h92l-18 24h-56Z" style={{ fill: "var(--de-bg)" }} />
              <path d="M564 318V262l38 56Z" style={{ fill: "var(--de-accent)" }} />
              <path d="M559 318V274l-28 44Z" style={{ fill: "var(--de-bg)" }} />
            </g>
          ) : null}
        </g>
      ))}
    </svg>
  )
}

/* ---------- intro: three places for the picture ---------- */

type Hero = VariantProps<"hero">

function Intro(p: Hero) {
  return (
    <div className="dg-intro">
      <Name {...p} />
      <Role {...p} />
      <Tagline {...p} />
      <div className="dg-intro__foot">
        <Ctas ctx={p.ctx} />
        <Socials ctx={p.ctx} />
      </div>
    </div>
  )
}

const intro = (kind: "banner" | "split" | "card") =>
  function DriftHero(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const wide = !src || kind !== "banner" ? <Sea /> : <Photo src={src} alt={name} className="dg-photo" />
    return (
      <div className={`pf-wrap dg-hero dg-hero--${kind}${src ? " dg-hero--photo" : ""}`} style={nameVars(name)}>
        {kind === "card" ? null : <div className="dg-view">{wide}</div>}
        {src && kind === "split" ? <Photo src={src} alt={name} className="dg-portrait" /> : null}
        {kind === "card" ? (
          <>
            <Intro {...p} />
            <div className="dg-print">{src ? <Photo src={src} alt={name} className="dg-photo" /> : <Sea />}</div>
          </>
        ) : (
          <Intro {...p} />
        )}
      </div>
    )
  }

/* ---------- experience: rows that open ---------- */

function Experience({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp dg-jobs">
      <ol data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const head = (
            <>
              <span className="dg-job__who">
                <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                {has(e.company) || editing ? <T className="dg-job__co" path={at("company")} value={e.company} /> : null}
              </span>
              <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
            </>
          )
          const body = <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
          const open = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item dg-job" data-pf-item="">
              {editing || !open ? (
                <div className="dg-job__flat">
                  <div className="dg-job__head">{head}</div>
                  {body}
                </div>
              ) : (
                <details open={i === 0}>
                  <summary className="dg-job__head">
                    {head}
                    <svg className="dg-job__mark" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="dg-job__body">{body}</div>
                </details>
              )}
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

/* ---------- contact: the tide comes in ---------- */

const Lines = contactModule.variants.statement!

function Contact(p: VariantProps<"contact">) {
  return (
    <div className="dg-shore">
      <Lines {...p} />
      <div className="dg-tide">
        <Sea low />
      </div>
    </div>
  )
}

/* ---------- dock ---------- */

const path = (d: string) => <path pathLength="1" d={d} />
const ICON: Record<PortfolioSectionType, ReactNode> = {
  hero: path("M3 11 12 4l9 7v9H3z"),
  about: <>{path("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z")}{path("M4 21a8 8 0 0 1 16 0")}</>,
  experience: <>{path("M3 8h18v12H3z")}{path("M8 8V4h8v4M3 13h18")}</>,
  projects: <>{path("M3 5h6l2 3h10v12H3z")}</>,
  skills: path("M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"),
  education: <>{path("M2 9l10-5 10 5-10 5z")}{path("M6 11v5c3 3 9 3 12 0v-5")}</>,
  highlights: path("M4 20V12M10 20V5M16 20v-6M22 20H2"),
  certifications: <>{path("M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10z")}{path("M9 13l-1 8 4-2 4 2-1-8")}</>,
  gallery: <>{path("M3 4h18v16H3z")}{path("M3 17l5-5 4 4 3-3 6 5")}</>,
  showreel: <>{path("M3 5h18v14H3z")}{path("M10 9l5 3-5 3z")}</>,
  credits: path("M5 5h14M5 10h14M5 15h9M5 20h9"),
  services: <>{path("M4 8h16l-1 12H5z")}{path("M9 8a3 3 0 0 1 6 0")}</>,
  testimonials: path("M4 5h16v11H10l-5 4v-4H4z"),
  press: <>{path("M4 4h13v16H4zM17 9h3v11h-3")}{path("M7 8h7M7 12h7M7 16h4")}</>,
  publications: path("M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"),
  practice: <>{path("M12 21c5-5 7-8 7-11a7 7 0 0 0-14 0c0 3 2 6 7 11z")}{path("M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z")}</>,
  contact: <>{path("M3 5h18v14H3z")}{path("M3 6l9 7 9-7")}</>,
}

/** Icons name themselves on hover, focus, and while their section is on screen (set by the theme's motion). */
function Dock({ items, name }: { items: NavItem[]; name: string }) {
  const all: NavItem[] = [{ href: "#pf-top", label: "Top", type: "hero" }, ...items]
  return (
    <header className="dg-dock">
      <nav aria-label={`${name}, sections`}>
        <ul>
          {all.map((it) => (
            <li key={it.href}>
              <a href={it.href} data-th-spy="">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  {ICON[it.type]}
                </svg>
                <span>{it.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

const R = ".pf[data-pf-theme=driftglass]"

/** Ragged, watery edge: a blurred block pushed around by noise, stretched over whatever it masks. */
const EDGE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 400' preserveAspectRatio='none'><filter id='e' x='-5%' y='-5%' width='110%' height='110%'><feGaussianBlur stdDeviation='5'/><feTurbulence type='fractalNoise' baseFrequency='.018 .03' numOctaves='3' seed='4' result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='26'/><feGaussianBlur stdDeviation='3'/></filter><rect x='20' y='20' width='960' height='360' rx='26' filter='url(#e)'/></svg>"
)}")`

export const driftglass: PortfolioTheme = {
  Nav: Dock,
  sections: {
    hero: { banner: intro("banner"), split: intro("split"), card: intro("card") },
    experience: { list: Experience },
    contact: { statement: Contact },
  },
  css: String.raw`
${R}{--de-max:46rem!important;--dg-ease:cubic-bezier(.22,1,.36,1)}
${R} .pf-sec{padding-block:clamp(2.25rem,6cqi,3.5rem);background:none}
${R} .pf-sec--hero{padding-top:clamp(5rem,10cqi,6.5rem)}
${R} .pf-title{font-size:1.5rem;letter-spacing:-.02em;margin-bottom:1.5rem}
${R} .dg-view{margin-inline:clamp(-5rem,calc((50rem - 100cqi)/2),0rem);aspect-ratio:5/2;-webkit-mask:${EDGE} center/100% 100% no-repeat;mask:${EDGE} center/100% 100% no-repeat}
@container pf (max-width:40rem){${R} .dg-view{aspect-ratio:3/2;margin-inline:-.75rem}}
${R} .dg-sea,${R} .dg-photo,${R} .dg-photo img{display:block;width:100%;height:100%}
${R} .dg-photo img{object-fit:cover;object-position:50% 22%}
${R} .dg-intro{margin-top:clamp(1.75rem,5cqi,2.75rem)}
${R} .pf-hero__name{max-width:none;font-size:min(3.5rem,calc(150cqi / var(--pf-long)))}
${R} .pf-hero__role{margin-top:.6rem;font-size:1.1875rem;font-weight:500}
${R} .pf-hero__tagline{max-width:52ch;margin-top:.4rem;font-size:1.125rem}
${R} .dg-intro__foot{display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.25rem;margin-top:1.75rem}
${R} .dg-intro__foot>*{margin:0}
${R} .pf-btn{border-radius:999px}
${R} .pf-social__link{border:0;border-radius:.85rem;background:var(--de-surface);box-shadow:0 0 0 1px color-mix(in srgb,var(--de-fg) 7%,transparent),0 3px 8px -2px color-mix(in srgb,var(--de-fg) 22%,transparent);transition:transform .35s var(--dg-ease),color .2s}
${R} .pf-social__link:hover{transform:translateY(-3px) rotate(-4deg)}
${R} .pf-social__link:active{transform:scale(.95)}
${R} .dg-portrait{position:relative;width:clamp(6.5rem,20cqi,9rem);aspect-ratio:1;margin-top:clamp(-5rem,-11cqi,-3.5rem);overflow:hidden;border:.35rem solid var(--de-bg);border-radius:50%}
${R} .dg-portrait img{width:100%;height:100%;object-fit:cover}
${R} .dg-hero--split.dg-hero--photo .dg-intro{margin-top:1.25rem}
${R} .dg-hero--card{display:grid;gap:2rem;align-items:center}
${R} .dg-hero--card .dg-intro{margin-top:0}
${R} .dg-print{width:min(100%,17rem);aspect-ratio:4/5;padding:.6rem .6rem 2.4rem;background:#fff;border-radius:.4rem;rotate:2.5deg;box-shadow:0 1px 2px #0002,0 22px 40px -24px color-mix(in srgb,var(--de-fg) 60%,transparent);transition:rotate .6s var(--dg-ease)}
${R} .dg-print:hover{rotate:0deg}
${R} .dg-print>*{height:100%;overflow:hidden;border-radius:.2rem}
@container pf (min-width:42rem){${R} .dg-hero--card{grid-template-columns:minmax(0,1fr) 15rem}${R} .dg-hero--card .pf-hero__name{font-size:min(3.25rem,calc(88cqi / var(--pf-long)))}}

${R} .dg-jobs ol{border-top:1px solid var(--de-border)}
${R} .dg-job{border-bottom:1px solid var(--de-border)}
${R} .dg-job__head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:.15rem 1rem;padding-block:1.1rem;list-style:none}
${R} summary.dg-job__head{cursor:pointer}
${R} summary.dg-job__head::-webkit-details-marker{display:none}
${R} .dg-job .pf-item__title{font-size:1.0625rem}
${R} .dg-job__co{display:block;color:var(--de-muted);overflow-wrap:anywhere}
${R} .dg-job__head .pf-meta{grid-column:1;grid-row:2}
${R} .dg-job__mark{grid-column:2;grid-row:1;width:1.1rem;height:1.1rem;margin-top:.3rem;color:var(--de-muted);transition:rotate .35s var(--dg-ease)}
${R} details[open] .dg-job__mark{rotate:180deg}
${R} summary:hover .pf-item__title{color:var(--de-primary)}
${R} .dg-job__body{padding-bottom:1.5rem}
${R} .dg-job__body .pf-bullets,${R} .dg-job__body .pf-desc{margin-top:0}
${R} .dg-job__flat{padding-bottom:1.1rem}
${R} .dg-job__flat .dg-job__head{padding-bottom:0}
@container pf (min-width:40rem){
  ${R} .dg-job__head{grid-template-columns:minmax(0,1fr) auto 1.1rem}
  ${R} .dg-job__head .pf-meta{grid-column:2;grid-row:1;max-width:16rem;text-align:right;padding-top:.15rem}
  ${R} .dg-job__mark{grid-column:3}
}
@supports (interpolate-size:allow-keywords){
  ${R}{interpolate-size:allow-keywords}
  ${R} details::details-content{height:0;overflow:clip;opacity:0;transition:height .45s var(--dg-ease),opacity .3s,content-visibility .45s allow-discrete}
  ${R} details[open]::details-content{height:auto;opacity:1}
}

${R}[data-pf-card] .pf-sec .pf-card{border:0;border-radius:1.1rem;background:var(--de-bg2);transition:transform .45s var(--dg-ease),box-shadow .45s}
${R}[data-pf-card] .pf-sec .pf-card:hover{transform:translateY(-4px);box-shadow:0 20px 36px -28px var(--de-fg)}
${R} .pf-card .pf-media{margin:-.6rem -.6rem 1.1rem;border-radius:.75rem}
${R} .pf-chips{gap:.6rem}
${R} .pf-chip{padding:.5rem 1rem;border:0;border-radius:52% 48% 46% 54%/58% 52% 48% 42%;background:linear-gradient(160deg,color-mix(in oklab,var(--dg-tint) 16%,var(--de-bg)),color-mix(in oklab,var(--dg-tint) 34%,var(--de-bg)));box-shadow:inset 0 1px 0 #fff9,inset 0 -2px 5px color-mix(in oklab,var(--dg-tint) 26%,transparent);--dg-tint:var(--de-primary);transition:transform .4s var(--dg-ease)}
${R} .pf-chip:nth-child(3n+2){--dg-tint:var(--de-accent);border-radius:46% 54% 55% 45%/50% 60% 40% 50%}
${R} .pf-chip:nth-child(5n+4){--dg-tint:color-mix(in oklab,var(--de-primary),var(--de-accent));border-radius:58% 42% 50% 50%/46% 48% 52% 54%}
${R} .pf-chip:hover{transform:translateY(-3px) rotate(-2deg)}
${R} .pf-fig{border-top:1px solid var(--de-border)}
${R} .pf-fig__value{font-size:2.5rem}
${R} .pf-shot{border-radius:1rem}
${R} .pf-strip{margin-inline:calc(var(--de-pad-x)*-1);padding-inline:var(--de-pad-x);scroll-padding-inline:var(--de-pad-x);scrollbar-width:none}
${R} .pf-quote blockquote{font-size:clamp(1.25rem,3cqi,1.5rem);line-height:1.4}

${R} .pf-sec--contact{padding-bottom:0}
${R} .pf-contact__headline{font-size:clamp(2rem,6cqi,3rem)}
${R} .pf-contact__lead{font-size:clamp(1.0625rem,3.4cqi,1.5rem)}
${R} .dg-tide{height:clamp(9rem,24cqi,15rem);margin-top:clamp(1.5rem,5cqi,3rem);overflow:hidden}

${R} .dg-dock{position:sticky;top:.9rem;z-index:30;height:0;display:flex;justify-content:center;pointer-events:none}
${R} .dg-dock nav{max-width:calc(100cqi - 1.5rem);position:relative;height:max-content;overflow-x:auto;scrollbar-width:none;border-radius:999px;background:color-mix(in srgb,var(--de-bg) 86%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 0 0 1px color-mix(in srgb,var(--de-fg) 8%,transparent),0 12px 28px -14px color-mix(in srgb,var(--de-fg) 45%,transparent);pointer-events:auto}
${R} .dg-dock ul{display:flex;width:max-content;padding:.25rem}
${R} .dg-dock a{display:flex;align-items:center;min-width:2.75rem;height:2.75rem;padding-inline:.8rem;border-radius:999px;color:var(--de-muted);font-size:.875rem;font-weight:500;white-space:nowrap;transition:color .2s,background-color .2s}
${R} .dg-dock a:focus-visible{outline-offset:-3px}
${R} .dg-dock svg{flex:none;width:1.15rem;height:1.15rem;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
${R} .dg-dock svg path{stroke-dasharray:1 0}
${R} .dg-dock span{max-width:0;opacity:0;overflow:hidden;transition:max-width .4s var(--dg-ease),opacity .25s,margin .4s var(--dg-ease)}
${R} .dg-dock a[aria-current]{color:var(--de-fg);background:var(--de-bg2)}
${R} .dg-dock a:focus-visible span,${R} .dg-dock a[aria-current] span{max-width:8rem;margin-left:.5rem;opacity:1}
@media (hover:hover){${R} .dg-dock a:hover{color:var(--de-fg)}${R} .dg-dock a:hover span{max-width:8rem;margin-left:.5rem;opacity:1}}
@media (prefers-reduced-motion:no-preference){
  ${R} .dg-swell{animation:dg-swell 12s ease-in-out infinite alternate}
  ${R} .dg-boat{transform-box:fill-box;transform-origin:50% 90%;animation:dg-bob 6s ease-in-out infinite alternate}
  ${R} .dg-dock a:hover svg path{animation:dg-draw .6s var(--dg-ease)}
}
@media (prefers-reduced-motion:reduce){${R} *{transition-duration:.01ms!important}}
@keyframes dg-swell{from{transform:translate(-34px,3px)}to{transform:translate(34px,-4px)}}
@keyframes dg-bob{from{transform:translateY(3px) rotate(-3deg)}to{transform:translateY(-4px) rotate(3.5deg)}}
@keyframes dg-draw{from{stroke-dasharray:0 1}to{stroke-dasharray:1 0}}
`,
}
