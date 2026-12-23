"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowUp, Download, ExternalLink } from "lucide-react"
import { toast } from "sonner"

import { CopyLink } from "@/app/(dashboard)/dashboard/CopyLink"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog"
import { openUpgrade } from "@/features/billing/useUpgrade"
import { LINKS_EDITOR, SAMPLE } from "@/features/links/content"
import { countryName, linkTip, PERIODS, sourceName, type LinkPageSummary, type PeriodDays } from "@/features/links/stats"
import { BrandIcon } from "@/features/tools/BrandIcon"
import { FIELD_TINTS, guessTitle, pagePath, platformName, THEMES, upgradeDraft, visibleLinks, type LinkPage } from "@/features/tools/linkPage"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { useSaved } from "@/features/tools/useSaved"
import { ROUTES } from "@/lib/constants/routes"

export type DashboardLinks = {
  handle: string
  /** '' for the main page, else the last part of /@name/<slug>. */
  slug: string
  /** As visitors see it: a Pro look without Pro is already swapped for its free one. */
  page: LinkPage
  avatarUrl: string | null
  published: boolean
  updatedAt: string
  credit: boolean
  /** One per period the plan includes. */
  stats: LinkPageSummary[]
}

const editorFor = (slug: string) => `${LINKS_EDITOR}${slug ? `?page=${slug}` : ""}`

const TOOLS: { id: "stats" | "preview"; label: string; sub: string; icon: MotionIconName }[] = [
  { id: "stats", label: "Visits & clicks", sub: "What people open, where from", icon: "chart" },
  { id: "preview", label: "Preview", sub: "Your page on a phone", icon: "phone" },
]

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone: "UTC" })
const day = (iso: string) => dateFormat.format(new Date(iso))
const count = (n: number, one: string) => `${n.toLocaleString("en")} ${n === 1 ? one : `${one}s`}`

/** The page's own ground and text colour, for its card. */
function groundOf(page: LinkPage) {
  const { bg, ink } = page.theme === "field" && page.tint ? FIELD_TINTS[page.tint] : THEMES[page.theme]
  return { background: bg, color: ink }
}

function Phone({ page, handle, avatarUrl, credit }: { page: LinkPage; handle?: string; avatarUrl?: string | null; credit: boolean }) {
  return (
    <div className="dsh-frame lnk-phone" data-device="phone" inert>
      <LinkPageView preview page={page} handle={handle} avatarUrl={avatarUrl} credit={credit} />
    </div>
  )
}

/** No saved page yet. A draft made before logging in lives in this browser, so it is offered instead of a blank start. */
function FirstLinks() {
  const [raw] = useSaved<LinkPage | null>("bio_page", null)
  const draft = raw && Array.isArray(raw.links) && (raw.name || raw.links.length) ? upgradeDraft(raw) : null
  return (
    <section className="dash-first lnk-first">
      <div className="relative z-10">
        <h2 className="dash-title">{draft ? "Your draft is waiting" : "One link for everything"}</h2>
        <p className="mt-4 max-w-[34ch] text-lg">
          {draft
            ? `${draft.name || "Your page"}, with ${count(draft.links.length, "link")}. It is saved in this browser only. Publish it and it shows up here with its visits and clicks.`
            : "Put your site, resume and profiles on one page, then use that link in every bio. You see here what people open."}
        </p>
        <Link href={draft ? `${LINKS_EDITOR}#lb-publish` : LINKS_EDITOR} className="dsh-new mt-8" data-mi>
          <MotionIcon name={draft ? "arrow" : "plus"} className="size-[1.125rem]" />
          {draft ? "Finish and publish" : "Make my link page"}
        </Link>
      </div>
      <div className="lnk-first-phone">
        <Phone page={draft ?? { ...SAMPLE, theme: "paper" }} credit={false} />
        {draft ? null : <p className="lnk-first-note">Sample page</p>}
      </div>
    </section>
  )
}

