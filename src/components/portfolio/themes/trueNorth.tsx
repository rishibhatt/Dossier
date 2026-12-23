import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, DrawerBar, nameVars, PARTS_CSS, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

const spoke = (deg: number, r1: number, r2: number) => {
  const a = (deg * Math.PI) / 180
  return `M${(200 + Math.sin(a) * r1).toFixed(1)} ${(200 - Math.cos(a) * r1).toFixed(1)}L${(200 + Math.sin(a) * r2).toFixed(1)} ${(200 - Math.cos(a) * r2).toFixed(1)}`
}

/** A compass, drawn line by line on load; the needle turns as the page scrolls. */
function Compass() {
  return (
    <svg className="tn-compass" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.25">
        {[190, 150, 70].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} pathLength="1" data-tn-draw="" />
        ))}
        <path d="M0 200H400M200 0V400" strokeDasharray="10 5 2 5" opacity=".6" />
        <path d={Array.from({ length: 72 }, (_, i) => spoke(i * 5, i % 6 ? 180 : 166, 190)).join("")} />
      </g>
      <g className="tn-needle" data-tn-needle="">
        <path d="M200 62 218 200H182Z" fill="var(--de-primary)" />
        <path d="M200 338 218 200H182Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </g>
      <circle cx="200" cy="200" r="7" fill="var(--de-bg)" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

const sheet = (kind: "split" | "banner" | "card") =>
  function Sheet(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("pf-wrap tn-sheet", `tn-sheet--${kind}`, src && "tn-sheet--photo")} style={nameVars(name)}>
        <div className="tn-name">
          <Name {...p} />
          <span className="tn-dim" aria-hidden="true" data-tn-dim="" />
        </div>
        <div className="tn-fig">{src ? <Photo src={src} alt={name} className="tn-photo" /> : <Compass />}</div>
        <div className="tn-notes">
          <Role {...p} />
          <Tagline {...p} />
          <Ctas ctx={p.ctx} />
          <Socials ctx={p.ctx} />
        </div>
      </div>
    )
  }

