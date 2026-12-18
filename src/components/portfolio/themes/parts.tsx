import { Fragment, type CSSProperties, type ReactNode } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { cx, has } from "@/components/portfolio/sections/primitives"
import type { RenderCtx, VariantProps } from "@/components/portfolio/sections/types"
import type { PortfolioDocument, PortfolioSectionType, ProjectEntry } from "@/types/dossier"

/**
 * Pieces shared by the themes. Server-safe, and whole without JavaScript (ZIP export): `enhance.ts` adds the
 * arrows, drawer closing and section tracking, `motion.ts` the movement. Their rules are in PARTS_CSS.
 */

/** Longest word, so a long surname scales the headline down instead of breaking mid-word. */
export const longestWord = (s: string) => Math.max(4, ...s.split(/[\s-]+/).map((w) => w.length))

export const nameVars = (name: string) => ({ "--pf-long": longestWord(name), "--pf-full": Math.max(6, name.trim().length) }) as CSSProperties

export function Photo({ src, alt, className, children }: { src: string; alt: string; className: string; children?: ReactNode }) {
  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} decoding="async" />
      {children}
    </div>
  )
}

/** The name letter by letter, for themes that move single letters. Readers get the plain name. */
export function Letters({ name, className }: { name: string; className?: string }) {
  const words = name.split(/\s+/).filter(Boolean)
  return (
    <h1 className={cx("pf-hero__name", className)} style={nameVars(name)}>
      <span className="th-sr">{name}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            {w.split(/(?<=-)/).map((part, n) => (
              <span key={n} className="th-word">
                {Array.from(part).map((c, k) => (
                  <span key={k} className="th-char" data-th-char="">
                    {c}
                  </span>
                ))}
              </span>
            ))}
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </h1>
  )
}

/** A project's own picture, drifting slightly in its frame. Nothing when there is none: never a stand-in. */
export function Cover({ p, className }: { p: ProjectEntry; className?: string }) {
  if (!has(p.imageUrl)) return null
  return (
    <div className={cx("th-cover pf-media", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.imageUrl.trim()} alt={p.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" data-th-drift="" />
    </div>
  )
}

const chevron = (d: string) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Back and forward. Hidden until a script can answer them. */
export function Steps() {
  return (
    <div className="th-steps" hidden>
      <button type="button" data-th-step="-1" aria-label="Previous">
        {chevron("M10 3 5 8l5 5")}
      </button>
      <button type="button" data-th-step="1" aria-label="Next">
        {chevron("m6 3 5 5-5 5")}
      </button>
    </div>
  )
}

/** Carousel: native sideways scrolling with snap, so a swipe works everywhere. */
export function Rail({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cx("th-rail", className)} data-th-rail="">
      <ul className="th-rail__track" tabIndex={0} aria-label={`${label}, scroll sideways`} data-pf-items="">
        {children}
      </ul>
      <Steps />
    </div>
  )
}

/** Words running past. Always a repeat of text that is on the page elsewhere, so readers skip it. */
export function Marquee({ words, className }: { words: readonly string[]; className?: string }) {
  const list = words.filter(has)
  if (list.length < 3) return null
  const row = (
    <span>
      {list.map((w, i) => (
        <i key={i}>{w}</i>
      ))}
    </span>
  )
  return (
    <div className={cx("th-marquee", className)} aria-hidden="true">
      <div>
        {row}
        {row}
      </div>
    </div>
  )
}

/** Name on the left, side drawer on the right. A plain <details>, so it opens without a script. */
export function DrawerBar({ items, name, label = "Menu", children }: { items: NavItem[]; name: string; label?: string; children?: ReactNode }) {
  return (
    <header className="th-bar">
      <a className="th-bar__brand" href="#pf-top">
        {name}
      </a>
      {children}
      <details className="th-drawer" data-th-drawer="">
        <summary>
          <span className="th-drawer__open">{label}</span>
          <span className="th-drawer__close">Close</span>
        </summary>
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
      </details>
    </header>
  )
}

/** One row that opens. Flat while editing, or when there is nothing inside. */
export function Fold({ flat, open, group, head, className, children }: { flat: boolean; open: boolean; group?: string; head: ReactNode; className: string; children: ReactNode }) {
  if (flat)
    return (
      <div className={className}>
        <div className="th-fold__head">{head}</div>
        {children}
      </div>
    )
  return (
    <details className={cx("th-fold", className)} open={open} name={group}>
      <summary className="th-fold__head">
        {head}
        {chevron("m4 6 4 4 4-4")}
      </summary>
      <div className="th-fold__body">{children}</div>
    </details>
  )
}

export const skillsOf = (doc: PortfolioDocument) => doc.sections.flatMap((s) => (s.type === "skills" ? s.data.items : [])).filter(has)

/** Only figures the person gave: a value without a digit is a prompt, not a number. */
export const figuresOf = (doc: PortfolioDocument) => doc.sections.flatMap((s) => (s.type === "highlights" ? s.data.items : [])).filter((h) => /\d/.test(h.value) && has(h.label))

export const isNow = (duration: string) => /present|now|current|today|ongoing/i.test(duration)

/** The opening text with the person's own skills marked where they mention them. Nothing is added to what they wrote. */
export function Marked({ section, ctx }: VariantProps<"about">) {
  const { T, editing } = ctx
  const text = section.data.body
  const words = skillsOf(ctx.doc)
    .filter((s) => s.length > 2)
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  if (editing || !words.length) return <T as="div" paragraphs className="pf-prose" path={{ sectionId: section.id, field: "body" }} value={text} />
  const find = new RegExp(`(?<![\\w-])(${words.join("|")})(?![\\w-])`, "gi")
  return (
    <div className="pf-prose">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>{para.split(find).map((bit, k) => (k % 2 ? <mark key={k} data-th-mark="">{bit}</mark> : bit))}</p>
      ))}
    </div>
  )
}

