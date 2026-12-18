import { contactModule } from "@/components/portfolio/sections/contact"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { firstOfType } from "@/components/portfolio/sections/anchors"
import { Block, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Cover, DrawerBar, figuresOf, Letters, nameVars, PARTS_CSS, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** Cover lines: what is really inside, each one a link to it. */
function Inside({ ctx }: { ctx: Hero["ctx"] }) {
  const projects = (firstOfType(ctx.doc, "projects")?.data.items ?? []).filter((p) => has(p.name)).slice(0, 3)
  const figure = figuresOf(ctx.doc)[0]
  const job = firstOfType(ctx.doc, "experience")?.data.items.find((e) => has(e.company))
  if (!projects.length && !figure && !job) return null
  return (
    <ul className="su-inside" aria-label="In this issue">
      {figure ? (
        <li className="su-inside__fig">
          <a href="#portfolio-section-highlights">
            <b>{figure.value}</b> {figure.label}
          </a>
        </li>
      ) : null}
      {projects.map((p, i) => (
        <li key={i}>
          <a href="#portfolio-section-projects">{p.name}</a>
        </li>
      ))}
      {job ? (
        <li>
          <a href="#portfolio-section-experience">
            {job.role}, {job.company}
          </a>
        </li>
      ) : null}
    </ul>
  )
}

const cover = (kind: "banner" | "split" | "card") =>
  function Issue(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("su-cover", `su-cover--${kind}`, src && "su-cover--photo")} style={nameVars(name)}>
        <div className="pf-wrap su-head">{canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}</div>
        <div className="pf-wrap su-page">
          {src ? <Photo src={src} alt={name} className="su-photo" /> : null}
          <div className="su-lines">
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
          <Inside ctx={p.ctx} />
        </div>
      </div>
    )
  }

/** Spreads: picture on one page, words on the other, sides swapping. Without a picture the title fills its page. */
function Spreads({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="su-spreads">
      <ul>
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item su-spread", !has(p.imageUrl) && "su-spread--text")}>
            <Cover p={p} />
            <div className="su-spread__words" data-pf-reveal="">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

const Lines = contactModule.variants.statement!

function BackCover(p: VariantProps<"contact">) {
  const name = firstOfType(p.ctx.doc, "hero")?.data.name ?? ""
  return (
    <div className="su-back">
      <Lines {...p} />
      {has(name) ? (
        <p className="su-back__name" aria-hidden="true" style={nameVars(name)} data-su-back="">
          {name}
        </p>
      ) : null}
    </div>
  )
}

const R = ".pf[data-pf-theme=slow-sunday]"

export const slowSunday: PortfolioTheme = {
  Nav: (p) => <DrawerBar {...p} label="Contents" />,
  sections: {
    hero: { banner: cover("banner"), split: cover("split"), card: cover("card") },
    projects: { feature: Spreads },
    contact: { statement: BackCover },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:82rem!important}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .th-bar{border-bottom:1px solid var(--de-fg)}
${R} .th-bar__brand{font-size:1.125rem}
${R} .th-drawer>nav{background:var(--de-primary);color:var(--de-on-primary);border:0}
${R} .th-drawer nav a:hover,${R} .th-drawer nav a[aria-current]{color:inherit;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.18em}
${R} .th-drawer[open]>summary{color:var(--de-on-primary)}
${R} .th-drawer :focus-visible{outline-color:currentColor}

${R} .pf-sec--hero{padding-block:0}
${R} .su-head{padding-top:clamp(1rem,2.5cqi,2rem)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(158cqi / var(--pf-long)),26cqi);line-height:.95;letter-spacing:-.035em}
${R} .su-head .th-word{overflow:hidden;padding-block:.06em .16em;margin-block:-.06em -.16em;padding-right:.06em;margin-right:-.06em}
@container pf (min-width:48rem){${R} .su-head .pf-hero__name{white-space:nowrap;font-size:min(calc(163cqi / var(--pf-full)),17cqi)}}
${R} .su-page{display:grid;gap:1.75rem;padding-top:clamp(1rem,2cqi,1.5rem);padding-bottom:clamp(2.5rem,6cqi,5rem)}
${R} .su-photo{position:relative;overflow:hidden;background:var(--de-bg2)}
${R} .su-photo img{position:absolute;left:0;top:0;width:100%;height:108%;object-fit:cover;object-position:50% 24%}
${R} .pf-hero__role{margin:0;font-family:var(--de-font-display);font-weight:600;font-size:clamp(1.5rem,3.2cqi,2.375rem);line-height:1.15;letter-spacing:-.015em}
${R} .su-inside{display:grid;align-content:start;border-top:1px solid var(--de-fg)}
${R} .su-inside li{border-bottom:1px solid var(--de-border)}
${R} .su-inside a{display:block;padding-block:.75rem;font-size:1rem;line-height:1.35;transition:color .2s,padding .35s var(--th-ease)}
${R} .su-inside a:hover{color:var(--de-primary);padding-left:.5rem}
${R} .su-inside b{display:block;font-family:var(--de-font-display);font-weight:600;font-size:clamp(3rem,6cqi,4.5rem);line-height:1;letter-spacing:-.03em;color:var(--de-primary)}
${R} .su-cover--banner .su-photo{aspect-ratio:4/3}
${R} .su-cover--split .su-photo{aspect-ratio:4/5}
${R} .su-cover--card .su-photo{aspect-ratio:1;width:min(100%,24rem)}
@container pf (min-width:48rem){
  ${R} .su-page{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);column-gap:clamp(2rem,5cqi,5rem)}
  ${R} .su-cover--banner.su-cover--photo .su-photo{grid-column:1/-1;aspect-ratio:21/9}
  ${R} .su-cover--banner.su-cover--photo .su-lines{position:relative;z-index:1;margin-top:clamp(-9rem,-11cqi,-6rem);padding:clamp(1.5rem,3cqi,2.5rem);background:var(--de-accent);color:var(--de-fg)}
  ${R} .su-cover--banner.su-cover--photo .pf-hero__tagline{color:inherit}
  ${R} .su-cover--split.su-cover--photo .su-page{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-rows:auto 1fr}
  ${R} .su-cover--split.su-cover--photo .su-photo{grid-row:1/span 2;aspect-ratio:auto;min-height:38rem}
  ${R} .su-cover--split.su-cover--photo .su-inside{align-self:end}
  ${R} .su-cover--card.su-cover--photo .su-page{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,1fr)}
}
${R} .pf-btn{border-radius:0}
${R} .pf-social{gap:0;margin-left:-.75rem}
${R} .pf-social__link{border:0}

