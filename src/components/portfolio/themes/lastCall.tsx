import type { CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { contactModule } from "@/components/portfolio/sections/contact"
import { firstOfType } from "@/components/portfolio/sections/anchors"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, Fold, isNow, PARTS_CSS, PhoneBar, Photo, SECTION_ICON } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** The name on a split-flap board, one word to a row, every row as long as the longest word. */
function Board({ name }: { name: string }) {
  const words = name.toUpperCase().replace(/-/g, "- ").split(/\s+/).filter(Boolean)
  const long = Math.max(6, ...words.map((w) => w.length))
  return (
    <h1 className="lc-board" style={{ "--lc-n": long } as CSSProperties}>
      <span className="th-sr">{name}</span>
      {words.map((w, i) => (
        <span key={i} className="lc-row" aria-hidden="true">
          {Array.from(w.padEnd(long)).map((c, k) => (
            <span key={k} className="lc-flap" data-lc-flap="">
              <b>{c}</b>
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}

/** split: the board with the photo as an ID page. banner: the photo through three cabin windows. card: a boarding pass with the photo on its stub. */
const gate = (kind: "split" | "banner" | "card") =>
  function Gate(p: Hero) {
    const { name, imageUrl } = p.section.data
    const { doc, editing } = p.ctx
    const src = imageUrl?.trim()
    const place = firstOfType(doc, "contact")?.data.location
    const words = (
      <div className="lc-words">
        <Role {...p} />
        <Tagline {...p} />
        {has(place) ? <p className="lc-place">{place}</p> : null}
        <Ctas ctx={p.ctx} />
        <Socials ctx={p.ctx} />
      </div>
    )
    return (
      <div className={cx("pf-wrap lc-hero", `lc-hero--${kind}`, src && "lc-hero--photo")}>
        <div className="lc-panel">{editing ? <Name {...p} /> : <Board name={name} />}</div>
        {src && kind === "banner" ? (
          <div className="lc-windows">
            {["0% 22%", "50% 22%", "100% 22%"].map((at, i) => (
              <div key={at} className="lc-window" style={{ "--at": at } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={i ? "" : name} decoding="async" />
              </div>
            ))}
          </div>
        ) : null}
        <div className="lc-pass">
          {src && kind !== "banner" ? <Photo src={src} alt={name} className="lc-id" /> : null}
          {words}
        </div>
      </div>
    )
  }

/** Roles as a departures board. The light blinks only on a role that is still going. */
function Departures({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp lc-dep">
      <ol>
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item">
              <Fold
                className="lc-line"
                flat={editing || !more}
                open={i === 0}
                head={
                  <span className="lc-line__row">
                    <T className="lc-time" path={at("duration")} value={e.duration} />
                    <span>
                      <T as="h3" className="pf-item__title" path={at("company")} value={e.company || e.role} />
                      <T path={at("role")} value={e.company || editing ? e.role : ""} />
                    </span>
                    {isNow(e.duration) ? <span className="lc-now">Now</span> : null}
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

function Passes({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="lc-passes">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item lc-ticket", !has(p.imageUrl) && "lc-ticket--text")} data-pf-item="">
            <div className="lc-ticket__main">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
            <div className="lc-ticket__stub">
              <Cover p={p} />
              <span className="lc-bars" aria-hidden="true" />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** Certificates as passport stamps. */
function Stamps({ section, ctx }: VariantProps<"certifications">) {
  const { T } = ctx
  return (
    <Block type="certifications" className="lc-stamps">
      <ul>
        {section.data.items.map((c, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          return (
            <li key={i} className="pf-item lc-stamp">
              <div data-lc-stamp="">
                <T path={at("issuer")} value={c.issuer} />
                <T as="h3" path={at("name")} value={c.name} />
                <T path={at("year")} value={c.year} />
              </div>
            </li>
          )
        })}
      </ul>
    </Block>
  )
}

/** Airport signs: a pictogram and a word. */
function Signs({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} icons={SECTION_ICON} />
      <header className="lc-signs">
        <nav aria-label={`${name}, sections`}>
          <ul>
            {[{ href: "#pf-top", label: "Top", type: "hero" as const }, ...items].map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    {SECTION_ICON[it.type]}
                  </svg>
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

const Foot = contactModule.variants.footer!

const R = ".pf[data-pf-theme=last-call]"
const PERF = "radial-gradient(circle .6rem at 0 0,#0000 98%,#000) 0 0/51% 51% no-repeat,radial-gradient(circle .6rem at 100% 0,#0000 98%,#000) 100% 0/51% 51% no-repeat,radial-gradient(circle .6rem at 0 100%,#0000 98%,#000) 0 100%/51% 51% no-repeat,radial-gradient(circle .6rem at 100% 100%,#0000 98%,#000) 100% 100%/51% 51% no-repeat"

export const lastCall: PortfolioTheme = {
  Nav: Signs,
  sections: {
    hero: { split: gate("split"), banner: gate("banner"), card: gate("card") },
    experience: { rows: Departures },
    projects: { cards: Passes },
    certifications: { grid: Stamps },
    contact: { footer: (p) => <Foot {...p} /> },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:74rem!important;--lc-black:#15171a;--lc-flap:#24272c;--lc-lamp:#ffc61a}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:0!important}
@container pf (max-width:47.99rem){
  ${R} .th-bar{background:var(--lc-lamp);color:#15171a}
  ${R} .th-drawer>summary{font-weight:700}
  ${R} .th-drawer>nav{border:0;background:var(--lc-lamp);color:#15171a}
  ${R} .th-drawer nav a{min-height:3.5rem;padding-inline:.75rem;margin-inline:-.75rem;font-family:var(--de-font-body);font-weight:700;font-size:1.375rem}
  ${R} .th-drawer nav svg{width:2.5rem;height:2.5rem;padding:.4rem;border-radius:.25rem;background:#15171a;color:var(--lc-lamp);stroke-width:2}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){color:#15171a;transform:none}
  ${R} .th-drawer nav a[aria-current]{background:#15171a;color:var(--lc-lamp)}
  ${R} .th-drawer nav a[aria-current] svg{background:var(--lc-lamp);color:#15171a}
  ${R} .th-drawer :focus-visible{outline-color:#15171a}
}
${R} .lc-signs{position:sticky;top:0;z-index:30;background:var(--lc-lamp);color:#15171a}
${R} .lc-signs nav{overflow-x:auto;scrollbar-width:none;max-width:calc(var(--de-max) + 2*var(--de-pad-x));margin-inline:auto;padding-inline:calc(var(--de-pad-x) - .75rem)}
${R} .lc-signs ul{display:flex;width:max-content}
${R} .lc-signs a{display:flex;align-items:center;gap:.5rem;min-height:3.25rem;padding-inline:.75rem;font-weight:700;font-size:.9375rem;white-space:nowrap}
${R} .lc-signs svg{width:1.9rem;height:1.9rem;padding:.3rem;border-radius:.25rem;background:#15171a;color:var(--lc-lamp);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}
${R} .lc-signs a:hover{text-decoration:underline;text-underline-offset:.3em;text-decoration-thickness:2px}
${R} .lc-signs a[aria-current]{background:#15171a;color:var(--lc-lamp)}
${R} .lc-signs a[aria-current] svg{background:var(--lc-lamp);color:#15171a}
${R} .lc-signs a:focus-visible{outline-color:#15171a;outline-offset:-4px}
${R} .lc-signs a[aria-current]:focus-visible{outline-color:var(--lc-lamp)}
@media (prefers-reduced-motion:no-preference){${R} .lc-signs a:hover svg{animation:lc-draw .7s var(--th-ease)}}
@keyframes lc-draw{from{stroke-dashoffset:1}}
${R} .pf-sec--hero{padding-block:clamp(1rem,2.5cqi,2rem) clamp(2rem,5cqi,4rem)}
${R} .lc-hero{display:grid;gap:1rem}
${R} .lc-panel{container-type:inline-size;padding:clamp(.6rem,1.8cqi,1.25rem);border-radius:.6rem;background:var(--lc-black);color:#f5f5f0;box-shadow:inset 0 0 0 1px #000,0 1.5rem 3rem -1.6rem rgb(0 0 0 / .7)}
${R} .lc-board{display:grid;gap:clamp(.25rem,1cqi,.6rem);margin:0;font-family:var(--de-font-mono);font-weight:700;font-size:calc(100cqi / var(--lc-n))}
${R} .lc-row{display:grid;grid-template-columns:repeat(var(--lc-n),minmax(0,1fr));gap:clamp(2px,.06em,.5rem)}
${R} .lc-flap{position:relative;display:grid;place-items:center;aspect-ratio:3/4;overflow:hidden;border-radius:.06em;background:linear-gradient(#2c3036 50%,#202328 50%);perspective:4em}
${R} .lc-flap b{font-size:.92em;line-height:1;font-weight:700;transform:rotateX(var(--lc-fold,0deg))}
${R} .lc-flap::after{content:"";position:absolute;inset:50% 0 auto;height:max(1px,.02em);background:#0c0d0f}
${R} .lc-panel .pf-hero__name{max-width:none;font-size:clamp(2rem,9cqi,5rem)}
${R} .lc-panel .pf-hero__name{color:#f5f5f0}
${R} .lc-pass{display:grid;gap:1.5rem;padding:clamp(1.25rem,3cqi,2rem);background:var(--de-bg2);border-radius:.6rem}
${R} .pf-hero__role{margin:0;font-size:clamp(1.375rem,3.2cqi,2rem);font-weight:700;line-height:1.15;color:var(--de-fg)}
${R} .pf-hero__tagline{margin-top:.6rem;font-size:1.0625rem;color:var(--de-muted)}
${R} .lc-place{margin-top:.75rem;font-family:var(--de-font-mono);font-size:.9375rem}
${R} .lc-id{overflow:hidden;width:min(13rem,70%);aspect-ratio:4/5;border-radius:.35rem;background:var(--de-bg)}
${R} .lc-id img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .lc-windows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.75rem,4cqi,3rem);padding:clamp(1.25rem,4cqi,3rem);border-radius:.6rem;background:linear-gradient(#f4f5f6,#d9dde1)}
${R} .lc-window{overflow:hidden;aspect-ratio:3/4;border-radius:44%/38%;box-shadow:0 0 0 clamp(.4rem,1.4cqi,1rem) #eceef0,0 0 0 calc(clamp(.4rem,1.4cqi,1rem) + 2px) #b8bec5,inset 0 0 1rem #000}
${R} .lc-window img{width:300%;max-width:none;height:100%;object-fit:cover;object-position:50% 22%;translate:0 0;transition:scale .9s var(--th-ease)}
${R} .lc-window:nth-child(2) img{translate:-33.333% 0}
${R} .lc-window:nth-child(3) img{translate:-66.666% 0}
@container pf (min-width:48rem){
  ${R} .lc-hero--photo:not(.lc-hero--banner) .lc-pass{grid-template-columns:13rem minmax(0,1fr);align-items:end}
  ${R} .lc-hero--photo:not(.lc-hero--banner) .lc-id{width:100%}
  ${R} .lc-hero--card.lc-hero--photo .lc-pass{grid-template-columns:minmax(0,1fr) 13rem;-webkit-mask:${PERF};mask:${PERF}}
  ${R} .lc-hero--card .lc-id{order:2;box-shadow:-1.5rem 0 0 -1.4rem var(--de-fg)}
}
${R} .pf-btn,${R} .pf-social__link{border-radius:.35rem}
${R} .pf-btn--quiet,${R} .pf-social__link{border-color:var(--de-fg)}
${R} .pf-social__link:hover{background:var(--lc-lamp);color:#15171a;border-color:#15171a}
${R} .pf-title{font-size:clamp(1.625rem,3.8cqi,2.5rem)!important;letter-spacing:-.03em}
@container pf (min-width:64rem){${R}[data-pf-shell=wide] .lc-dep{display:block}${R} .lc-dep>.pf-title{position:static!important;margin-bottom:1.5rem!important}}
${R} .lc-dep ol{overflow:hidden;border-radius:.6rem;background:var(--lc-black);color:#f5f5f0}
${R} .lc-dep ol>li+li{border-top:1px solid #34383e}
${R} .lc-line{padding-inline:clamp(1rem,2.6cqi,1.75rem)}
${R} .lc-line>.th-fold__head{padding-block:1.1rem}
${R} .lc-line>.th-fold__head>svg{color:var(--lc-lamp)}
${R} .lc-line :focus-visible,${R} .lc-line:focus-within>summary:focus-visible{outline-color:var(--lc-lamp)}
${R} .lc-line__row{display:grid;gap:.2rem 1.5rem}
@container pf (min-width:44rem){${R} .lc-line__row{grid-template-columns:13rem minmax(0,1fr) auto;align-items:baseline}}
${R} .lc-time{font-family:var(--de-font-mono);font-size:.9375rem;color:var(--lc-lamp)}
${R} .lc-line .pf-item__title{font-size:clamp(1.125rem,2.2cqi,1.375rem);color:inherit}
${R} .lc-now{width:fit-content;font-family:var(--de-font-mono);font-size:.875rem;color:var(--lc-lamp)}
${R} .lc-now::before{content:"";display:inline-block;width:.6em;height:.6em;margin-right:.5em;border-radius:50%;background:currentColor}
@media (prefers-reduced-motion:no-preference){${R} .lc-now::before{animation:lc-blink 1.2s steps(2,jump-none) infinite}}
@keyframes lc-blink{to{opacity:.15}}
${R} .lc-line :is(.pf-bullets,.pf-desc,.pf-bullets li){color:#d6d7d4}
${R} .lc-line :is(.th-fold__body,.pf-bullets){padding-bottom:1.25rem}
${R} .lc-line .th-fold__body .pf-bullets{padding-bottom:0}
@container pf (min-width:44rem){${R} .lc-line .th-fold__body{padding-left:14.5rem}}
${R} .lc-passes ul:not(.pf-shots){display:grid;gap:1.25rem}
${R} .lc-ticket{display:grid;background:var(--de-bg2);border-radius:.6rem;-webkit-mask:${PERF};mask:${PERF};transition:translate .5s var(--th-ease)}
${R} .lc-ticket__main{padding:1.5rem}
${R} .lc-ticket__stub{display:flex;flex-direction:column;gap:1rem;padding:1.25rem;border-top:2px dashed var(--de-border);transition:transform .6s var(--th-ease);transform-origin:0 0}
${R} .lc-ticket__stub .th-cover{flex:1;min-height:11rem;border-radius:.35rem}
${R} .lc-ticket--text .lc-ticket__stub{justify-content:flex-end}
${R} .lc-bars{display:block;height:2.5rem;background:repeating-linear-gradient(90deg,var(--de-fg) 0 2px,transparent 2px 5px,var(--de-fg) 5px 9px,transparent 9px 11px,var(--de-fg) 11px 12px,transparent 12px 17px)}
@container pfbody (min-width:40rem){
  ${R} .lc-ticket{grid-template-columns:minmax(0,1fr) 17rem;min-height:15rem}
  ${R} .lc-ticket--text{grid-template-columns:minmax(0,1fr) 8rem;min-height:0}
  ${R} .lc-ticket__stub{border-top:0;border-left:2px dashed var(--de-border)}
  ${R} .lc-ticket:hover .lc-ticket__stub{transform:translateX(.4rem) rotate(1.6deg)}
}
${R} .lc-ticket .pf-item__title{font-size:clamp(1.25rem,2.6cqi,1.625rem)}
${R} .lc-stamps ul{display:flex;flex-wrap:wrap;gap:1rem 1.5rem}
${R} .lc-stamp>div{display:grid;place-content:center;gap:.25rem;width:11.5rem;height:11.5rem;padding:1.4rem;border:3px double currentColor;border-radius:50%;text-align:center;color:var(--de-primary);rotate:-8deg;font-family:var(--de-font-mono);font-size:.75rem;line-height:1.35}
${R} .lc-stamp:nth-child(even)>div{border-radius:.6rem;height:8.5rem;width:14rem;margin-top:1.5rem;rotate:5deg;color:var(--de-fg)}
${R} .lc-stamp h3{font-family:var(--de-font-display);font-size:.9375rem;font-weight:700;line-height:1.15}
${R} .pf-fig__value{font-size:clamp(2rem,5cqi,3.25rem)}
${R} .pf-figs .pf-fig{padding:1.25rem;border-radius:.6rem;background:var(--lc-black);color:#f5f5f0}
${R} .pf-figs .pf-fig__value{color:var(--lc-lamp)}
${R} .pf-figs .pf-fig__label{color:#d6d7d4}
${R} .pf-chip{border-radius:.35rem}
${R} .pf-contact--footer{background:var(--lc-black);color:#f5f5f0}
${R} .pf-contact--footer :is(.pf-link,dt){color:inherit}
${R} .pf-contact--footer :is(dt svg){color:var(--lc-lamp)}
${R} .pf-contact--footer :focus-visible{outline-color:var(--lc-lamp)}
${R} .pf-contact__headline{font-size:clamp(2rem,7cqi,5rem)}
`,
}
