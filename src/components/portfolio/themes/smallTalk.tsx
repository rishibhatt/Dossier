import { type CSSProperties, type ReactNode } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Icon } from "@/components/portfolio/sections/Icon"
import { Block, Bullets, cx, has, OutLink, Shots } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"
import { linkText } from "@/lib/portfolio/links"

import { factsOf } from "./cast"
import { Cover, Fold, isNow, PARTS_CSS, PhoneBar, Photo, SECTION_ICON } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

const list = (n: number) => Array.from({ length: n }, (_, i) => i)

/** The hands are set by `enhance.ts`, which also unhides it: without a script there is no time to show. */
const Clock = () => (
  <span className="st-clock" data-pf-clock="" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path className="st-clock__h" d="M12 12V8" />
      <path className="st-clock__m" d="M12 12V5.5" />
    </svg>
    <span>
      <time /> where you are
    </span>
  </span>
)

/** split: photo, then words. banner: the one-line pitch set large. card: photo and name share a line. */
const hello = (kind: "split" | "banner" | "card") =>
  function Hello(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const { place } = factsOf(p.ctx.doc)
    return (
      <div className={`pf-wrap st-hero st-hero--${kind}`}>
        <div className="st-who">
          {src ? <Photo src={src} alt={name} className="st-face" /> : null}
          <div>
            <Name {...p} />
            <Role {...p} />
          </div>
        </div>
        <Tagline {...p} />
        <Ctas ctx={p.ctx} />
        <Socials ctx={p.ctx} />
        <p className="st-here">
          {place ? (
            <span>
              <Icon name="pin" />
              {place}
            </span>
          ) : null}
          <Clock />
        </p>
      </div>
    )
  }

/** One line per thing: name, a quiet second part, and something on the right. */
const Line = ({ name, side, end }: { name: ReactNode; side?: ReactNode; end?: ReactNode }) => (
  <span className="st-line">
    <span className="st-line__name">
      {name}
      {side ? <span className="st-line__side">{side}</span> : null}
    </span>
    {end ? <span className="st-line__end">{end}</span> : null}
  </span>
)

function Work({ section, ctx }: VariantProps<"projects">) {
  const { T, editing } = ctx
  return (
    <Block type="projects" className="st-list">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const tools = p.tech.filter(has)
          return (
            <li key={i} className="pf-item" data-pf-item="" data-st-pic={has(p.imageUrl) ? p.imageUrl.trim() : undefined}>
              <Fold className="st-row" flat={editing} open={false} head={<Line name={<T as="h3" className="pf-item__title" path={at("name")} value={p.name} />} side={tools[0]} />}>
                <Cover p={p} />
                {editing || has(p.description) ? <T as="div" paragraphs className="pf-prose pf-desc" path={at("description")} value={p.description} /> : null}
                {tools.length || editing ? <T as="p" className="pf-tools" path={at("tech")} value={tools.join(" · ")} /> : null}
                <Shots p={p} still={editing} />
                {has(p.link) ? (
                  <p className="pf-item__link">
                    <OutLink href={p.link}>{linkText(p.link)}</OutLink>
                  </p>
                ) : null}
              </Fold>
            </li>
          )
        })}
      </ul>
    </Block>
  )
}

