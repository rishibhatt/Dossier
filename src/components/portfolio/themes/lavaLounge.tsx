import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { canSplit, Cover, Fold, Letters, Marquee, nameVars, PARTS_CSS, PhoneBar, Photo, Rail, skillsOf } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

const WAX = [
  [210, 470, 92],
  [430, 190, 70],
  [560, 520, 120],
  [770, 250, 84],
  [930, 500, 104],
  [1080, 220, 62],
  [330, 330, 46],
] as const

/** Blobs that melt into each other: a blur, then a hard cut on its alpha. */
const Lamp = () => (
  <svg className="ll-lamp" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-ll-lamp="">
    <defs>
      <filter id="ll-goo" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="22" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
      </filter>
      <linearGradient id="ll-hot" x1="0" y1="0" x2="0" y2="640" gradientUnits="userSpaceOnUse">
        <stop offset=".5" style={{ stopColor: "var(--de-primary)" }} />
        <stop offset="1" style={{ stopColor: "var(--de-accent)" }} />
      </linearGradient>
    </defs>
    <g filter="url(#ll-goo)" fill="url(#ll-hot)">
      <rect x="-40" y="612" width="1280" height="80" />
      {WAX.map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} data-ll-wax="" />
      ))}
    </g>
  </svg>
)

/** split: the photo in a blob. banner: the photo behind the wax. card: the photo in a tall lamp. */
const lounge = (kind: "split" | "banner" | "card") =>
  function Lounge(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("ll-hero", `ll-hero--${kind}`, src && "ll-hero--photo")} style={nameVars(name)}>
        <Lamp />
        <div className="pf-wrap ll-hero__in">
          <div className="ll-words">
            {canSplit(p.ctx) ? <Letters name={name} /> : <Name {...p} />}
            <div className="ll-card">
              <Role {...p} />
              <Tagline {...p} />
              <Ctas ctx={p.ctx} />
              <Socials ctx={p.ctx} />
            </div>
          </div>
          {src ? <Photo src={src} alt={name} className="ll-photo" /> : null}
        </div>
      </div>
    )
  }

/** A ring of cards turning past you. The turn is tied to the sideways scroll in CSS, so a swipe is all it needs. */
function Ring({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="ll-ring">
      <Rail label="Projects">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item ll-slide", !has(p.imageUrl) && "ll-slide--text")}>
            <div className="ll-slide__in">
              <Cover p={p} />
              <div className="ll-slide__words">
                <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
              </div>
            </div>
          </li>
        ))}
      </Rail>
    </Block>
  )
}

