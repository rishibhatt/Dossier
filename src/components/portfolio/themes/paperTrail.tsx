import type { CSSProperties } from "react"

import { contactModule } from "@/components/portfolio/sections/contact"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { highlightsModule } from "@/components/portfolio/sections/highlights"
import { Block, has } from "@/components/portfolio/sections/primitives"
import type { RenderCtx, VariantProps } from "@/components/portfolio/sections/types"
import type { PortfolioDocument, PortfolioSectionType } from "@/types/dossier"

import { nameVars, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

/* ---------- receipt ---------- */

const LINES: [PortfolioSectionType, string, string][] = [
  ["experience", "Role", "Roles"],
  ["projects", "Project", "Projects"],
  ["credits", "Credit", "Credits"],
  ["services", "Service", "Services"],
  ["education", "Qualification", "Qualifications"],
  ["certifications", "Certificate", "Certificates"],
  ["skills", "Skill", "Skills"],
  ["publications", "Publication", "Publications"],
]

/** Counted from the page itself, so the total is always true. */
function tally(doc: PortfolioDocument): [string, number][] {
  return LINES.flatMap(([type, one, many]): [string, number][] => {
    const n = doc.sections.filter((s) => s.type === type).reduce((sum, s) => sum + ((s.data as { items?: unknown[] }).items?.length ?? 0), 0)
    return n ? [[n === 1 ? one : many, n]] : []
  })
}

/** Bars spaced by the letters of the name: decoration that is still theirs. */
function Bars({ text }: { text: string }) {
  const codes = Array.from(text.replace(/\s/g, "").slice(0, 26), (c) => c.charCodeAt(0))
  return (
    <span className="pt-bars" aria-hidden="true">
      {codes.map((c, i) => (
        <i key={i} style={{ flexGrow: 1 + (c % 4), marginRight: `${1 + (c % 3)}px` }} />
      ))}
    </span>
  )
}

function Receipt({ section, ctx, photo }: VariantProps<"hero"> & { photo?: string }) {
  const rows = tally(ctx.doc)
  const total = rows.reduce((a, [, n]) => a + n, 0)
  return (
    <div className="pt-printer" data-pf-receipt="">
      <span className="pt-slot" aria-hidden="true" />
      <div className="pt-feed">
        <div className="pt-receipt">
          {photo ? <Photo src={photo} alt={section.data.name} className="pt-thermal" /> : null}
          <p className="pt-receipt__name">{section.data.name}</p>
          {has(section.data.title) ? <p>{section.data.title}</p> : null}
          <dl>
            {rows.map(([label, n]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{n}</dd>
              </div>
            ))}
            {total ? (
              <div className="pt-total">
                <dt>On record</dt>
                <dd>{total}</dd>
              </div>
            ) : null}
          </dl>
          <Bars text={section.data.name} />
        </div>
      </div>
    </div>
  )
}

/* ---------- postmark ---------- */

function Postmark({ name, place }: { name: string; place?: string }) {
  const ring = [name, place].filter(has).join(" / ").toUpperCase()
  const initials = name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase()
  return (
    <svg className="pt-mark" viewBox="0 0 200 200" aria-hidden="true" focusable="false" data-pt-stamp="">
      <defs>
        <path id="pt-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="95" strokeWidth="3" />
        <circle cx="100" cy="100" r="60" strokeWidth="2" />
      </g>
      <text className="pt-mark__ring">
        <textPath href="#pt-ring" textLength="448" lengthAdjust="spacing">
          {`${ring.slice(0, 44)} / `}
        </textPath>
      </text>
      <text className="pt-mark__mid" x="100" y="119" textAnchor="middle">
        {initials}
      </text>
    </svg>
  )
}

const placeOf = (ctx: RenderCtx) => ctx.doc.sections.flatMap((s) => (s.type === "contact" ? [s.data.location] : []))[0]

/* ---------- intro: three places for the picture ---------- */

const intro = (kind: "split" | "banner" | "card") =>
  function PaperHero(p: VariantProps<"hero">) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={`pf-wrap pt-hero pt-hero--${kind}`} style={nameVars(name)}>
        {src && kind === "banner" ? <Photo src={src} alt={name} className="pt-strip" /> : null}
        <div className="pt-hero__main">
          <Name {...p} />
          <Role {...p} />
          <Tagline {...p} />
          <Ctas ctx={p.ctx} />
          <Socials ctx={p.ctx} />
          {src && kind === "card" ? (
            <div className="pt-post">
              <Photo src={src} alt={name} className="pt-stamp" />
              <Postmark name={name} place={placeOf(p.ctx)} />
            </div>
          ) : null}
        </div>
        <Receipt {...p} photo={kind === "split" ? src : undefined} />
      </div>
    )
  }