function Jobs({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp st-list">
      <ol data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item" data-pf-item="">
              <Fold
                className={cx("st-row", isNow(e.duration) && "is-now")}
                flat={editing || !more}
                open={false}
                head={
                  <Line
                    name={<T as="h3" className="pf-item__title" path={at("company")} value={e.company || (editing ? "" : e.role)} />}
                    side={has(e.company) || editing ? <T path={at("role")} value={e.role} /> : null}
                    end={<T path={at("duration")} value={e.duration} />}
                  />
                }
              >
                {has(e.location) || editing ? <T as="p" className="pf-meta" path={at("location")} value={e.location ?? ""} /> : null}
                <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
              </Fold>
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

/** Skills as running words, the way someone would say them. */
function Words({ section, ctx }: VariantProps<"skills">) {
  const items = section.data.items.map((s, i) => [s, i] as const).filter(([s]) => ctx.editing || has(s))
  return (
    <Block type="skills" className="st-words">
      <ul data-pf-items="">
        {items.map(([s, i]) => (
          <li key={i} data-pf-item="">
            <span data-st-word="">
              <ctx.T path={{ sectionId: section.id, field: "item", index: i }} value={s} />
            </span>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** Seven rings of petals, each turned a little further than the one below. Scrolling turns them, pressing makes them open. */
function Bloom() {
  const id = "st-petal" // no hooks: they break the ZIP export
  return (
    <button type="button" className="st-bloom" data-st-bloom="" aria-label="Spin the flower">
      <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="98">
          <stop offset=".35" style={{ stopColor: "color-mix(in oklab,var(--de-primary) 45%,#000)" }} />
          <stop offset=".72" style={{ stopColor: "var(--de-primary)" }} />
          <stop offset="1" style={{ stopColor: "var(--de-accent)" }} />
        </radialGradient>
        {list(7).map((i) => (
          <g key={i} className="st-ring" style={{ "--i": i } as CSSProperties} fill={`url(#${id})`}>
            <circle r="74" />
            {list(12).map((k) => (
              <circle key={k} cx={(74 * Math.cos((k * Math.PI) / 6)).toFixed(2)} cy={(74 * Math.sin((k * Math.PI) / 6)).toFixed(2)} r="23" />
            ))}
          </g>
        ))}
      </svg>
    </button>
  )
}

/** Wide pages: a column of ticks that name themselves. Narrow pages: a row of words. The flower and the pointer dot live here too. */
function Margin({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} icons={SECTION_ICON} />
      <header className="st-nav">
        <nav aria-label="Portfolio sections">
          <ul>
            {[{ href: "#pf-top", label: "Hello", type: "hero" as const }, ...items].map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    {SECTION_ICON[it.type]}
                  </svg>
                  <span>{it.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="st-corner">
        <Bloom />
      </div>
      <div className="st-layer" aria-hidden="true" data-st-layer="" />
    </>
  )
}

const R = ".pf[data-pf-theme=small-talk]"

export const smallTalk: PortfolioTheme = {
  Nav: Margin,
  sections: {
    hero: { split: hello("split"), banner: hello("banner"), card: hello("card") },
    projects: { list: Work },
    experience: { list: Jobs },
    skills: { inline: Words },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{overflow:clip;--de-max:41rem!important;line-height:1.65}
${R} .pf-main{position:relative;z-index:1}
${R} .pf-sec{background:none;padding-block:clamp(1.5rem,4cqi,2.25rem)}
${R} .pf-title{margin-bottom:.6rem;font-size:1.0625rem!important;font-weight:500;letter-spacing:0;color:var(--de-muted)}
${R} .pf-item__title,${R} .pf-item__sub{font-size:1.0625rem;font-weight:500;letter-spacing:0;line-height:1.65}

/* hello */
${R} .pf-sec--hero{min-height:calc(var(--pf-vh,100dvh) * .52);padding-top:clamp(7rem,18cqi,10rem)}
${R} .st-who{display:grid;gap:1.25rem}
${R} .st-face{width:4.5rem;height:4.5rem;overflow:hidden;border-radius:50%;transition:border-radius .6s var(--th-ease),rotate .6s cubic-bezier(.34,1.5,.5,1)}
${R} .st-face img{width:100%;height:100%;object-fit:cover}
${R} .st-face:hover{border-radius:28%;rotate:-6deg}
${R} .pf-hero__name{max-width:none;font-size:1.5rem;line-height:1.3;letter-spacing:-.015em}
${R} .pf-hero__role{margin:0;font-size:1.0625rem;font-weight:400;color:var(--de-muted)}
${R} .pf-hero__tagline{max-width:none;margin-top:1.25rem;font-size:1.0625rem;color:var(--de-fg)}
${R} .st-hero--card .st-who{grid-template-columns:auto minmax(0,1fr);align-items:center}
${R} .st-hero--banner .pf-hero__tagline{font-size:clamp(1.75rem,6.4cqi,2.75rem);line-height:1.18;letter-spacing:-.025em;text-wrap:balance}
${R} .st-here{display:flex;flex-wrap:wrap;gap:.4rem 1.5rem;margin-top:1.75rem;color:var(--de-muted)}
${R} .st-here>span{display:inline-flex;align-items:center;gap:.5rem}
${R} .st-here>[hidden]{display:none}
${R} .st-here svg{width:1.05rem;height:1.05rem}
${R} .st-clock svg{fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round}
${R} .st-clock time{font-variant-numeric:tabular-nums}
${R} .st-clock path{transform-origin:12px 12px;transition:rotate .6s cubic-bezier(.34,1.5,.5,1)}
${R} .st-clock__h{rotate:var(--h,0deg)}
${R} .st-clock__m{rotate:var(--m,0deg)}
${R} .pf-ctas{gap:.25rem 1.5rem;margin-top:1.25rem}
${R} .pf-btn{min-height:2.75rem;padding:0;border:0;background:none;color:var(--de-fg);font-weight:500;font-size:1.0625rem}
${R} .pf-btn:hover{color:var(--de-primary)}
${R} .pf-social{gap:0;margin:.5rem 0 0 -.75rem}
${R} .pf-social__link{border:0;color:var(--de-muted)}
${R} .pf-social__link:hover{color:var(--de-fg)}

/* rows */
${R} .st-list ul,${R} .st-list ol{margin-inline:-.75rem}
${R} .st-row{border-radius:.625rem}
${R} .st-row>.th-fold__head{position:relative;padding:.5rem .75rem;border-radius:.625rem}
${R} summary.th-fold__head::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:var(--de-bg2);opacity:0;scale:.98 .8;transition:opacity .2s,scale .35s var(--th-ease)}
${R} .st-list .st-row{position:relative;z-index:0}
${R} summary.th-fold__head:is(:hover,:focus-visible)::before,${R} .st-row[open]>summary::before{opacity:1;scale:1}
${R} .st-line{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 1.5rem;min-width:0}
${R} .st-line__name{display:flex;flex-wrap:wrap;gap:0 .6rem;min-width:0}
${R} .st-line__name h3{overflow-wrap:anywhere}
${R} .st-line__side,${R} .st-line__end{color:var(--de-muted)}
${R} .st-line__end{font-variant-numeric:tabular-nums}
${R} .is-now .st-line__end::after{content:"";display:inline-block;width:.45rem;height:.45rem;margin-left:.5rem;border-radius:50%;background:var(--de-primary);vertical-align:.12em}
${R} .st-row .th-fold__body{display:grid;gap:.75rem;padding:.35rem .75rem 1.25rem}
${R} .st-row .th-fold__body>*{margin:0}
${R} .st-row .th-cover{aspect-ratio:16/10;border-radius:.5rem}
${R} .st-words ul{display:flex;flex-wrap:wrap;gap:0 .4em}
${R} .st-words li:not(:last-child)::after{content:","}
${R} .st-words span{transition:color .2s}
${R} .st-words li:hover [data-st-word]{color:var(--de-primary)}
${R} .pf-list>li{padding-block:.5rem;border:0!important}
${R} .pf-item__sub{color:var(--de-muted);font-weight:400;margin:0}
${R} .pf-figs{grid-template-columns:1fr;gap:0}
${R} .pf-fig{flex-direction:row-reverse;justify-content:flex-end;align-items:baseline;gap:1rem;padding:.35rem 0;border:0}
${R} .pf-fig__value{min-width:4.5rem;font-size:1.0625rem;font-weight:500;letter-spacing:0;color:var(--de-fg)}
${R} .pf-fig__label{max-width:none;font-size:1.0625rem}
${R} .pf-link{color:var(--de-fg);text-decoration-color:color-mix(in srgb,currentColor 35%,transparent)}
${R} .pf-contact__headline{font-size:1.5rem;letter-spacing:-.015em;line-height:1.3}
${R} .pf-contact__lead{margin-top:.25rem;font-size:1.0625rem;font-weight:500;letter-spacing:0}
${R} .pf-contact__rows{margin-top:.75rem}
${R} .pf-contact__rows>div{padding-block:.4rem;border:0}
${R} .pf-contact__rows dt{font-size:1.0625rem}
${R} .pf-sec--contact{padding-bottom:clamp(6rem,20cqi,11rem)}

/* margin */
@container pf (max-width:47.99rem){
  ${R} .th-bar{background:none;margin-bottom:-3.75rem;pointer-events:none}
  ${R} .th-bar__brand{display:none}
  ${R} .th-drawer{margin-left:auto;pointer-events:auto}
  ${R} .th-drawer:not([open])>summary{border-radius:999px;background:color-mix(in srgb,var(--de-bg) 88%,transparent)}
  ${R} .th-drawer>nav{background:var(--de-bg)}
  ${R} .th-drawer nav a{font-size:1.375rem;color:var(--de-muted)}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){color:var(--de-fg)}
  ${R} .th-drawer nav svg{width:1.2rem;height:1.2rem}
}
${R} .st-nav{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--de-bg) 94%,transparent)}
${R} .st-nav nav{overflow-x:auto;scrollbar-width:none}
${R} .st-nav ul{display:flex;width:max-content;padding-inline:calc(var(--de-pad-x) - .6rem)}
${R} .st-nav a{display:flex;align-items:center;gap:.5rem;min-height:3rem;padding-inline:.6rem;color:var(--de-muted);font-size:.9375rem;white-space:nowrap;transition:color .2s}
${R} .st-nav a:is(:hover,[aria-current]){color:var(--de-fg)}
${R} .st-nav a:focus-visible{outline-offset:-4px}
${R} .st-nav svg{width:1.1rem;height:1.1rem;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;transition:stroke-dashoffset .6s var(--th-ease)}
@container pf (max-width:67.99rem){${R} .st-nav a:not([aria-current]) svg{display:none}}
@container pf (min-width:68rem){
  ${R} .st-nav{height:0;background:none}
  ${R} .st-nav nav{position:absolute;left:var(--de-pad-x);top:calc(var(--pf-vh,100dvh) / 2);translate:0 -50%;max-height:calc(var(--pf-vh,100dvh) - 2rem)}
  @media (pointer:coarse){${R} .st-nav a{min-height:2.75rem!important}}
  ${R} .st-nav ul{display:grid;padding:0}
  ${R} .st-nav a{min-height:1.9rem;padding:0;gap:.75rem}
  ${R} .st-nav a::before{content:"";width:1rem;height:1.5px;background:currentColor;transition:width .45s var(--th-ease)}
  ${R} .st-nav a:is(:hover,:focus-visible,[aria-current])::before{width:2rem}
  ${R} .st-nav a>span{opacity:0;translate:-.4rem 0;transition:opacity .25s,translate .45s var(--th-ease)}
  ${R} .st-nav nav:is(:hover,:focus-within) a>span,${R} .st-nav a[aria-current]>span{opacity:1;translate:0 0}
  ${R} .st-nav svg{order:3;stroke-dashoffset:1}
  ${R} .st-nav a:is(:hover,:focus-visible) svg{stroke-dashoffset:0}
}

/* flower */
${R} .st-corner{position:absolute;z-index:0;top:3rem;right:0;width:9rem;height:9rem;overflow:clip;overflow-clip-margin:0}
${R} .st-bloom{position:absolute;left:28%;top:-8%;width:100%;aspect-ratio:1;padding:0;border:0;border-radius:50%;background:none;cursor:pointer}
${R} .st-bloom svg{display:block;width:100%;overflow:visible}
${R} .st-ring{transform:scale(calc(1 - var(--i) * var(--st-gap,.135))) rotate(calc(var(--i) * 15deg + var(--st-turn,0) * (var(--i) + 1) * 1deg));transition:transform .9s cubic-bezier(.34,1.4,.5,1)}
${R} .st-ring{filter:drop-shadow(0 2px 5px rgb(0 0 0 / .28))}
${R} .st-bloom:is(:hover,:focus-visible){--st-gap:.115}
${R} .st-bloom:active{--st-gap:.15}
@container pf (min-width:60rem){
  ${R} .st-corner{position:sticky;top:0;width:auto;height:0;overflow:visible}
  ${R} .st-bloom{left:auto;right:-7rem;top:calc(var(--pf-vh,100dvh) - 16rem);width:23rem}
}
@media print{${R} :is(.st-corner,.st-nav,.st-layer){display:none}}
@media (prefers-reduced-motion:no-preference){
  ${R} .st-ring{animation:st-open 1.5s cubic-bezier(.2,1.1,.3,1) calc(var(--i) * 90ms) backwards}
}
@keyframes st-open{from{transform:scale(0) rotate(-160deg)}}

/* pointer dot: opens into the project's own picture */
${R} .st-layer{position:sticky;top:0;z-index:30;height:0;pointer-events:none}
${R} .st-dot{position:absolute;left:0;top:0;width:1.25rem;height:1.25rem;margin:-.625rem;opacity:0;border-radius:50%;background:color-mix(in srgb,var(--de-fg) 34%,transparent);transition:opacity .25s,width .45s var(--th-ease),height .45s var(--th-ease),margin .45s var(--th-ease),border-radius .45s var(--th-ease),background-color .25s}
${R} .st-dot.is-on{opacity:1}
${R} .st-dot.is-link{width:3rem;height:3rem;margin:-1.5rem;background:color-mix(in srgb,var(--de-fg) 14%,transparent)}
${R} .st-dot.is-text{width:3px;height:1.6rem;margin:-.8rem -1.5px;border-radius:2px;background:var(--de-primary)}
${R} .st-dot.is-pic{width:17rem;height:11rem;margin:-12.5rem 0 0 -8.5rem;border-radius:.625rem;overflow:hidden;background:var(--de-bg2)}
${R} .st-dot img{width:100%;height:100%;object-fit:cover;opacity:0;scale:1.15;transition:opacity .3s,scale .7s var(--th-ease)}
${R} .st-dot.is-pic img{opacity:1;scale:1}
${R} .st-dot.is-down{scale:.8}
`,
}