function Layers({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp ll-layers">
      <ol data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item" data-pf-item="">
              <Fold
                className="ll-fold"
                group={`ll-${section.id}`}
                flat={editing || !more}
                open={i === 0}
                head={
                  <span>
                    <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                    <Meta ctx={ctx} parts={[[at("company"), e.company], [at("duration"), e.duration], [at("location"), e.location]]} />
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

/** Skills run past on two belts, one each way. The list for readers stays underneath. */
function Belts({ section, ctx }: VariantProps<"skills">) {
  const items = section.data.items.filter(has)
  const half = Math.ceil(items.length / 2)
  if (ctx.editing || items.length < 8)
    return (
      <Block type="skills" className="ll-skills">
        <ul className="pf-chips">
          {section.data.items.map((s, i) => (
            <li key={i} className="pf-chip">
              <ctx.T path={{ sectionId: section.id, field: "item", index: i }} value={s} />
            </li>
          ))}
        </ul>
      </Block>
    )
  return (
    <Block type="skills" className="ll-skills">
      <p className="th-sr">{items.join(", ")}</p>
      <Marquee words={items.slice(0, half)} />
      <Marquee words={items.slice(half)} className="ll-back" />
    </Block>
  )
}

function Pill({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} place="low" />
      <header className="ll-nav">
        <nav aria-label={`${name}, sections`}>
          <ul>
            {[{ href: "#pf-top", label: name.split(/\s+/)[0] ?? "Top" }, ...items].map((it) => (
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

const R = ".pf[data-pf-theme=lava-lounge]"

export const lavaLounge: PortfolioTheme = {
  Nav: Pill,
  sections: {
    hero: { split: lounge("split"), banner: lounge("banner"), card: lounge("card") },
    projects: { gallery: Ring },
    experience: { timeline: Layers },
    skills: { chips: Belts },
  },
  css:
    PARTS_CSS +
    String.raw`
@property --ll-turn{syntax:"<angle>";inherits:false;initial-value:0deg}
${R}{--de-max:78rem!important;--ll-edge:color-mix(in srgb,var(--de-fg) 16%,transparent);--ll-blob:58% 42% 38% 62% / 48% 60% 40% 52%}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
${R} .pf-sec--hero{padding:0}
${R} .ll-hero{position:relative;overflow:clip;background:radial-gradient(70% 60% at 50% 100%,color-mix(in oklab,var(--de-primary) 42%,transparent),transparent)}
${R} .ll-lamp{position:absolute;inset:0;width:100%;height:100%;-webkit-mask:linear-gradient(#000 72%,transparent);mask:linear-gradient(#000 72%,transparent)}
${R} .ll-hero__in{position:relative;display:grid;gap:2rem;align-items:end;min-height:min(46rem,92vh);padding-block:clamp(2.5rem,6cqi,4.5rem) clamp(5.5rem,9cqi,7rem)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(118cqi / var(--pf-long)),11rem);line-height:.96;letter-spacing:-.035em;color:var(--de-fg);text-shadow:0 .04em .5em color-mix(in srgb,var(--de-bg) 70%,transparent)}
${R} .ll-card{width:fit-content;max-width:min(34rem,100%);margin-top:clamp(2rem,6cqi,4.5rem);padding:1.5rem;border:1px solid var(--ll-edge);border-radius:1.75rem;background:color-mix(in srgb,var(--de-bg) 86%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4)}
${R} .pf-hero__role{margin:0;font-size:1.25rem;font-weight:500;color:var(--de-fg)}
${R} .pf-hero__tagline{margin-top:.5rem;color:var(--de-muted)}
${R} .ll-photo{overflow:hidden}
${R} .ll-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .ll-hero--split .ll-photo{width:min(22rem,80%);aspect-ratio:1;border-radius:var(--ll-blob)}
${R} .ll-hero--card .ll-photo{width:min(15rem,60%);aspect-ratio:1/2;border-radius:999px;border:.5rem solid var(--ll-edge);background-clip:padding-box}
${R} .ll-hero--banner .ll-photo{position:absolute;z-index:-1;inset:0;left:50%;width:100cqi;translate:-50% 0;-webkit-mask:linear-gradient(#000 40%,transparent);mask:linear-gradient(#000 40%,transparent)}
${R} .ll-hero--banner.ll-hero--photo .ll-lamp{opacity:.9;mix-blend-mode:hard-light;z-index:1}
${R} .ll-hero--banner .ll-hero__in{position:static}
${R} .ll-hero--banner .ll-words{position:relative;z-index:2}
${R} .ll-hero{isolation:isolate}
@media (prefers-reduced-motion:no-preference){${R} .ll-hero--split .ll-photo{animation:ll-melt 14s ease-in-out infinite alternate}}
@keyframes ll-melt{50%{border-radius:40% 60% 62% 38% / 60% 38% 62% 40%}to{border-radius:62% 38% 46% 54% / 38% 56% 44% 62%}}
@container pf (min-width:56rem){
  ${R} .ll-hero--photo:is(.ll-hero--split,.ll-hero--card) .ll-hero__in{grid-template-columns:minmax(0,1fr) auto}
  ${R} .ll-hero--photo:is(.ll-hero--split,.ll-hero--card) .pf-hero__name{font-size:min(calc(78cqi / var(--pf-long)),8rem)}
  ${R} .ll-hero--split .ll-photo{width:24rem}
  ${R} .ll-hero--card .ll-photo{width:17rem}
}
${R} .pf-btn,${R} .pf-social__link{border-radius:999px}
${R} .pf-btn:not(.pf-btn--quiet){border:2px solid transparent;background:linear-gradient(var(--de-primary),var(--de-primary)) padding-box,conic-gradient(from var(--ll-turn),var(--de-primary),#fff 12%,var(--de-accent) 24%,var(--de-primary) 50%,#fff 62%,var(--de-accent) 74%,var(--de-primary)) border-box}
@media (prefers-reduced-motion:no-preference){${R} .pf-btn:not(.pf-btn--quiet){animation:ll-turn 5s linear infinite}}
@keyframes ll-turn{to{--ll-turn:360deg}}
${R} .pf-btn--quiet,${R} .pf-social__link{border-color:var(--ll-edge)}
@container pf (max-width:47.99rem){
  ${R} .th-bar{--th-low-bg:color-mix(in srgb,var(--de-bg) 92%,transparent)}
  ${R} .th-bar::before{border:1px solid var(--ll-edge)}
  ${R} .th-drawer>nav{border:0;border-radius:3rem 0 0 3rem}
  ${R} .th-drawer nav a{padding-inline:1.25rem;margin-inline:-1.25rem;border-radius:999px;transition:background-color .3s,padding .5s cubic-bezier(.34,1.5,.5,1)}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){transform:none}
  ${R} .th-drawer nav a[aria-current]{padding-inline:1.75rem;background:var(--de-primary);color:var(--de-on-primary)}
}
${R} .ll-nav{position:sticky;top:0;z-index:30;height:0;pointer-events:none}
${R} .ll-nav nav{position:absolute;left:50%;top:calc(var(--pf-vh,100dvh) - 4.25rem);max-width:min(100cqi - 2rem,56rem);translate:-50% 0;overflow-x:auto;scrollbar-width:none;border:1px solid var(--ll-edge);border-radius:999px;background:color-mix(in srgb,var(--de-bg) 88%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);pointer-events:auto}
${R} .ll-nav ul{display:flex;width:max-content;padding:.25rem}
${R} .ll-nav a{display:flex;align-items:center;min-height:2.75rem;padding-inline:1rem;border-radius:999px;font-size:.9375rem;color:var(--de-muted);white-space:nowrap;transition:color .2s,background-color .3s,padding .5s cubic-bezier(.34,1.5,.5,1)}
${R} .ll-nav a:hover{color:var(--de-fg)}
${R} .ll-nav a[aria-current]{padding-inline:1.5rem;background:var(--de-primary);color:var(--de-on-primary);font-weight:500}
${R} .ll-nav a:focus-visible{outline-offset:-4px}
${R} .pf-main>:last-child{padding-bottom:6rem}
${R} .pf-title{font-size:clamp(1.75rem,4.4cqi,3rem)!important;letter-spacing:-.03em}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] :is(.ll-ring,.ll-skills){display:block}${R} :is(.ll-ring,.ll-skills)>.pf-title{position:static!important;margin-bottom:1.5rem!important}}
${R} .ll-ring{--th-gap:0;--th-slide:min(78cqi,27rem)}
${R} .ll-ring .th-rail{margin-inline:calc(var(--de-pad-x)*-1)}
${R} .ll-ring .th-rail__track{padding:1rem calc(50cqi - var(--th-slide)/2) 1.5rem;perspective:70rem}
${R} .ll-ring .th-rail__track>li{scroll-snap-align:center}
${R} .ll-ring .th-steps{justify-content:center}
${R} .ll-slide{view-timeline:--ll-slide inline;padding-inline:.5rem}
${R} .ll-slide__in{display:flex;flex-direction:column;height:100%;overflow:hidden;border:1px solid var(--ll-edge);border-radius:2rem;background:var(--de-bg2)}
@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:view()){
  ${R} .ll-slide__in{animation:ll-ring linear both;animation-timeline:--ll-slide}
}}
@keyframes ll-ring{0%{transform:perspective(70rem) translateX(-22%) rotateY(-52deg) scale(.8)}50%{transform:none}to{transform:perspective(70rem) translateX(22%) rotateY(52deg) scale(.8)}}
${R} .ll-slide .th-cover{aspect-ratio:4/3;border-radius:0}
${R} .ll-slide__words{padding:1.5rem}
${R} .ll-slide--text .ll-slide__in{justify-content:flex-end;min-height:22rem;background:radial-gradient(80% 60% at 70% 0,var(--de-primary),transparent 75%),var(--de-bg2)}
${R} .ll-slide .pf-item__title{font-family:var(--de-font-display);font-weight:400;font-size:clamp(1.375rem,2.6cqi,1.75rem);line-height:1.1}
${R} .ll-layers ol{display:grid;gap:.6rem}
${R} .ll-fold{padding-inline:1.4rem;border:1px solid var(--ll-edge);border-radius:1.6rem;background:var(--de-bg2);transition:border-radius .6s var(--th-ease),background-color .4s}
${R} .ll-fold[open]{background:linear-gradient(120deg,color-mix(in oklab,var(--de-primary) 34%,var(--de-bg2)),var(--de-bg2) 70%)}
${R} .ll-fold>.th-fold__head{padding-block:1.2rem}
${R} .ll-fold .th-fold__body{padding-bottom:1.5rem}
${R} .ll-fold .pf-item__title{font-size:1.25rem}
${R} .ll-skills .th-marquee{margin-inline:calc(var(--de-pad-x)*-1);padding-block:.35rem}
${R} .ll-skills i{margin-right:.6rem;padding:.6rem 1.25rem;border:1px solid var(--ll-edge);border-radius:999px;background:var(--de-bg2);font-size:1.0625rem}
${R} .ll-back>div{animation-direction:reverse}
${R} .pf-fig__value{font-size:clamp(2.25rem,5.4cqi,3.75rem);background:linear-gradient(var(--de-accent),var(--de-primary));-webkit-background-clip:text;background-clip:text;color:transparent}
${R} .pf-shot{border-radius:1.5rem}
${R} .pf-contact__lead{font-size:clamp(1rem,3.4cqi,1.75rem)}
${R} .pf-link{color:var(--de-fg)}
${R} .pf-contact__headline{font-size:clamp(2.25rem,8cqi,6rem);line-height:1}
`,
}
