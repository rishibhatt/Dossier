import type { CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { firstOfType } from "@/components/portfolio/sections/anchors"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, figuresOf, Fold, Marquee, nameVars, PARTS_CSS, PhoneBar, Photo, skillsOf } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** The intro as a bento: every tile is something the resume really says, and tiles without content are not drawn. */
const bento = (kind: "split" | "banner" | "card") =>
  function Bento(p: Hero) {
    const { name, imageUrl } = p.section.data
    const { doc } = p.ctx
    const src = imageUrl?.trim()
    const job = firstOfType(doc, "experience")?.data.items.find((e) => has(e.role))
    const place = firstOfType(doc, "contact")?.data.location
    const figures = figuresOf(doc).slice(0, 2)
    return (
      <div className={cx("pf-wrap ns-bento", `ns-bento--${kind}`, src && "ns-bento--photo")} style={nameVars(name)}>
        <div className="ns-tile ns-tile--name">
          <Name {...p} />
          <div>
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
          </div>
        </div>
        {src ? <Photo src={src} alt={name} className="ns-tile ns-tile--photo" /> : null}
        <div className="ns-row">
          {job ? (
            <a className="ns-tile ns-tile--link" href={p.ctx.links.experience}>
              <span>{job.duration}</span>
              <b>{[job.role, job.company].filter(has).join(", ")}</b>
            </a>
          ) : null}
          {figures.map((f, i) => (
            <a key={i} className="ns-tile ns-tile--fig" href={p.ctx.links.highlights}>
              <b>{f.value}</b>
              <span>{f.label}</span>
            </a>
          ))}
          <div className="ns-tile ns-tile--reach">
            {has(place) ? <p>{place}</p> : null}
            <Socials ctx={p.ctx} />
          </div>
        </div>
        <Marquee words={skillsOf(doc)} className="ns-tile ns-tile--skills" />
      </div>
    )
  }

/** Two to a row, the wide one swapping sides; a last one alone takes the row. */
const span = (i: number, n: number) => (i === n - 1 && i % 2 === 0 ? 6 : (i % 4 === 0 || i % 4 === 3 ? 4 : 2))

