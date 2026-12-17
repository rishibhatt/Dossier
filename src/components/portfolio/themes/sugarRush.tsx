import { contactModule } from "@/components/portfolio/sections/contact"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Cover, DrawerBar, Letters, Marquee, nameVars, PARTS_CSS, Photo, skillsOf, Steps } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** Their skills as stickers to drag around. The readable list is in Skills. */
function Stickers({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <div className="sr-stickers" aria-hidden="true" data-sr-stickers="">
      {items.map((s, i) => (
        <span key={i} className="sr-sticker">
          {s}
        </span>
      ))}
    </div>
  )
}

const intro = (kind: "split" | "banner" | "card") =>
  function Sweet(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const skills = skillsOf(p.ctx.doc)
      .filter((s) => s.length < 22)
      .slice(0, 7)
    return (
      <div className={cx("sr-hero", `sr-hero--${kind}`, src && "sr-hero--photo")} style={nameVars(name)} data-sr-hero="">
        <div className="pf-wrap sr-hero__in">
          <div className="sr-words">
            {canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
          {src ? <Photo src={src} alt={name} className="sr-photo" /> : null}
          <Stickers items={skills} />
        </div>
      </div>
    )
  }

/** A deck to swipe through. Without a script it is a row of cards that scrolls sideways. */
function Deck({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="sr-projects">
      <div className="sr-deck" data-sr-deck="">
        <ul className="th-rail__track" tabIndex={0} aria-label="Projects, swipe through">
          {section.data.items.map((p, i) => (
            <li key={i} className={cx("pf-item sr-card", !has(p.imageUrl) && "sr-card--text")}>
              <Cover p={p} />
              <div className="sr-card__words">
                <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
              </div>
            </li>
          ))}
        </ul>
        <Steps />
      </div>
    </Block>
  )
}

const Foot = contactModule.variants.footer!

function Wave(p: VariantProps<"contact">) {
  return (
    <>
      <Marquee words={skillsOf(p.ctx.doc).slice(0, 10)} className="sr-belt" />
      <Foot {...p} />
    </>
  )
}

const R = ".pf[data-pf-theme=sugar-rush]"
const PEEL = "0 0 0 .3rem #fff,0 .45rem .9rem rgb(60 10 40 / .28)"

export const sugarRush: PortfolioTheme = {
  Nav: (p) => <DrawerBar {...p} />,
  sections: {
    hero: { split: intro("split"), banner: intro("banner"), card: intro("card") },
    projects: { cards: Deck },
    contact: { footer: Wave },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:76rem!important;--sr-a:var(--de-accent);--sr-b:color-mix(in oklab,var(--de-primary) 22%,#fff);--sr-c:#b9f0d2;--sr-d:#bcdcff;--sr-ink:#2a0a20;--sr-pop:cubic-bezier(.34,1.4,.5,1)}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .th-bar{background:none;pointer-events:none;margin-bottom:-3.75rem}
${R} .th-bar>*{pointer-events:auto}
${R} .th-bar__brand,${R} .th-drawer>summary>span{padding:.55rem 1.1rem;border-radius:999px;background:#fff;color:var(--sr-ink);box-shadow:0 .3rem .8rem rgb(60 10 40 / .18);font-weight:400}
${R} .th-drawer>summary{padding-inline:0;font-family:var(--de-font-display);font-size:1rem}
${R} .th-drawer>nav{background:var(--de-primary);color:var(--de-on-primary);border:0;border-radius:2.5rem 0 0 2.5rem}
${R} .th-drawer nav a:hover,${R} .th-drawer nav a[aria-current]{color:inherit;transform:translateX(.5rem) rotate(-1.5deg)}
${R} .th-drawer :focus-visible{outline-color:currentColor}
${R} .pf-sec--hero{padding-block:0}
${R} .sr-hero{position:relative;overflow:clip}
${R} .sr-hero__in{position:relative;display:grid;gap:2rem;align-items:center;padding-block:6.5rem clamp(2.5rem,6cqi,5rem)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(146cqi / var(--pf-long)),15rem);line-height:.9;letter-spacing:-.02em;color:var(--de-primary)}
${R} .th-char:nth-child(3n+1){rotate:-4deg}
${R} .th-char:nth-child(3n+2){rotate:3deg;translate:0 .04em}
${R} .th-char:nth-child(4n+3){rotate:-2deg;translate:0 -.03em}
${R} .pf-hero__role{font-size:clamp(1.25rem,2.6cqi,1.625rem)}
${R} .pf-hero__tagline{color:var(--de-fg)}
${R} .pf-btn{border-radius:999px;transition:transform .4s var(--sr-pop),background-color .2s}
${R} .pf-btn:hover{transform:rotate(-2deg) scale(1.04)}
${R} .pf-btn--quiet{background:#fff;border-color:#fff;color:var(--sr-ink)}
${R} .pf-btn--quiet:hover{background:#fff;border-color:#fff}
${R} .pf-social__link{border:0;border-radius:50%;background:#fff;color:var(--sr-ink);transition:transform .4s var(--sr-pop)}
${R} .pf-social__link:hover{transform:rotate(-10deg) scale(1.1)}
${R} .sr-photo{filter:drop-shadow(0 .6rem .8rem rgb(60 10 40 / .3))}
${R} .sr-photo img{width:100%;object-fit:cover;object-position:50% 22%;background:#fff;padding:.6rem}
${R} .sr-hero--split .sr-photo img{aspect-ratio:4/5;border-radius:46% 54% 42% 58%/38% 42% 58% 62%}
${R} .sr-hero--split .sr-photo{rotate:3deg;width:min(86%,25rem);margin-inline:auto}
${R} .sr-hero--banner .sr-photo img{aspect-ratio:16/10;border-radius:2.5rem}
${R} .sr-hero--card .sr-photo{width:min(82%,21rem);margin-inline:auto;rotate:-5deg}
${R} .sr-hero--card .sr-photo img{aspect-ratio:4/5;padding:.8rem .8rem 3.5rem;border-radius:.6rem}
${R} .sr-stickers{display:flex;flex-wrap:wrap;gap:.85rem}
${R} .sr-sticker{position:relative;padding:.6rem 1.1rem;border-radius:999px;background:var(--sr-a);color:var(--sr-ink);box-shadow:${PEEL};font-family:var(--de-font-display);font-size:clamp(1rem,1.9cqi,1.3125rem);line-height:1.25;white-space:nowrap;rotate:-5deg;cursor:grab;user-select:none;-webkit-user-select:none}
${R} .sr-sticker:active{cursor:grabbing}
${R} .sr-sticker:nth-child(4n+2){background:var(--sr-c);rotate:4deg;border-radius:.7rem}
${R} .sr-sticker:nth-child(4n+3){background:var(--sr-d);rotate:-2deg;border-radius:1.4rem .4rem}
${R} .sr-sticker:nth-child(4n+4){background:var(--sr-b);rotate:7deg}
@container pf (min-width:50rem){
  ${R} .sr-hero__in{min-height:min(48rem,90dvh)}
  ${R} .sr-stickers{position:absolute;inset:0;display:block;pointer-events:none}
  ${R} .sr-sticker{position:absolute;pointer-events:auto;left:56%;top:22%}
  ${R} .sr-sticker:nth-child(2){left:76%;top:17%}
  ${R} .sr-sticker:nth-child(3){left:52%;top:80%}
  ${R} .sr-sticker:nth-child(4){left:80%;top:46%}
  ${R} .sr-sticker:nth-child(5){left:72%;top:85%}
  ${R} .sr-sticker:nth-child(6){left:60%;top:62%}
  ${R} .sr-sticker:nth-child(7){left:78%;top:68%}
  ${R} .sr-hero--split.sr-hero--photo .sr-hero__in,${R} .sr-hero--card.sr-hero--photo .sr-hero__in{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
  ${R} .sr-hero--split.sr-hero--photo .pf-hero__name,${R} .sr-hero--card.sr-hero--photo .pf-hero__name{font-size:min(calc(84cqi / var(--pf-long)),9.5rem)}
  ${R} .sr-hero:not(.sr-hero--photo) .sr-words>:not(h1){max-width:30rem}
  ${R} .sr-hero--banner.sr-hero--photo .sr-photo img{aspect-ratio:21/9}
  ${R} .sr-hero--banner.sr-hero--photo .sr-sticker{top:auto;bottom:calc(8% + var(--up,0rem))}
  ${R} .sr-hero--banner.sr-hero--photo .sr-sticker:nth-child(3n+2){--up:5rem}
  ${R} .sr-hero--banner.sr-hero--photo .sr-sticker:nth-child(3n){--up:10rem}
}
${R} .pf-title{font-size:clamp(2.25rem,4.5cqi,3.75rem)!important;line-height:.98;letter-spacing:-.015em;color:var(--de-primary)}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .pf-block{grid-template-columns:minmax(0,1fr) minmax(0,1.9fr)}}
${R} .pf-about .pf-prose>p:first-child{font-family:inherit;font-weight:500;font-size:clamp(1.375rem,3cqi,1.875rem);max-width:36ch}

${R} .th-rail__track{--th-slide:min(82cqi,23rem);padding-block:1rem 1.5rem}
${R} .sr-card{display:flex;flex-direction:column;overflow:hidden;padding:.7rem;border-radius:2rem;background:#fff;color:var(--sr-ink);--de-fg:var(--sr-ink);--de-muted:#6a4660;--de-primary:#a3005a;box-shadow:0 .8rem 2rem -1rem rgb(60 10 40 / .5)}
${R} .sr-card .th-cover{aspect-ratio:4/3;border-radius:1.4rem}
${R} .sr-card__words{padding:1.1rem .7rem .6rem}
${R} .sr-card .pf-item__title{font-size:1.75rem;line-height:1.05}
${R} .sr-card--text{justify-content:flex-end}
${R} .sr-card--text:nth-child(4n+1){background:var(--sr-a)}
${R} .sr-card--text:nth-child(4n+2){background:var(--sr-c)}
${R} .sr-card--text:nth-child(4n+3){background:var(--sr-d)}
${R} .sr-card--text:nth-child(4n+4){background:var(--sr-b)}
${R} .sr-card--text{--de-muted:#4d2a43}
${R} .sr-card--text .pf-item__title{font-size:clamp(2rem,5cqi,2.75rem)}
${R} .sr-deck.is-deck .th-rail__track{display:grid;justify-items:center;overflow:visible;padding-block:1.5rem 3rem}
${R} .sr-deck.is-deck .sr-card{grid-area:1/1;width:min(100%,25rem);min-height:27rem;cursor:grab;touch-action:pan-y}
${R} .sr-deck.is-deck .sr-card:active{cursor:grabbing}
${R} .sr-deck .th-steps{justify-content:center;margin:0}
${R} .th-steps button{border:0;background:var(--de-primary);color:var(--de-on-primary)}
${R}[data-pf-card] .pf-sec .pf-card{border:0;border-radius:1.75rem;background:#fff;color:var(--sr-ink);--de-fg:var(--sr-ink);--de-muted:#6a4660;--de-primary:#a3005a;transition:rotate .5s var(--sr-pop)}
${R}[data-pf-card] .pf-sec .pf-card:hover{rotate:-1.5deg}
${R} .pf-exp .pf-grid{grid-template-columns:minmax(0,1fr)}
${R} .pf-exp .pf-item__title{font-size:clamp(1.5rem,3cqi,2rem);line-height:1.1}
${R} .pf-fig{padding:1.5rem;border:0;border-radius:1.75rem;background:var(--sr-a);color:var(--sr-ink)}
${R} .pf-fig:nth-child(4n+2){background:var(--sr-c)}
${R} .pf-fig:nth-child(4n+3){background:var(--sr-d)}
${R} .pf-fig:nth-child(4n+4){background:var(--sr-b)}
${R} .pf-fig__value,${R} .pf-fig__label{color:inherit}
${R} .pf-figs{gap:.85rem}
${R} .pf-chip{padding:.6rem 1.15rem;border:0;background:var(--sr-a);color:var(--sr-ink);box-shadow:${PEEL};font-size:1rem;transition:transform .45s var(--sr-pop)}
${R} .pf-chips{gap:1rem .9rem}
${R} .pf-chip:nth-child(4n+2){background:var(--sr-c);rotate:2deg}
${R} .pf-chip:nth-child(4n+3){background:var(--sr-d);rotate:-2deg}
${R} .pf-chip:nth-child(4n+4){background:var(--sr-b)}
${R} .pf-chip:hover{transform:rotate(-6deg) scale(1.08)}
${R} .pf-shot{border-radius:1.5rem;box-shadow:0 0 0 .4rem #fff}
${R} .sr-belt{position:relative;z-index:1;margin:2rem -1rem -1.5rem;padding-block:.8rem;background:var(--de-accent);color:var(--sr-ink);rotate:-1.5deg}
${R} .sr-belt i{padding-inline:1.5rem;font-family:var(--de-font-display);font-size:clamp(1.25rem,3cqi,2rem);line-height:1.3}
${R} .pf-contact--footer{background:var(--de-primary);color:var(--de-on-primary)}
${R} .pf-contact--footer .pf-link,${R} .pf-contact--footer dt{color:inherit}
${R} .pf-contact--footer .pf-contact__rows>div{border-top-color:color-mix(in srgb,var(--de-on-primary) 35%,transparent)}
${R} .pf-contact--footer :focus-visible{outline-color:currentColor}
${R} .pf-contact__headline{font-size:clamp(2.75rem,11cqi,9rem);line-height:.92}
`,
}
