import type { CSSProperties } from "react"

import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { has } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Photo } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** Each word fills the width: Anton capitals average .46em, so the size comes from the letter count. */
function Shout({ name }: { name: string }) {
  const words = name.split(/\s+/).filter(Boolean)
  return (
    <h1 className="bn-name" style={{ "--lines": words.length } as CSSProperties}>
      {words.map((w, i) => (
        <span key={i} className="bn-word" style={{ "--n": w.length } as CSSProperties} data-bn-word="">
          <span>{w}</span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  )
}

function star(points: number, outer: number, inner: number) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer
    const a = (i * Math.PI) / points
    return `${(100 + r * Math.sin(a)).toFixed(1)},${(100 - r * Math.cos(a)).toFixed(1)}`
  }).join(" ")
}

function Burst({ name }: { name: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("")
  return (
    <svg className="bn-burst" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <polygon points={star(16, 98, 80)} data-bn-spin="" />
      <text x="100" y="130" textAnchor="middle">
        {initials.toUpperCase()}
      </text>
    </svg>
  )
}

/** Their own trades, running past. The real list is in Skills, so this copy is hidden from readers. */
function Ticker({ ctx, title }: { ctx: Hero["ctx"]; title: string }) {
  const skills = ctx.doc.sections.flatMap((s) => (s.type === "skills" ? s.data.items : [])).filter(has).slice(0, 8)
  const words = [title, ...skills].filter(has)
  if (words.length < 3) return null
  const row = (
    <span>
      {words.map((w, i) => (
        <i key={i}>{w}</i>
      ))}
    </span>
  )
  return (
    <div className="bn-ticker" aria-hidden="true">
      <div>
        {row}
        {row}
      </div>
    </div>
  )
}

const intro = (kind: "split" | "banner" | "card") =>
  function LoudHero(p: Hero) {
    const { name, title, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={`bn-hero bn-hero--${kind}${src ? " bn-hero--photo" : ""}`}>
        <span className="bn-rays" aria-hidden="true" data-bn-rays="" />
        {src && kind === "banner" ? <Photo src={src} alt={name} className="bn-back" /> : null}
        <div className="pf-wrap bn-stage">
          {p.ctx.editing ? <Name {...p} className="bn-name bn-name--edit" /> : <Shout name={name} />}
          {src && kind !== "banner" ? <Photo src={src} alt={name} className={kind === "split" ? "bn-cut" : "bn-spot"} /> : <Burst name={name} />}
          <div className="bn-slab">
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
        </div>
        <Ticker ctx={p.ctx} title={title} />
      </div>
    )
  }

const R = ".pf[data-pf-theme=big-noise]"

export const bigNoise: PortfolioTheme = {
  sections: { hero: { split: intro("split"), banner: intro("banner"), card: intro("card") } },
  css: String.raw`
${R}{--de-max:78rem!important;--bn-ink:#190a12;--bn-ease:cubic-bezier(.16,1,.3,1)}
${R} .pf-sec--hero{padding:0;overflow:hidden}
${R} .bn-hero{position:relative;isolation:isolate;container:bn/inline-size}
${R} .bn-rays{position:absolute;z-index:-1;left:60%;top:38%;width:240cqi;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(var(--de-bg2) 0 7.5deg,transparent 0 15deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 46%);mask:radial-gradient(circle,#000 10%,transparent 46%)}
${R} .bn-stage{position:relative;display:grid;padding-block:clamp(1.5rem,4cqi,3rem) clamp(2rem,5cqi,4rem)}
${R} .bn-name{font-family:var(--de-font-display);font-weight:400;text-transform:uppercase;color:var(--de-fg)}
${R} .bn-word{display:block;white-space:nowrap;line-height:1.04;font-size:min(calc(88cqi / (var(--n) * .47)),calc(46cqi / var(--lines)),21rem)}
${R} .bn-word>span{display:inline-block}
${R} .bn-name--edit{max-width:none;font-size:clamp(3rem,10cqi,8rem);line-height:1}
${R} .bn-burst{position:absolute;right:var(--de-pad-x);top:clamp(1rem,3cqi,2rem);width:clamp(5.5rem,17cqi,14rem);height:auto;rotate:12deg;overflow:visible}
${R} .bn-burst polygon{fill:var(--de-accent);transform-box:fill-box;transform-origin:center}
${R} .bn-burst text{font-family:var(--de-font-display);font-size:84px;fill:var(--bn-ink)}
${R} .bn-slab{position:relative;z-index:2;justify-self:start;max-width:34rem;margin-top:clamp(1rem,3cqi,2rem);padding:clamp(1.25rem,3cqi,2rem);background:var(--de-accent);color:var(--bn-ink)}
${R} .bn-slab .pf-hero__role{margin:0;font-family:var(--de-font-display);font-weight:400;font-size:clamp(1.375rem,3.4cqi,2.125rem);line-height:1.1;text-transform:uppercase;color:inherit}
${R} .bn-slab .pf-hero__tagline{color:inherit;font-weight:500}
${R} .bn-slab .pf-btn{background:var(--bn-ink);border-color:var(--bn-ink);color:var(--de-accent)}
${R} .bn-slab .pf-btn--quiet{background:none;color:var(--bn-ink)}
${R} .bn-slab .pf-social__link{border-color:var(--bn-ink);color:var(--bn-ink)}
${R} .bn-slab .pf-btn:hover,${R} .bn-slab .pf-social__link:hover{transform:translate(-3px,-3px);box-shadow:3px 3px 0 color-mix(in srgb,var(--bn-ink) 45%,transparent)}
${R} .bn-slab :focus-visible{outline-color:var(--bn-ink)}

${R} .bn-cut{position:relative;z-index:1;width:min(78%,24rem);aspect-ratio:4/5;margin:1.5rem .75rem -3rem auto;border:.6rem solid var(--de-accent);rotate:4deg;box-shadow:.8rem .8rem 0 var(--bn-ink)}
${R} .bn-cut img,${R} .bn-spot img,${R} .bn-back img{width:100%;height:100%;object-fit:cover}
${R} .bn-spot{position:relative;z-index:1;width:min(80%,25rem);aspect-ratio:1;margin:2.75rem auto -3rem;border-radius:50%;overflow:hidden;background:var(--de-bg2);box-shadow:0 0 0 .8rem var(--bn-ink),0 0 0 1.5rem var(--de-accent)}
${R} .bn-spot img{filter:grayscale(1) contrast(1.25);mix-blend-mode:multiply}
${R} .bn-back{aspect-ratio:16/6;max-height:32rem;width:100%;overflow:hidden;background:var(--de-bg);border-bottom:.75rem solid var(--bn-ink)}
@container bn (max-width:40rem){${R} .bn-back{aspect-ratio:5/4}}
${R} .bn-back img{object-position:50% 22%;filter:grayscale(1) contrast(1.25) brightness(1.2);mix-blend-mode:multiply}
${R} .bn-hero--banner.bn-hero--photo .bn-burst{display:none}
@container bn (min-width:52rem){
  ${R} .bn-hero--photo:not(.bn-hero--banner) .bn-slab{grid-column:1;grid-row:2;align-self:end}
  ${R} .bn-hero--photo:not(.bn-hero--banner) .bn-stage{grid-template-columns:minmax(0,1fr) minmax(0,24rem);column-gap:2rem}
  ${R} .bn-hero--photo .bn-name{grid-column:1/-1}
  ${R} .bn-cut,${R} .bn-spot{grid-column:2;grid-row:2;width:100%;margin:1.5rem 0 0}
  ${R} .bn-hero--photo .bn-word{font-size:min(calc(88cqi / (var(--n) * .47)),calc(34cqi / var(--lines)),17rem)}
}
${R} .bn-ticker{overflow:hidden;padding-block:.7rem;background:var(--bn-ink);color:var(--de-accent);font-family:var(--de-font-display);font-size:clamp(1.125rem,2.6cqi,1.75rem);text-transform:uppercase;white-space:nowrap}
${R} .bn-ticker>div{display:flex;width:max-content}
${R} .bn-ticker i{font-style:normal}
${R} .bn-ticker i::after{content:"";display:inline-block;width:.62em;height:.62em;margin-inline:.8em;background:var(--de-bg);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}

${R} .pf-title{font-size:clamp(3rem,13cqi,9rem);line-height:.98;letter-spacing:0;text-transform:uppercase;border-top:0;padding-top:0;margin-bottom:clamp(1.25rem,4cqi,2.5rem)}
${R} .pf-item__title{font-size:clamp(1.5rem,3.6cqi,2.25rem);line-height:1.08;letter-spacing:0;text-transform:uppercase}
${R} .pf-nav{border:0;background:var(--bn-ink);color:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}
${R} .pf-nav__brand{text-transform:uppercase;letter-spacing:.02em}
${R} .pf-nav a.pf-nav__link{color:#ffffffd0;font-weight:500}
${R} .pf-nav a.pf-nav__link:is(:hover,[aria-current]){color:var(--de-accent)}
${R} .pf-nav .th-drawer>summary{border-color:#fff6;border-radius:0}
${R} .th-drawer>nav{border:0;background:var(--bn-ink);color:#fff}
${R} .th-drawer nav a{font-size:clamp(2rem,9cqi,2.75rem);line-height:1;text-transform:uppercase}
${R} .th-drawer nav a:is(:hover,[aria-current]){color:var(--de-accent)}
${R} .pf-nav :focus-visible{outline-color:var(--de-accent)}

${R} .pf-rows{display:grid;gap:clamp(1rem,2.5cqi,1.5rem)}
${R} .pf-rows>li{position:relative;border:0!important;padding:0;gap:0;background:var(--de-accent);color:var(--bn-ink);-webkit-mask:radial-gradient(circle at var(--cut-x) 0,#0000 .7rem,#000 .74rem) top/100% 51% no-repeat,radial-gradient(circle at var(--cut-x) 100%,#0000 .7rem,#000 .74rem) bottom/100% 51% no-repeat;mask:radial-gradient(circle at var(--cut-x) 0,#0000 .7rem,#000 .74rem) top/100% 51% no-repeat,radial-gradient(circle at var(--cut-x) 100%,#0000 .7rem,#000 .74rem) bottom/100% 51% no-repeat;--cut-x:-2rem;transition:rotate .4s var(--bn-ease),translate .4s var(--bn-ease)}
${R} .pf-row__side{padding:1.25rem 1.5rem;border-bottom:3px dotted var(--bn-ink)}
${R} .pf-row__main{padding:1.25rem 1.5rem 1.6rem}
${R} .pf-row__side .pf-meta{font-family:var(--de-font-mono);color:inherit}
${R} .pf-row__side .pf-item__sub{font-weight:700;font-size:1.125rem;color:inherit}
${R} .pf-rows .pf-bullets,${R} .pf-rows .pf-desc{color:color-mix(in srgb,var(--bn-ink) 82%,var(--de-accent))}
${R} .pf-rows .pf-bullets li::before{background:var(--bn-ink)}
@container pfbody (min-width:40rem){
  ${R} .pf-rows>li{--cut-x:17rem;grid-template-columns:17rem minmax(0,1fr);column-gap:0}
  ${R} .pf-row__side{border-bottom:0;border-right:3px dotted var(--bn-ink);margin-block:1rem;padding-block:.5rem}
  ${R} .pf-rows>li:nth-child(even){rotate:.5deg}
  ${R} .pf-rows>li:nth-child(odd){rotate:-.4deg}
}
@media (hover:hover){${R} .pf-rows>li:hover{rotate:0deg;translate:.6rem 0}}

${R} .pf-sec--projects,${R} .pf-sec--highlights{background:var(--de-bg2)}
${R} .pf-projects--gallery .pf-gallery{gap:clamp(.75rem,2cqi,1.25rem)}
${R} .pf-tile{transition:translate .4s var(--bn-ease)}
${R} .pf-tile.pf-item--text{min-height:17rem;background:var(--de-bg);color:var(--de-fg)}
${R} .pf-tile.pf-item--text:nth-child(3n+2){background:var(--bn-ink);color:var(--de-accent);--de-fg:var(--de-accent);--de-muted:color-mix(in srgb,var(--de-accent) 84%,var(--bn-ink));--de-primary:var(--de-accent)}
${R} .pf-tile.pf-item--text:nth-child(3n){background:var(--de-accent);color:var(--bn-ink);--de-fg:var(--bn-ink);--de-muted:var(--bn-ink);--de-primary:var(--bn-ink)}
${R} .pf-tile.pf-item--text .pf-item__title{font-size:clamp(2rem,5.4cqi,3.5rem);line-height:1}
${R} .pf-tile .pf-desc,${R} .pf-tile .pf-tools{color:inherit}
${R} .pf-media,${R} .pf-shot{border-radius:0;background:var(--de-bg)}
${R} .pf-media img,${R} .pf-shot img{transition:filter .5s,transform .6s var(--bn-ease)}
@media (hover:hover){
  ${R} .pf-media img,${R} .pf-shot img{filter:grayscale(1) contrast(1.1)}
  ${R} .pf-item:hover .pf-media img,${R} .pf-item:hover .pf-shot img,${R} .pf-media:focus-within img{filter:none}
  ${R} .pf-tile:hover{translate:0 -.4rem}
}
${R} .pf-fig{border-top:.4rem solid var(--de-fg)}
${R} .pf-fig__value{font-size:clamp(3.25rem,11cqi,6.5rem);letter-spacing:0}
${R} .pf-inline{font-size:clamp(1.75rem,6cqi,3.75rem);line-height:1.1;letter-spacing:0;text-transform:uppercase}
${R} .pf-quote blockquote{font-size:clamp(1.75rem,5cqi,3.25rem);line-height:1.1;letter-spacing:0;text-transform:uppercase}
${R} .pf-about--lead .pf-prose>p:first-child{font-size:clamp(1.75rem,4.6cqi,3rem);line-height:1.08;font-weight:400;letter-spacing:0;max-width:26ch}
${R} .pf-contact--footer{background:var(--bn-ink);color:var(--de-accent)}
${R} .pf-contact--footer .pf-link{color:inherit;font-size:clamp(1.0625rem,2.6cqi,1.5rem);font-weight:600}
${R} .pf-contact--footer dt{color:inherit;opacity:.85}
${R} .pf-contact__headline{max-width:none;font-size:clamp(3rem,14cqi,11rem);line-height:.95;text-transform:uppercase}
@media (prefers-reduced-motion:no-preference){
  ${R} .bn-burst polygon{animation:bn-spin 28s linear infinite}
  ${R} .bn-ticker>div{animation:bn-run 32s linear infinite}
  ${R} .bn-ticker:hover>div{animation-play-state:paused}
}
@media (prefers-reduced-motion:reduce){${R} *{transition-duration:.01ms!important}}
@keyframes bn-spin{to{transform:rotate(360deg)}}
@keyframes bn-run{to{transform:translateX(-50%)}}
`,
}
