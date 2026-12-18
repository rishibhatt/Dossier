import { firstOfType } from "@/components/portfolio/sections/anchors"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Cover, DrawerBar, isNow, Letters, Marked, nameVars, PARTS_CSS, Photo, Rail } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** Small tilted labels, each one a fact from the resume. */
function Tags({ ctx }: { ctx: Hero["ctx"] }) {
  const place = firstOfType(ctx.doc, "contact")?.data.location
  const job = firstOfType(ctx.doc, "experience")?.data.items.find((e) => has(e.company) && isNow(e.duration))
  const tags = [place, job ? `Now at ${job.company}` : null].filter(has)
  return tags.length ? (
    <ul className="rt-tags">
      {tags.map((t) => (
        <li key={t} className="rt-tag">
          {t}
        </li>
      ))}
    </ul>
  ) : null
}

/** One red thread, looped between the names. */
const Loop = () => (
  <svg className="rt-loop" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path data-rt-loop="" pathLength="1" vectorEffect="non-scaling-stroke" d="M-10 60C180 20 300 90 360 190S300 380 220 330 260 150 470 170 700 400 820 330 800 130 700 160 760 330 960 290 1130 160 1210 400" />
  </svg>
)

/** The photo is printed in halftone, in the thread's red. split: a tall plate in the middle. banner: across the page. card: a small print on the thread. */
const studio = (kind: "split" | "banner" | "card") =>
  function Studio(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("rt-hero", `rt-hero--${kind}`, src && "rt-hero--photo")} style={nameVars(name)}>
        <div className="rt-name">{canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}</div>
        <div className="rt-stage">
          {src ? (
            <Photo src={src} alt={name} className="rt-tone" />
          ) : (
            <div className="rt-field" aria-hidden="true">
              <canvas data-rt-dots="" />
            </div>
          )}
          <Loop />
          <Tags ctx={p.ctx} />
        </div>
        <div className="pf-wrap rt-foot">
          <Role {...p} />
          <div>
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
        </div>
      </div>
    )
  }

/** Work pegged to the thread. The row scrolls sideways and the cards swing with it. */
function Pegged({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="rt-string">
      <Rail label="Projects">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item rt-peg", !has(p.imageUrl) && "rt-peg--text")} data-pf-item="">
            <svg className="rt-sag" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
              <path vectorEffect="non-scaling-stroke" d="M0 2Q50 12 100 2" />
            </svg>
            <div className="rt-hang">
              <Cover p={p} />
              <div className="rt-hang__words">
                <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
              </div>
            </div>
          </li>
        ))}
      </Rail>
    </Block>
  )
}

