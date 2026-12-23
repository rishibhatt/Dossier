import { type CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { factsOf } from "./cast"
import { Cover, figuresOf, Fold, nameVars, PARTS_CSS, PhoneBar, Photo, SECTION_ICON } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

const turn = (deg: number) => ({ "--le-turn": `${deg}deg` }) as CSSProperties
/** Hand-laid angles, so a pile looks dropped and not computed. */
const ANGLES = [-2.4, 1.6, -1, 2.8, -1.8, 0.9]

const Clip = () => (
  <svg className="le-clip" viewBox="0 0 40 100" aria-hidden="true" focusable="false">
    <path d="M12 30v46a10 10 0 0 0 20 0V22a14 14 0 0 0-28 0v52" fill="none" stroke="#5d646b" strokeWidth="4" strokeLinecap="round" />
    <path d="M12 30v46a10 10 0 0 0 20 0V22a14 14 0 0 0-28 0v52" fill="none" stroke="#dfe4e8" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

/** The photo as a stamp. Without one, the initials are the stamp's design. */
function Stamp({ src, name }: { src?: string; name: string }) {
  return (
    <div className="le-stamp">
      {src ? (
        <Photo src={src} alt={name} className="le-stamp__in" />
      ) : (
        <div className="le-stamp__in le-stamp__in--type" aria-hidden="true">
          {name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => Array.from(w)[0])
            .join("")}
        </div>
      )}
    </div>
  )
}

/** Cancels the stamp with the place on the resume, or the name when no place is given. */
function Postmark({ text }: { text: string }) {
  const id = "le-postmark" // no hooks: they break the ZIP export
  return (
    <svg className="le-mark" viewBox="0 0 230 100" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.4">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="26" />
        {[26, 42, 58, 74].map((y) => (
          <path key={y} d={`M104 ${y}q10-9 20 0t20 0 20 0 20 0 20 0 20 0`} />
        ))}
      </g>
      <path id={id} d="M50 50m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0" fill="none" />
      <text fill="currentColor" fontSize="12" fontWeight="700">
        <textPath href={`#${id}`} textLength="196">{`${text} · ${text} · `}</textPath>
      </text>
    </svg>
  )
}

/** split: a postcard, words left and stamp right. banner: a large print of the photo beside the card. card: a tall card, everything centred. */
const postcard = (kind: "split" | "banner" | "card") =>
  function Postcard(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const { now, place } = factsOf(p.ctx.doc)
    const print = kind === "banner" && src
    return (
      <div className={cx("le-hero", `le-hero--${kind}`, print && "le-hero--print")} style={nameVars(name)}>
        <div className="pf-wrap le-desk">
          <div className="le-tilt">
            <div className="le-post le-paper" data-le-tilt="" data-le-drop="" style={turn(-1.6)}>
              <Clip />
              <div className="le-post__say">
                <Name {...p} />
                <Role {...p} />
                <Tagline {...p} />
                <Ctas ctx={p.ctx} />
              </div>
              <div className="le-post__to">
                <div className="le-post__stamp">
                  <Stamp src={print ? undefined : src} name={name} />
                  <Postmark text={place || name} />
                </div>
                <Socials ctx={p.ctx} />
              </div>
            </div>
          </div>
          {print ? (
            <div className="le-print le-paper" data-le-loose="" data-le-drop="" style={turn(4)}>
              <Photo src={src} alt={name} className="le-print__in" />
            </div>
          ) : null}
          {now || place || figuresOf(p.ctx.doc).length ? (
            <ul className="le-notes" aria-label="At a glance">
              {now ? (
                <li className="le-note le-note--stick" data-le-loose="" data-le-drop="" style={turn(3)}>
                  <strong>Now</strong>
                  <span>{now}</span>
                </li>
              ) : null}
              {figuresOf(p.ctx.doc)
                .slice(0, 2)
                .map((f, i) => (
                  <li key={i} className="le-note le-note--fig le-paper" data-le-loose="" data-le-drop="" style={turn(ANGLES[i]! * 1.6)}>
                    <strong>{f.value}</strong>
                    <span>{f.label}</span>
                  </li>
                ))}
              {place ? (
                <li className="le-note le-note--tag" data-le-loose="" data-le-drop="" style={turn(-5)}>
                  <span>{place}</span>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </div>
    )
  }

/** Projects as prints laid out on the mat. Without a picture the print is an index card: never a stand-in. */
function Prints({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="le-prints">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => (
          <li key={i} className="pf-item" data-pf-item="">
            <div className={cx("le-sheet le-paper", !has(p.imageUrl) && "le-sheet--card")} style={turn(ANGLES[i % ANGLES.length]!)}>
              <span className="le-tape" aria-hidden="true" />
              <Cover p={p} />
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** The career on one ruled sheet out of a ring binder. */
function Ledger({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  return (
    <Block type="experience" className="pf-exp">
      <ol className="le-binder le-paper" data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item" data-pf-item="">
              <Fold
                className="le-job"
                flat={editing || !more}
                open={i === 0}
                head={
                  <span className="le-job__row">
                    <T className="le-job__when" path={at("duration")} value={e.duration} />
                    <span>
                      <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                      {has(e.company) || editing ? <T path={at("company")} value={e.company} /> : null}
                      {has(e.location) || editing ? <>{has(e.company) ? ", " : null}<T path={at("location")} value={e.location ?? ""} /></> : null}
                    </span>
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

/** Skills punched on label tape. */
function Labels({ section, ctx }: VariantProps<"skills">) {
  const items = section.data.items.map((s, i) => [s, i] as const).filter(([s]) => ctx.editing || has(s))
  return (
    <Block type="skills">
      <ul className="le-labels" data-pf-items="">
        {items.map(([s, i]) => (
          <li key={i} data-pf-item="">
            <span data-le-loose="mouse" style={turn(ANGLES[(i * 5) % ANGLES.length]!)}>
              <ctx.T path={{ sectionId: section.id, field: "item", index: i }} value={s} />
            </span>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** The introduction, written on a page torn from the pad. */
const Letter = ({ section, ctx }: VariantProps<"about">) => (
  <Block type="about" className="pf-about">
    <div className="le-letter le-paper">
      <ctx.T as="div" paragraphs className="pf-prose" path={{ sectionId: section.id, field: "body" }} value={section.data.body} />
    </div>
  </Block>
)

/** The counter is CSS alone, so it plays on the first paint and always ends, script or not. */
function Desk({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <div className="le-load" aria-hidden="true">
        <div data-le-load="">
          <span className="le-load__name">{name}</span>
          <span className="le-load__n" />
          <span className="le-load__rule" />
        </div>
      </div>
      <PhoneBar items={items} name={name} place="float" icons={SECTION_ICON} />
      <header className="le-nav">
        <nav aria-label="Portfolio sections">
          <ul>
            {[{ href: "#pf-top", label: "Desk", type: "hero" as const }, ...items].map((it) => (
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
    </>
  )
}

const R = ".pf[data-pf-theme=loose-ends]"

export const looseEnds: PortfolioTheme = {
  Nav: Desk,
  sections: {
    hero: { split: postcard("split"), banner: postcard("banner"), card: postcard("card") },
    projects: { gallery: Prints },
    experience: { rows: Ledger },
    skills: { chips: Labels },
    about: { prose: Letter },
  },
  css:
    PARTS_CSS +
    String.raw`
@property --le-n{syntax:"<integer>";inherits:true;initial-value:100}
${R}{--de-max:72rem!important;--le-paper:color-mix(in oklab,var(--de-fg) 97%,var(--de-bg));--le-ink:color-mix(in oklab,var(--de-bg) 38%,#0c0c0c);--le-line:color-mix(in srgb,var(--de-fg) 9%,transparent);--le-shade:0 1px 1px rgb(0 0 0 / .22),0 .9rem 1.6rem -.7rem rgb(0 0 0 / .5);
  background-image:linear-gradient(var(--le-line) 1px,transparent 1px),linear-gradient(90deg,var(--le-line) 1px,transparent 1px),linear-gradient(color-mix(in srgb,var(--le-line) 45%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--le-line) 45%,transparent) 1px,transparent 1px);background-size:6rem 6rem,6rem 6rem,1.2rem 1.2rem,1.2rem 1.2rem}
${R} .le-paper{--de-fg:var(--le-ink);--de-muted:color-mix(in oklab,var(--le-ink) 72%,var(--le-paper));--de-border:color-mix(in srgb,var(--le-ink) 18%,transparent);--de-bg2:color-mix(in oklab,var(--le-ink) 8%,var(--le-paper));color:var(--le-ink);background-color:var(--le-paper);box-shadow:var(--le-shade)}
${R} .pf-sec{background:none}
${R} .pf-title{font-size:clamp(1.75rem,4.2cqi,2.75rem)!important;letter-spacing:-.01em}
${R} .pf-link{color:var(--de-fg)}

/* counter */
${R} .le-load{position:sticky;top:0;z-index:50;height:0;pointer-events:none}
${R} .le-load>div{position:absolute;inset:0 0 auto;display:none;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:1rem;height:var(--pf-vh,100dvh);padding:clamp(1rem,4cqi,2.5rem);background:var(--de-bg)}
${R} .le-load__name{padding-bottom:.6rem;font-weight:600}
${R} .le-load__n{font-family:var(--de-font-display);font-size:min(34cqi,20rem);line-height:.8;font-variant-numeric:tabular-nums}
${R} .le-load__n::after{counter-reset:n var(--le-n);content:counter(n)}
${R} .le-load__rule{position:absolute;left:0;top:0;width:100%;height:1.6rem;background:repeating-linear-gradient(90deg,var(--de-fg) 0 1.5px,transparent 1.5px 1.2rem);transform-origin:0 50%}
@media (prefers-reduced-motion:no-preference){
  ${R}:not([data-pf-editing],[data-pf-moved],:target,:has(:target)) .le-load>div{display:grid;animation:le-count 1.35s cubic-bezier(.5,0,.2,1) both,le-lift .7s cubic-bezier(.75,0,.2,1) 1.4s both}
  ${R} .le-load__rule{animation:le-rule 1.35s cubic-bezier(.5,0,.2,1) both}
}
@keyframes le-count{from{--le-n:0}to{--le-n:100}}
@keyframes le-lift{to{transform:translateY(-101%);visibility:hidden}}
@keyframes le-rule{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@media print{${R} .le-load{display:none}}

/* nav */
@container pf (max-width:47.99rem){
  ${R} .th-drawer:not([open])>summary{border-radius:999px;background:var(--le-paper);color:var(--le-ink);box-shadow:var(--le-shade)}
  ${R} .th-drawer>nav{border:0;background:var(--le-paper);color:var(--le-ink);box-shadow:var(--le-shade)}
  ${R} .th-drawer[open]>summary{color:var(--le-ink)}
  ${R} .th-drawer nav li+li{border-top:1px solid color-mix(in srgb,var(--le-ink) 16%,transparent)}
  ${R} .th-drawer nav a{min-height:3.5rem;font-size:1.375rem}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){color:inherit;transform:rotate(-1.5deg) translateX(.3rem)}
  ${R} .th-drawer nav a[aria-current] svg{color:var(--de-primary)}
}
${R} .le-nav{position:sticky;top:.75rem;z-index:30;display:flex;justify-content:center;height:0;pointer-events:none}
${R} .le-nav nav{pointer-events:auto;height:3.25rem;max-width:calc(100% - 1.5rem);overflow-x:auto;scrollbar-width:none;border-radius:999px;background:var(--le-paper);color:var(--le-ink);box-shadow:var(--le-shade)}
${R} .le-nav ul{display:flex;width:max-content;padding:.25rem}
${R} .le-nav a{display:flex;align-items:center;height:2.75rem;padding-inline:.85rem;border-radius:999px;font-size:.9375rem;font-weight:500;white-space:nowrap;transition:background-color .25s,color .25s,scale .25s var(--th-ease)}
${R} .le-nav a:hover{background:color-mix(in srgb,var(--le-ink) 9%,transparent)}
${R} .le-nav a:active{scale:.94}
${R} .le-nav a[aria-current]{background:var(--le-ink);color:var(--le-paper)}
${R} .le-nav a:focus-visible{outline-color:var(--de-primary);outline-offset:-3px}
${R} .le-nav svg{width:1.15rem;height:1.15rem;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}
${R} .le-nav a>span{display:grid;overflow:hidden;max-width:0;opacity:0;transition:max-width .45s var(--th-ease),opacity .25s,margin .45s var(--th-ease)}
${R} .le-nav a[aria-current]>span{max-width:9rem;opacity:1;margin-left:.5rem}
@container pf (min-width:64rem){${R} .le-nav a>span{max-width:9rem;opacity:1}${R} .le-nav a:not([aria-current]) svg{display:none}${R} .le-nav a:not([aria-current])>span{margin:0}}
@media (prefers-reduced-motion:no-preference){${R} .le-nav a:is(:hover,[aria-current]) svg>*{animation:le-draw .7s var(--th-ease)}}
@keyframes le-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}

/* postcard */
${R} .pf-sec--hero{padding:clamp(6rem,14cqi,8.5rem) 0 clamp(2rem,6cqi,4rem)}
${R} .le-hero{overflow:clip;overflow-clip-margin:4rem}
${R} .le-desk{position:relative;display:grid;gap:2rem}
${R} .le-tilt{min-width:0;perspective:80rem}
${R} .le-post{position:relative;display:grid;gap:2rem;padding:clamp(1.5rem,5cqi,3.25rem);border-radius:3px;rotate:var(--le-turn);transform-style:preserve-3d}
${R} .le-clip{position:absolute;left:clamp(1.25rem,6cqi,3.5rem);top:-2rem;width:1.9rem;height:4.75rem;rotate:5deg;filter:drop-shadow(1px 2px 1px rgb(0 0 0 / .35))}
${R} .le-post__say{min-width:0;padding-top:1rem}
${R} .pf-hero__name{max-width:none;font-size:min(calc(108cqi / var(--pf-long)),4.75rem);line-height:.98;letter-spacing:-.02em}
${R} .pf-hero__role{font-size:1.125rem}
${R} .pf-hero__tagline{max-width:34ch;font-family:var(--de-font-mono);font-size:clamp(1.625rem,4cqi,2.125rem);line-height:1.15;color:var(--de-fg)}
${R} .pf-btn{border-radius:999px}
${R} .le-post .pf-btn--quiet{color:var(--le-ink)}
${R} .le-post__to{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1.5rem;min-width:0}
${R} .le-post__stamp{position:relative;width:max-content;transition:rotate .5s cubic-bezier(.34,1.5,.5,1)}
${R} .le-post__stamp:hover{rotate:3deg}
${R} .le-stamp{--s:.625rem;width:calc(var(--s) * 14);height:calc(var(--s) * 17);padding:.55rem;background:#fff;-webkit-mask:linear-gradient(#000 0 0) center/calc(100% - var(--s)) calc(100% - var(--s)) no-repeat,radial-gradient(circle,#0000 .19rem,#000 .21rem) calc(var(--s) / -2) calc(var(--s) / -2)/var(--s) var(--s);mask:linear-gradient(#000 0 0) center/calc(100% - var(--s)) calc(100% - var(--s)) no-repeat,radial-gradient(circle,#0000 .19rem,#000 .21rem) calc(var(--s) / -2) calc(var(--s) / -2)/var(--s) var(--s)}
${R} .le-post__stamp{filter:drop-shadow(0 1px 2px rgb(0 0 0 / .4))}
${R} .le-stamp__in{height:100%;overflow:hidden}
${R} .le-stamp__in img{width:100%;height:100%;object-fit:cover}
${R} .le-stamp__in--type{display:grid;place-items:center;background:var(--de-primary);color:var(--de-on-primary);font-family:var(--de-font-display);font-size:3.25rem;line-height:1}
${R} .le-mark{position:absolute;right:-5.5rem;bottom:-1.25rem;width:12rem;rotate:-9deg;opacity:.78;mix-blend-mode:multiply}
${R} .le-post .pf-social{margin:0}
${R} .le-post .pf-social__link{border-radius:50%}
@container pf (min-width:54rem){
  ${R} .le-hero--split .le-post,${R} .le-hero--banner:not(.le-hero--print) .le-post{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);max-width:62rem;min-height:30rem}
  ${R} :is(.le-hero--split,.le-hero--banner:not(.le-hero--print)) .le-post__to{flex-direction:column;flex-wrap:nowrap;align-items:flex-end;padding-left:2rem;border-left:1.5px solid var(--de-border)}
  ${R} :is(.le-hero--split,.le-hero--banner:not(.le-hero--print)) .le-mark{right:4.5rem}
  ${R} :is(.le-hero--split,.le-hero--banner:not(.le-hero--print)) .pf-hero__name{font-size:min(calc(56cqi / var(--pf-long)),calc(50rem / var(--pf-long)),4.75rem)}
  ${R} .le-hero--print .le-desk{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:center}
  ${R} .le-hero--print .le-notes{grid-column:1/-1}
  ${R} .le-hero--print .pf-hero__name{font-size:min(calc(52cqi / var(--pf-long)),calc(46rem / var(--pf-long)),4.25rem)}
}
${R} .le-hero--card .le-tilt{width:min(100%,38rem);margin-inline:auto}
${R} .le-hero--card .le-post{text-align:center}
${R} .le-hero--card .pf-hero__name{font-size:min(calc(108cqi / var(--pf-long)),calc(44rem / var(--pf-long)),4.75rem)}
${R} .le-hero--card .le-post__to{order:-1;justify-content:center;flex-direction:column;align-items:center}
${R} .le-hero--card :is(.pf-ctas){justify-content:center}
${R} .le-hero--card .pf-hero__tagline{margin-inline:auto}
${R} .le-print{padding:.8rem .8rem 3.25rem;rotate:var(--le-turn);border-radius:3px}
${R} .le-print__in{aspect-ratio:4/5;overflow:hidden}
${R} .le-print__in img{width:100%;height:100%;object-fit:cover;pointer-events:none}

/* loose cards */
${R} .le-notes{display:flex;flex-wrap:wrap;gap:1rem 1.25rem;align-items:flex-start}
${R} .le-note{display:grid;gap:.2rem;width:max-content;max-width:min(15rem,70cqi);padding:1rem 1.15rem;border-radius:3px;rotate:var(--le-turn);box-shadow:var(--le-shade);line-height:1.35}
${R} .le-note--stick{background:var(--de-accent);color:#191508;border-radius:2px 2px 1.4rem 2px;padding-bottom:1.6rem}
${R} .le-note--stick span{font-family:var(--de-font-mono);font-size:1.5rem;line-height:1.1}
${R} .le-note--fig strong{font-family:var(--de-font-display);font-weight:400;font-size:2.25rem;line-height:1;color:var(--de-primary)}
${R} .le-note--tag{padding:.7rem 1.1rem .7rem 2.1rem;background:#c9a477;color:#1d1408;clip-path:polygon(.9rem 0,100% 0,100% 100%,.9rem 100%,0 50%);position:relative}
${R} .le-note--tag::before{content:"";position:absolute;left:1rem;top:50%;width:.6rem;height:.6rem;translate:0 -50%;border-radius:50%;background:var(--de-bg)}
@container pf (min-width:54rem){
  ${R} .le-notes{margin-top:-2.5rem;padding-left:4rem;position:relative;z-index:2}
  ${R} .le-note:nth-child(2n){margin-top:2.25rem}
}
${R} .le-can-drag{cursor:grab}
${R} .le-can-drag.is-held{cursor:grabbing;box-shadow:0 2px 2px rgb(0 0 0 / .18),0 2.2rem 2.6rem -1rem rgb(0 0 0 / .55)}

/* prints */
${R} .le-prints .pf-body>ul{display:grid;gap:2.5rem clamp(1.5rem,4cqi,3rem)}
@container pfbody (min-width:40rem){${R} .le-prints .pf-body>ul{grid-template-columns:repeat(2,minmax(0,1fr))}${R} .le-prints .pf-body>ul>li:nth-child(2n){margin-top:3.5rem}}
${R} .le-sheet{position:relative;padding:1rem 1rem 1.75rem;border-radius:3px;rotate:var(--le-turn);transition:rotate .6s cubic-bezier(.34,1.5,.5,1),scale .6s var(--th-ease)}
${R} .le-sheet:is(:hover,:focus-within){rotate:0deg;scale:1.015}
${R} .le-sheet .th-cover{aspect-ratio:4/3;margin-bottom:1.1rem;border-radius:0}
${R} .le-sheet>:not(.le-tape,.th-cover){padding-inline:.35rem}
${R} .le-sheet .pf-item__title{font-size:clamp(1.25rem,2.6cqi,1.625rem)}
${R} .le-sheet--card{padding:2.25rem 1.25rem 1.75rem;background-image:linear-gradient(transparent 1.95rem,color-mix(in srgb,var(--de-primary) 55%,transparent) 1.95rem 2.05rem,transparent 2.05rem)}
${R} .le-tape{position:absolute;left:50%;top:-.85rem;width:6.5rem;height:1.7rem;padding:0;translate:-50% 0;rotate:-2deg;background:color-mix(in srgb,var(--de-accent) 78%,transparent);clip-path:polygon(0 0,2% 20%,0 40%,2% 60%,0 80%,2% 100%,98% 100%,100% 80%,98% 60%,100% 40%,98% 20%,100% 0)}

/* binder sheet, letter, labels */
${R} .le-binder{position:relative;padding:1.25rem clamp(1rem,3cqi,2rem) 1.25rem clamp(2.75rem,8cqi,5rem);border-radius:3px;background-image:radial-gradient(circle,var(--de-bg) .42rem,transparent .45rem);background-size:clamp(2.25rem,6.5cqi,4rem) 7rem;background-repeat:repeat-y}
${R} .le-binder>li+li{border-top:1px solid var(--de-border)}
${R} .le-job>.th-fold__head{padding-block:1rem}
${R} .le-job__row{display:grid;gap:.1rem 1.5rem}
${R} .le-job__when{color:var(--de-muted);font-size:.9375rem;font-variant-numeric:tabular-nums}
@container pfbody (min-width:44rem){${R} .le-job__row{grid-template-columns:11rem minmax(0,1fr);align-items:baseline}${R} .le-job .th-fold__body{padding-left:12.5rem}}
${R} .le-job .th-fold__body{padding-bottom:1.4rem}
${R} summary.th-fold__head .pf-item__title{background:linear-gradient(var(--de-accent),var(--de-accent)) 0 88%/0 .5em no-repeat;transition:background-size .5s var(--th-ease);width:fit-content}
${R} summary.th-fold__head:is(:hover,:focus-visible) .pf-item__title{background-size:100% .5em}
${R} .le-letter{max-width:46rem;padding:clamp(2.25rem,5cqi,3.5rem) clamp(1.25rem,5cqi,3.5rem);-webkit-mask:conic-gradient(from -45deg at 50% .55rem,#0000 0 90deg,#000 0) 50% 0/1.1rem 100%;mask:conic-gradient(from -45deg at 50% .55rem,#0000 0 90deg,#000 0) 50% 0/1.1rem 100%}
${R} .le-letter .pf-prose{font-size:clamp(1.0625rem,1.7cqi,1.1875rem)}
${R} .le-labels{display:flex;flex-wrap:wrap;gap:.7rem .8rem}
${R} .le-labels li{max-width:100%}
${R} .le-labels li>span{display:block;max-width:100%;padding:.45rem .9rem;rotate:var(--le-turn);border-radius:2px;background:linear-gradient(#26272a,#141517);color:#fff;font-weight:700;letter-spacing:.06em;text-shadow:0 0 2px rgb(255 255 255 / .55);box-shadow:var(--le-shade);overflow-wrap:anywhere;transition:rotate .5s cubic-bezier(.34,1.5,.5,1)}
${R} .le-labels li:nth-child(4n+2)>span{background:linear-gradient(color-mix(in oklab,var(--de-primary) 88%,#fff),var(--de-primary))}
${R} .le-labels li>span:hover{rotate:0deg}

/* the rest */
${R} .pf-fig{padding:1.25rem;border:0;border-radius:3px;background:var(--le-paper);box-shadow:var(--le-shade)}
${R} .pf-fig__value{color:var(--de-primary)}
${R} .pf-fig__label{color:var(--le-ink)}
${R} .pf-contact--statement{position:relative;width:min(100% - 2rem,64rem);padding:clamp(2.5rem,7cqi,5rem) clamp(1.5rem,6cqi,4.5rem);border-radius:4px;color:var(--le-ink);box-shadow:var(--le-shade);--de-fg:var(--le-ink);--de-muted:color-mix(in oklab,var(--le-ink) 72%,var(--le-paper));--de-border:color-mix(in srgb,var(--le-ink) 18%,transparent);border:.8rem solid transparent;background:linear-gradient(var(--le-paper),var(--le-paper)) padding-box,repeating-linear-gradient(-45deg,var(--de-primary) 0 1.2rem,var(--le-paper) 1.2rem 2.4rem,#2b4f9e 2.4rem 3.6rem,var(--le-paper) 3.6rem 4.8rem) border-box}
${R} .pf-contact__headline{font-size:clamp(2rem,7cqi,4rem);line-height:1}
${R} .pf-contact__lead{font-family:var(--de-font-body);font-size:clamp(1.0625rem,3cqi,1.5rem)}
`,
}
