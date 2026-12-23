import type { CSSProperties } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import { Ctas, Name, Role, Socials, Tagline } from "@/components/portfolio/sections/hero"
import { Block, Bullets, cx, has, Meta, ProjectBody } from "@/components/portfolio/sections/primitives"
import type { VariantProps } from "@/components/portfolio/sections/types"

import { Cover, Fold, nameVars, PARTS_CSS, PhoneBar, Photo, SECTION_ICON } from "./parts"
import { yearsOf } from "./softSignal"
import type { PortfolioTheme } from "./types"

type Hero = VariantProps<"hero">

/** split: the photo beside the words. banner: the photo under the rain. card: a small avatar, everything centred. */
const boot = (kind: "split" | "banner" | "card") =>
  function Boot(p: Hero) {
    const { name, imageUrl } = p.section.data
    const src = imageUrl?.trim()
    return (
      <div className={cx("px-hero", `px-hero--${kind}`, src && "px-hero--photo")} style={nameVars(name)}>
        <div className="px-rain" aria-hidden="true">
          <canvas data-px-rain="" />
        </div>
        <div className="px-col px-hero__in">
          {src ? <Photo src={src} alt={name} className="px-photo" /> : null}
          <div className="px-words">
            <Name {...p} />
            <Role {...p} />
            <Tagline {...p} />
            <Ctas ctx={p.ctx} />
            <Socials ctx={p.ctx} />
          </div>
        </div>
      </div>
    )
  }

/** One square per year, lit for the years in each role. Roles without a year get no row of squares. */
function Years({ from, to, span }: { from: number; to: number; span: [number, number] }) {
  return (
    <span className="px-years" aria-hidden="true" data-px-years="">
      {Array.from({ length: to - from + 1 }, (_, i) => (
        <i key={i} className={from + i >= span[0] && from + i <= span[1] ? "is-on" : undefined} />
      ))}
    </span>
  )
}

