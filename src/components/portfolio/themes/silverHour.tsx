import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, DrawerBar, nameVars, PARTS_CSS, Photo, Rail } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

function Words(p: Hero) {
  return (
    <div className="sh-words" style={nameVars(p.section.data.name)}>
      <Name {...p} />
      <Role {...p} />
      <Tagline {...p} />
      <Ctas ctx={p.ctx} />
      <Socials ctx={p.ctx} />
    </div>
  )
}

/** A darkroom test strip: one picture under five exposures. Without a picture the paper itself takes the light. */
const Bands = () => (
  <span className="sh-bands" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => (
      <i key={i} data-sh-band="" />
    ))}
  </span>
)

function TestStrip(p: Hero) {
  const { name, imageUrl } = p.section.data
  const src = imageUrl?.trim()
  return (
    <div className={cx("sh-strip", src && "sh-strip--photo")}>
      {src ? (
        <Photo src={src} alt={name} className="sh-strip__pic">
          <Bands />
        </Photo>
      ) : (
        <div className="sh-strip__pic">
          <Bands />
        </div>
      )}
      <div className="pf-wrap">
        <Words {...p} />
      </div>
    </div>
  )
}

/** split: three crops of the same frame on a strip of film. card: one print, developing in the tray. */
const framed = (kind: "split" | "card") =>
  function Framed(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    if (!src) return <TestStrip {...p} />
    return (
      <div className={`pf-wrap sh-framed sh-framed--${kind}`}>
        <Words {...p} />
        {kind === "card" ? (
          <div className="sh-tray">
            <Photo src={src} alt={name} className="sh-print" />
          </div>
        ) : (
          <div className="sh-film sh-film--down" data-sh-film="">
            <Photo src={src} alt={name} className="sh-frame" />
            <Photo src={src} alt="" className="sh-frame sh-frame--close" />
            <Photo src={src} alt="" className="sh-frame sh-frame--wide" />
          </div>
        )}
      </div>
    )
  }

function FilmStrip({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="sh-reel">
      <Rail label="Projects">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item sh-film sh-slide", !has(p.imageUrl) && "sh-slide--text")} data-pf-item="">
            <div className="sh-slide__in">
              <Cover p={p} />
              <div className="sh-slide__words">
                <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
              </div>
            </div>
          </li>
        ))}
      </Rail>
    </Block>
  )
}

const R = ".pf[data-pf-theme=silver-hour]"
const HOLES = "repeating-linear-gradient(90deg,transparent 0 .55rem,var(--sh-hole) .55rem 1.35rem,transparent 1.35rem 1.9rem)"

export const silverHour: PortfolioTheme = {
  Nav: (p) => <DrawerBar {...p} />,
  sections: {
    hero: { banner: TestStrip, split: framed("split"), card: framed("card") },
    projects: { cards: FilmStrip },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:80rem!important;--sh-hole:color-mix(in srgb,var(--de-fg) 20%,var(--de-bg))}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .th-bar{background:linear-gradient(var(--de-bg) 35%,transparent);margin-bottom:-3.75rem}
${R} .th-bar__brand{font-size:1.25rem}
${R} .pf-sec--hero{padding-block:0}
${R} .pf-hero__name{max-width:none;font-size:min(calc(176cqi / var(--pf-long)),11.5rem);line-height:.88;letter-spacing:-.03em}
${R} .pf-hero__role{font-weight:500}
${R} .sh-strip{position:relative;display:grid;min-height:min(50rem,92dvh);align-items:end;isolation:isolate}
${R} .sh-strip>*{grid-area:1/1}
${R} .sh-strip__pic{position:absolute;z-index:-1;inset:0;overflow:hidden;background:linear-gradient(100deg,var(--de-bg),var(--de-primary) 78%,var(--de-accent))}
${R} .sh-strip__pic>img{width:100%;height:100%;object-fit:cover;object-position:50% 24%;filter:grayscale(1) contrast(1.06)}
${R} .sh-bands{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr)}
${R} .sh-bands i{background:var(--de-bg);opacity:calc(.86 - var(--i,0)*.19)}
${R} .sh-bands i:nth-child(2){--i:1}${R} .sh-bands i:nth-child(3){--i:2}${R} .sh-bands i:nth-child(4){--i:3}${R} .sh-bands i:nth-child(5){--i:4}
${R} .sh-strip__pic::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,var(--de-bg),color-mix(in srgb,var(--de-bg) 72%,transparent) 38%,transparent 78%)}
${R} .sh-strip .sh-words{padding-block:7rem clamp(2rem,6cqi,4.5rem)}
${R} .sh-strip .pf-hero__tagline{color:var(--de-fg)}
${R} .sh-framed{display:grid;gap:2.5rem;padding-block:6.5rem clamp(2.5rem,6cqi,5rem);align-items:center}
${R} .sh-film{background:${HOLES} 0 .45rem/100% .7rem repeat-x,${HOLES} 0 calc(100% - .45rem)/100% .7rem repeat-x,color-mix(in srgb,#000 55%,var(--de-bg));padding:1.6rem .5rem}
${R} .sh-film--down{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;rotate:-3deg;margin-inline:-1rem}
${R} .sh-frame{overflow:hidden;aspect-ratio:3/4}
${R} .sh-frame img,${R} .sh-print img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;filter:grayscale(1) contrast(1.06)}
${R} .sh-frame--close img{scale:1.9;transform-origin:50% 28%}
${R} .sh-frame--wide img{scale:1.35;transform-origin:20% 40%}
${R} .sh-tray{padding:clamp(1rem,3cqi,2rem);background:radial-gradient(circle at 70% 20%,color-mix(in srgb,var(--de-primary) 60%,var(--de-bg)),color-mix(in srgb,var(--de-primary) 18%,var(--de-bg)))}
${R} .sh-print{padding:.75rem;background:#f4f2ee;box-shadow:0 2rem 3rem -1.5rem #000;rotate:2deg}
${R} .sh-print img{aspect-ratio:4/5}
@container pf (min-width:52rem){
  ${R} .sh-framed{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);min-height:min(50rem,92dvh)}
  ${R} .sh-framed .pf-hero__name{font-size:min(calc(96cqi / var(--pf-long)),8.5rem)}
  ${R} .sh-framed--card{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}
}
${R} .pf-btn{border-radius:999px}
${R} .pf-social__link{border-radius:50%}
${R} .pf-title{font-size:clamp(2.25rem,4.3cqi,3.25rem)!important;line-height:1;margin-bottom:1.75rem}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .sh-reel{display:block}}