function Along({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp rt-along">
      <ol>
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          return (
            <li key={i} className="pf-item">
              <svg className="rt-wind" viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true">
                <path data-rt-line="" pathLength="1" vectorEffect="non-scaling-stroke" d="M20 0C20 30 38 40 38 70S2 110 2 140 20 170 20 200" />
              </svg>
              <div data-pf-reveal="">
                <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
                <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                {has(e.company) || editing ? <T as="p" className="rt-co" path={at("company")} value={e.company} /> : null}
                <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
              </div>
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

const About = (p: VariantProps<"about">) => (
  <Block type="about" className="pf-about rt-about">
    <Marked {...p} />
  </Block>
)

const R = ".pf[data-pf-theme=red-thread]"

export const redThread: PortfolioTheme = {
  Nav: (p) => <DrawerBar {...p} label="Index" />,
  sections: {
    hero: { split: studio("split"), banner: studio("banner"), card: studio("card") },
    about: { lead: About },
    projects: { gallery: Pegged },
    experience: { timeline: Along },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:80rem!important;--th-mark:color-mix(in oklab,var(--de-accent) 24%,var(--de-bg))}
${R} .pf-sec{background:none}
${R} :is(h1,h2,h3,.pf-hero__role,.pf-contact__headline){word-spacing:.07em}
${R} .pf-sec+.pf-sec{border-top:1px solid var(--de-fg)!important}
${R} .th-bar{border-bottom:1px solid var(--de-fg)}
${R} .th-bar__brand::before{content:"";display:inline-block;width:.6em;height:.6em;margin-right:.55em;background:var(--de-primary)}
${R} .th-drawer>nav{background:var(--de-fg);color:var(--de-bg);border:0}
${R} .th-drawer nav a:hover,${R} .th-drawer nav a[aria-current]{color:inherit;text-decoration:underline;text-decoration-color:var(--de-primary);text-decoration-thickness:4px;text-underline-offset:.16em}
${R} .th-drawer[open]>summary{color:var(--de-bg)}
${R} .th-drawer :focus-visible{outline-color:currentColor}
${R} :is(.rt-loop,.rt-sag,.rt-wind) path{fill:none;stroke:var(--de-primary);stroke-width:2.5;stroke-linecap:round}
${R} :is([data-rt-loop],[data-rt-line]){stroke-dasharray:1}

${R} .pf-sec--hero{padding-block:0 clamp(2rem,5cqi,4rem)}
${R} .rt-hero{position:relative}
${R} .rt-name{position:relative;z-index:2;padding:clamp(1rem,2.5cqi,1.75rem) var(--de-pad-x) 0}
${R} .pf-hero__name{max-width:none;font-size:min(calc(150cqi / var(--pf-long)),17cqi,15rem);line-height:.86;letter-spacing:-.075em}
${R} .pf-hero__name>span[aria-hidden]{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:.25em}
${R} .rt-stage{position:relative;height:clamp(17rem,38cqi,30rem);margin-top:clamp(.75rem,2cqi,1.5rem);border-bottom:1px solid var(--de-fg);overflow:clip}
${R} .rt-loop{position:absolute;inset:0;width:100%;height:100%}
${R} .rt-field{position:absolute;inset:0;color:var(--de-accent);background:radial-gradient(circle,currentColor 28%,transparent 31%) 0 0/13px 13px;-webkit-mask:radial-gradient(75% 95% at 50% 60%,#000 30%,transparent 78%);mask:radial-gradient(75% 95% at 50% 60%,#000 30%,transparent 78%)}
${R} .rt-field.is-live{background:none}
${R} .rt-field canvas{width:100%;height:100%;color:inherit}
${R} .rt-tone{position:absolute;inset:0;margin:auto;overflow:hidden;background:#fff;filter:contrast(9);isolation:isolate}
${R} .rt-tone::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#000,#fff) 0 0/7px 7px;mix-blend-mode:screen;opacity:.62}
${R} .rt-tone img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;filter:grayscale(1) brightness(1.12) contrast(.72)}
${R} .rt-stage:has(.rt-tone)::after{content:"";position:absolute;inset:0;background:var(--de-accent);mix-blend-mode:lighten;pointer-events:none}
${R} .rt-stage{isolation:isolate}
${R} .rt-stage:has(.rt-tone) .rt-loop,${R} .rt-stage:has(.rt-tone) .rt-tags{z-index:2}
${R} .rt-hero--split .rt-tone{width:min(24rem,64%);height:100%}
${R} .rt-hero--banner .rt-tone{width:100%;height:100%}
${R} .rt-hero--card .rt-tone{width:min(15rem,52%);height:78%;rotate:-3deg}
${R} .rt-tags{position:absolute;inset:auto var(--de-pad-x) 1.5rem;display:flex;flex-wrap:wrap;gap:.75rem;justify-content:space-between}
${R} .rt-tag{padding:.45rem .75rem;border:1px solid var(--de-fg);background:var(--de-bg);font-family:var(--de-font-mono);font-size:.8125rem;rotate:-2.5deg;box-shadow:3px 3px 0 var(--de-fg)}
${R} .rt-tag:nth-child(2){rotate:2deg}
${R} .rt-foot{display:grid;gap:1.25rem;padding-top:clamp(1.5rem,4cqi,3rem)}
${R} .pf-hero__role{margin:0;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:clamp(1.5rem,4cqi,2.75rem);line-height:1.05;letter-spacing:-.035em;color:var(--de-fg)}
@container pf (min-width:52rem){${R} .rt-foot{grid-template-columns:repeat(2,minmax(0,1fr));gap:3rem}}
${R} .pf-btn,${R} .pf-social__link{border-radius:0}
${R} .pf-social__link{border-color:var(--de-fg)}
${R} .pf-social__link:hover{background:var(--de-fg);color:var(--de-bg)}
${R} .pf-title{padding:0!important;border:0!important;text-transform:none;font-weight:var(--de-w-display);font-size:clamp(2.25rem,6cqi,4.25rem)!important;letter-spacing:-.065em;line-height:.95}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] :is(.rt-string,.rt-about){display:block}${R} :is(.rt-string,.rt-about)>.pf-title{position:static!important;margin-bottom:2rem!important}}
${R} .rt-about .pf-prose{max-width:26ch;font-family:var(--de-font-display);font-weight:600;font-size:clamp(1.625rem,5cqi,3.25rem);line-height:1.12;letter-spacing:-.045em}
${R} .rt-about .pf-prose p+p{margin-top:.6em}
${R} .rt-string{--th-gap:0;--th-slide:min(82cqi,25rem)}
${R} .rt-string .th-rail{margin-inline:calc(var(--de-pad-x)*-1)}
${R} .rt-string .th-rail__track{padding:.25rem var(--de-pad-x) 2rem}
${R} .rt-string .th-steps{padding-inline:var(--de-pad-x)}
${R} .rt-peg{position:relative;padding:1.7rem .75rem 0}
${R} .rt-sag{position:absolute;left:0;top:0;width:100%;height:1.5rem;overflow:visible}
${R} .rt-hang{position:relative;transform-origin:50% 0;border:1px solid var(--de-fg);background:var(--de-bg);transition:rotate .7s var(--th-ease)}
${R} .rt-peg:nth-child(odd) .rt-hang{rotate:-1.4deg}
${R} .rt-peg:nth-child(even) .rt-hang{rotate:1.2deg}
${R} .rt-peg:hover .rt-hang{rotate:0deg}
${R} .rt-hang::before{content:"";position:absolute;z-index:2;left:50%;top:-1.15rem;width:.8rem;height:2.1rem;margin-left:-.4rem;background:var(--de-fg);clip-path:polygon(22% 0,78% 0,100% 100%,56% 100%,50% 40%,44% 100%,0 100%)}
${R} .rt-hang .th-cover{aspect-ratio:4/3;border-radius:0;border-bottom:1px solid var(--de-fg)}
${R} .rt-hang__words{padding:1.35rem}
${R} .rt-peg--text .rt-hang{min-height:20rem;display:flex;align-items:flex-end;background:var(--de-primary);color:var(--de-on-primary)}
${R} .rt-peg--text :is(.pf-prose,.pf-tools,.pf-link,.pf-item__title){color:inherit}
${R} .rt-peg--text :focus-visible{outline-color:currentColor}
${R} .rt-peg .pf-item__title{font-size:clamp(1.5rem,3cqi,2rem);letter-spacing:-.05em;line-height:1.02}
${R} .rt-along ol>li{position:relative;padding:0 0 2.5rem 3.5rem}
${R} .rt-along ol>li:last-child{padding-bottom:.5rem}
${R} .rt-wind{position:absolute;left:0;top:0;width:2.25rem;height:100%;overflow:visible}
${R} .rt-along .pf-item__title{margin-top:.25rem;font-size:clamp(1.375rem,2.8cqi,1.875rem);letter-spacing:-.045em}
${R} .rt-co{margin-bottom:.75rem;color:var(--de-muted)}
${R} .pf-fig__value{color:var(--de-primary);letter-spacing:-.07em}
${R} .pf-chip{border-radius:0;border-color:var(--de-fg);font-family:var(--de-font-mono);font-size:.8125rem}
${R} .pf-shot{border-radius:0}
${R} .pf-contact__headline{font-size:clamp(3rem,12cqi,10rem);line-height:.86;letter-spacing:-.075em}
`,
}
