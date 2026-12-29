"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Lock } from "lucide-react"

import { MotionIcon } from "@/components/marketing/MotionIcon"

import { busiest, countryName, PERIODS, sourceName, story, type LinkPageSummary, type Peek, type PeriodDays } from "@/features/links/stats"
import { BrandIcon } from "@/features/tools/BrandIcon"
import { platformName } from "@/features/tools/linkPage"
import { track } from "@/lib/analytics/track"
import { ROUTES } from "@/lib/constants/routes"

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone: "UTC" })
export const day = (iso: string) => dateFormat.format(new Date(iso))
export const count = (n: number, one: string) => `${n.toLocaleString("en")} ${n === 1 ? one : `${one}s`}`
const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`
const fromName = (id: string) => sourceName(id) ?? platformName(id) ?? id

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

/** When visits land, in the reader's own time zone, with the busiest three hours marked. Quiet until 20 visits. */
function Hours({ hours }: { hours: number[] }) {
  const [at, setAt] = useState<number | null>(null)
  const b = busiest(hours, -new Date().getTimezoneOffset())
  if (!b) return null
  const max = Math.max(...b.local)
  const peak = (h: number) => (h - b.from + 24) % 24 < 3
  return (
    <section aria-labelledby="lnk-h-h" className="lnk-wide">
      <h4 id="lnk-h-h">When people visit</h4>
      <p className="lnk-say">
        Busiest from {hour(b.from)} to {hour(b.to)}, your time. Post your link a little before that.
      </p>
      <div className="lnk-bars lnk-hours" onPointerLeave={() => setAt(null)} role="img" aria-label={`Visits by hour, your time: ${b.local.map((n, h) => `${hour(h)} ${n}`).join(", ")}`}>
        {b.local.map((n, h) => (
          <span key={h} data-on={at === h || undefined} onPointerEnter={() => setAt(h)} onPointerDown={() => setAt(h)}>
            <i style={{ height: n ? `${Math.max(6, (n / max) * 100)}%` : "2px" }} data-zero={!n || undefined} data-soft={!peak(h) || undefined} />
          </span>
        ))}
      </div>
      <div className="lnk-axis" aria-hidden>
        <span>12 am</span>
        <span>{at === null ? "12 pm" : `${hour(at)}: ${count(b.local[at]!, "visit")}`}</span>
        <span>11 pm</span>
      </div>
    </section>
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

export type OpenedRow = { id: string; title: string; hits: number; icon?: string }

/** Rows with a bar behind each: the longest is the most. `share` adds each row's part of the whole. */
function Rows({ rows, share }: { rows: OpenedRow[]; share?: number }) {
  const most = Math.max(1, ...rows.map((r) => r.hits))
  return (
    <ol className="lnk-rows">
      {rows.map((r) => (
        <li key={r.id} style={{ "--w": `${(r.hits / most) * 100}%` } as React.CSSProperties}>
          <span className="truncate">
            {r.icon ? <BrandIcon name={r.icon} /> : null}
            {r.title}
          </span>
          <b>
            {r.hits.toLocaleString("en")}
            {share ? <span>{Math.round((r.hits / share) * 100)}%</span> : null}
          </b>
        </li>
      ))}
    </ol>
  )
}

function Countries({ list, visits }: { list: { code: string; visits: number }[]; visits: number }) {
  const known = list.reduce((n, c) => n + c.visits, 0)
  const rest = list.slice(8).reduce((n, c) => n + c.visits, 0)
  return (
    <section aria-labelledby="lnk-c-h">
      <h4 id="lnk-c-h">Countries</h4>
      {known ? (
        <>
          <Rows share={known} rows={[...list.slice(0, 8).map((c) => ({ id: c.code, title: countryName(c.code), hits: c.visits })), ...(rest ? [{ id: "rest", title: "Everywhere else", hits: rest }] : [])]} />
          {known < visits ? <p>Known for {known.toLocaleString("en")} of {count(visits, "visit")}. Visits from before countries were counted have none.</p> : null}
        </>
      ) : (
        <p>Shows once the next visitor arrives. Earlier visits were counted without a country.</p>
      )}
    </section>
  )
}

/** One list on Free: its first rows, then a closed row for each of the next few. The closed ones hold no data at all. */
function PeekList({ title, rows, more, one, many }: { title: string; rows: OpenedRow[]; more: number; one: string; many: string }) {
  if (!rows.length) return null
  return (
    <section>
      <h4>{title}</h4>
      <Rows rows={rows} />
      {more ? (
        <>
          <ul className="lnk-shut" aria-hidden>
            {Array.from({ length: Math.min(more, 3) }, (_, i) => (
              <li key={i}>
                <Lock />
                <i />
                <i />
              </li>
            ))}
          </ul>
          <p>
            {more} more {more === 1 ? one : many}
          </p>
        </>
      ) : null}
    </section>
  )
}

/** The Free view of the lists: a true taste of each, and one way to open the rest. */
function PeekLists({ peek, openedTitle, nameOf }: { peek: NonNullable<LinkPageSummary["peek"]>; openedTitle: string; nameOf: (key: string) => string | null }) {
  const row = (name: (id: string) => string, icon?: boolean) => (r: Peek["rows"][number]): OpenedRow => ({ ...r, title: name(r.id), icon: icon && platformName(r.id) ? r.id : undefined })
  const lists = [peek.countries, peek.sources, peek.links]
  const hidden = lists.reduce((n, l) => n + l.more, 0)
  const all = hidden + lists.reduce((n, l) => n + l.rows.length, 0)
  return (
    <>
      {all ? (
        <div className="lnk-lists">
          <PeekList title="Countries" rows={peek.countries.rows.map(row(countryName))} more={peek.countries.more} one="country" many="countries" />
          <PeekList title="Where visitors came from" rows={peek.sources.rows.map(row(fromName, true))} more={peek.sources.more} one="place" many="places" />
          <PeekList title={openedTitle} rows={peek.links.rows.map(row((id) => nameOf(id) ?? "A link you removed", true))} more={peek.links.more} one="link was opened" many="links were opened" />
        </div>
      ) : null}
      <div className="lnk-none lnk-open">
        <p>
          <b>{hidden ? `You are seeing ${all - hidden} of ${all} countries, apps and links.` : "There is more to see on Starter."}</b> Starter {hidden ? "opens the full lists and " : ""}adds how many visitors from each app open something, your busiest hours and a full year of history.
        </p>
        <Link href={`${ROUTES.billing}?buy=starter`} className="sx-btn" onClick={() => track("stats_peek_clicked", { hidden })}>
          {hidden ? `See all ${all}` : "Get Starter"}
        </Link>
      </div>
    </>
  )
}

/**
 * Visits and clicks for one public page, a link page or a site. The parent brings what was opened (its own names and
 * order), the empty state and any advice; everything else reads the same for both.
 */
export function StatsPanel({
  first,
  what,
  stats,
  opened,
  openedTitle,
  openedEmpty,
  nameOf,
  tip,
  empty,
  csv,
  chart = true,
}: {
  /** The person's first name, or empty. */
  first: string
  what: "site" | "link page"
  /** One per period the plan includes. */
  stats: LinkPageSummary[]
  opened: (perLink: Record<string, number>) => OpenedRow[]
  openedTitle: string
  openedEmpty: string
  /** A key's name for the headline; null when it has none any more. */
  nameOf: (key: string) => string | null
  tip?: (perLink: Record<string, number>) => ReactNode
  empty: ReactNode
  csv: string
  /** Off: the day by day chart is not part of this plan. */
  chart?: boolean
}) {
  const [days, setDays] = useState<PeriodDays>(28)
  const s = stats.find((x) => x.days === days) ?? stats[0]!
  const d = s.detail
  const rows = d ? opened(d.perLink) : []
  const [said, ...more] = story(s, { first, what, nameOf, daily: chart })
  return (
    <div className="sx-panel">
      <div className="lnk-head">
        <div role="radiogroup" aria-label="Period" className="dash-seg">
          {PERIODS.filter((p) => stats.some((x) => x.days === p.days)).map((p) => (
            <button key={p.days} type="button" role="radio" aria-checked={days === p.days} onClick={() => setDays(p.days)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      {said ? (
        <p className="lnk-line">
          <b>{said}</b> {more.join(" ")}
        </p>
      ) : null}
      <dl className="lnk-facts">
        <Fact value={s.visits.toLocaleString("en")} label="Visits" note={change(s)} />
        <Fact value={s.clicks.toLocaleString("en")} label="Clicks on links" />
        <Fact value={s.rate === null ? "–" : `${s.rate}%`} label="Click rate" note={s.rate === null ? "Counted from your next visit" : "of visitors open a link"} />
      </dl>
      {!s.visits && !s.clicks ? (
        <div className="lnk-none">{empty}</div>
      ) : chart ? (
        <VisitBars key={days} s={s} />
      ) : (
        <Link href={ROUTES.billing} className="sx-btn justify-self-start">
          Day by day on Pro
        </Link>
      )}
      {d ? (
        <>
          {tip?.(d.perLink)}
          <div className="lnk-lists">
            <section aria-labelledby="lnk-l-h">
              <h4 id="lnk-l-h">{openedTitle}</h4>
              {rows.length ? <Rows rows={rows} /> : <p>{openedEmpty}</p>}
            </section>
            <Countries list={d.countries} visits={s.visits} />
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
                    {d.sources.map((f) => (
                      <tr key={f.id}>
                        <th scope="row">
                          {sourceName(f.id) ? null : <BrandIcon name={f.id} />}
                          {fromName(f.id)}
                        </th>
                        <td>{f.visits.toLocaleString("en")}</td>
                        <td>{f.rate}%</td>
                      </tr>
                    ))}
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
            <Hours hours={d.hours} />
          </div>
          <a href={csv} download className="sx-btn justify-self-start">
            <MotionIcon name="download" />
            Download a year as CSV
          </a>
        </>
      ) : s.peek ? (
        <PeekLists peek={s.peek} openedTitle={openedTitle} nameOf={nameOf} />
      ) : null}
      <details className="lnk-table">
        <summary>How these are counted</summary>
        <p>
          A visitor is one browser. Their visit counts once in 24 hours and each link they open counts once an hour, so refreshing or tapping twice adds nothing. Your own visits, bots and requests from scripts are left out. The country comes from the visitor&rsquo;s internet address, which is not stored; someone on a VPN shows up where the VPN is. New visits show when you reload this page.
        </p>
      </details>
    </div>
  )
}
