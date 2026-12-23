import type { CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"
import type { ExperienceEntry } from "@/types/dossier"

import { Cover, Fold, nameVars, PARTS_CSS, PhoneBar, Photo, Rail } from "./parts"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** First and last year named in "Mar 2021 to now". Null when the dates hold no year: no bar is drawn then. */
export function yearsOf(duration: string, now = new Date().getFullYear()): [number, number] | null {
  const ys = (duration.match(/\b(?:19|20)\d{2}\b/g) ?? []).map(Number)
  if (!ys.length) return null
  const open = /present|now|current|today|ongoing/i.test(duration)
  return [Math.min(...ys), open ? Math.max(now, ...ys) : Math.max(...ys)]
}

/** A pulse across the page. One beat per job, so it is this person's own line. */
function Pulse({ beats }: { beats: number }) {
  const n = Math.min(Math.max(beats, 2), 7)
  const step = 1200 / n
  const d = Array.from({ length: n }, (_, i) => {
    const x = i * step + step * 0.5
    const h = 46 + ((i * 37) % 40)
    return `H${(x - 46).toFixed(0)}q12-18 24 0h8l8 14 12-${h + 14} 14 ${h + 34} 10-34h8q16-24 32 0`
  }).join("")
  return (
    <svg className="ss-pulse" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={`M0 90${d}H1200`} pathLength="1" vectorEffect="non-scaling-stroke" data-ss-pulse="" />
    </svg>
  )
}

const intro = (kind: "split" | "banner" | "card") =>
  function Calm(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    const jobs = p.ctx.doc.sections.reduce((n, s) => n + (s.type === "experience" ? s.data.items.length : 0), 0)
    return (
      <div className={cx("ss-hero", `ss-hero--${kind}`, src && "ss-hero--photo")} style={nameVars(name)}>
        <div className="pf-wrap ss-hero__in">
          <div className="ss-words">
            <Name {...p} />
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
          {src ? <Photo src={src} alt={name} className="ss-photo" /> : null}
        </div>
        <Pulse beats={jobs} />
      </div>
    )
  }

/** Jobs on one shared time line; each opens for the detail. */
function Chart({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  const spans = section.data.items.map((e) => yearsOf(e.duration))
  const known = spans.filter((s): s is [number, number] => s !== null)
  const from = Math.min(...known.map((s) => s[0]))
  const to = Math.max(...known.map((s) => s[1]), from + 1)
  const drawn = known.length > 1
  const pct = (y: number) => ((y - from) / (to - from)) * 100
  const row = (e: ExperienceEntry, i: number) => {
    const at = (field: string) => ({ sectionId: section.id, field, index: i })
    const s = spans[i]
    const width = s ? Math.max(pct(s[1]) - pct(s[0]), 100 / (to - from) / 2) : 0
    const left = s ? Math.min(pct(s[0]), 100 - width) : 0
    return (
      <>
        <span className="ss-job__who">
          <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
          {has(e.company) || editing ? <T className="ss-job__co" path={at("company")} value={e.company} /> : null}
          <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
        </span>
        {drawn && s ? (
          <span className="ss-job__track" aria-hidden="true">
            <i style={{ "--x": `${left.toFixed(1)}%`, "--w": `${width.toFixed(1)}%` } as CSSProperties} data-ss-bar="" />
          </span>
        ) : null}
      </>
    )
  }
  return (
    <Block type="experience" className={cx("pf-exp ss-chart", drawn && "ss-chart--drawn")}>
      <ol>
        {section.data.items.map((e, i) => {
          const more = has(e.description) || (e.highlights ?? []).some(has)
          return (
            <li key={i} className="pf-item">
              <Fold className="ss-job" flat={editing || !more} open={i === 0} group={`jobs-${section.id}`} head={row(e, i)}>
                <Bullets ctx={ctx} sectionId={section.id} index={i} entry={e} />
              </Fold>
            </li>
          )
        })}
      </ol>
      {drawn ? (
        <p className="ss-axis" aria-hidden="true">
          <span>{from}</span>
          {to - from > 3 ? <span>{Math.round((from + to) / 2)}</span> : null}
          <span>{to}</span>
        </p>
      ) : null}
    </Block>
  )
}

/** A percentage fills a ring to its own value. Other figures stay figures: there is nothing to plot. */
function Vitals({ section, ctx }: VariantProps<"highlights">) {
  const { T, editing } = ctx
  return (
    <Block type="highlights" className="pf-hl">
      <dl className="ss-vitals" data-pf-items="">
        {section.data.items.map((h, i) => {
          if (!editing && !/\d/.test(h.value)) return null
          const pct = Number(h.value.trim().match(/^[+\-–]?(\d+(?:\.\d+)?)\s?%$/)?.[1])
          return (
            <div key={i} className="ss-vital" data-pf-item="">
              <T as="dt" path={{ sectionId: section.id, field: "label", index: i }} value={h.label} />
              <dd>
                {pct > 0 && pct <= 100 ? (
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <circle cx="20" cy="20" r="16" />
                    <circle cx="20" cy="20" r="16" pathLength="100" strokeDasharray={`${pct} 100`} data-ss-ring="" />
                  </svg>
                ) : null}
                <T path={{ sectionId: section.id, field: "value", index: i }} value={h.value} attrs={{ "data-pf-count": "" }} />
              </dd>
            </div>
          )
        })}
      </dl>
    </Block>
  )
}

function Slides({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="ss-slides">
      <Rail label="Projects">
        {section.data.items.map((p, i) => (
          <li key={i} className="pf-item pf-card" data-pf-item="">
            <Cover p={p} />
            <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
          </li>
        ))}
      </Rail>
    </Block>
  )
}

/** Tabs along the bottom edge, within reach of a thumb. */
function Tabs({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} place="low" />
      <header className="ss-tabs">
        <nav aria-label={`${name}, sections`}>
          <ul>
            <li>
              <a href="#pf-top" data-th-spy="">
                Top
              </a>
            </li>
            {items.map((it) => (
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

const R = ".pf[data-pf-theme=soft-signal]"

export const softSignal: PortfolioTheme = {
  Nav: Tabs,
  sections: {
    hero: { split: intro("split"), banner: intro("banner"), card: intro("card") },
    experience: { timeline: Chart },
    highlights: { figures: Vitals },
    projects: { cards: Slides },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:66rem!important}
${R} .pf-sec{background:none;padding-block:clamp(2.25rem,6cqi,4rem)}
${R} .pf-title{font-size:clamp(1.625rem,3.6cqi,2.25rem);margin-bottom:1.5rem}
${R} .pf-sec--hero{padding-block:clamp(2.5rem,7cqi,5rem) 0}
${R} .pf-hero__name{max-width:none;font-size:min(calc(150cqi / var(--pf-long)),5.75rem);line-height:1;letter-spacing:-.04em}
${R} .ss-hero__in{display:grid;gap:2rem;align-items:center}
${R} .ss-photo{position:relative;width:min(70%,20rem);margin-inline:auto}
${R} .ss-photo img{position:relative;width:100%;aspect-ratio:1;object-fit:cover;object-position:50% 22%;border-radius:50%}
${R} .ss-hero--split .ss-photo::before,${R} .ss-hero--split .ss-photo::after{content:"";position:absolute;inset:-9%;border-radius:50%;background:color-mix(in oklab,var(--de-primary) 13%,transparent)}
${R} .ss-hero--split .ss-photo::after{inset:-20%;z-index:-1}
${R} .ss-hero--banner .ss-photo{width:100%}
${R} .ss-hero--banner .ss-photo img{aspect-ratio:4/3;border-radius:1.75rem}
${R} .ss-hero--card.ss-hero--photo .ss-hero__in{width:calc(100% - 2*var(--de-pad-x));max-width:var(--de-max);padding:clamp(1.25rem,4cqi,3rem);background:var(--de-bg2);border-radius:2rem}
${R} .ss-hero--card .ss-photo{width:100%}
${R} .ss-hero--card .ss-photo img{aspect-ratio:4/5;border-radius:1.25rem}
@container pf (min-width:46rem){
  ${R} .ss-hero--photo .ss-hero__in{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);column-gap:clamp(2.5rem,7cqi,5.5rem)}
  ${R} .ss-hero--photo .pf-hero__name{font-size:min(calc(88cqi / var(--pf-long)),5.25rem)}
  ${R} .ss-hero--split .ss-photo{width:100%}
  ${R} .ss-hero--banner.ss-hero--photo .ss-hero__in{grid-template-columns:minmax(0,1fr)}
  ${R} .ss-hero--card.ss-hero--photo .pf-hero__name{font-size:min(calc(72cqi / var(--pf-long)),5rem)}
  ${R} .ss-hero--banner .ss-photo{order:-1}
  ${R} .ss-hero--banner .ss-photo img{aspect-ratio:5/2}
  ${R} .ss-hero--card.ss-hero--photo .ss-hero__in{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}
  ${R} .ss-hero--card .ss-photo{order:-1}
}
${R} .ss-pulse{display:block;width:100%;height:clamp(5rem,12cqi,9rem);margin-top:clamp(1.5rem,4cqi,2.5rem)}
${R} .ss-pulse path{fill:none;stroke:var(--de-primary);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
${R} .pf-btn,${R} .pf-social__link{border-radius:999px}
${R} .pf-social__link{border:0;background:var(--de-bg2)}

${R}[data-pf-card] .pf-sec .pf-card{border:0;border-radius:1.5rem;background:var(--de-bg2)}
${R} .ss-chart ol{display:grid;gap:.6rem}
${R} .ss-job{border-radius:1.25rem;background:var(--de-bg2)}
${R} .ss-job>.th-fold__head{padding:1rem 1.25rem;border-radius:1.25rem}
${R} .ss-job .pf-item__title{font-size:1.125rem}
${R} .ss-job__who{min-width:0}
${R} .ss-job__co{font-weight:500}
${R} .ss-job__track{grid-column:1/-1;grid-row:2;display:block;height:.8rem;margin-top:.5rem;border-radius:999px;background:color-mix(in oklab,var(--de-primary) 10%,transparent)}
${R} .ss-job__track i{display:block;width:var(--w);height:100%;margin-left:var(--x);border-radius:999px;background:var(--de-primary);opacity:.55;transform-origin:left;transition:opacity .3s}
${R} .th-fold[open] .ss-job__track i,${R} summary:hover .ss-job__track i{opacity:1}
${R} .ss-job .th-fold__body,${R} .ss-job>.pf-bullets,${R} .ss-job>.pf-desc{padding:0 1.25rem 1.25rem}
${R} .ss-job>.pf-bullets>li::before{left:1.25rem}
${R} .ss-axis{display:flex;justify-content:space-between;margin-top:.75rem;padding-inline:1.25rem 1.25rem;font-size:.875rem;color:var(--de-muted);font-variant-numeric:tabular-nums}
@container pf (min-width:48rem){
  ${R} .ss-chart--drawn .ss-job>.th-fold__head{grid-template-columns:minmax(0,19rem) minmax(0,1fr) 1.1rem;column-gap:1.5rem}
  ${R} .ss-chart--drawn .ss-job__track{grid-column:2;grid-row:1;margin:0;height:1.5rem}
  ${R} .ss-chart--drawn .th-fold__head>svg{grid-column:3}
  ${R} .ss-chart--drawn .ss-axis{padding-left:21.75rem;padding-right:3.85rem}
}
${R} .ss-vitals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:.75rem}
${R} .ss-vital{display:flex;flex-direction:column-reverse;justify-content:space-between;gap:1.5rem;padding:1.25rem;border-radius:1.5rem;background:var(--de-bg2)}
${R} .ss-vital dt{max-width:26ch;font-size:.9375rem;line-height:1.4;color:var(--de-muted)}
${R} .ss-vital dd{display:flex;align-items:center;gap:.75rem;min-height:4.5rem;font-family:var(--de-font-display);font-weight:var(--de-w-display);font-size:clamp(2.25rem,5cqi,3rem);line-height:1;letter-spacing:-.03em}
${R} .ss-vital svg{flex:none;width:4.5rem;height:4.5rem;rotate:-90deg}
${R} .ss-vital circle{fill:none;stroke:color-mix(in oklab,var(--de-accent) 25%,transparent);stroke-width:5}
${R} .ss-vital circle+circle{stroke:var(--de-accent);stroke-linecap:round}
${R} .ss-slides{max-width:none;padding-inline:max(var(--de-pad-x),calc((100cqi - var(--de-max))/2)) 0}
${R} .th-rail__track{--th-slide:min(84cqi,23rem)}
${R} .ss-slides .th-cover{aspect-ratio:16/10;margin:-.5rem -.5rem 1.1rem;border-radius:1.1rem}
${R} .pf-chip{padding:.55rem 1.1rem;border:0;background:var(--de-bg2);font-size:.9375rem}
${R} .pf-shot{border-radius:1.25rem}
${R} .pf-sec--contact{padding-bottom:8rem}
@container pf (max-width:47.99rem){
  ${R} .th-bar{--th-low-bg:var(--de-fg);color:var(--de-bg)}
  ${R} .th-drawer>nav{border:0;border-radius:2rem 0 0 2rem;background:var(--de-fg);color:var(--de-bg)}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){color:inherit;transform:none}
  ${R} .th-drawer nav a{padding-inline:1.1rem;margin-inline:-1.1rem;border-radius:999px;font-size:1.375rem}
  ${R} .th-drawer nav a[aria-current]{background:var(--de-bg);color:var(--de-fg)}
  ${R} .th-bar :focus-visible{outline-color:var(--de-bg)}
}
${R} .ss-tabs{position:sticky;top:calc(var(--pf-vh,100dvh) - 4.6rem);top:calc(var(--pf-vh,100dvh) - 4.6rem - env(safe-area-inset-bottom));z-index:30;display:flex;justify-content:center;height:0;pointer-events:none}
${R} .ss-tabs nav{max-width:calc(100cqi - 8rem);height:max-content;overflow-x:auto;scrollbar-width:none;border-radius:999px;background:color-mix(in srgb,var(--de-fg) 94%,transparent);box-shadow:0 1rem 2rem -1rem color-mix(in srgb,var(--de-fg) 60%,transparent);pointer-events:auto}
@container pf (max-width:47.99rem){${R} .ss-tabs nav{max-width:calc(100cqi - 1.5rem)}${R} .pf-float{bottom:4rem}}
${R} .ss-tabs ul{display:flex;width:max-content;padding:.3rem}
${R} .ss-tabs a{display:flex;align-items:center;min-height:2.75rem;padding-inline:1.1rem;border-radius:999px;color:var(--de-bg);font-size:.9375rem;font-weight:500;white-space:nowrap;transition:background-color .3s,color .2s}
${R} .ss-tabs a:hover{background:color-mix(in srgb,var(--de-bg) 16%,transparent)}
${R} .ss-tabs a[aria-current]{background:var(--de-bg);color:var(--de-fg)}
${R} .ss-tabs a:focus-visible{outline-color:var(--de-bg);outline-offset:-4px}
@media (prefers-reduced-motion:no-preference){
  ${R} .ss-hero--split .ss-photo::before{animation:ss-breathe 5s ease-in-out infinite alternate}
  ${R} .ss-hero--split .ss-photo::after{animation:ss-breathe 5s ease-in-out -1.2s infinite alternate}
}
@keyframes ss-breathe{from{transform:scale(.93)}to{transform:scale(1.05)}}
`,
}