/** One route through the jobs: the line is travelled as you read. */
function Route({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp tn-route">
      <ol>
        <li className="tn-route__line" aria-hidden="true">
          <span className="th-beam" data-th-beam="" />
        </li>
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          return (
            <li key={i} className="pf-item tn-stop" data-pf-reveal="">
              <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
              <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
              {has(e.company) || editing ? <T as="p" className="pf-item__sub" path={at("company")} value={e.company} /> : null}
              <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

function Plates({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="tn-plates">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item tn-plate", !has(p.imageUrl) && "tn-plate--text")} data-pf-item="">
            <Cover p={p} />
            <div className="tn-plate__words">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** Wide: a ruler down the left edge, one long tick per section. Narrow: the drawer bar. */
function Ruler({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <div className="tn-bar">
        <DrawerBar items={items} name={name} />
      </div>
      <header className="tn-ruler">
        <nav aria-label={`${name}, sections`}>
          <ul>
            <li>
              <a href="#pf-top" data-th-spy="">
                <span>Start</span>
              </a>
            </li>
            {items.map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  <span>{it.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  )
}

const R = ".pf[data-pf-theme=true-north]"
const CORNERS =
  "linear-gradient(currentColor,currentColor) 0 0/.9rem 1px,linear-gradient(currentColor,currentColor) 0 0/1px .9rem,linear-gradient(currentColor,currentColor) 100% 0/.9rem 1px,linear-gradient(currentColor,currentColor) 100% 0/1px .9rem,linear-gradient(currentColor,currentColor) 0 100%/.9rem 1px,linear-gradient(currentColor,currentColor) 0 100%/1px .9rem,linear-gradient(currentColor,currentColor) 100% 100%/.9rem 1px,linear-gradient(currentColor,currentColor) 100% 100%/1px .9rem"

export const trueNorth: PortfolioTheme = {
  Nav: Ruler,
  sections: {
    hero: { split: sheet("split"), banner: sheet("banner"), card: sheet("card") },
    experience: { timeline: Route },
    projects: { cards: Plates },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:74rem!important;--tn-line:color-mix(in srgb,var(--de-fg) 11%,transparent);background-image:linear-gradient(var(--tn-line) 1px,transparent 1px),linear-gradient(90deg,var(--tn-line) 1px,transparent 1px);background-size:2.5rem 2.5rem}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .tn-bar{display:contents}
${R} .th-bar{border-bottom:1px solid var(--de-fg)}
${R} .tn-ruler{display:none}
@media (pointer:coarse){${R} .tn-ruler a{min-height:2.75rem!important}}
@container pf (min-width:64rem){
  ${R} .tn-bar{display:none}
  ${R} .tn-ruler{display:block;position:sticky;top:0;z-index:30;height:0}
  ${R} .tn-ruler nav{display:flex;align-items:safe center;overflow-y:auto;scrollbar-width:none;width:9.5rem;height:var(--pf-vh,100dvh);pointer-events:none;background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--de-fg) 55%,transparent) 0 1px,transparent 1px .7rem) 0 0/.7rem 100% no-repeat}
  ${R} .tn-ruler a{display:flex;align-items:center;gap:.6rem;min-height:2rem;font-size:.875rem;color:var(--de-muted);pointer-events:auto;transition:color .2s}
  ${R} .tn-ruler a::before{content:"";width:2.6rem;height:2px;background:currentColor;transform:scaleX(.5);transform-origin:left;transition:transform .45s var(--th-ease)}
  ${R} .tn-ruler a span{transform:translateX(-1.3rem);transition:transform .45s var(--th-ease)}
  ${R} .tn-ruler a:hover,${R} .tn-ruler a[aria-current]{color:var(--de-fg)}
  ${R} .tn-ruler a[aria-current]{color:var(--de-primary)}
  ${R} .tn-ruler a:hover::before,${R} .tn-ruler a[aria-current]::before{transform:none}
  ${R} .tn-ruler a:hover span,${R} .tn-ruler a[aria-current] span{transform:none}
  ${R} .pf-main{padding-left:8.5rem}
}
${R} .pf-sec--hero{padding-block:clamp(2rem,5cqi,4rem)}
${R} .tn-sheet{display:grid;gap:2rem;align-items:end}
${R} .pf-hero__name{max-width:none;font-size:min(calc(150cqi / var(--pf-long)),9rem);line-height:.92;letter-spacing:-.045em;text-wrap:balance}
${R} .tn-name{min-width:0}
${R} .tn-dim{display:block;height:1rem;margin-top:1.1rem;background:linear-gradient(var(--de-primary),var(--de-primary)) 0 50%/100% 1px no-repeat,linear-gradient(var(--de-primary),var(--de-primary)) 0 0/1px 100% no-repeat,linear-gradient(var(--de-primary),var(--de-primary)) 100% 0/1px 100% no-repeat;transform-origin:left}
${R} .tn-fig{justify-self:center;width:min(100%,24rem)}
${R} .tn-compass{display:block;width:100%;height:auto;overflow:visible}
${R} .tn-compass circle[pathLength]{stroke-dasharray:1 0}
${R} .tn-needle{transform-box:view-box;transform-origin:50% 50%;rotate:calc(24deg + var(--turn,0deg))}
${R} .tn-photo{position:relative;padding:.75rem;background:${CORNERS};background-repeat:no-repeat}
${R} .tn-photo img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 22%}
${R} .tn-sheet--banner.tn-sheet--photo .tn-fig{width:100%}
${R} .tn-sheet--banner .tn-photo img{aspect-ratio:4/3}
${R} .tn-sheet--card .tn-photo{border-radius:50%;background:none;border:1px solid currentColor}
${R} .tn-sheet--card .tn-photo img{aspect-ratio:1;border-radius:50%}
${R} .tn-sheet--card .tn-photo::before,${R} .tn-sheet--card .tn-photo::after{content:"";position:absolute;left:50%;top:-1.5rem;width:1px;height:calc(100% + 3rem);background:var(--de-primary);clip-path:polygon(0 0,100% 0,100% 9%,0 9%,0 91%,100% 91%,100% 100%,0 100%)}
${R} .tn-sheet--card .tn-photo::after{rotate:90deg}
@container pf (min-width:48rem){
  ${R} .tn-sheet{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:clamp(2rem,5cqi,4.5rem)}
  ${R} .tn-sheet .tn-fig{grid-column:2;grid-row:1/span 2;align-self:center}
  ${R} .tn-sheet .pf-hero__name{font-size:min(calc(82cqi / var(--pf-long)),8.5rem)}
  ${R} .tn-sheet--banner.tn-sheet--photo{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
  ${R} .tn-sheet--banner.tn-sheet--photo .tn-fig{grid-column:1/-1;grid-row:1}
  ${R} .tn-sheet--banner .tn-photo img{aspect-ratio:21/9}
}
${R} .pf-hero__role{margin:0}
${R} .pf-btn,${R} .pf-social__link{border-radius:0}
${R} .pf-title{font-size:clamp(1.75rem,3.6cqi,2.5rem)!important;letter-spacing:-.035em}

${R} .tn-route ol{position:relative;display:grid;gap:clamp(2rem,5cqi,3.25rem);padding-left:2.25rem}
${R} .tn-route__line{position:absolute;left:.4rem;top:.5rem;bottom:0}
${R} .tn-route__line .th-beam{inset-block:0;left:0}
${R} .tn-stop{position:relative}
${R} .tn-stop::before{content:"";position:absolute;left:-2.25rem;top:.2rem;width:.9rem;height:.9rem;background:var(--de-bg);border:2px solid var(--de-primary);rotate:45deg}
${R} .tn-stop .pf-item__title{margin-top:.25rem;font-size:clamp(1.25rem,2.6cqi,1.625rem)}
${R} .tn-plates ul{display:grid;gap:clamp(1.25rem,3cqi,2rem)}
@container pfbody (min-width:40rem){${R} .tn-plates ul{grid-template-columns:repeat(2,minmax(0,1fr))}${R} .tn-plate:first-child:nth-last-child(odd){grid-column:1/-1}}
${R} .tn-plate{position:relative;padding:.75rem;background:${CORNERS},var(--de-bg);background-repeat:no-repeat;transition:color .3s}
${R} .tn-plate:hover{color:var(--de-primary)}
${R} .tn-plate .th-cover{aspect-ratio:16/10;border-radius:0;margin-bottom:.25rem}
${R} .tn-plate__words{padding:1rem .75rem .75rem;color:var(--de-fg)}
${R}[data-pf-card] .pf-sec .pf-card{background:var(--de-bg);border:1px solid var(--de-fg);border-radius:0}
${R} .pf-shot,${R} .pf-video{border-radius:0}
${R} .pf-fig{border-top:1px solid var(--de-fg);background:linear-gradient(var(--de-fg),var(--de-fg)) 0 0/1px .8rem no-repeat,linear-gradient(var(--de-fg),var(--de-fg)) 100% 0/1px .8rem no-repeat}
${R} .pf-contact__rows>div{border-color:var(--de-fg)}
`,
}
