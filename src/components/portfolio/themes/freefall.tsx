import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, cx, has, photosOf, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Letters, Marked, nameVars, PARTS_CSS, PhoneBar, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** The intro stays put in its own pane while the work falls past it. split: a round portrait. banner: the photo fills the pane. card: a print, pinned up. */
const pane = (kind: "split" | "banner" | "card") =>
  function Pane(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("ff-pane", `ff-pane--${kind}`, src && "ff-pane--photo")}>
        {src ? <Photo src={src} alt={name} className="ff-photo" /> : null}
        <div className="ff-words" style={nameVars(name)}>
          {canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}
          <Role {...p} />
          <Tagline {...p} />
          <Ctas ctx={p.ctx} />
          <Socials ctx={p.ctx} />
        </div>
      </div>
    )
  }

/** A wall of everything: each project's words on one tile, each of its pictures on a tile of its own. */
function Wall({ section, ctx }: VariantProps<"projects">) {
  const tiles = section.data.items.flatMap((p, i) => [
    <li key={i} style={{ order: i }} className="pf-item ff-tile ff-tile--words" data-ff-drop="">
      <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={{ ...p, images: [] }} media={false} />
    </li>,
    ...photosOf(p).map((src, k) => (
      <li key={`${i}-${k}`} style={{ order: i }} className="ff-tile" data-ff-drop="">
        <a href={src} target="_blank" rel="noopener" data-pf-view="" aria-label={`Open picture: ${p.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={p.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </a>
      </li>
    )),
  ])
  // a project's pictures go in the other column, so words and picture sit next to each other
  const columns = [0, 1].map((c) => tiles.filter((_, i) => i % 2 === c))
  return (
    <Block type="projects" className="ff-wall">
      <div className="ff-wall__cols">
        {columns.map((c, i) => (c.length ? <ul key={i} data-ff-col="">{c}</ul> : null))}
      </div>
    </Block>
  )
}

const About = (p: VariantProps<"about">) => (
  <Block type="about" className="pf-about ff-about">
    <Marked {...p} />
  </Block>
)

/** A ruler down the edge: the longest tick is where you are, and it names itself. */
function Ruler({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} place="float" />
      <header className="ff-ruler">
        <nav aria-label={`${name}, sections`}>
          <ul>
            {[{ href: "#pf-top", label: "Top" }, ...items].map((it) => (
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

const R = ".pf[data-pf-theme=freefall]"
const SIDE = `${R}:not([data-pf-editing])`

export const freefall: PortfolioTheme = {
  Nav: Ruler,
  sections: {
    hero: { split: pane("split"), banner: pane("banner"), card: pane("card") },
    about: { lead: About },
    projects: { gallery: Wall },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:60rem!important;--ff-r:1.25rem;--th-mark:color-mix(in oklab,var(--de-accent) 55%,var(--de-bg))}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .pf-sec--hero{padding:0}
${R} .ff-pane{container-type:inline-size;position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:1.75rem;padding:clamp(1.5rem,4cqi,2.5rem) var(--de-pad-x);background:linear-gradient(170deg,color-mix(in oklab,var(--de-primary) 20%,var(--de-bg)),var(--de-bg2) 70%)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(150cqi / var(--pf-long)),5.5rem);line-height:.9;letter-spacing:-.05em}
${R} .pf-hero__role{margin-top:1rem;font-size:1.25rem;line-height:1.35;color:var(--de-fg)}
${R} .pf-hero__tagline{margin-top:.6rem;font-size:1.0625rem;line-height:1.5;color:var(--de-muted)}
${R} .ff-photo{flex:none;overflow:hidden}
${R} .ff-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .ff-pane--split .ff-photo{width:7rem;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 .35rem var(--de-bg)}
${R} .ff-pane--card .ff-photo{align-self:center;width:min(13rem,70%);aspect-ratio:4/5;margin-block:1.5rem auto;padding:.6rem .6rem 2.2rem;border-radius:.3rem;background:#fff;rotate:-4deg;box-shadow:0 1.4rem 2.6rem -1rem rgb(10 20 40 / .4);transform-origin:50% 0;transition:rotate .8s var(--th-ease)}
${R} .ff-pane--card .ff-photo:hover{rotate:3deg}
${R} .ff-pane--card .ff-photo::before{content:"";position:relative;display:block;width:.9rem;height:.9rem;margin:-1rem auto .1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--de-primary);box-shadow:0 .25rem .3rem rgb(0 0 0 / .3)}
${R} .ff-pane--banner.ff-pane--photo{min-height:34rem}
${R} .ff-pane--banner .ff-photo{position:absolute;inset:0}
${R} .ff-pane--banner.ff-pane--photo .ff-words{position:relative;padding:1.5rem;border-radius:var(--ff-r);background:color-mix(in srgb,var(--de-bg) 92%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
${R} .pf-btn,${R} .pf-social__link{border-radius:999px}
${R} .pf-btn--quiet,${R} .pf-social__link{border-color:transparent;background:var(--de-bg)}
${R} .ff-pane--banner .ff-words :is(.pf-btn--quiet,.pf-social__link){background:var(--de-bg2)}
${R} .pf-btn--quiet:hover{background:var(--de-bg);border-color:var(--de-fg)}
@container pf (min-width:64rem){
  ${SIDE} .pf-main{display:grid;grid-template-columns:minmax(22rem,27rem) minmax(0,1fr);align-items:start}
  ${SIDE} .pf-main>*{grid-column:2;min-width:0}
  ${SIDE} .pf-main>.pf-sec--hero{position:sticky;top:0;grid-column:1;grid-row:1/span 60;height:var(--pf-vh,100dvh)}
  ${SIDE} .ff-pane{height:100%;padding-inline:2rem}
  ${SIDE} .ff-pane--split .ff-words{margin-top:auto}
  ${SIDE} .pf-sec:not(.pf-sec--hero){padding-inline-end:2rem}
}
@container pf (max-width:47.99rem){
  ${R} .th-drawer:not([open])>summary{border-radius:999px;background:var(--de-fg);color:var(--de-bg)}
  ${R} .th-drawer>nav{border:0;background:linear-gradient(170deg,color-mix(in oklab,var(--de-primary) 20%,var(--de-bg)),var(--de-bg2) 70%)}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){transform:none}
  ${R} .th-drawer nav a::before{content:"";flex:none;width:1.1rem;height:2px;background:var(--de-muted);transition:width .4s var(--th-ease),background-color .2s}
  ${R} .th-drawer nav a:is(:hover,[aria-current])::before{width:2.5rem;background:var(--de-primary)}
}
${R} .ff-ruler{position:sticky;top:0;z-index:30;height:0}
${R} .ff-ruler nav{position:absolute;right:0;top:0;height:var(--pf-vh,100dvh);display:none;align-items:safe center;overflow-y:auto;scrollbar-width:none;pointer-events:none}
@container pf (min-width:48rem){${R} .ff-ruler nav{display:flex}}
@media (pointer:coarse){${R} .ff-ruler a{min-height:2.75rem!important}}
${R} .ff-ruler a{display:flex;align-items:center;justify-content:flex-end;gap:.6rem;min-height:1.75rem;padding-inline:2rem .6rem;font-size:.8125rem;pointer-events:auto}
${R} .ff-ruler a::after{content:"";width:1.1rem;height:2px;background:var(--de-muted);transition:width .4s var(--th-ease),background-color .2s}
${R} .ff-ruler a span{padding:.2rem .6rem;border-radius:999px;background:var(--de-fg);color:var(--de-bg);opacity:0;transform:translateX(.5rem);transition:opacity .2s,transform .4s var(--th-ease)}
${R} .ff-ruler a:is(:hover,:focus-visible) span{opacity:1;transform:none}
${R} .ff-ruler a:is(:hover,[aria-current])::after{width:2rem;background:var(--de-primary)}
${R} .pf-title{font-size:clamp(1.75rem,4cqi,2.75rem)!important;letter-spacing:-.04em}
${R} .pf-block{display:block!important}
${R} .pf-title{position:static!important;margin-bottom:1.5rem!important}
${R} .ff-about .pf-prose{max-width:34ch;font-family:var(--de-font-display);font-size:clamp(1.375rem,3.4cqi,2rem);line-height:1.35;letter-spacing:-.02em}
${R} .ff-wall{overflow:clip;padding-bottom:1rem}
${R} .ff-wall>.pf-title{margin-bottom:3rem!important}
${R} .ff-wall__cols{display:grid;gap:1rem}
@container pf (min-width:40rem){${R} .ff-wall__cols:has(ul+ul){grid-template-columns:repeat(2,minmax(0,1fr))}}
${R} .ff-wall ul:not(.pf-shots){display:grid;gap:1rem;align-content:start;min-width:0}
@container pf (max-width:39.99rem){${R} .ff-wall__cols>ul{display:contents}}
${R} .ff-tile{overflow:hidden;border-radius:var(--ff-r);background:var(--de-bg2)}
${R} .ff-tile a:has(img){display:block;cursor:zoom-in}
${R} .ff-tile a:has(img):focus-visible{outline-offset:-4px}
${R} .ff-tile>a img{display:block;width:100%;height:auto;min-height:9rem;object-fit:cover;transition:scale .8s var(--th-ease)}
${R} .ff-tile>a:hover img{scale:1.05}
${R} .ff-tile--words{padding:1.5rem}
${R} .ff-tile--words .pf-item__title{font-size:clamp(1.375rem,2.8cqi,1.875rem);letter-spacing:-.035em;line-height:1.1}
${R} .ff-tile--words:nth-child(3n+2){background:color-mix(in oklab,var(--de-primary) 16%,var(--de-bg))}
${R} .ff-tile--words:nth-child(3n){background:color-mix(in oklab,var(--de-accent) 42%,var(--de-bg))}
${R} .ff-tile--words:not(:nth-child(3n+1)) :is(.pf-link,.pf-tools,.pf-prose){color:var(--de-fg)}
${R} .pf-chip{border:0;border-radius:999px;background:var(--de-bg2)}
${R} .pf-shot{border-radius:var(--ff-r)}
${R} .pf-contact__headline{font-size:clamp(2.5rem,8cqi,5.5rem);letter-spacing:-.055em}
`,
}