${R} .pf-title{font-size:clamp(2.25rem,6cqi,4.5rem)!important;line-height:1;letter-spacing:-.03em;margin-bottom:clamp(1.5rem,4cqi,3rem)!important}
${R}[data-pf-shell=wide] .pf-block{display:block}
${R} .pf-block>.pf-title{position:static!important}
${R} .pf-about .pf-body{border-top:1px solid var(--de-fg);padding-top:1.5rem}
${R} .pf-about .pf-prose{max-width:none}
${R} .pf-about .pf-prose>p:first-child{max-width:none;font-size:1.1875rem;font-family:inherit;line-height:1.6;letter-spacing:0;font-weight:400}
${R} .pf-about .pf-prose>p:first-child::first-letter{float:left;margin:.06em .1em 0 0;font-family:var(--de-font-display);font-weight:600;font-size:5.2em;line-height:.74;color:var(--de-primary)}
@container pfbody (min-width:48rem){${R} .pf-about .pf-prose{columns:2;column-gap:clamp(2rem,5cqi,4rem)}${R} .pf-about .pf-prose>p{break-inside:auto!important}}
${R} .pf-rows>li{border-top-color:var(--de-fg)}
${R} .pf-rows .pf-item__sub{font-family:var(--de-font-display);font-weight:600;font-size:clamp(1.5rem,3cqi,2.125rem);line-height:1.1;color:var(--de-fg)}
${R} .su-spreads ul{display:grid;gap:clamp(2.5rem,7cqi,6rem)}
${R} .su-spread{display:grid;gap:1.5rem;align-items:center}
${R} .su-spread .th-cover{aspect-ratio:3/2;border-radius:0}
${R} .su-spread .pf-item__title{font-size:clamp(1.75rem,4.4cqi,3.25rem);line-height:1.05;letter-spacing:-.025em}
${R} .su-spread--text{padding-top:1.5rem;border-top:1px solid var(--de-fg)}
@container pfbody (min-width:48rem){
  ${R} .su-spread{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);column-gap:clamp(2rem,5cqi,5rem)}
  ${R} .su-spread:nth-child(even) .th-cover{order:1}
  ${R} .su-spread:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,1.5fr)}
  ${R} .su-spread--text,${R} .su-spread--text:nth-child(even){grid-template-columns:minmax(0,1fr)}
  ${R} .su-spread--text .su-spread__words{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);column-gap:clamp(2rem,5cqi,5rem)}
  ${R} .su-spread--text .pf-item__title{grid-row:1/span 4}
  ${R} .su-spread--text .pf-desc{margin-top:0}
}
${R} .pf-shot,${R} .pf-video{border-radius:0}
${R} .pf-fig__value{font-size:clamp(3rem,9cqi,6rem)}
${R} .pf-quote blockquote{font-size:clamp(1.75rem,5cqi,3.5rem);line-height:1.12;letter-spacing:-.02em}

${R} .pf-sec--contact{padding-bottom:0;background:var(--de-primary);color:var(--de-on-primary);--de-fg:var(--de-on-primary);--de-muted:var(--de-on-primary);--de-border:color-mix(in srgb,var(--de-on-primary) 40%,transparent)}
${R} .pf-sec--contact .pf-link,${R} .pf-sec--contact .pf-contact__headline{color:inherit}
${R} .pf-sec--contact :focus-visible{outline-color:currentColor}
${R} .su-back__name{margin-top:clamp(2rem,6cqi,5rem);padding-inline:var(--de-pad-x);overflow:hidden;font-family:var(--de-font-display);font-weight:600;font-size:calc(158cqi / var(--pf-full));line-height:.78;letter-spacing:-.035em;white-space:nowrap}
`,
}