function Log({ section, ctx }: VariantProps<"experience">) {
  const { T, editing } = ctx
  const spans = section.data.items.map((e) => yearsOf(e.duration))
  const known = spans.filter((s) => s !== null)
  const from = Math.min(...known.map((s) => s[0]))
  const to = Math.max(...known.map((s) => s[1]))
  return (
    <Block type="experience" className="pf-exp px-log">
      <ol data-pf-items="">
        {section.data.items.map((e, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          const more = has(e.description) || (e.highlights ?? []).some(has)
          const span = spans[i]
          return (
            <li key={i} className="pf-item" data-pf-item="">
              <Fold
                className="px-fold"
                flat={editing || !more}
                open={i === 0}
                head={
                  <span className="px-fold__who">
                    <T as="h3" className="pf-item__title" path={at("role")} value={e.role} />
                    {has(e.company) || editing ? <T className="px-co" path={at("company")} value={e.company} /> : null}
                    <Meta ctx={ctx} parts={[[at("duration"), e.duration], [at("location"), e.location]]} />
                    {span && to - from < 45 ? <Years from={from} to={to} span={span} /> : null}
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

function Windows({ section, ctx }: VariantProps<"projects">) {
  return (
    <Block type="projects" className="px-work">
      <ul data-pf-items="">
        {section.data.items.map((p, i) => (
          <li key={i} className={cx("pf-item px-job", !has(p.imageUrl) && "px-job--text")} data-pf-item="">
            <Cover p={p} />
            <div className="px-job__words">
              <ProjectBody ctx={ctx} sectionId={section.id} index={i} p={p} media={false} />
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}

/** Certificates as books on a shelf. Pulling one out shows who gave it and when. */
function Shelf({ section, ctx }: VariantProps<"certifications">) {
  const { T } = ctx
  return (
    <Block type="certifications" className="px-certs">
      <ul className="px-shelf">
        {section.data.items.map((c, i) => {
          const at = (field: string) => ({ sectionId: section.id, field, index: i })
          return (
            <li key={i} className="pf-item px-spine" style={{ "--tall": `${12.5 + ((i * 7) % 5) * 0.7}rem` } as CSSProperties}>
              <T as="h3" path={at("name")} value={c.name} />
              <Meta ctx={ctx} parts={[[at("issuer"), c.issuer], [at("year"), c.year]]} />
            </li>
          )
        })}
      </ul>
    </Block>
  )
}

function Keys({ items, name }: { items: NavItem[]; name: string }) {
  return (
    <>
      <PhoneBar items={items} name={name} icons={SECTION_ICON} />
      <header className="px-keys">
        <nav aria-label={`${name}, sections`}>
          <ul>
            {[{ href: "#pf-top", label: "Top", type: "hero" as const }, ...items].map((it) => (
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

const R = ".pf[data-pf-theme=pixel-dust]"

export const pixelDust: PortfolioTheme = {
  Nav: Keys,
  sections: {
    hero: { split: boot("split"), banner: boot("banner"), card: boot("card") },
    experience: { timeline: Log },
    projects: { cards: Windows },
    certifications: { grid: Shelf },
  },
  css:
    PARTS_CSS +
    String.raw`
${R}{--de-max:52rem!important;--px-line:color-mix(in srgb,var(--de-fg) 16%,transparent);--px-step:steps(4)}
${R} .pf-shell{max-width:56rem;margin-inline:auto;border-inline:1px dashed var(--px-line)}
${R} .pf-sec{background:none}
${R} .pf-sec+.pf-sec{border-top:1px dashed var(--px-line)!important}
${R} .pf-block{display:block!important}
${R} .pf-title{position:static!important;display:inline-block;margin-bottom:1.75rem!important;padding:.35rem .8rem;font-size:clamp(1.5rem,3.6cqi,2rem)!important;letter-spacing:0;background:linear-gradient(var(--de-primary),var(--de-primary)) 0 0/.8rem 2px,linear-gradient(var(--de-primary),var(--de-primary)) 0 0/2px .8rem,linear-gradient(var(--de-primary),var(--de-primary)) 100% 100%/.8rem 2px,linear-gradient(var(--de-primary),var(--de-primary)) 100% 100%/2px .8rem;background-repeat:no-repeat}
${R} .pf-sec--hero{padding-block:0 clamp(2rem,5cqi,3.5rem)}
${R} .px-hero{position:relative}
${R} .px-rain{height:clamp(9rem,24cqi,13rem);color:var(--de-primary);background:repeating-linear-gradient(90deg,var(--de-bg) 0 1.5px,transparent 1.5px 11px),repeating-linear-gradient(var(--de-bg) 0 1.5px,transparent 1.5px 11px),linear-gradient(currentColor,transparent 80%)}
${R} .px-rain.is-live{background:none}
${R} .px-rain canvas{display:block;width:100%;height:100%;color:inherit}
${R} .px-col{padding-inline:var(--de-pad-x)}
${R} .px-hero__in{display:grid;gap:1.75rem;margin-top:1.5rem}
${R} .px-words{container-type:inline-size;width:100%}
${R} .pf-hero__name{max-width:none;font-size:min(calc(150cqi / var(--pf-long)),5.25rem);line-height:.95;letter-spacing:-.01em}
${R} .pf-hero__role{margin-top:.9rem;font-size:1.1875rem;color:var(--de-fg)}
${R} .pf-hero__tagline{margin-top:.5rem;max-width:52ch;color:var(--de-muted)}
${R} .px-photo{position:relative;overflow:hidden;background:var(--de-bg2);border:1px solid var(--de-fg)}
${R} .px-photo img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
${R} .px-blocks{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;background:var(--de-bg2)}
${R} .px-hero--split .px-photo{width:min(15rem,60cqi);aspect-ratio:4/5}
${R} .px-hero--card .px-photo{width:7.5rem;aspect-ratio:1;margin:-5.5rem auto 0}
${R} .px-hero--card .px-hero__in{text-align:center;justify-items:center}
${R} .px-hero--card :is(.pf-ctas,.pf-social){justify-content:center}
${R} .px-hero--card .pf-hero__tagline{margin-inline:auto}
${R} .px-hero--banner .px-photo{aspect-ratio:16/8;margin-top:-5rem}
@container pf (min-width:44rem){${R} .px-hero--split.px-hero--photo .px-hero__in{grid-template-columns:15rem minmax(0,1fr);align-items:end}${R} .px-hero--split .px-photo{width:100%;margin-top:-5rem}}
${R} .pf-btn,${R} .pf-social__link,${R} .pf-chip,${R} .pf-shot,${R} .pf-shots li{border-radius:0}
${R} .pf-btn{font-family:var(--de-font-mono);font-size:.875rem;font-weight:500;clip-path:polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))}
${R} .pf-btn:focus-visible{clip-path:none}
${R} .pf-btn--quiet{background:var(--de-bg2);border-color:var(--de-bg2)}
${R} .pf-btn--quiet:hover{background:var(--de-fg);border-color:var(--de-fg);color:var(--de-bg)}
${R} .pf-roll>span{transition-timing-function:var(--px-step)}
${R} .pf-social{gap:0}
${R} .pf-social__link{margin:0 -1px -1px 0;border-color:var(--px-line)}
${R} .pf-social__link:hover{background:var(--de-primary);color:var(--de-on-primary)}
@container pf (max-width:47.99rem){
  ${R} .th-bar{border-bottom:1px dashed var(--px-line);padding-right:0}
  ${R} .th-drawer>summary{min-height:3.75rem;font-family:var(--de-font-mono)}
  ${R} .th-drawer:not([open])>summary{border-left:1px dashed var(--px-line)}
  ${R} .th-drawer>nav{padding-inline:0;background:var(--de-bg);border-left:1px dashed var(--px-line)}
  ${R} .th-drawer nav li{border-bottom:1px dashed var(--px-line)}
  ${R} .th-drawer nav a{min-height:3.25rem;padding-inline:1.25rem;font-family:var(--de-font-mono);font-size:1.0625rem;font-weight:400}
  ${R} .th-drawer nav a:is(:hover,[aria-current]){transform:none}
  ${R} .th-drawer nav a[aria-current]{background:var(--de-primary);color:var(--de-on-primary)}
}
${R} .px-keys{position:sticky;top:0;z-index:30;border-bottom:1px dashed var(--px-line);background:var(--de-bg)}
${R} .px-keys nav{overflow-x:auto;scrollbar-width:none}
${R} .px-keys ul{display:flex;width:max-content}
${R} .px-keys a{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;padding-inline:.9rem;border-right:1px dashed var(--px-line);font-family:var(--de-font-mono);font-size:.8125rem;color:var(--de-muted);white-space:nowrap}
${R} .px-keys a:focus-visible{outline-offset:-3px}
${R} .px-keys a:hover{color:var(--de-fg);background:var(--de-bg2)}
${R} .px-keys a[aria-current]{background:var(--de-primary);color:var(--de-on-primary)}
${R} .px-keys svg{width:1.05rem;height:1.05rem;fill:none;stroke:currentColor;stroke-width:1.8;stroke-dasharray:1}
@media (prefers-reduced-motion:no-preference){${R} .px-keys a:is(:hover,[aria-current]) svg{animation:px-draw .6s var(--px-step)}}
@keyframes px-draw{from{stroke-dashoffset:1}}
${R} .px-log ol>li{border-top:1px dashed var(--px-line)}
${R} .px-log ol>li:last-child{border-bottom:1px dashed var(--px-line)}
${R} .px-fold>.th-fold__head{padding-block:1.1rem}
${R} .px-fold__who{display:grid;gap:.15rem}
${R} .px-log .pf-item__title{font-size:1.1875rem}
${R} .px-co{color:var(--de-muted)}
${R} .px-years{display:flex;flex-wrap:wrap;gap:3px;margin-top:.6rem}
${R} .px-years i{width:.8rem;height:.8rem;background:var(--de-bg2);box-shadow:inset 0 0 0 1px var(--px-line)}
${R} .px-years i.is-on{background:var(--de-primary);box-shadow:none}
${R} .px-fold .th-fold__body{padding-bottom:1.4rem}
${R} .px-work ul:not(.pf-shots){display:grid;gap:1rem}
@container pf (min-width:40rem){${R} .px-work ul:not(.pf-shots):has(>li:nth-child(2)){grid-template-columns:repeat(2,minmax(0,1fr))}}
${R} .px-job{display:flex;flex-direction:column;border:1px solid var(--px-line);background:var(--de-bg);transition:transform .25s var(--px-step),box-shadow .25s var(--px-step)}
${R} .px-job:hover{transform:translate(-6px,-6px);box-shadow:6px 6px 0 var(--de-primary)}
${R} .px-job .th-cover{aspect-ratio:16/10;border-radius:0}
${R} .px-job__words{padding:1.15rem}
${R} .px-job--text{justify-content:flex-end;min-height:14rem;background:radial-gradient(var(--px-line) 1.2px,transparent 1.6px) 0 0/11px 11px}
${R} .px-job--text .px-job__words{margin-top:auto;background:var(--de-bg)}
${R} .px-job .pf-item__title{font-family:var(--de-font-display);font-weight:var(--de-w-heading);font-size:1.5rem;line-height:1.1}
${R} .px-shelf{display:flex;align-items:flex-end;gap:3px;overflow-x:auto;padding-top:1.5rem;border-bottom:.6rem solid var(--de-fg);scrollbar-width:none}
${R} .px-spine{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:1rem;writing-mode:vertical-rl;height:var(--tall);max-width:9rem;padding:.9rem .7rem;background:var(--de-primary);color:var(--de-on-primary);transition:translate .35s var(--px-step)}
${R} .px-spine:nth-child(3n+2){background:var(--de-accent);color:var(--de-fg)}
${R} .px-spine:nth-child(3n){background:var(--de-fg);color:var(--de-bg)}
${R} .px-spine:hover{translate:0 -1rem}
${R} .px-spine h3{font-size:.9375rem;font-weight:600;line-height:1.2;max-height:100%}
${R} .px-spine .pf-meta{color:inherit;font-size:.75rem;line-height:1.3}
${R} .pf-fig__value{color:var(--de-primary);font-size:clamp(2.25rem,6cqi,3.25rem)}
${R} .pf-chip{border:1px dashed var(--px-line);font-family:var(--de-font-mono);font-size:.8125rem}
${R} .pf-contact__headline{font-size:clamp(2.5rem,9cqi,5rem);letter-spacing:-.01em}
${R} .pf-contact__rows>div{border-top-style:dashed;border-color:var(--px-line)}
`,
}