/* ---------- figures: counter wheels ---------- */

const Plain = highlightsModule.variants.figures!

function Wheels(p: VariantProps<"highlights">) {
  if (p.ctx.editing) return <Plain {...p} />
  const items = p.section.data.items.filter((h) => /\d/.test(h.value))
  return (
    <Block type="highlights" className="pf-hl">
      <dl className="pt-wheels" data-pf-items="">
        {items.map((h, i) => (
          <div key={i} className="pt-count" data-pf-item="">
            <dt>{h.label}</dt>
            <dd style={{ "--n": Math.max(4, h.value.length) } as CSSProperties}>
              <span className="pt-sr">{h.value}</span>
              <span className="pt-cells" aria-hidden="true">
                {Array.from(h.value).map((c, j) =>
                  /\d/.test(c) ? (
                    <span key={j} className="pt-cell">
                      <span className="pt-reel" style={{ "--d": Number(c) } as CSSProperties} data-pt-reel="">
                        {Array.from({ length: 10 }, (_, d) => (
                          <b key={d}>{d}</b>
                        ))}
                      </span>
                    </span>
                  ) : (
                    <span key={j} className="pt-char">{c === " " ? " " : c}</span>
                  )
                )}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  )
}

/* ---------- contact: tear-off slip ---------- */

const Slip = contactModule.variants.card!

function Contact(p: VariantProps<"contact">) {
  const hero = p.ctx.doc.sections.find((s) => s.type === "hero")
  const name = hero?.type === "hero" ? hero.data.name : p.ctx.doc.meta.title
  return (
    <div className="pt-tear">
      <Slip {...p} />
      <Postmark name={name} place={p.section.data.location} />
    </div>
  )
}

const R = ".pf[data-pf-theme=paper-trail]"
const HOLE = "radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--de-fg) 18%,var(--de-bg)) .3rem,transparent .34rem)"

export const paperTrail: PortfolioTheme = {
  sections: {
    hero: { split: intro("split"), banner: intro("banner"), card: intro("card") },
    highlights: { figures: Wheels },
    contact: { card: Contact },
  },
  css: String.raw`
${R}{--de-max:68rem!important;--pt-mono:var(--de-font-mono)}
${R} .pf-sec{background:none}
@container pf (min-width:62rem){
  ${R} .pf-main{border-inline:1px dashed var(--de-border);margin-inline:2.5rem}
  ${R} .pf-shell{background:${HOLE} .5rem 0/1.5rem 1.75rem repeat-y,${HOLE} calc(100% - .5rem) 0/1.5rem 1.75rem repeat-y}
}
${R} .pf-title{display:flex;align-items:center;gap:1rem;font-size:clamp(1.625rem,4cqi,2.25rem)}
${R} .pf-title::after{content:"";flex:1;min-width:1rem;height:4px;border-block:1px solid var(--de-primary)}
${R} .pf-meta,${R} .pf-tools,${R} .pf-price,${R} .pf-contact__rows dt{font-family:var(--pt-mono);font-size:.8125rem}
${R} .pf-btn{border-radius:2px}

${R} .pf-sec--hero{padding-top:clamp(2.5rem,6cqi,4.5rem)}
${R} .pt-hero{display:grid;gap:clamp(2.5rem,7cqi,5rem)}
${R} .pt-hero__main{position:relative;min-width:0}
${R} .pf-hero__name{max-width:none;font-size:min(5.75rem,calc(165cqi / var(--pf-long)))}
${R} .pf-hero__role{font-family:var(--pt-mono);font-size:clamp(1rem,2cqi,1.125rem);font-weight:500;color:var(--de-primary)}
@container pf (min-width:56rem){
  ${R} .pt-hero{grid-template-columns:minmax(0,1fr) 19rem;align-items:start}
  ${R} .pf-hero__name{font-size:min(5.75rem,calc(86cqi / var(--pf-long)))}
  ${R} .pt-strip{grid-column:1/-1}
}
${R} .pt-printer{position:relative;width:100%;max-width:19rem;min-width:0;justify-self:center}
${R} .pt-slot{position:relative;z-index:1;display:block;height:.9rem;border-radius:.45rem;background:var(--de-fg);box-shadow:inset 0 -.3rem 0 color-mix(in srgb,var(--de-fg) 70%,var(--de-bg)),0 .5rem .8rem -.35rem color-mix(in srgb,var(--de-fg) 60%,transparent)}
${R} .pt-feed{margin:-.4rem .9rem 0;padding:0 .6rem 1.5rem;margin-inline:.3rem;overflow:hidden}
${R} .pt-receipt{padding:2rem 1.25rem 2.25rem;background:#fff;color:#1b1b1b;font-family:var(--pt-mono);font-size:.8125rem;line-height:1.5;text-align:center;filter:drop-shadow(0 8px 10px rgb(0 0 0 / .12));clip-path:polygon(0 0,100% 0,100% calc(100% - .5rem),95% 100%,90% calc(100% - .5rem),85% 100%,80% calc(100% - .5rem),75% 100%,70% calc(100% - .5rem),65% 100%,60% calc(100% - .5rem),55% 100%,50% calc(100% - .5rem),45% 100%,40% calc(100% - .5rem),35% 100%,30% calc(100% - .5rem),25% 100%,20% calc(100% - .5rem),15% 100%,10% calc(100% - .5rem),5% 100%,0 calc(100% - .5rem))}
${R} .pt-receipt__name{font-weight:600;font-size:.9375rem;overflow-wrap:anywhere}
${R} .pt-receipt dl{margin-block:1.1rem;padding-top:.8rem;border-top:1px dashed #1b1b1b88}
${R} .pt-receipt dl>div{display:flex;align-items:baseline;gap:.5rem;padding-block:.15rem}
${R} .pt-receipt dl>div::before{content:"";order:1;flex:1;border-bottom:1px dotted #1b1b1b66}
${R} .pt-receipt dd{order:2;font-variant-numeric:tabular-nums}
${R} .pt-total{margin-top:.6rem;padding-top:.7rem!important;border-top:1px dashed #1b1b1b88;font-weight:600;font-size:1.0625rem}
${R} .pt-bars{display:flex;height:2.75rem}
${R} .pt-bars i{flex:1 1 1px;background:#1b1b1b}
${R} .pt-thermal{margin-bottom:1.1rem;aspect-ratio:1;background:#fff}
${R} .pt-thermal img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.45) brightness(1.12);mix-blend-mode:multiply}
${R} .pt-strip{position:relative;aspect-ratio:21/8;padding-block:1.5rem;background:radial-gradient(circle,var(--de-bg) .34rem,transparent .38rem) 0 .05rem/1.75rem 1.4rem round no-repeat,radial-gradient(circle,var(--de-bg) .34rem,transparent .38rem) 0 calc(100% - .05rem)/1.75rem 1.4rem round no-repeat,var(--de-fg)}
@container pf (max-width:40rem){${R} .pt-strip{aspect-ratio:4/3}}
${R} .pt-strip img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .pt-post{position:relative;width:max-content;margin-top:2.5rem}
${R} .pt-stamp{width:10rem;aspect-ratio:4/5;padding:.7rem;background:#fff;-webkit-mask:radial-gradient(circle,transparent .26rem,#000 .3rem) -.5rem -.5rem/1rem 1rem;mask:radial-gradient(circle,transparent .26rem,#000 .3rem) -.5rem -.5rem/1rem 1rem,linear-gradient(#000 0 0) center/calc(100% - 1rem) calc(100% - 1rem) no-repeat;rotate:-3deg}
${R} .pt-stamp img{width:100%;height:100%;object-fit:cover}
${R} .pt-mark{width:8.5rem;height:8.5rem;color:var(--de-primary);rotate:-14deg;mix-blend-mode:multiply;overflow:visible}
${R} .pt-post .pt-mark{position:absolute;left:6.5rem;bottom:-1.5rem}
${R} .pt-mark__ring{font-family:var(--pt-mono);font-size:15px;font-weight:600;fill:currentColor}
${R} .pt-mark__mid{font-family:var(--de-font-display);font-size:54px;font-weight:700;fill:currentColor}

${R} .pf-nav{border:0;background:var(--de-bg);-webkit-backdrop-filter:none;backdrop-filter:none}
${R} .pf-nav__in{min-height:4rem;border-bottom:1px solid var(--de-border)}
${R} .pf-nav__link{font-family:var(--pt-mono);font-size:.8125rem!important}
@container pf (min-width:52rem){${R} .pf-nav:not([data-pf-many]){position:relative;background:none}}
${R} .pf-nav .th-drawer>summary{border-radius:2px;font-family:var(--pt-mono)}
${R} .th-drawer>nav{background:var(--de-bg)}
${R} .th-drawer nav li{border-bottom:1px dashed var(--de-border)}
${R} .th-drawer nav a{min-height:3.25rem;font-family:var(--pt-mono);font-size:1.125rem}

${R} .pt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
${R} .pt-wheels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:2rem 1.5rem}
${R} .pt-count{container-type:inline-size;display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:.75rem}
${R} .pt-count dt{max-width:24ch;font-size:.9375rem;color:var(--de-muted)}
${R} .pt-cells{display:flex;gap:3px;font-family:var(--pt-mono);font-weight:500;font-size:min(2.5rem,calc(112cqi / var(--n)));line-height:1.5}
${R} .pt-cell{width:1.02em;height:1.5em;overflow:hidden;border-radius:3px;background:linear-gradient(#0000 38%,#fff2 50%,#0000 62%),var(--de-fg);color:var(--de-bg);text-align:center}
${R} .pt-reel{display:block;transform:translateY(calc(var(--d)*-1.5em))}
${R} .pt-reel b{display:block;height:1.5em;font-weight:inherit}
${R} .pt-char{padding-inline:.06em;white-space:pre}

${R} .pf-rows{counter-reset:pt;border-block:2px solid var(--de-fg)}
${R} .pf-rows>li{counter-increment:pt;position:relative;border:0!important;padding:1.4rem 1rem 1.4rem 4rem;background:linear-gradient(90deg,transparent 2.95rem,var(--de-primary) 2.95rem,var(--de-primary) calc(2.95rem + 1px),transparent calc(2.95rem + 1px),transparent 3.15rem,var(--de-primary) 3.15rem,var(--de-primary) calc(3.15rem + 1px),transparent calc(3.15rem + 1px)) no-repeat}
${R} .pf-rows>li:nth-child(odd){background-color:var(--de-bg2)}
${R} .pf-rows>li::before{content:counter(pt);position:absolute;left:0;top:1.45rem;width:2.4rem;text-align:right;font-family:var(--pt-mono);font-size:.8125rem;color:var(--de-muted)}
${R} .pf-list>li{border-top-style:dashed}
${R} .pf-list>li:last-child{border-bottom-style:dashed}
${R} .pf-card{background:var(--de-bg);border-style:dashed}
${R} .pf-cols li{border-bottom-style:dotted;font-size:.9375rem}
${R} .pf-shot{padding:.5rem;background:#fff;border:1px solid var(--de-border);border-radius:0}
${R} .pf-about--lead .pf-prose>p:first-child{font-weight:500}

${R} .pt-tear{position:relative;border-top:2px dashed var(--de-fg);padding-top:clamp(2.5rem,7cqi,4.5rem)}
${R} .pf-sec--contact{padding-top:1rem}
${R} .pt-tear .pf-card{background:var(--de-bg2);border:0;padding-right:clamp(1.25rem,14cqi,10rem)}
${R} .pt-tear>.pt-mark{position:absolute;right:clamp(.5rem,6cqi,5rem);bottom:-2.25rem;width:clamp(6.5rem,20cqi,9.5rem);height:auto}
${R} .pt-tear{margin-bottom:2.5rem}
@container pf (max-width:40rem){${R} .pt-tear{margin-bottom:5rem}${R} .pt-tear>.pt-mark{bottom:-4.75rem}${R} .pt-tear .pf-card{padding-right:1.25rem}}
`,
}
