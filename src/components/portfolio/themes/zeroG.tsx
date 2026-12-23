import type { CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { firstOfType } from "@/components/portfolio/sections/anchors"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Cover, Letters, nameVars, PARTS_CSS, PhoneBar, Photo, skillsOf } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

function Words(p: Hero) {
  const { name } = p.section.data
  return (
    <div className="zg-words" style={nameVars(name)}>
      {canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}
      <Role {...p} />
      <Tagline {...p} />
      <Ctas ctx={p.ctx} />
      <Socials ctx={p.ctx} />
    </div>
  )
}

/** Cards adrift in depth: the photo, then the person's own project pictures, then their skills. */
function Drift({ p, src }: { p: Hero; src?: string }) {
  const { name } = p.section.data
  const covers = (firstOfType(p.ctx.doc, "projects")?.data.items ?? []).filter((x) => has(x.imageUrl)).slice(0, 2)
  const skills = skillsOf(p.ctx.doc).slice(0, 3)
  return (
    <div className="zg-scene" data-zg-scene="" aria-hidden={src ? undefined : true}>
      <div className="zg-space">
        {src ? (
          <Photo src={src} alt={name} className="zg-card zg-card--main" />
        ) : (
          <div className="zg-card zg-card--main zg-card--type">
            <b>
              {name
                .split(/\s+/)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </b>
          </div>
        )}
        {covers.map((c, i) => (
          <div key={i} className={`zg-card zg-card--side${i}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.imageUrl!.trim()} alt="" referrerPolicy="no-referrer" />
          </div>
        ))}
        {skills.map((s, i) => (
          <span key={s} className={`zg-tag zg-tag--${i}`} aria-hidden="true">
            {s}
          </span>
        ))}
      </div>
    </div>
  )
}

function Adrift(p: Hero) {
  return (
    <div className="pf-wrap zg-hero zg-hero--split">
      <Words {...p} />
      <Drift p={p} src={p.section.data.imageUrl?.trim()} />
    </div>
  )
}

/** The picture lies back like a tabletop and stands up as the page scrolls. */
function Landing(p: Hero) {
  const src = p.section.data.imageUrl?.trim()
  if (!src) return <Adrift {...p} />
  return (
    <div className="pf-wrap zg-hero zg-hero--banner">
      <Words {...p} />
      <div className="zg-table" data-zg-table="">
        <Photo src={src} alt={p.section.data.name} className="zg-table__top" />
      </div>
    </div>
  )
}

/** A pass on a lanyard that swings with the pointer. */
function Pass(p: Hero) {
  const { name, title, imageUrl } = p.section.data
  const src = imageUrl?.trim()
  return (
    <div className="pf-wrap zg-hero zg-hero--card">
      <Words {...p} />
      <div className="zg-pass-space" data-zg-scene="">
        <div className="zg-space zg-pass">
          {src ? <Photo src={src} alt={name} className="zg-pass__pic" /> : null}
          <p aria-hidden="true">
            <b>{name}</b>
            {title}
          </p>
        </div>
      </div>
    </div>
  )
}

/** Each project card pins in place and the next one slides over it. */
function Stack({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="zg-stack">
      <ul data-zg-stack="">
        {section.data.items.map((p, i) => (
          <li key={i} className="pf-item" style={{ "--i": i } as CSSProperties}>
            <article className={cx("zg-slab", !has(p.imageUrl) && "zg-slab--text")}>
              <div className="zg-slab__words">
                <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
              </div>
              <Cover p={p} />
            </article>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** Links that flip to their filled side. Past the width it scrolls sideways. */
function Flaps({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} place="float" />
      <header className="zg-nav">
        <nav aria-label={`${name}, sections`}>
          <ul>
            <li>
              <a href="#pf-top" data-th-spy="">
                {name.split(/\s+/)[0]}
              </a>
            </li>
            {items.map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  {it.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  )
}

const R = ".pf[data-pf-theme=zero-g]"

export const zeroG: PortfolioTheme = {
  Nav: Flaps,
  sections: {
    hero: { split: Adrift, banner: Landing, card: Pass },
    projects: { cards: Stack },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:76rem!important;--zg-shadow:0 1px 2px color-mix(in srgb,var(--de-fg) 16%,transparent),0 2.5rem 3.5rem -2rem color-mix(in srgb,var(--de-fg) 55%,transparent)}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
@container pf (max-width:47.99rem){
  ${R} .th-drawer:not([open])>summary{border-radius:.9rem;background:var(--de-fg);color:var(--de-bg);box-shadow:0 1rem 2rem -1.25rem color-mix(in srgb,var(--de-fg) 70%,transparent)}
  ${R} .th-drawer>nav{border:0;border-radius:1.5rem 0 0 1.5rem}
  ${R} .th-drawer nav a{padding-inline:1rem;margin-inline:-1rem;border-radius:.9rem;font-size:1.375rem}
  ${R} .th-drawer nav a[aria-current]{background:var(--de-fg);color:var(--de-bg);transform:none}
}
${R} .zg-nav{position:sticky;top:.75rem;z-index:30;display:flex;justify-content:center;height:0;pointer-events:none}
${R} .zg-nav nav{max-width:calc(100cqi - 1.5rem);height:max-content;overflow-x:auto;scrollbar-width:none;border-radius:.9rem;background:var(--de-bg2);box-shadow:0 1rem 2rem -1.25rem color-mix(in srgb,var(--de-fg) 70%,transparent);pointer-events:auto}
${R} .zg-nav ul{display:flex;width:max-content;padding:.25rem;perspective:30rem}
${R} .zg-nav a{display:flex;align-items:center;min-height:2.75rem;padding-inline:1rem;border-radius:.7rem;font-size:.9375rem;font-weight:500;white-space:nowrap;transform-origin:50% 100%;transition:background-color .25s,color .25s,transform .5s var(--th-ease)}
${R} .zg-nav a:hover{background:var(--de-bg)}
${R} .zg-nav a[aria-current]{background:var(--de-fg);color:var(--de-bg)}
${R} .zg-nav a:focus-visible{outline-offset:-3px}
${R} .pf-sec--hero{padding-block:clamp(6rem,11cqi,8rem) clamp(3rem,7cqi,5rem)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(116cqi / var(--pf-long)),7.5rem);line-height:.98;letter-spacing:-.06em;perspective:60rem}
${R} .th-char{transform-origin:50% 100%;backface-visibility:hidden}
${R} .zg-hero{display:grid;gap:3rem;align-items:center}
${R} .zg-words{min-width:0}
${R} .zg-scene,${R} .zg-pass-space{perspective:70rem;min-width:0}
${R} .zg-space{position:relative;transform-style:preserve-3d;transform:rotateX(var(--rx,7deg)) rotateY(var(--ry,-16deg))}
${R} .zg-scene .zg-space{width:min(88%,27rem);aspect-ratio:1;margin-inline:auto}
${R} .zg-card{position:absolute;overflow:hidden;border-radius:1.25rem;background:var(--de-bg2);box-shadow:var(--zg-shadow)}
${R} .zg-card img,${R} .zg-table__top img,${R} .zg-pass__pic img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .zg-card--main{inset:8% 20% 8% 16%}
${R} .zg-card--type{display:grid;place-items:center;background:var(--de-primary);color:var(--de-on-primary)}
${R} .zg-card--type b{font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:8rem;letter-spacing:-.08em;line-height:1}
${R} .zg-card--side0{width:44%;aspect-ratio:4/3;right:0;top:6%;transform:translateZ(5.5rem)}
${R} .zg-card--side1{width:40%;aspect-ratio:4/3;left:0;bottom:10%;transform:translateZ(8rem)}
${R} .zg-tag{position:absolute;max-width:46%;padding:.55rem 1rem;overflow:hidden;border-radius:999px;background:var(--de-fg);color:var(--de-bg);font-size:.875rem;font-weight:500;line-height:1.3;white-space:nowrap;text-overflow:ellipsis;box-shadow:var(--zg-shadow)}
${R} .zg-tag--0{left:0;top:16%;transform:translateZ(7rem)}
${R} .zg-tag--1{right:2%;bottom:24%;transform:translateZ(9rem);background:var(--de-bg2);color:var(--de-fg)}
${R} .zg-tag--2{left:26%;bottom:2%;transform:translateZ(11rem)}
${R} .zg-table{perspective:65rem}
${R} .zg-table__top{overflow:hidden;aspect-ratio:21/10;border-radius:1.5rem;background:var(--de-bg2);box-shadow:var(--zg-shadow);transform:rotateX(var(--zg-lean,0deg)) scale(var(--zg-size,1));transform-origin:50% 100%}
${R} .zg-pass-space{display:flex;justify-content:center;padding-top:5rem}
${R} .zg-pass{width:min(100%,19rem);padding:1rem;border-radius:1.5rem;background:var(--de-bg2);box-shadow:var(--zg-shadow);transform-origin:50% -5rem}
${R} .zg-pass::before{content:"";position:absolute;left:calc(50% - .7rem);bottom:calc(100% - 1rem);width:1.4rem;height:5.5rem;background:var(--de-primary)}
${R} .zg-pass::after{content:"";position:absolute;left:calc(50% - 1.75rem);top:.7rem;width:3.5rem;height:.75rem;border-radius:999px;background:var(--de-bg);box-shadow:inset 0 0 0 2px var(--de-fg)}
${R} .zg-pass__pic{overflow:hidden;aspect-ratio:1;margin-top:1.5rem;border-radius:1rem}
${R} .zg-pass p{padding:1.1rem .25rem .25rem;color:var(--de-muted);line-height:1.35;overflow-wrap:anywhere}
${R} .zg-pass:not(:has(img)) p{padding-top:7rem}
${R} .zg-pass p b{display:block;font-family:var(--de-font-display);font-size:1.375rem;letter-spacing:-.04em;line-height:1.1;color:var(--de-fg)}
@container pf (min-width:52rem){
  ${R} .zg-hero--split{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
  ${R} .zg-hero--card{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
  ${R} .zg-pass::before{height:22rem}
  ${R} .zg-hero--split .pf-hero__name,${R} .zg-hero--card .pf-hero__name{font-size:min(calc(66cqi / var(--pf-long)),6rem)}
  ${R} .zg-hero--banner .zg-words{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);column-gap:3rem;align-items:end}
  ${R} .zg-hero--banner .pf-hero__name{grid-row:1/span 4;font-size:min(calc(74cqi / var(--pf-long)),8rem)}
}
${R} .pf-btn{border-radius:.8rem}
${R} .pf-social__link{border:0;border-radius:.8rem;background:var(--de-bg2);transition:transform .35s var(--th-ease),box-shadow .35s}
${R} .pf-social__link:hover{transform:translateY(-4px);box-shadow:var(--zg-shadow)}
${R} .pf-title{font-size:clamp(1.5rem,2.35cqi,2.25rem)!important;letter-spacing:-.055em}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .zg-stack{display:block}${R} .zg-stack>.pf-title{font-size:clamp(1.75rem,4.4cqi,3.25rem)!important;position:static!important;margin-bottom:2.5rem!important}}
${R} .zg-stack ul{display:grid;gap:1.25rem}
${R} .zg-slab{display:grid;gap:1.25rem;padding:clamp(1.25rem,3cqi,2.25rem);border-radius:1.75rem;background:var(--de-bg2);box-shadow:0 -1rem 2.5rem -2rem color-mix(in srgb,var(--de-fg) 60%,transparent),0 0 0 1px color-mix(in srgb,var(--de-fg) 6%,transparent);transform-origin:50% 0}
${R} .zg-slab .th-cover{aspect-ratio:16/10;border-radius:1rem}
${R} .zg-slab .pf-item__title{font-size:clamp(1.5rem,3.8cqi,2.75rem);line-height:1.08;letter-spacing:-.05em}
${R} .zg-slab .pf-desc{margin-top:.9rem}
@container pf (min-width:48rem){
  ${R} .zg-stack li{position:sticky;top:calc(5.5rem + var(--i)*.6rem)}
  ${R} .zg-slab{grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);min-height:25rem;align-items:stretch}
  ${R} .zg-slab__words{align-self:end}
  ${R} .zg-slab .th-cover{aspect-ratio:auto;min-height:100%}
  ${R} .zg-slab--text{grid-template-columns:minmax(0,1fr)}
  ${R} .zg-slab--text .pf-item__title{font-size:clamp(2rem,5.4cqi,4.25rem);max-width:16ch}
}
${R}[data-pf-card] .pf-sec .pf-card{border:0;border-radius:1.25rem;background:var(--de-bg2);transition:transform .5s var(--th-ease),box-shadow .5s}
${R}[data-pf-card] .pf-sec .pf-card:hover{transform:perspective(50rem) rotateX(5deg) translateY(-.5rem);box-shadow:var(--zg-shadow)}
${R} .pf-fig{padding:1.25rem;border:0;border-radius:1.25rem;background:var(--de-bg2)}
${R} .pf-fig__value{font-size:clamp(2rem,4.4cqi,3rem);letter-spacing:-.06em}
${R} .pf-chip{padding:.55rem 1rem;border:0;border-radius:.7rem;background:var(--de-bg2);box-shadow:0 .5rem 1rem -.75rem var(--de-fg);transition:transform .4s var(--th-ease)}
${R} .pf-chip:hover{transform:translateY(-4px) rotate(-2deg)}
${R} .pf-shot{border-radius:1.25rem}
${R} .pf-contact--footer{margin-inline:clamp(.5rem,2cqi,1.5rem);border-radius:2rem 2rem 0 0}
${R} .pf-contact__headline{font-size:clamp(2.25rem,8cqi,6.5rem);line-height:.98}
@media (prefers-reduced-motion:no-preference){
  ${R} .zg-nav a[aria-current]{animation:zg-flap .55s var(--th-ease)}
  ${R} .zg-tag{animation:zg-float 5s ease-in-out infinite alternate}
  ${R} .zg-tag--1{animation-delay:-2s}
  ${R} .zg-tag--2{animation-delay:-3.4s}
}
@keyframes zg-flap{from{transform:rotateX(-90deg)}}
@keyframes zg-float{from{translate:0 -.4rem}to{translate:0 .5rem}}
`,
}
