
import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, Fold, nameVars, PARTS_CSS, PhoneBar, Photo } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** A pressed record. With a name, it runs round the label the way a record company's would. */
function Disc({ name, photo }: { name?: string; photo?: string }) {
  const id = "sb-disc-" // drawn once with a name or photo; no hooks, they break the ZIP export
  return (
    <svg className="sb-disc" viewBox="0 0 400 400" aria-hidden="true" focusable="false" data-sb-disc={name ? "" : undefined}>
      <circle cx="200" cy="200" r="199" fill="#131211" />
      <g fill="none" stroke="#fff" strokeOpacity=".11">
        {[186, 178, 170, 162, 150, 142, 134, 126, 118, 106, 98, 90].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} />
        ))}
      </g>
      <path d="M200 200 120 22A195 195 0 0 1 206 5ZM200 200l80 178a195 195 0 0 1-86 17Z" fill="#fff" fillOpacity=".1" />
      <circle cx="200" cy="200" r="78" style={{ fill: "var(--de-primary)" }} />
      {photo ? (
        <>
          <clipPath id={`${id}c`}>
            <circle cx="200" cy="200" r="78" />
          </clipPath>
          <image href={photo} x="122" y="122" width="156" height="156" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}c)`} />
        </>
      ) : name ? (
        <>
          <path id={`${id}p`} d="M200 200m-56 0a56 56 0 1 1 112 0a56 56 0 1 1-112 0" fill="none" />
          <text style={{ fill: "var(--de-on-primary)", fontFamily: "var(--de-font-mono)" }} fontSize="15">
            <textPath href={`#${id}p`} textLength="340">
              {`${name} · ${name} · `}
            </textPath>
          </text>
        </>
      ) : null}
      <circle cx="200" cy="200" r="7" style={{ fill: "var(--de-bg)" }} />
    </svg>
  )
}

/** split: the photo is the sleeve and the record slides out of it. banner: one huge record off the edge, the photo on its label. card: a small sleeve over the words. */
const press = (kind: "split" | "banner" | "card") =>
  function Press(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const sleeve = kind !== "banner"
    return (
      <div className={cx("sb-hero", `sb-hero--${kind}`, src && "sb-hero--photo")} style={nameVars(name)}>
        <div className="pf-wrap sb-hero__in">
          <div className="sb-words">
            <Name {...p} />
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
          <div className="sb-record">
            <div className="sb-out" data-sb-out="">
              <Disc name={name || "Portfolio"} photo={kind === "banner" ? src : undefined} />
            </div>
            {sleeve ? src ? <Photo src={src} alt={name} className="sb-sleeve" /> : <div className="sb-sleeve sb-sleeve--plain" aria-hidden="true" /> : null}
          </div>
        </div>
      </div>
    )
  }