/** Letters can only be split when the text is not being typed into. */
export const canSplit = (ctx: RenderCtx) => !ctx.editing

const stroke = (d: string) => <path pathLength="1" d={d} />
/** One line icon per section. Every stroke has length 1, so a theme can draw it with a dash. */
export const SECTION_ICON: Record<PortfolioSectionType, ReactNode> = {
  hero: stroke("M3 11 12 4l9 7v9H3z"),
  about: <>{stroke("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z")}{stroke("M4 21a8 8 0 0 1 16 0")}</>,
  experience: <>{stroke("M3 8h18v12H3z")}{stroke("M8 8V4h8v4M3 13h18")}</>,
  projects: <>{stroke("M3 5h6l2 3h10v12H3z")}</>,
  skills: stroke("M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"),
  education: <>{stroke("M2 9l10-5 10 5-10 5z")}{stroke("M6 11v5c3 3 9 3 12 0v-5")}</>,
  highlights: stroke("M4 20V12M10 20V5M16 20v-6M22 20H2"),
  certifications: <>{stroke("M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10z")}{stroke("M9 13l-1 8 4-2 4 2-1-8")}</>,
  gallery: <>{stroke("M3 4h18v16H3z")}{stroke("M3 17l5-5 4 4 3-3 6 5")}</>,
  showreel: <>{stroke("M3 5h18v14H3z")}{stroke("M10 9l5 3-5 3z")}</>,
  credits: stroke("M5 5h14M5 10h14M5 15h9M5 20h9"),
  services: <>{stroke("M4 8h16l-1 12H5z")}{stroke("M9 8a3 3 0 0 1 6 0")}</>,
  testimonials: stroke("M4 5h16v11H10l-5 4v-4H4z"),
  press: <>{stroke("M4 4h13v16H4zM17 9h3v11h-3")}{stroke("M7 8h7M7 12h7M7 16h4")}</>,
  publications: stroke("M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"),
  practice: <>{stroke("M12 21c5-5 7-8 7-11a7 7 0 0 0-14 0c0 3 2 6 7 11z")}{stroke("M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z")}</>,
  contact: <>{stroke("M3 5h18v14H3z")}{stroke("M3 6l9 7 9-7")}</>,
}

