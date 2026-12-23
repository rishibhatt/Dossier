import type { CSSProperties } from "react"

import { Drawer, type NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"
import type { ProjectEntry } from "@/types/dossier"

import { factsOf, headingFor, sceneOf, type Scene } from "./cast"
import { Cover, Fold, isNow, nameVars, PARTS_CSS, Photo, Rail, skillsOf } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

const v = (vars: Record<string, string | number>) => vars as CSSProperties
const list = (n: number) => Array.from({ length: n }, (_, i) => i)

/** The moving picture behind the name, by profession: a level meter, stage lights, a grid of cells, a pulse, frames or contour lines. */
function Backdrop({ scene }: { scene: Scene }) {
  return (
    <div className={`bx-scene bx-scene--${scene}`} aria-hidden="true" data-bx-scene="">
      {scene === "sound" ? list(44).map((i) => <i key={i} style={v({ "--h": (0.18 + 0.82 * Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.13))).toFixed(2), "--t": `${(0.7 + ((i * 7) % 9) / 10).toFixed(1)}s` })} />) : null}
      {scene === "code" ? list(112).map((i) => <i key={i} style={v({ "--d": `${(((i * 37) % 53) / 8).toFixed(1)}s`, "--o": (((i * 29) % 17) / 17).toFixed(2) })} />) : null}
      {scene === "spot" ? list(3).map((i) => <i key={i} style={v({ "--i": i })} />) : null}
      {scene === "frames" ? list(6).map((i) => <i key={i} style={v({ "--i": i })} />) : null}
      {scene === "pulse" ? (
        <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" focusable="false">
          {[0, 1].map((i) => (
            <path key={i} pathLength="1" d="M0 200h260l28-34 30 34h46l22-150 38 292 30-142h58l34-46 36 46h210l28-34 30 34h46l22-150 38 292 30-142h214" />
          ))}
        </svg>
      ) : null}
      {scene === "lines" ? (
        <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" focusable="false">
          {list(13).map((i) => (
            <circle key={i} cx="400" cy="400" r={40 + i * 34} pathLength="1" style={v({ "--i": i })} />
          ))}
        </svg>
      ) : null}
    </div>
  )
}

/** banner: the photo fills the screen edge. split: the photo is a poster beside the words. card: words in the middle. */
const billboard = (kind: "banner" | "split" | "card") =>
  function Billboard(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const { now, place } = factsOf(p.ctx.doc)
    return (
      <div className={cx("bx-bill", `bx-bill--${kind}`, src && "bx-bill--photo")} style={nameVars(name)}>
        {src && kind === "banner" ? null : <Backdrop scene={sceneOf(p.ctx.doc)} />}
        {src && kind === "banner" ? <Photo src={src} alt={name} className="bx-still" /> : null}
        <div className="pf-wrap bx-bill__in">
          <div className="bx-words">
            <Name {...p} />
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
          {src && kind !== "banner" ? <Photo src={src} alt={name} className="bx-poster" /> : null}
          {now || place ? (
            <p className="bx-now" data-pf-reveal="">
              {now ? <span>Now: {now}</span> : null}
              {place ? <span>{place}</span> : null}
            </p>
          ) : null}
        </div>
      </div>
    )
  }

/** The project's own picture, or its name set as a poster. Never a stand-in picture. */
const Poster = ({ p, i }: { p: ProjectEntry; i: number }) =>
  has(p.imageUrl) ? (
    <Cover p={p} />
  ) : (
    <span className={`bx-type bx-type--${i % 4}`} style={nameVars(p.name)} aria-hidden="true">
      <b>{p.name}</b>
    </span>
  )

/** Projects as a row of titles. Each opens its own page in a native popover, so the ZIP works without a script. */
function Titles({ section, ctx }: VariantProps<"projects">) {
  const title = headingFor(ctx.doc, "projects")
  const items = section.data.items
  if (ctx.editing)
    return (
      <Block type="projects" title={title}>
        <ul className="pf-grid">
          {items.map((p, i) => (
            <li key={i} className="pf-item pf-card">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} />
            </li>
          ))}
        </ul>
      </Block>
    )
  return (
    <Block type="projects" title={title} className="bx-row">
      <Rail label={title ?? "Projects"} className="bx-rail">
        {items.map((p, i) => {
          const id = `bx-${section.id}-${i}`
          const tools = p.tech.filter(has)
          return (
            <li key={i} className="bx-tile" data-pf-item="">
              <button type="button" popoverTarget={id} aria-label={`Open ${p.name}`}>
                <Poster p={p} i={i} />
                <span className="bx-tile__cap">
                  <strong>{p.name}</strong>
                  {tools.length ? <span>{tools.slice(0, 3).join(" · ")}</span> : null}
                </span>
                <svg className="bx-tile__play" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <div id={id} popover="auto" className="bx-page" role="dialog" aria-label={p.name}>
                <button type="button" className="bx-page__close" popoverTarget={id} popoverTargetAction="hide" aria-label="Close">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
                <div className="bx-page__art">
                  <Poster p={p} i={i} />
                </div>
                <div className="bx-page__body pf-item">
                  <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
                </div>
              </div>
            </li>
          )
        })}
      </Rail>
    </Block>
  )
}