/** A crate of sleeves. Point at one and its record slides out. */
function Crate({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="sb-crate">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => (
          <li key={i} className="pf-item sb-lp" data-pf-item="">
            <div className="sb-lp__case">
              <Disc />
              <div className={cx("sb-lp__front", !has(p.imageUrl) && "sb-lp__front--text")}>
                {has(p.imageUrl) ? <Cover p={p} /> : <span aria-hidden="true">{p.name}</span>}
              </div>
            </div>
            <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** The career as a track list: newest on side A. Numbers are the running order, as on a real sleeve. */
function Tracks({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  const turn = Math.ceil(section.data.items.length / 2)
  return (
    <Block type="experience" className="pf-exp sb-tracks">
      <ol data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          const no = i < turn ? `A${i + 1}` : `B${i - turn + 1}`
          return (
            <li key={i} className={cx("pf-item", i === turn && "sb-flip")} data-pf-item="">
              <Fold
                className="sb-track"
                flat={editing || !more}
                open={i === 0}
                head={
                  <span className="sb-track__row">
                    <b aria-hidden="true">{no}</b>
                    <span>
                      <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                      {has(e.company) || editing ? <T path={at("company")} value={e.company} /> : null}
                      {has(e.location) || editing ? <>{has(e.company) ? ", " : null}<T path={at("location")} value={e.location ?? ""} /></> : null}
                    </span>
                    <T className="sb-track__time" path={at("duration")} value={e.duration} />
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

/** A player along the bottom: sections are the queue, the one on screen is playing. */
function Player({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} place="low" />
      <header className="sb-player">
        <nav aria-label={`${name}, sections`}>
          <span className="sb-player__bar" aria-hidden="true" />
          <ul>
            {[{ href: "#pf-top", label: "Intro" }, ...items].map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  <span className="sb-eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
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

const R = ".pf[data-pf-theme=side-b]"

export const sideB: PortfolioTheme = {
  Nav: Player,
  sections: {
    hero: { split: press("split"), banner: press("banner"), card: press("card") },
    projects: { gallery: Crate },
    experience: { rows: Tracks },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:78rem!important}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:2px solid var(--de-fg)!important}
${R} .sb-disc{display:block;width:100%;height:auto;border-radius:50%}
${R} .pf-sec--hero{padding:0}
${R} .sb-hero{position:relative;overflow:clip}
${R} .sb-hero__in{display:grid;gap:2.5rem;align-items:center;padding-block:clamp(2rem,5cqi,4rem)}
${R} .pf-hero__name{max-width:none;font-size:min(calc(112cqi / var(--pf-long)),8.5rem);line-height:.94;letter-spacing:-.045em;color:var(--de-primary)}
${R} .pf-hero__role{margin-top:1.25rem;font-size:1.375rem;font-weight:600;color:var(--de-fg)}
${R} .pf-hero__tagline{margin-top:.5rem;font-size:1.0625rem;color:var(--de-fg)}
${R} .sb-record{position:relative;width:min(17rem,60cqi)}
${R} .sb-out{position:absolute;inset:2%;left:42%;width:96%}
${R} .sb-sleeve{position:relative;aspect-ratio:1;overflow:hidden;background:var(--de-primary);box-shadow:0 1.2rem 2.4rem -1rem rgb(0 0 0 / .5),inset -3px 0 0 rgb(0 0 0 / .18)}
${R} .sb-sleeve img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .sb-sleeve--plain{background:repeating-radial-gradient(circle at 100% 50%,var(--de-primary) 0 1.4rem,var(--de-accent) 1.4rem 2.8rem)}
${R} .sb-hero--banner .sb-record{width:min(26rem,100cqi);margin:0 -9rem -12rem auto}
${R} .sb-hero--banner .sb-out{position:static;width:100%}
${R} .sb-hero--card .sb-record{order:-1;width:10rem}
@container pf (min-width:56rem){
  ${R} .sb-hero--split .sb-hero__in{grid-template-columns:minmax(0,1fr) 31rem}
  ${R} .sb-hero--split .sb-record{width:20rem}
  ${R} .sb-hero--split .pf-hero__name{font-size:min(calc(66cqi / var(--pf-long)),7rem)}
  ${R} .sb-hero--banner .sb-hero__in{min-height:40rem}
  ${R} .sb-hero--banner .sb-words{position:relative;z-index:2;max-width:60%}
  ${R} .sb-hero--banner .pf-hero__name{font-size:min(calc(68cqi / var(--pf-long)),8rem)}
  ${R} .sb-hero--banner .sb-record{position:absolute;right:-12rem;top:50%;width:46rem;margin:0;translate:0 -50%}
}
${R} .pf-btn,${R} .pf-social__link{border-radius:999px;border-width:2px}
${R} .pf-btn--quiet,${R} .pf-social__link{border-color:var(--de-fg)}
${R} .pf-social__link:hover{background:var(--de-fg);color:var(--de-bg);border-color:var(--de-fg)}
${R} .pf-title{font-size:clamp(1.75rem,4.6cqi,3rem)!important;letter-spacing:-.04em}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .sb-crate{display:block}${R} .sb-crate>.pf-title{position:static!important;margin-bottom:2rem!important}}
${R} .sb-crate>.pf-body>ul{display:grid;gap:2.75rem 2rem}
@container pf (min-width:40rem){${R} .sb-crate>.pf-body>ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container pf (min-width:68rem){${R} .sb-crate>.pf-body>ul:has(>li:nth-child(3)){grid-template-columns:repeat(3,minmax(0,1fr))}}
${R} .sb-lp__case{position:relative;width:82%;margin-bottom:1.1rem}
${R} .sb-lp__case .sb-disc{position:absolute;inset:3%;width:94%;translate:10% 0;transition:translate .7s var(--th-ease),rotate 1.4s var(--th-ease)}
${R} .sb-lp:is(:hover,:focus-within) .sb-disc{translate:25% 0;rotate:200deg}
${R} .sb-lp__front{position:relative;aspect-ratio:1;overflow:hidden;background:var(--de-bg2);box-shadow:0 .9rem 1.8rem -.8rem rgb(0 0 0 / .45);transition:transform .7s var(--th-ease);transform-origin:0 50%}
${R} .sb-lp:is(:hover,:focus-within) .sb-lp__front{transform:perspective(60rem) rotateY(-9deg)}
${R} .sb-lp__front .th-cover{height:100%;border-radius:0}
${R} .sb-lp__front--text{display:flex;align-items:flex-end;padding:1rem;background:var(--de-primary);color:var(--de-on-primary)}
${R} .sb-lp:nth-child(3n+2) .sb-lp__front--text{background:var(--de-accent);color:var(--de-on-accent,var(--de-fg))}
${R} .sb-lp:nth-child(3n) .sb-lp__front--text{background:var(--de-fg);color:var(--de-bg)}
${R} .sb-lp__front--text span{font-family:var(--de-font-display);font-size:clamp(1.25rem,2.6cqi,1.875rem);line-height:1.02;letter-spacing:-.04em;overflow-wrap:anywhere}
${R} .sb-lp .pf-item__title{font-size:1.25rem}
${R} .sb-lp :is(.pf-prose,.pf-tools){color:var(--de-fg)}
${R} .sb-tracks ol>li{border-top:2px solid var(--de-fg)}
${R} .sb-flip{margin-top:2rem}
${R} .sb-track>.th-fold__head{padding-block:1rem}
${R} .sb-track__row{display:grid;grid-template-columns:2.75rem minmax(0,1fr);gap:.1rem .75rem;align-items:baseline}
${R} .sb-track__row>b{font-family:var(--de-font-display);font-weight:400;font-size:1.125rem;color:var(--de-primary)}
${R} .sb-track__time{grid-column:2;font-family:var(--de-font-mono);font-size:.875rem}
@container pf (min-width:48rem){${R} .sb-track__row{grid-template-columns:2.75rem minmax(0,1fr) auto}${R} .sb-track__time{grid-column:auto}}
${R} .sb-track .pf-item__title{font-size:1.25rem}
${R} .sb-track :is(.th-fold__body,.pf-bullets,.pf-desc){color:var(--de-fg)}
${R} .sb-track .th-fold__body{padding:0 0 1.4rem 3.5rem}
${R} .sb-track>.th-fold__head>svg{color:var(--de-fg)}
@container pf (max-width:47.99rem){
  ${R} .th-bar{--th-low-bg:#131211;color:#f7f3ea}
  ${R} .th-bar::before{border-radius:.9rem}
  ${R} .th-bar::after{content:"";position:absolute;left:1.5rem;right:1.5rem;top:var(--th-low);height:3px;background:var(--de-accent);transform-origin:0 50%;scale:0 1}
  ${R} .th-drawer>nav{border:0;background:#131211;color:#f7f3ea}
  ${R} .th-drawer nav ul{counter-reset:track}
  ${R} .th-drawer nav li{counter-increment:track;border-top:1px solid #35312c}
  ${R} .th-drawer nav a{min-height:3.5rem;font-size:1.375rem}
  ${R} .th-drawer nav a::before{content:counter(track,decimal-leading-zero);width:1.75rem;font-family:var(--de-font-body);font-size:.9375rem;font-variant-numeric:tabular-nums;color:#cfc8bb}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){color:var(--de-accent)}
  ${R} .th-bar :focus-visible{outline-color:#fff}
}
@supports (animation-timeline:scroll()){${R} .th-bar::after{animation:sb-play linear both;animation-timeline:scroll(nearest block)}}
${R} .sb-player{position:sticky;top:0;z-index:30;height:0;pointer-events:none}
${R} .sb-player nav{position:absolute;left:50%;top:calc(var(--pf-vh,100dvh) - 4.5rem);max-width:min(100cqi - 1.5rem,60rem);translate:-50% 0;overflow-x:auto;scrollbar-width:none;border-radius:.9rem;background:#131211;color:#f7f3ea;pointer-events:auto;box-shadow:0 1rem 2rem -.8rem rgb(0 0 0 / .6)}
${R} .sb-player__bar{position:sticky;display:block;left:0;width:100%;height:3px;background:var(--de-accent);transform-origin:0 50%;scale:0 1}
@supports (animation-timeline:scroll()){${R} .sb-player__bar{animation:sb-play linear both;animation-timeline:scroll(nearest block)}}
@keyframes sb-play{to{scale:1 1}}
${R} .sb-player ul{display:flex;width:max-content;padding:.35rem}
${R} .sb-player a{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;padding-inline:.85rem;border-radius:.6rem;font-size:.9375rem;white-space:nowrap;color:#cfc8bb;transition:color .2s,background-color .2s}
${R} .sb-player a:hover{color:#fff}
${R} .sb-player a[aria-current]{background:#2b2926;color:#fff}
${R} .sb-player a:focus-visible{outline-color:#fff;outline-offset:-3px}
${R} .sb-eq{display:none;align-items:flex-end;gap:2px;height:.8rem}
${R} .sb-player a[aria-current] .sb-eq{display:flex}
${R} .sb-eq i{width:3px;height:100%;background:var(--de-accent);transform-origin:50% 100%;scale:1 .4}
@media (prefers-reduced-motion:no-preference){${R} .sb-eq i{animation:sb-eq .7s ease-in-out infinite alternate}${R} .sb-eq i:nth-child(2){animation-duration:.45s}${R} .sb-eq i:nth-child(3){animation-duration:.6s;animation-delay:-.3s}}
@keyframes sb-eq{to{scale:1 1}}
${R} .pf-main>:last-child{padding-bottom:6rem}
${R} .pf-meta,${R} .pf-contact__rows dt{color:var(--de-fg)}
${R} .pf-chip{border:2px solid var(--de-fg);border-radius:999px}
${R} .pf-fig__value{font-size:clamp(2rem,5.5cqi,3.75rem);color:var(--de-primary)}
${R} .pf-shot{border-radius:0}
${R} .pf-contact__lead{font-size:clamp(1rem,3.4cqi,1.75rem)}
${R} .pf-contact__headline{font-size:clamp(2.25rem,8.5cqi,6.5rem);line-height:.96;color:var(--de-primary)}
`,
}