export const PARTS_CSS = String.raw`
.pf{--th-ease:cubic-bezier(.22,1,.36,1);--de-pad-y:clamp(3rem,7.5cqi,6rem)!important}
.th-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.th-word{display:inline-block;white-space:nowrap}
.th-char{display:inline-block}
.th-cover{position:relative;margin:0}
.th-cover img{position:absolute;left:0;top:-6%;width:100%;height:112%;object-fit:cover}
.th-rail{min-width:0}
.th-rail__track{display:flex;gap:var(--th-gap,1.25rem);overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;padding-block:.5rem}
.th-rail__track::-webkit-scrollbar{display:none}
.th-rail__track>li{flex:0 0 auto;width:var(--th-slide,min(80cqi,24rem));scroll-snap-align:start}
.th-rail__track:focus-visible{outline-offset:4px}
.th-steps{display:flex;gap:.5rem;margin-top:1rem}
.th-steps[hidden]{display:none}
.th-steps button{display:grid;place-items:center;width:2.75rem;height:2.75rem;border:1px solid currentColor;border-radius:999px;background:none;color:var(--de-fg);cursor:pointer;transition:background-color .2s,color .2s,transform .2s var(--th-ease),opacity .2s}
.th-steps button:hover{background:var(--de-fg);color:var(--de-bg)}
.th-steps button:active{transform:scale(.94)}
.th-steps button:disabled{opacity:.35;pointer-events:none}
.th-steps svg{width:1rem;height:1rem}
.th-marquee{overflow:hidden}
.th-marquee>div{display:flex;width:max-content}
.th-marquee span{display:flex;flex:none}
.th-marquee i{flex:none;font-style:normal;white-space:nowrap}
@keyframes th-marquee{to{transform:translateX(-50%)}}
.th-bar{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:3.75rem;padding-inline:var(--de-pad-x);background:var(--de-bg);color:var(--de-fg)}
.th-bar__brand{min-width:0;padding-block:.75rem;overflow:hidden;font-family:var(--de-font-display);font-weight:var(--de-w-heading);white-space:nowrap;text-overflow:ellipsis}
.th-drawer>summary{position:relative;z-index:3;display:flex;align-items:center;min-height:2.75rem;padding-inline:1rem;list-style:none;cursor:pointer;font-size:.9375rem;font-weight:500}
.th-drawer>summary::-webkit-details-marker{display:none}
.th-drawer__close,.th-drawer[open] .th-drawer__open{display:none}
.th-drawer[open] .th-drawer__close{display:inline}
.th-drawer[open]>summary{position:static}
.th-drawer[open]>summary>span{position:relative;z-index:3}
.th-drawer[open]>summary::before{content:"";position:absolute;z-index:1;left:0;top:0;width:100%;height:100dvh;background:color-mix(in srgb,#000 48%,transparent);cursor:default}
.th-drawer>nav{position:absolute;z-index:2;right:0;top:0;width:min(25rem,100%);height:100dvh;overflow-y:auto;overscroll-behavior:contain;padding:5.5rem clamp(1.5rem,5cqi,2.5rem) 2.5rem;background:var(--de-bg2);color:var(--de-fg);border-left:1px solid var(--de-border)}
.th-drawer nav a{display:block;padding-block:.5rem;font-family:var(--de-font-display);font-weight:var(--de-w-heading);font-size:clamp(1.5rem,5cqi,2rem);line-height:1.2;transition:color .2s,transform .35s var(--th-ease)}
.th-drawer nav a:hover,.th-drawer nav a[aria-current]{color:var(--de-primary);transform:translateX(.4rem)}
.th-fold__head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.25rem 1rem;list-style:none}
summary.th-fold__head{cursor:pointer}
summary.th-fold__head::-webkit-details-marker{display:none}
.th-fold__head>svg{width:1.1rem;height:1.1rem;color:var(--de-muted);transition:rotate .35s var(--th-ease)}
.th-fold[open]>.th-fold__head>svg{rotate:180deg}
.pf-prose mark{padding:.08em .18em;margin-inline:-.1em;border-radius:.15em;background:linear-gradient(var(--th-mark,var(--de-accent)),var(--th-mark,var(--de-accent))) 0 0/var(--th-ink,100%) 100% no-repeat;color:inherit;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.th-beam{position:absolute;display:block;width:2px;background:var(--de-border)}
.th-beam::after{content:"";position:absolute;inset:0;background:var(--de-primary);transform:scaleY(var(--th-beam,1));transform-origin:top}
.th-reading,.th-reading *{color:transparent!important}
.th-reading{background:linear-gradient(var(--de-fg) var(--th-read),color-mix(in srgb,var(--de-fg) 30%,transparent) calc(var(--th-read) + 12%));-webkit-background-clip:text;background-clip:text}
@supports (interpolate-size:allow-keywords){
  .pf{interpolate-size:allow-keywords}
  .th-fold::details-content{height:0;overflow:clip;opacity:0;transition:height .45s var(--th-ease),opacity .3s,content-visibility .45s allow-discrete}
  .th-fold[open]::details-content{height:auto;opacity:1}
}
@media (prefers-reduced-motion:no-preference){
  .th-marquee>div{animation:th-marquee var(--th-speed,36s) linear infinite}
  .th-marquee:hover>div{animation-play-state:paused}
  .th-drawer[open]>nav{animation:th-slide .5s var(--th-ease)}
  .th-drawer[open]>summary::before{animation:th-fade .3s}
  .th-drawer[open] li{animation:th-rise .55s var(--th-ease) backwards;animation-delay:calc(60ms + sibling-index()*35ms)}
}
@media (prefers-reduced-motion:reduce){.pf *{transition-duration:.01ms!important}}
@keyframes th-slide{from{transform:translateX(100%)}}
@keyframes th-fade{from{opacity:0}}
@keyframes th-rise{from{opacity:0;transform:translateX(1.5rem)}}
`