/** Jobs as episodes: the first job is episode 1, so the newest carries the highest number. */
function Episodes({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  const items = section.data.items
  return (
    <Block type="experience" title={headingFor(ctx.doc, "experience")} className="pf-exp bx-eps">
      <ol data-pf-items="" reversed>
        {items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item" data-pf-item="">
              <Fold
                className="bx-ep"
                flat={editing || !more}
                open={i === 0}
                head={
                  <span className="bx-ep__row">
                    <b aria-hidden="true">{items.length - i}</b>
                    <span className="bx-ep__what">
                      <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                      {has(e.company) || editing ? <T path={at("company")} value={e.company} /> : null}
                      {has(e.location) || editing ? <>{has(e.company) ? ", " : null}<T path={at("location")} value={e.location ?? ""} /></> : null}
                    </span>
                    <span className={cx("bx-ep__when", isNow(e.duration) && "is-now")}>
                      <T path={at("duration")} value={e.duration} />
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

/** The first ten skills, in the order the resume lists them, behind large numerals. The rest follow as tags. */
function TopTen({ section, ctx }: VariantProps<"skills">) {
  const { T, editing } = ctx
  const items = section.data.items.map((s, i) => [s, i] as const).filter(([s]) => editing || has(s))
  const top = editing || items.length < 5 ? [] : items.slice(0, 10)
  const rest = items.slice(top.length)
  const title = headingFor(ctx.doc, "skills") ?? "Skills"
  const text = ([s, i]: readonly [string, number]) => <T path={{ sectionId: section.id, field: "item", index: i }} value={s} />
  return (
    <Block type="skills" title={title} className="bx-row">
      {top.length ? (
        <Rail label={title} className="bx-rail bx-top">
          {top.map((it, n) => (
            <li key={it[1]} data-pf-item="">
              <b aria-hidden="true">{n + 1}</b>
              <span>{text(it)}</span>
            </li>
          ))}
        </Rail>
      ) : null}
      {rest.length ? (
        <ul className="pf-chips" data-pf-items="">
          {rest.map((it) => (
            <li key={it[1]} className="pf-chip" data-pf-item="">
              {text(it)}
            </li>
          ))}
        </ul>
      ) : null}
    </Block>
  )
}

/** The introduction with a short fact list beside it. */
function Synopsis({ section, ctx }: VariantProps<"about">) {
  const { now, place } = factsOf(ctx.doc)
  const facts = [["Now", now], ["Based in", place], ["Works with", skillsOf(ctx.doc).slice(0, 4).join(", ")]].filter(([, x]) => has(x))
  return (
    <Block type="about" className="pf-about bx-syn">
      <ctx.T as="div" paragraphs className="pf-prose" path={{ sectionId: section.id, field: "body" }} value={section.data.body} />
      {facts.length ? (
        <dl data-pf-items="">
          {facts.map(([k, x]) => (
            <div key={k} data-pf-item="">
              <dt>{k}</dt>
              <dd>{x}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Block>
  )
}

/** Four visitors. Each brings the sections they came for to the top; the last leaves the owner's order alone. */
const GUESTS = [
  { id: "hiring", label: "Hiring", first: ["experience", "highlights", "skills", "projects", "certifications"] },
  { id: "client", label: "Client", first: ["services", "projects", "gallery", "showreel", "testimonials", "practice"] },
  { id: "peer", label: "Fellow pro", first: ["projects", "skills", "publications", "press", "credits"] },
  { id: "looking", label: "Just looking", first: [] },
] as const

const SHAPES = ["M8 8h84v84H8z", "M50 6a44 44 0 1 1 0 88 44 44 0 0 1 0-88z", "M8 94V50a42 42 0 0 1 84 0v44z", "M50 4l17 13 21 2 2 21 8 10-8 10-2 21-21 2-17 13-17-13-21-2-2-21-8-10 8-10 2-21 21-2z"]

const Guest = ({ i }: { i: number }) => (
  <svg className={`bx-guest bx-guest--${i}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <path d={SHAPES[i]} strokeLinejoin="round" />
    {[36, 64].map((x) => (
      <g key={x}>
        <circle cx={x} cy="46" r="10" fill="#fff" />
        <circle className="bx-guest__eye" cx={x} cy="46" r="4.6" fill="#0b0b0d" />
      </g>
    ))}
  </svg>
)

/** Hidden until a script can play anything. */
const SoundButton = () => (
  <button type="button" hidden data-bx-sound="" aria-pressed="true" aria-label="Sound" className="bx-tool">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path className="bx-wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
      <path className="bx-mute" d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  </button>
)

/**
 * The opening and the top bar. The opening is a checkbox and four radios, so it plays, asks and closes without a
 * script; `enhance.ts` adds the sound, the eyes and the keyboard shortcuts. A link to a section skips it.
 */
function Stage({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <div className="bx-intro" data-bx-intro="">
        <div className="bx-intro__in">
          <input type="checkbox" id="bx-go" className="th-sr bx-go" aria-label="Play the opening" />
          <label htmlFor="bx-go" className="bx-ident" style={nameVars(name)}>
            <span className="bx-ident__name">{name}</span>
            <span className="bx-ident__cta">Tap to open</span>
          </label>
          <div className="bx-curtain" aria-hidden="true">
            {list(12).map((i) => (
              <i key={i} style={v({ "--i": i })} />
            ))}
          </div>
          <fieldset className="bx-who">
            <legend>Who&rsquo;s here?</legend>
            <div>
              {GUESTS.map((g, i) => (
                <label key={g.id}>
                  <input type="radio" name="bx-who" id={`bx-${g.id}`} value={g.id} className="th-sr" />
                  <Guest i={i} />
                  {g.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor="bx-looking" className="bx-skip">
            Skip
          </label>
          <SoundButton />
        </div>
      </div>
      <header className="bx-bar">
        <a className="bx-bar__brand" href="#pf-top">
          {name}
        </a>
        <nav aria-label="Portfolio sections">
          <ul>
            {items.map((it) => (
              <li key={it.href}>
                <a href={it.href} data-th-spy="">
                  {it.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="bx-bar__tools">
          <SoundButton />
          <button type="button" hidden data-bx-switch="" aria-label="Change who is here" className="bx-tool">
            {GUESTS.map((g, i) => (
              <Guest key={g.id} i={i} />
            ))}
          </button>
          <Drawer items={items} />
        </div>
      </header>
    </>
  )
}

const R = ".pf[data-pf-theme=box-set]"
/** The page has been reached: a visitor is picked, a section was linked to, or the text is being edited. */
const OPEN = `${R}:is(:has([name=bx-who]:checked),:target:not([data-bx-ask]),:not([data-bx-ask]):has(:target),[data-pf-editing])`

const guestCss = GUESTS.map((g, i) => {
  const on = `${R}:has(#bx-${g.id}:checked)`
  const face = `${on} [data-bx-switch] .bx-guest--${i}{display:block}`
  if (!g.first.length) return face
  return `${face}
${on} .pf-main{display:flex;flex-direction:column;reading-flow:flex-visual}
${on} .pf-main>.pf-sec--hero{order:-20}
${on} .pf-main>:is(.pf-sec--contact,:not(.pf-sec)){order:20}
${g.first.map((t, n) => `${on} .pf-main>.pf-sec--${t}{order:${n - 10}}`).join("\n")}`
}).join("\n")

export const boxSet: PortfolioTheme = {
  Nav: Stage,
  sections: {
    hero: { banner: billboard("banner"), split: billboard("split"), card: billboard("card") },
    projects: { gallery: Titles },
    experience: { rows: Episodes },
    skills: { chips: TopTen },
    about: { lead: Synopsis },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:84rem!important}
${R} .pf-sec{background:none;padding-block:clamp(1.75rem,4.5cqi,3.25rem)}
${R} .pf-title{font-size:clamp(1.375rem,2.8cqi,2rem)!important;letter-spacing:-.01em;margin-bottom:clamp(.9rem,2cqi,1.25rem)}
${R} .pf-main{padding-bottom:3rem}

/* opening */
${R} .bx-intro{position:sticky;top:0;z-index:50;height:0}
${R} .bx-intro__in{position:absolute;inset:0 0 auto;display:grid;height:var(--pf-vh,100dvh);overflow:hidden;background:var(--de-bg);touch-action:none;transition:opacity .55s ease,visibility 0s .55s}
${OPEN} .bx-intro__in{opacity:0;visibility:hidden;pointer-events:none}
${R} .bx-intro__in>*{grid-area:1/1}
${R} .bx-ident{display:grid;place-content:center;justify-items:center;gap:1.5rem;padding:var(--de-pad-x);text-align:center;cursor:pointer}
${R} .bx-ident__name{font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:min(calc(170cqi / var(--pf-long)),13rem);line-height:.84;text-transform:uppercase;color:var(--de-primary);text-wrap:balance}
${R} .bx-ident__cta{padding:.7rem 1.25rem;border-radius:999px;font-size:1rem;color:var(--de-fg);background:var(--de-bg2);transition:background-color .2s,color .2s,scale .3s var(--th-ease)}
${R} .bx-ident:hover .bx-ident__cta{background:var(--de-fg);color:var(--de-bg)}
${R} .bx-ident:active .bx-ident__cta{scale:.95}
${R} .bx-go:focus-visible+.bx-ident .bx-ident__cta{outline:2px solid var(--de-fg);outline-offset:4px}
${R} .bx-go:checked+.bx-ident{pointer-events:none;visibility:hidden}
${R} .bx-curtain{display:none;grid-template-columns:repeat(12,1fr);pointer-events:none}
${R} .bx-curtain i{margin-inline:-.5px;background:color-mix(in oklab,var(--de-primary) calc(100% - var(--i) * 4%),var(--de-accent));transform:scaleY(0);transform-origin:50% 100%}
${R} .bx-who{align-self:center;justify-self:center;min-width:0;margin:0;padding:var(--de-pad-x);border:0;text-align:center;visibility:hidden}
${R} .bx-go:checked~.bx-who{visibility:visible}
${R} .bx-who legend{width:100%;padding:0;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:clamp(2.25rem,6cqi,4rem);line-height:1}
${R} .bx-who>div{display:grid;grid-template-columns:repeat(2,minmax(0,9rem));justify-content:center;gap:1.75rem 1.5rem;margin-top:2.5rem}
@container pf (min-width:44rem){${R} .bx-who>div{grid-template-columns:repeat(4,9rem);gap:2.25rem}}
${R} .bx-who label{display:grid;gap:.85rem;justify-items:center;color:var(--de-muted);font-size:1.0625rem;cursor:pointer;transition:color .2s}
${R} .bx-who .bx-guest{width:min(8rem,30cqi)}
${R} .bx-who label:hover,${R} .bx-who label:has(:focus-visible){color:var(--de-fg)}
${R} .bx-who label:hover .bx-guest{scale:1.07;rotate:-3deg}
${R} .bx-who label:active .bx-guest{scale:.95}
${R} .bx-who label:has(:focus-visible) .bx-guest{outline:3px solid var(--de-fg);outline-offset:6px;border-radius:.5rem}
${R} .bx-skip{align-self:end;justify-self:end;z-index:2;margin:1rem max(1rem,var(--de-pad-x));padding:.75rem 1rem;color:var(--de-muted);cursor:pointer}
${R} .bx-skip:hover{color:var(--de-fg)}
${R} .bx-intro .bx-tool{align-self:start;justify-self:end;z-index:2;margin:1rem max(1rem,calc(var(--de-pad-x) - .5rem))}
${R} .bx-guest{display:block;height:auto;overflow:visible;transition:scale .45s cubic-bezier(.34,1.5,.5,1),rotate .45s cubic-bezier(.34,1.5,.5,1)}
${R} .bx-guest>path{stroke-width:9;fill:currentColor;stroke:currentColor}
${R} .bx-guest--0>path{color:var(--de-primary)}
${R} .bx-guest--1>path{color:#3d7bff}
${R} .bx-guest--2>path{color:#f6b73c}
${R} .bx-guest--3>path{color:#2fa36b}
${R} .bx-guest__eye{translate:calc(var(--ex,0) * 4.5px) calc(var(--ey,0) * 4.5px);transition:translate .12s linear}
@media (prefers-reduced-motion:no-preference){
  ${R} .bx-ident__cta{animation:bx-breathe 2.4s ease-in-out infinite}
  ${R} .bx-go:checked+.bx-ident{animation:bx-gone .7s linear both}
  ${R} .bx-go:checked+.bx-ident .bx-ident__name{animation:bx-beat .7s var(--th-ease) both}
  ${R} .bx-go:checked+.bx-ident .bx-ident__cta{animation:none;opacity:0}
  ${R} .bx-go:checked~.bx-curtain{display:grid}
  ${R} .bx-go:checked~.bx-curtain i{animation:bx-up .55s cubic-bezier(.7,0,.2,1) calc(.3s + var(--i) * 28ms) both,bx-off .6s cubic-bezier(.7,0,.2,1) calc(1.15s + var(--i) * 28ms) forwards}
  ${R} .bx-go:checked~.bx-who{animation:bx-show .01s 1.1s both}
  ${R} .bx-go:checked~.bx-who legend{animation:th-lift .8s var(--th-ease) 1.5s backwards}
  ${R} .bx-go:checked~.bx-who label{animation:bx-pop .7s cubic-bezier(.34,1.5,.5,1) calc(1.55s + sibling-index()*70ms) backwards}
  ${R} .bx-guest__eye{animation:bx-blink 4.2s infinite}
}
@keyframes bx-breathe{50%{opacity:.62}}
@keyframes bx-gone{0%,99%{visibility:visible}to{visibility:hidden}}
@keyframes bx-beat{0%{scale:1}8%{scale:1.05}26%{scale:1}40%{scale:1.13}to{scale:1.05}}
@keyframes bx-up{to{transform:scaleY(1)}}
@keyframes bx-off{0%{transform:scaleY(1);transform-origin:50% 0}to{transform:scaleY(0);transform-origin:50% 0}}
@keyframes bx-show{from{visibility:hidden}to{visibility:visible}}
@keyframes bx-pop{from{opacity:0;scale:.6}}
@keyframes bx-blink{0%,94%,to{opacity:1}96%,97%{opacity:0}}
@keyframes th-lift{from{opacity:0;transform:translateY(1.25rem)}}
@media print{${R} .bx-intro{display:none}}

/* bar */
${R} .bx-bar{position:sticky;top:0;z-index:30;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 1.5rem;padding:.35rem var(--de-pad-x);background:color-mix(in srgb,var(--de-bg) 94%,transparent)}
${R} .bx-bar__brand{overflow:hidden;min-width:0;padding-block:.6rem;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:1.5rem;line-height:1;text-transform:uppercase;white-space:nowrap;text-overflow:ellipsis;color:var(--de-primary)}
${R} .bx-bar nav{grid-column:1/-1;min-width:0;margin-inline:calc(var(--de-pad-x) * -1);overflow-x:auto;scrollbar-width:none}
${R} .bx-bar ul{display:flex;width:max-content;padding-inline:calc(var(--de-pad-x) - .75rem)}
${R} .bx-bar nav a{position:relative;display:flex;align-items:center;min-height:2.75rem;padding-inline:.75rem;font-size:.9375rem;color:var(--de-muted);white-space:nowrap;transition:color .2s}
${R} .bx-bar nav a:hover,${R} .bx-bar nav a[aria-current]{color:var(--de-fg)}
${R} .bx-bar nav a::after{content:"";position:absolute;left:.75rem;right:.75rem;bottom:.45rem;height:2px;background:var(--de-primary);transform:scaleX(0);transform-origin:0 50%;transition:transform .4s var(--th-ease)}
${R} .bx-bar nav a[aria-current]::after{transform:none}
${R} .bx-bar nav a:focus-visible{outline-offset:-4px}
${R} .bx-bar__tools{grid-area:1/2;display:flex;gap:.25rem}
@container pf (min-width:48rem){${R} .bx-bar .th-drawer{display:none}}
@container pf (max-width:47.99rem){
  ${R} .bx-bar nav[aria-label="Portfolio sections"]{display:none}
  ${R} .bx-bar__tools{margin-right:-.75rem}
  ${R} .bx-bar .th-drawer>nav{margin:0;grid-column:auto;background:var(--de-bg);border:0}
  ${R} .bx-bar .th-drawer ul{display:block;width:auto;padding:0}
  ${R} .bx-bar .th-drawer nav a{display:flex;min-height:3.25rem;padding-inline:0;font-size:1.75rem;text-transform:uppercase;white-space:normal}
  ${R} .bx-bar .th-drawer nav a::after{left:0;right:auto;bottom:.2rem;width:3rem}
}
${R} .bx-tool{display:grid;place-items:center;width:2.75rem;height:2.75rem;padding:0;border:0;border-radius:.5rem;background:none;color:var(--de-fg);cursor:pointer}
${R} .bx-tool[hidden]{display:none}
${R} .bx-tool:hover{background:var(--de-bg2)}
${R} [data-bx-sound] svg{width:1.35rem;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
${R} [data-bx-sound][aria-pressed=true] .bx-mute,${R} [data-bx-sound][aria-pressed=false] .bx-wave{display:none}
${R} [data-bx-switch] .bx-guest{display:none;width:1.6rem}
@container pf (min-width:48rem) and (max-width:61.99rem){${R} .pf-sec{scroll-margin-top:6.25rem}}
@container pf (min-width:62rem){
  ${R} .bx-bar{grid-template-columns:auto minmax(0,1fr) auto}
  ${R} .bx-bar__brand{max-width:22rem}
  ${R} .bx-bar nav{grid-column:auto;margin:0}
  ${R} .bx-bar__tools{grid-area:auto}
}

/* billboard */
${R} .pf-sec--hero{padding:0}
${R} .bx-bill{position:relative;overflow:clip;isolation:isolate}
${R} .bx-bill__in{display:flex;flex-direction:column;justify-content:flex-end;gap:1.5rem;min-height:min(calc(var(--pf-vh,100dvh) - 6.5rem),46rem);padding-block:clamp(7rem,24cqi,12rem) clamp(1.5rem,4cqi,2.5rem)}
${R} .bx-words{position:relative;max-width:46rem}
${R} .pf-hero__name{max-width:none;font-size:min(calc(165cqi / var(--pf-long)),8.5rem);line-height:.86;text-transform:uppercase}
${R} .pf-hero__role{color:var(--de-fg)}
${R} .pf-hero__tagline{color:var(--de-fg)}
${R} .bx-now{display:flex;flex-wrap:wrap;gap:.35rem 1.5rem;color:var(--de-muted);font-size:.9375rem}
${R} .pf-btn{min-height:3rem;padding-inline:1.5rem;border-radius:.375rem}
${R} .pf-btn--quiet{border-color:transparent;background:color-mix(in srgb,var(--de-fg) 16%,var(--de-bg))}
${R} .pf-btn--quiet:hover{background:color-mix(in srgb,var(--de-fg) 26%,var(--de-bg));border-color:transparent}
${R} .pf-social__link{border-radius:999px;background:var(--de-bg)}
${R} .bx-still{position:absolute;z-index:-1;inset:0;-webkit-mask-image:linear-gradient(to top,transparent 4%,#000 62%);mask-image:linear-gradient(to top,transparent 4%,#000 62%)}
${R} .bx-still img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
${R} .bx-bill--photo.bx-bill--banner .bx-bill__in{padding-top:clamp(16rem,70cqi,20rem)}
${R} .bx-poster{width:min(14rem,52cqi);aspect-ratio:2/3;overflow:hidden;border-radius:.5rem;order:-1;box-shadow:0 1.5rem 3rem -1rem rgb(0 0 0 / .7)}
${R} .bx-poster img{width:100%;height:100%;object-fit:cover}
${R} .bx-bill--card .bx-bill__in{align-items:center;justify-content:center;text-align:center}
${R} .bx-bill--card :is(.pf-ctas,.pf-social,.bx-now){justify-content:center}
${R} .bx-bill--card .pf-hero__tagline{margin-inline:auto}
@container pf (min-width:60rem){
  ${R} .pf-hero__name{font-size:min(calc(92cqi / var(--pf-long)),calc(83rem / var(--pf-long)),10.5rem)}
  ${R} .bx-still{left:34%;-webkit-mask-image:linear-gradient(to right,transparent,#000 48%),linear-gradient(to top,transparent,#000 34%);mask-image:linear-gradient(to right,transparent,#000 48%),linear-gradient(to top,transparent,#000 34%);-webkit-mask-composite:source-in;mask-composite:intersect}
  ${R} .bx-bill--photo.bx-bill--banner .bx-bill__in{padding-top:8rem}
  ${R} .bx-bill--split.bx-bill--photo .bx-bill__in{display:grid;grid-template-columns:minmax(0,1fr) 22rem;align-content:end;align-items:end;gap:1.5rem 4rem}
  ${R} .bx-bill--split .bx-poster{order:0;width:22rem}
}
${R} .bx-scene{position:absolute;z-index:-1;inset:0;-webkit-mask-image:linear-gradient(to top,transparent 8%,#000 78%);mask-image:linear-gradient(to top,transparent 8%,#000 78%)}
${R} .bx-scene svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--de-primary)}
@container pf (min-width:60rem){${R} .bx-bill:not(.bx-bill--card) .bx-scene{left:36%;-webkit-mask-image:linear-gradient(to right,transparent,#000 60%);mask-image:linear-gradient(to right,transparent,#000 60%)}}
${R} .bx-scene--sound{display:flex;align-items:center;gap:.6%;padding-inline:2%}
${R} .bx-scene--sound i{flex:1;height:calc(var(--h) * 78%);border-radius:99px;background:linear-gradient(var(--de-accent),var(--de-primary));transform:scaleY(.6)}
${R} .bx-scene--code{display:grid;grid-template-columns:repeat(14,1fr);gap:3px}
${R} .bx-scene--code i{background:var(--de-primary);opacity:calc(var(--o) * .5)}
${R} .bx-scene--code i:nth-child(5n){background:var(--de-accent)}
${R} .bx-scene--spot i{position:absolute;top:-12%;left:calc(18% + var(--i) * 30%);width:9rem;height:130%;background:linear-gradient(color-mix(in srgb,var(--de-primary) 75%,transparent),transparent 92%);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);scale:2.6 1;transform-origin:50% 0;rotate:calc((var(--i) - 1) * 9deg)}
${R} .bx-scene--spot i:nth-child(2){background:linear-gradient(color-mix(in srgb,var(--de-accent) 75%,transparent),transparent 92%)}
${R} .bx-scene--frames i{position:absolute;left:calc(8% + var(--i) * 13%);top:calc(6% + mod(var(--i) * 23,47) * 1%);width:24%;aspect-ratio:4/5;border:.55rem solid var(--de-fg);background:color-mix(in oklab,var(--de-primary) calc(var(--i) * 20%),var(--de-accent))}
${R} .bx-scene--pulse path{stroke-width:5;stroke-linejoin:round}
${R} .bx-scene--pulse path:first-child{opacity:.28}
${R} .bx-scene--lines circle{stroke-width:3;opacity:calc(1 - var(--i) * .06);stroke-dasharray:calc(.35 + var(--i) * .045) 1;transform-origin:50% 50%;rotate:calc(var(--i) * 31deg)}
${R} .bx-scene--lines circle:nth-child(3n){stroke:var(--de-accent)}
@media (prefers-reduced-motion:no-preference){
  ${R} .bx-scene--sound i{animation:bx-level var(--t) ease-in-out infinite alternate}
  ${R} .bx-scene--code i{animation:bx-cell 4.5s steps(3) calc(var(--d) * -1) infinite}
  ${R} .bx-scene--spot i{animation:bx-swing calc(6s + var(--i) * 1.4s) ease-in-out infinite alternate}
  ${R} .bx-scene--frames i{animation:bx-float calc(7s + var(--i) * 1s) ease-in-out infinite alternate}
  ${R} .bx-scene--pulse path+path{stroke-dasharray:.16 1;animation:bx-run 3.4s linear infinite}
  ${R} .bx-scene--lines circle{animation:bx-turn calc(38s + var(--i) * 9s) linear infinite}
}
@keyframes bx-level{to{transform:scaleY(1.15)}}
@keyframes bx-cell{50%{opacity:0}}
@keyframes bx-swing{to{rotate:calc((1 - var(--i)) * 17deg)}}
@keyframes bx-float{to{translate:0 -9%}}
@keyframes bx-run{from{stroke-dashoffset:.16}to{stroke-dashoffset:-1}}
@keyframes bx-turn{to{rotate:calc(var(--i) * 31deg + 360deg)}}

/* rows */
${R} .bx-rail{--th-gap:.625rem;position:relative;margin-inline:calc(var(--de-pad-x) * -1)}
${R} .bx-rail .th-rail__track{padding:1rem var(--de-pad-x);margin-block:-1rem;scroll-padding-inline:var(--de-pad-x)}
${R} .bx-rail .th-steps{justify-content:flex-end;margin:.75rem var(--de-pad-x) 0}
${R} .bx-rail .th-steps button{border:0;background:var(--de-bg2)}
${R} .bx-rail .th-steps button:hover{background:var(--de-fg)}
${R} .bx-tile{--th-slide:min(72cqi,21rem);width:var(--th-slide)!important;transition:translate .45s var(--th-ease),scale .45s var(--th-ease)}
${R} .bx-tile>button,${R} .bx-page__art{container-type:inline-size}
${R} .bx-tile>button{position:relative;display:block;width:100%;aspect-ratio:16/10;padding:0;overflow:hidden;border:0;border-radius:.375rem;background:var(--de-bg2);color:var(--de-fg);font:inherit;text-align:left;cursor:pointer}
${R} .bx-tile>button:active{scale:.98}
${R} .bx-tile .th-cover{height:100%;margin:0;border-radius:0}
${R} .bx-tile__cap{position:absolute;inset:auto 0 0;display:grid;padding:2.5rem 3.5rem .9rem 1rem;background:linear-gradient(transparent,rgb(0 0 0 / .86) 55%);color:#fff;font-size:.875rem;line-height:1.35}
${R} .bx-tile__cap strong{font-size:1.0625rem}
${R} .bx-tile:not(:has(.th-cover)) .bx-tile__cap strong{display:none}
${R} .bx-tile:not(:has(.th-cover)) .bx-tile__cap{background:none;color:var(--de-on-primary)}
${R} .bx-type--1~.bx-tile__cap{color:#0b0b0d!important}
${R} .bx-type--2~.bx-tile__cap{color:var(--de-bg)!important}
${R} .bx-type--3~.bx-tile__cap{color:var(--de-fg)!important}
${R} .bx-tile__play{position:absolute;right:.75rem;bottom:.75rem;width:2rem;height:2rem;padding:.4rem;border-radius:50%;background:#fff;color:#0b0b0d;transition:rotate .5s var(--th-ease),scale .5s var(--th-ease)}
@media (hover:hover){
  ${R} .bx-tile__play{scale:.7;opacity:0;transition:rotate .5s var(--th-ease),scale .5s var(--th-ease),opacity .2s}
  ${R} .bx-tile:is(:hover,:focus-within) .bx-tile__play{scale:1;rotate:180deg;opacity:1}
  ${R} .bx-tile:is(:hover,:focus-within){z-index:2;scale:1.05}
  ${R} .bx-rail:not(.bx-top) li:hover+li{translate:.5rem 0}
}
${R} .bx-type{position:absolute;inset:0;display:flex;align-items:flex-start;padding:1rem;overflow:hidden;background:var(--de-primary);color:var(--de-on-primary)}
${R} .bx-type b{position:relative;z-index:1;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:min(calc(165cqi / var(--pf-long)),3.5rem);line-height:.88;text-transform:uppercase;overflow-wrap:anywhere}
${R} .bx-type::after{content:"";position:absolute;right:-12%;bottom:-38%;width:58%;aspect-ratio:1;border-radius:50%;background:color-mix(in srgb,currentColor 16%,transparent);transition:scale .9s var(--th-ease)}
${R} .bx-tile:hover .bx-type::after{scale:1.35}
${R} .bx-type--1{background:var(--de-accent);color:#0b0b0d}
${R} .bx-type--1::after{border-radius:0;rotate:45deg}
${R} .bx-type--2{background:var(--de-fg);color:var(--de-bg)}
${R} .bx-type--2::after{border-radius:50% 50% 0 0;right:8%;bottom:-6%;width:34%}
${R} .bx-type--3{background:color-mix(in oklab,var(--de-primary) 38%,var(--de-bg));color:var(--de-fg)}
${R} .bx-type--3::after{background:repeating-linear-gradient(90deg,color-mix(in srgb,currentColor 22%,transparent) 0 .5rem,transparent .5rem 1.25rem);border-radius:0;right:0;bottom:0;width:46%}

/* title page */
${R} .bx-page{width:min(100vw - 1.5rem,52rem);max-height:min(100dvh - 1.5rem,50rem);margin:auto;padding:0;overflow-y:auto;overscroll-behavior:contain;border:0;border-radius:.75rem;background:var(--de-bg2);color:var(--de-fg);box-shadow:0 3rem 6rem -1rem rgb(0 0 0 / .8)}
${R} .bx-page::backdrop{background:rgb(0 0 0 / .72)}
${R} .bx-page__art{position:relative;aspect-ratio:16/8;overflow:hidden}
${R} .bx-page__art .th-cover{height:100%;border-radius:0}
${R} .bx-page__art .bx-type{padding:1.5rem}
${R} .bx-page__art .bx-type b{font-size:min(calc(165cqi / var(--pf-long)),6.5rem)}
${R} .bx-page__body{padding:1.5rem clamp(1.25rem,4vw,2.5rem) 2.5rem}
${R} .bx-page__body .pf-item__title{font-size:clamp(1.5rem,4vw,2.125rem)}
${R} .bx-page__body .pf-desc{font-size:1.0625rem;color:var(--de-fg)}
${R} .bx-page__close{position:sticky;float:right;z-index:3;top:.75rem;right:.75rem;display:grid;place-items:center;width:2.75rem;height:2.75rem;margin:.75rem .75rem -3.5rem 0;padding:.7rem;border:0;border-radius:50%;background:var(--de-bg);color:var(--de-fg);cursor:pointer;transition:rotate .4s var(--th-ease)}
${R} .bx-page__close:hover{rotate:90deg}
@media (prefers-reduced-motion:no-preference){
  ${R} .bx-page{opacity:0;transform:translateY(2.5rem) scale(.94);transition:opacity .35s,transform .5s var(--th-ease),display .5s allow-discrete,overlay .5s allow-discrete}
  ${R} .bx-page:popover-open{opacity:1;transform:none}
  @starting-style{${R} .bx-page:popover-open{opacity:0;transform:translateY(2.5rem) scale(.94)}}
  ${R} .bx-page::backdrop{opacity:0;transition:opacity .35s,display .35s allow-discrete,overlay .35s allow-discrete}
  ${R} .bx-page:popover-open::backdrop{opacity:1}
  @starting-style{${R} .bx-page:popover-open::backdrop{opacity:0}}
}

/* episodes */
${R} .bx-eps ol>li{border-top:1px solid var(--de-border)}
${R} .bx-eps ol>li:last-child{border-bottom:1px solid var(--de-border)}
${R} .bx-ep{border-radius:.5rem;transition:background-color .25s}
${R} details.bx-ep:hover{background:var(--de-bg2)}
${R} .bx-ep>.th-fold__head{padding:1.15rem .75rem}
${R} .bx-ep__row{display:grid;grid-template-columns:2.5rem minmax(0,1fr);gap:.15rem 1rem;align-items:center}
${R} .bx-ep__row>b{grid-row:1/span 2;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:2.5rem;line-height:1;color:var(--de-muted);transition:color .25s}
${R} .bx-ep:hover .bx-ep__row>b,${R} .bx-ep[open] .bx-ep__row>b{color:var(--de-primary)}
${R} .bx-ep__what{color:var(--de-muted)}
${R} .bx-ep__what .pf-item__title{color:var(--de-fg);font-family:var(--de-font-body);font-weight:700}
${R} .bx-ep__when{grid-column:2;font-size:.9375rem;color:var(--de-muted);font-variant-numeric:tabular-nums}
${R} .bx-ep__when.is-now{color:var(--de-fg)}
${R} .bx-ep .th-fold__body,${R} div.bx-ep>:is(.pf-bullets,.pf-desc){padding:0 .75rem 1.4rem 4.25rem;margin-top:0}
@container pf (min-width:48rem){${R} .bx-ep__row{grid-template-columns:3.5rem minmax(0,1fr) auto}${R} .bx-ep__row>b{grid-row:auto}${R} .bx-ep__when{grid-column:auto}${R} .bx-ep .th-fold__body{padding-left:5.25rem}}

/* top ten */
${R} .bx-top li{display:flex;align-items:flex-end;width:auto!important}
${R} .pf-link{color:var(--de-fg)}
${R} .bx-top li>b{margin-right:-.05em;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:9.5rem;line-height:.76;color:var(--de-bg);-webkit-text-stroke:3px color-mix(in srgb,var(--de-fg) 62%,var(--de-bg));paint-order:stroke fill;transition:-webkit-text-stroke-color .3s,translate .5s var(--th-ease)}
${R} .bx-top li:hover>b{-webkit-text-stroke-color:var(--de-primary);translate:-.25rem 0}
${R} .bx-top li>span{position:relative;display:flex;align-items:flex-end;width:9rem;height:7.25rem;padding:.8rem;border-radius:.375rem;background:var(--de-bg2);font-weight:600;font-size:1.0625rem;line-height:1.2;overflow-wrap:anywhere;hyphens:auto}
${R} .bx-top+.pf-chips{margin-top:1.5rem}
${R} .pf-chip{border-color:transparent;background:var(--de-bg2);border-radius:.375rem}

/* synopsis and the rest */
${R} .bx-syn .pf-body{display:grid;gap:2rem 4rem}
${R} .bx-syn .pf-prose{font-size:clamp(1.0625rem,1.6cqi,1.25rem)}
${R} .bx-syn .pf-prose>p:first-child{font-family:inherit;font-size:inherit;font-weight:400;line-height:inherit;letter-spacing:0;max-width:none;margin:0}
${R} .bx-syn .pf-prose>p{color:var(--de-fg)!important}
${R} .bx-syn dl{display:grid;gap:.9rem;align-content:start}
${R} .bx-syn dt{font-size:.875rem;color:var(--de-muted)}
@container pfbody (min-width:52rem){${R} .bx-syn .pf-prose{grid-column:1}}
@container pf (min-width:60rem){${R} .bx-syn .pf-body{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}}
${R} .pf-fig{border-top:0;padding:1.25rem;border-radius:.375rem;background:var(--de-bg2)}
${R} .pf-fig__value{font-size:clamp(2.75rem,6cqi,4.5rem);letter-spacing:0;line-height:.85;color:var(--de-fg)}
${R} .pf-card{border:0;background:var(--de-bg2)!important;border-radius:.375rem}
${R} .pf-contact--statement{display:grid;justify-items:start;padding-block:clamp(2.5rem,8cqi,6rem) 1rem}
${R} .pf-contact__headline{font-size:clamp(3rem,12cqi,9rem);line-height:.86;text-transform:uppercase}
${R} .pf-contact__lead{color:var(--de-fg);font-family:var(--de-font-body);font-size:clamp(1.0625rem,3cqi,1.75rem)}
${R} .pf-contact__rows{width:100%}
${guestCss}
`,
}