/** Visits per day (or week). One series, so the title names it and there is no legend; values are on hover and in the table. */
function VisitBars({ s }: { s: LinkPageSummary }) {
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(1, ...s.bars.map((b) => b.visits))
  const week = s.days === 364
  const name = (b: LinkPageSummary["bars"][number]) => (week ? `Week of ${day(b.from)}` : day(b.from))
  const hit = at === null ? null : s.bars[at]
  return (
    <figure className="lnk-chart">
      <figcaption>
        <b>{week ? "Visits per week" : "Visits per day"}</b>
        <span>{hit ? `${name(hit)}: ${count(hit.visits, "visit")}, ${count(hit.clicks, "click")}` : `Most in one ${week ? "week" : "day"}: ${max === 1 && !s.visits ? 0 : max.toLocaleString("en")}`}</span>
      </figcaption>
      <div className="lnk-bars" data-dense={s.bars.length > 30 || undefined} onPointerLeave={() => setAt(null)} aria-hidden>
        {s.bars.map((b, i) => (
          <span key={b.from} data-on={at === i || undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
            <i style={{ height: b.visits ? `${Math.max(4, (b.visits / max) * 100)}%` : "2px" }} data-zero={!b.visits || undefined} />
          </span>
        ))}
      </div>
      <div className="lnk-axis" aria-hidden>
        <span>{day(s.bars[0]!.from)}</span>
        <span>{week ? "This week" : "Today"}</span>
      </div>
      <details className="lnk-table">
        <summary>Show as a table</summary>
        <div>
          <table>
            <thead>
              <tr>
                <th scope="col">{week ? "Week of" : "Day"}</th>
                <th scope="col">Visits</th>
                <th scope="col">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {s.bars.map((b) => (
                <tr key={b.from}>
                  <th scope="row">{day(b.from)}</th>
                  <td>{b.visits}</td>
                  <td>{b.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}

/** A number and what it means. The change is against the same number of days just before. */
function Fact({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <b>{value}</b>
        {note ? <span>{note}</span> : null}
      </dd>
    </div>
  )
}

function change(s: LinkPageSummary): string | undefined {
  if (s.before === null) return undefined
  const diff = Math.round(((s.visits - s.before) / s.before) * 100)
  return diff ? `${diff > 0 ? "Up" : "Down"} ${Math.abs(diff)}% on the ${s.days} days before` : `Same as the ${s.days} days before`
}

/** Clicks per link in page order, so the order itself can be judged, then where visitors came from. */
function Detail({ page, slug, s }: { page: LinkPage; slug: string; s: LinkPageSummary }) {
  const d = s.detail!
  const { buttons, icons } = visibleLinks(page)
  const links = [...buttons, ...icons]
  const most = Math.max(1, ...links.map((l) => d.perLink[l.id] ?? 0))
  const tip = linkTip(buttons.map((l) => l.id), d.perLink)
  // Clicks that still count in the total but have no row in the page's own order: switched off, or removed.
  const hidden = page.links.filter((l) => d.perLink[l.id] && !links.some((x) => x.id === l.id))
  const removed = Object.entries(d.perLink).reduce((n, [id, hits]) => n + (page.links.some((l) => l.id === id) ? 0 : hits), 0)
  const top = d.countries.slice(0, 8)
  const rest = d.countries.slice(8).reduce((n, c) => n + c.visits, 0)
  const mostFrom = Math.max(1, rest, ...top.map((c) => c.visits))
  const tipTitle = tip && links.find((l) => l.id === tip.id)!.title
  return (
    <>
      {tip ? (
        <p className="lnk-tip">
          <ArrowUp aria-hidden data-kind={tip.kind} />
          <span>
            {tip.kind === "move-up" ? (
              <>
                <b>{tipTitle}</b> gets the most clicks but is not first. Move it to the top.
              </>
            ) : (
              <>
                Nobody opened <b>{tipTitle}</b> in this time. Give it a clearer title, or take it off.
              </>
            )}{" "}
            <Link href={editorFor(slug)}>Edit links</Link>
          </span>
        </p>
      ) : null}
      <div className="lnk-lists">
        <section aria-labelledby="lnk-l-h">
          <h4 id="lnk-l-h">Clicks for each link</h4>
          <ol className="lnk-rows">
            {links.map((l) => {
              const n = d.perLink[l.id] ?? 0
              return (
                <li key={l.id} style={{ "--w": `${(n / most) * 100}%` } as React.CSSProperties}>
                  <span className="truncate">{l.title}</span>
                  <b>{n.toLocaleString("en")}</b>
                </li>
              )
            })}
            {hidden.map((l) => (
              <li key={l.id} style={{ "--w": "0%" } as React.CSSProperties}>
                <span className="truncate">{l.title || guessTitle(l.url)} (switched off)</span>
                <b>{d.perLink[l.id]!.toLocaleString("en")}</b>
              </li>
            ))}
            {removed ? (
              <li style={{ "--w": "0%" } as React.CSSProperties}>
                <span className="truncate">Links you removed or pointed elsewhere</span>
                <b>{removed.toLocaleString("en")}</b>
              </li>
            ) : null}
          </ol>
          {links.length ? null : <p>No links on the page yet.</p>}
        </section>
        <section aria-labelledby="lnk-s-h">
          <h4 id="lnk-s-h">Where visitors came from</h4>
          {d.sources.length ? (
            <table className="lnk-from">
              <thead>
                <tr>
                  <th scope="col">From</th>
                  <th scope="col">Visits</th>
                  <th scope="col">Opened a link</th>
                </tr>
              </thead>
              <tbody>
                {d.sources.map((f) => {
                  const brand = sourceName(f.id) ? undefined : platformName(f.id)
                  return (
                    <tr key={f.id}>
                      <th scope="row">
                        {brand ? <BrandIcon name={f.id} /> : null}
                        {brand ?? sourceName(f.id) ?? f.id}
                      </th>
                      <td>{f.visits.toLocaleString("en")}</td>
                      <td>{f.rate}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <p>Shows once the next visitor arrives. Older visits were counted without it.</p>
          )}
          {d.phone === null ? null : (
            <p>
              {d.phone}% on a phone, {100 - d.phone}% on a computer.
            </p>
          )}
        </section>
        {top.length ? (
          <section aria-labelledby="lnk-c-h">
            <h4 id="lnk-c-h">Visits by country</h4>
            <ol className="lnk-rows">
              {top.map((c) => (
                <li key={c.code} style={{ "--w": `${(c.visits / mostFrom) * 100}%` } as React.CSSProperties}>
                  <span className="truncate">{countryName(c.code)}</span>
                  <b>{c.visits.toLocaleString("en")}</b>
                </li>
              ))}
              {rest ? (
                <li style={{ "--w": `${(rest / mostFrom) * 100}%` } as React.CSSProperties}>
                  <span className="truncate">Everywhere else</span>
                  <b>{rest.toLocaleString("en")}</b>
                </li>
              ) : null}
            </ol>
          </section>
        ) : null}
      </div>
    </>
  )
}

function Stats({ links, url }: { links: DashboardLinks; url: string }) {
  const [days, setDays] = useState<PeriodDays>(28)
  const s = links.stats.find((x) => x.days === days) ?? links.stats[0]!
  const paid = s.detail !== null
  return (
    <div className="sx-panel">
      <div className="lnk-head">
        <h3 className="sx-panel-h">Visits &amp; clicks</h3>
        <div role="radiogroup" aria-label="Period" className="dash-seg">
          {PERIODS.filter((p) => links.stats.some((x) => x.days === p.days)).map((p) => (
            <button key={p.days} type="button" role="radio" aria-checked={days === p.days} onClick={() => setDays(p.days)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <dl className="lnk-facts">
        <Fact value={s.visits.toLocaleString("en")} label="Visits" note={change(s)} />
        <Fact value={s.clicks.toLocaleString("en")} label="Clicks on links" />
        <Fact value={s.rate === null ? "–" : `${s.rate}%`} label="Click rate" note={s.rate === null ? "Counted from your next visit" : "of visitors open a link"} />
      </dl>
      {s.visits || s.clicks ? (
        <VisitBars key={days} s={s} />
      ) : (
        <div className="lnk-none">
          <p>
            <b>No visits in this time.</b> Put your link in the bio people already read: Instagram, LinkedIn or your email signature. Your own visits are not counted.
          </p>
          {links.published ? <CopyLink url={url} /> : null}
        </div>
      )}
      {paid ? (
        <>
          <Detail page={links.page} slug={links.slug} s={s} />
          <a href={`/api/link-page/stats${links.slug ? `?page=${links.slug}` : ""}`} download className="sx-btn justify-self-start">
            <Download aria-hidden />
            Download a year as CSV
          </a>
        </>
      ) : (
        <div className="lnk-none">
          <p>
            <b>Which link, and from where?</b> Starter shows clicks for each link, which app visitors came from and how many of them open something, for a full year. You can download it all as CSV.
          </p>
          <Link href={`${ROUTES.billing}?buy=starter`} className="sx-btn">
            Get Starter
          </Link>
        </div>
      )}
      <details className="lnk-table">
        <summary>How these are counted</summary>
        <p>
          A visitor is one browser. Their visit counts once in 24 hours and each link they open counts once an hour, so refreshing or tapping twice adds nothing. Your own visits, bots and requests from scripts are left out. If you point a link somewhere else, its count starts again from zero.
        </p>
      </details>
    </div>
  )
}

/** The Links folder: one link page at a time, laid out like a site, with its card and tools beside its stats. */
export function LinksFolder({ pages, limit, origin }: { pages: DashboardLinks[]; limit: number; origin: string }) {
  const router = useRouter()
  const [chosen, setChosen] = useState("")
  const [asking, setAsking] = useState(false)
  const [tool, setTool] = useState<"stats" | "preview">("stats")
  const links = pages.find((p) => p.slug === chosen) ?? pages[0]
  if (!links) return <div className="sx"><FirstLinks /></div>
  const { page, handle, slug, published } = links
  const edit = editorFor(slug)
  const path = pagePath(handle, slug)
  const url = `${origin}${path}`
  const { buttons, icons } = visibleLinks(page)
  const shown = buttons.length + icons.length
  const full = pages.filter((p) => p.slug).length >= limit - 1

  async function remove() {
    setAsking(false)
    const res = await fetch(`/api/link-page?page=${slug}`, { method: "DELETE" }).catch(() => null)
    if (!res?.ok) return toast.error("The page was not deleted. Try again.")
    // Its draft in this browser would otherwise bring the page back at the next visit to the Studio.
    try {
      localStorage.removeItem(`dossier_tool_bio_page_${slug}`)
      localStorage.removeItem(`dossier_tool_bio_page_${slug}_base`)
    } catch {
      /* storage blocked: there is no draft to clear */
    }
    toast.success("Page deleted.")
    setChosen("")
    router.refresh()
  }

  return (
    <div className="sx">
      {pages.length > 1 ? (
        <div role="radiogroup" aria-label="Link page" className="dash-seg lnk-pages">
          {pages.map((p) => (
            <button key={p.slug} type="button" role="radio" aria-checked={p === links} onClick={() => setChosen(p.slug)}>
              {p.slug ? `/${p.slug}` : "Main page"}
            </button>
          ))}
        </div>
      ) : null}
      <div className="sx-bar">
        <p className="sx-count">
          {count(shown, "link")} on the page{page.links.length > shown ? `, ${page.links.length - shown} hidden` : ""}
        </p>
        {full ? (
          <button type="button" className="sx-btn ml-auto" onClick={() => openUpgrade("link_page_limit")}>
            New page
          </button>
        ) : (
          <Link href={`${LINKS_EDITOR}#new-page`} className="sx-btn ml-auto">
            New page
          </Link>
        )}
        <Link href={edit} className="dsh-new" data-mi>
          <MotionIcon name="plus" className="size-[1.125rem]" />
          Add a link
        </Link>
      </div>
      <div className="sx-stage">
        <aside className="sx-side" aria-label="Your link page: address and tools">
          <div className="sx-id" style={{ ...groundOf(page), boxShadow: "inset 0 0 0 1px rgb(11 11 12 / 0.1)" }}>
            <h2 className="sx-name">{page.name || `@${handle}`}</h2>
            {page.bio ? <p className="sx-job">{page.bio}</p> : null}
            <p className="sx-url">
              {published ? <span className="dsh-live" aria-hidden /> : null}
              <span className="sr-only">{published ? "Live at " : "Offline: "}</span>
              <span className="truncate">{published ? url.replace(/^https?:\/\//, "") : "Offline"}</span>
            </p>
          </div>
          <div className="sx-acts">
            <Link href={published ? edit : `${edit}#lb-publish`} className="sx-btn sx-btn-ink" data-mi>
              <MotionIcon name="pen" />
              {published ? "Edit page" : "Edit and publish"}
            </Link>
            {published ? (
              <>
                <CopyLink url={url} />
                <a href={path} target="_blank" rel="noopener noreferrer" className="sx-btn sx-btn-icon" aria-label="Open the page in a new tab">
                  <ExternalLink aria-hidden />
                </a>
              </>
            ) : null}
          </div>
          <ul className="sx-tools">
            {TOOLS.map((t) => (
              <li key={t.id}>
                <button type="button" className="sx-tool" aria-pressed={tool === t.id} aria-controls="lnk-view" onClick={() => {
                    setTool(t.id)
                    // Stacked layout: the view is below the card, so bring it up.
                    if (matchMedia("(max-width: 63.99rem)").matches) requestAnimationFrame(() => document.getElementById("lnk-view")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }))
                  }} data-mi>
                  <span className="sx-tool-icon" aria-hidden>
                    <MotionIcon name={t.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b>{t.label}</b>
                    <span>{t.sub}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="sx-meta">Updated {day(links.updatedAt)}. Days follow UTC time.</p>
          {slug ? (
            <button type="button" className="lnk-del" onClick={() => setAsking(true)}>
              Delete this page
            </button>
          ) : null}
          <ConfirmDialog
            open={asking}
            onOpenChange={setAsking}
            title={`Delete ${path}?`}
            body="The page goes offline and its visit and click counts are erased. This cannot be undone."
            confirmLabel="Delete page"
            onConfirm={() => void remove()}
          />
        </aside>
        <section id="lnk-view" className="sx-view" aria-label={TOOLS.find((t) => t.id === tool)!.label}>
          {tool === "stats" ? <Stats key={slug} links={links} url={url} /> : <div className="sx-screen"><Phone page={page} handle={handle} avatarUrl={links.avatarUrl} credit={links.credit} /></div>}
        </section>
      </div>
    </div>
  )
}