${R} .sh-reel{max-width:none;padding-inline:max(var(--de-pad-x),calc((100cqi - var(--de-max))/2)) 0}
${R} .th-rail__track{--th-gap:0;--th-slide:min(84cqi,30rem)}
${R} .sh-slide{display:flex}
${R} .sh-slide__in{display:flex;flex-direction:column;width:100%;background:var(--de-bg2)}
${R} .sh-slide .th-cover{aspect-ratio:3/2;border-radius:0}
${R} .sh-slide .th-cover img{filter:grayscale(1) contrast(1.05);transition:filter .6s}
${R} .sh-slide:hover .th-cover img,${R} .sh-slide:focus-within .th-cover img{filter:none}
${R} .sh-slide__words{padding:1.25rem}
${R} .sh-slide .pf-item__title{font-size:1.75rem;line-height:1.1}
${R} .sh-slide--text .sh-slide__in{justify-content:flex-end;min-height:20rem}
${R} .sh-slide--text .pf-item__title{font-size:clamp(2rem,5cqi,2.75rem)}
@media (hover:none){${R} .sh-slide .th-cover img{filter:none}}

${R} .pf-gallery .pf-grid{gap:.4rem;padding:1.6rem .5rem;background:${HOLES} 0 .45rem/100% .7rem repeat-x,${HOLES} 0 calc(100% - .45rem)/100% .7rem repeat-x,color-mix(in srgb,#000 55%,var(--de-bg))}
@container pfbody (max-width:36rem){${R} .pf-gallery .pf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
${R} .pf-gallery .pf-figure{position:relative}
${R} .pf-gallery .pf-shot{border-radius:0}
${R} .pf-gallery .pf-figure::after{content:"";position:absolute;inset:4% 3% 12%;border:3px solid var(--de-primary);border-radius:48% 52% 50% 50%/52% 47% 53% 48%;rotate:-3deg;clip-path:inset(-10% 100% -10% -10%);pointer-events:none;transition:clip-path .6s var(--th-ease)}
${R} .pf-gallery .pf-figure:hover::after,${R} .pf-gallery .pf-figure:focus-within::after{clip-path:inset(-10%)}
${R} .pf-shot__cap{margin:.35rem .2rem .6rem;font-size:.8125rem}
${R} .pf-about .pf-prose>p:first-child{font-size:clamp(1.5rem,3.6cqi,2.5rem);line-height:1.22;max-width:30ch}
${R} .pf-rows .pf-item__title{font-size:clamp(1.5rem,2.8cqi,2rem);line-height:1.15}
${R} .pf-fig{border-top:1px solid var(--de-border)}
${R} .pf-fig__value{font-size:clamp(3.25rem,8cqi,5.5rem);font-weight:500;font-variant-numeric:lining-nums}
${R} .pf-hero__name,${R} .pf-item__title{font-variant-numeric:lining-nums}
${R} .pf-inline{font-size:clamp(1.5rem,4cqi,2.75rem);line-height:1.2}
${R} .pf-contact__headline{font-size:clamp(2.75rem,10cqi,8rem);line-height:.92}
`,
}