function Grid({ section, ctx }: VariantProps<"projects">) {
  const { items } = section.data
  return (
    <Block type="projects" className="ns-work">
      <ul data-pf-items="">
        {items.map((p, i) => (
          <li key={i} className={cx("pf-item ns-tile ns-job", !has(p.imageUrl) && "ns-job--text")} data-pf-item="" style={{ "--span": span(i, items.length) } as CSSProperties}>
            <Cover p={p} />
            <div className="ns-job__words">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

function Log({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp ns-log">
      <ol>
        <li className="ns-log__line" aria-hidden="true">
          <span className="th-beam" data-th-beam="" />
        </li>
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item ns-entry">
              <Fold
                className="ns-fold"
                flat={editing || !more}
                open={i < 2}
                head={
                  <span>
                    <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
                    <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                    {has(e.company) || editing ? <T className="ns-entry__co" path={at("company")} value={e.company} /> : null}
                  </span>
                }
              >
                <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
              </Fold>
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

function Strip({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} />
      <header className="ns-nav">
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

const R = ".pf[data-pf-theme=night-shift]"

export const nightShift: PortfolioTheme = {
  Nav: Strip,
  sections: {
    hero: { split: bento("split"), banner: bento("banner"), card: bento("card") },
    experience: { timeline: Log },
    projects: { gallery: Grid },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:76rem!important;--ns-r:1.1rem;--ns-line:color-mix(in srgb,var(--de-fg) 13%,transparent)}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
@container pf (max-width:47.99rem){
  ${R} .th-bar{border-bottom:1px solid var(--ns-line)}
  ${R} .th-drawer>nav{background:var(--de-bg);border-color:var(--ns-line)}
  ${R} .th-drawer nav li+li{border-top:1px solid var(--ns-line)}
  ${R} .th-drawer nav a{min-height:3.5rem;font-size:1.375rem}
}
${R} .ns-nav{position:sticky;top:0;z-index:30;border-bottom:1px solid var(--ns-line);background:color-mix(in srgb,var(--de-bg) 86%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
${R} .ns-nav nav{max-width:calc(var(--de-max) + 2*var(--de-pad-x));margin-inline:auto;padding-inline:calc(var(--de-pad-x) - .75rem);overflow-x:auto;scrollbar-width:none}
${R} .ns-nav ul{display:flex;width:max-content}
${R} .ns-nav a{position:relative;display:flex;align-items:center;min-height:3.25rem;padding-inline:.75rem;font-size:.9375rem;color:var(--de-muted);white-space:nowrap;transition:color .2s}
${R} .ns-nav a::after{content:"";position:absolute;inset:auto .75rem 0;height:2px;background:var(--de-primary);transform:scaleX(0);transition:transform .45s var(--th-ease)}
${R} .ns-nav a:hover,${R} .ns-nav a[aria-current]{color:var(--de-fg)}
${R} .ns-nav a[aria-current]::after{transform:none}
${R} .ns-nav a:focus-visible{outline-offset:-4px}
${R} .ns-nav li:first-child a{font-family:var(--de-font-display);font-weight:var(--de-w-heading);color:var(--de-fg)}
${R} .pf-sec--hero{padding-block:clamp(1rem,2.5cqi,1.75rem) clamp(2rem,5cqi,4rem)}

${R} .ns-tile,${R}[data-pf-card] .pf-sec .pf-card{position:relative;min-width:0;overflow:hidden;border:1px solid var(--ns-line);border-radius:var(--ns-r);background:var(--de-bg2)}
${R} .ns-tile::after,${R} .pf-card::after{content:"";position:absolute;inset:0;border:1px solid var(--de-primary);border-radius:inherit;opacity:0;-webkit-mask:radial-gradient(16rem circle at var(--mx,50%) var(--my,50%),#000,transparent);mask:radial-gradient(16rem circle at var(--mx,50%) var(--my,50%),#000,transparent);pointer-events:none;transition:opacity .4s}
@media (hover:hover){${R} .ns-tile:hover::after,${R} .pf-card:hover::after{opacity:1}}
${R} .ns-bento{display:grid;gap:.75rem}
${R} .ns-tile--name{display:flex;flex-direction:column;justify-content:space-between;gap:2.5rem;padding:clamp(1.25rem,3.4cqi,2.5rem);background:radial-gradient(60rem 26rem at 85% -20%,color-mix(in oklab,var(--de-primary) 26%,transparent),transparent 70%),var(--de-bg2)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(132cqi / var(--pf-long)),8rem);line-height:.95;letter-spacing:-.055em}
${R} .pf-hero__role{margin:0}
${R} .ns-tile--photo{min-height:20rem}
${R} .ns-tile--photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%;transition:scale .9s var(--th-ease)}
${R} .ns-tile--photo:hover img{scale:1.04}
${R} .ns-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr));gap:.75rem}
${R} .ns-row .ns-tile{display:flex;flex-direction:column;justify-content:space-between;gap:1rem;min-height:9.5rem;padding:1.25rem}
${R} .ns-row span,${R} .ns-tile--reach p{font-size:.9375rem;line-height:1.4;color:var(--de-muted)}
${R} .ns-row b{font-weight:500;line-height:1.35}
${R} .ns-row .ns-tile--fig b{font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:clamp(2.25rem,4.4cqi,3.25rem);line-height:1;letter-spacing:-.05em;color:var(--de-primary)}
${R} a.ns-tile{transition:background-color .3s}
${R} a.ns-tile:hover{background:color-mix(in srgb,var(--de-fg) 5%,var(--de-bg2))}
${R} .ns-tile--reach .pf-social{margin:0}
${R} .pf-social__link{border-color:var(--ns-line);border-radius:.7rem}
${R} .ns-tile--skills{padding-block:1rem;-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);border-inline:0;border-radius:0}
${R} .ns-tile--skills i{padding-inline:1.25rem;font-family:var(--de-font-mono);font-size:.9375rem;color:var(--de-fg)}
@container pf (min-width:48rem){
  ${R} .ns-tile--name{min-height:27rem}
  ${R} .ns-bento--photo.ns-bento--split{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
  ${R} .ns-bento--photo.ns-bento--split .pf-hero__name{font-size:min(calc(92cqi / var(--pf-long)),7rem)}
  ${R} .ns-row,${R} .ns-tile--skills{grid-column:1/-1}
  ${R} .ns-bento--banner .ns-tile--photo{order:-1;aspect-ratio:3/1}
  ${R} .ns-bento--banner.ns-bento--photo .ns-tile--name{min-height:0}
  ${R} .ns-bento--card.ns-bento--photo{grid-template-columns:repeat(4,minmax(0,1fr))}
  ${R} .ns-bento--card.ns-bento--photo .ns-tile--name{grid-column:2/-1}
  ${R} .ns-bento--card .ns-tile--photo{grid-column:1;grid-row:1;min-height:0}
  ${R} .ns-bento--card.ns-bento--photo .pf-hero__name{font-size:min(calc(100cqi / var(--pf-long)),7.25rem)}
}
${R} .pf-btn{border-radius:.7rem}
${R} .pf-title{font-size:clamp(1.75rem,3.6cqi,2.5rem)!important;letter-spacing:-.045em}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .ns-work{display:block}${R} .ns-work>.pf-title{position:static!important;margin-bottom:2rem!important}}
${R} .ns-work ul{display:grid;gap:.75rem}
${R} .ns-job{display:flex;flex-direction:column}
${R} .ns-job .th-cover{flex:1 0 auto;height:clamp(13rem,30cqi,21rem);border-radius:0;border-bottom:1px solid var(--ns-line)}
${R} .ns-job__words{padding:1.25rem}
${R} .ns-job--text{justify-content:flex-end;min-height:16rem}
${R} .ns-job--text .pf-item__title{font-size:clamp(1.5rem,3.4cqi,2.25rem);letter-spacing:-.04em;line-height:1.12}
@container pfbody (min-width:44rem){${R} .ns-work ul{grid-template-columns:repeat(6,minmax(0,1fr))}${R} .ns-job{grid-column:span var(--span)}}
${R} .ns-log ol{position:relative;padding-left:2rem}
${R} .ns-log__line{position:absolute;left:.3rem;top:1.9rem;bottom:1rem}
${R} .ns-log__line .th-beam{inset-block:0;left:0}
${R} .ns-log__line .th-beam::after{background:linear-gradient(transparent,var(--de-primary) 70%,var(--de-accent));box-shadow:0 0 14px var(--de-primary)}
${R} .ns-entry{position:relative;border-bottom:1px solid var(--ns-line)}
${R} .ns-entry::before{content:"";position:absolute;left:-2rem;top:1.65rem;width:.72rem;height:.72rem;border-radius:50%;background:var(--de-bg);box-shadow:0 0 0 2px var(--de-primary)}
${R} .ns-fold>.th-fold__head{padding-block:1.25rem}
${R} .ns-entry .pf-item__title{font-size:clamp(1.25rem,2.4cqi,1.5rem)}
${R} .ns-entry__co{color:var(--de-muted)}
${R} .ns-fold .th-fold__body,${R} .ns-fold>.pf-bullets,${R} .ns-fold>.pf-desc{padding-bottom:1.5rem}
${R} .ns-fold .pf-bullets,${R} .ns-fold .pf-desc{margin-top:0}
${R} .pf-fig{padding:1.25rem;border:1px solid var(--ns-line);border-radius:var(--ns-r);background:var(--de-bg2)}
${R} .pf-figs{gap:.75rem}
${R} .pf-fig__value{font-size:clamp(2rem,3.6cqi,2.75rem);font-variant-numeric:normal}
${R} .pf-chip{border-radius:.6rem;border-color:var(--ns-line)}
${R} .pf-shot{border-radius:var(--ns-r)}
${R} .pf-contact__headline{font-size:clamp(2.5rem,8cqi,6rem);letter-spacing:-.055em}
`,
}
