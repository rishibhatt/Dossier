import { guessTitle, platformName, platformOf, type LinkPage } from "../tools/linkPage"

/**
 * Link page stats, pure, so the hit route, the dashboard and the check script share one meaning.
 * Rows are `link_page_stats`: hits per day per key. The keys, all in the `link_id` column:
 *   ""            a visit (one per visitor per day)
 *   "<link id>"   a click on that link
 *   "src:<from>"  the same visit, by where it came from
 *   "act:<from>"  a visitor who opened at least one link that day, by where they came from
 *   "dev:<kind>"  the same visit, by phone or desktop
 *   "geo:<XX>"    the same visit, by country, when the host knows it
 *   "hr:<0-23>"   the same visit, by hour of the day (UTC)
 * Link ids never contain ":", so the kinds cannot collide. Published sites use the same keys; their "link id" is what
 * was opened (`openedKey`).
 */
export type StatRow = { day: string; link_id: string; hits: number }

/** Free sees the first two. 364 days is 52 whole weeks, one bar each. */
export const PERIODS = [
  { days: 7, label: "7 days" },
  { days: 28, label: "28 days" },
  { days: 364, label: "1 year" },
] as const
export type PeriodDays = (typeof PERIODS)[number]["days"]

export type Peek = { rows: { id: string; hits: number }[]; more: number }
export type LinkPageSummary = {
  days: PeriodDays
  visits: number
  clicks: number
  /** Visits in the period just before; null when there is nothing to compare with. */
  before: number | null
  /** Share of visitors who opened at least one link, 0 to 100. Null until a visit with a known source is counted. */
  rate: number | null
  /** Oldest first: a day each, or a week each over a year. `from` is the first day of the bar. */
  bars: { from: string; visits: number; clicks: number }[]
  /** The leader of each list, on every plan. Null until something is counted. */
  top: { link: string | null; source: string | null; country: string | null }
  /** Free only: the first row or two of each list, true numbers, and how many more were counted. Null on paid plans. */
  peek: { links: Peek; sources: Peek; countries: Peek } | null
  /** Paid plans only, null on Free. `hours`: visits by UTC hour, midnight first. */
  detail: { perLink: Record<string, number>; sources: { id: string; visits: number; rate: number }[]; countries: { code: string; visits: number }[]; phone: number | null; hours: number[] } | null
}

const DAY = 864e5
export const dayBack = (n: number, now = Date.now()) => new Date(now - n * DAY).toISOString().slice(0, 10)

/** Apps open links in their own browser, which often sends no referrer but names itself in the user agent. */
const APPS: [RegExp, string][] = [
  [/Barcelona/, "threads"],
  [/Instagram/, "instagram"],
  [/FBAN|FBAV|FB_IAB/, "facebook"],
  [/LinkedInApp/, "linkedin"],
  [/musical_ly|BytedanceWebview|TikTok/i, "tiktok"],
  [/Twitter/, "x"],
  [/Snapchat/, "snapchat"],
  [/Pinterest/, "pinterest"],
]
const HOSTS: [RegExp, string][] = [
  [/^t\.co$/, "x"],
  [/^lnkd\.in$|linkedin\.android$/, "linkedin"],
  [/^(mail|outlook)\./, "email"],
  [/(^|\.)(google|bing|duckduckgo|yahoo|ecosia)\./, "search"],
]
const SOURCE_NAMES: Record<string, string> = { direct: "Typed in, QR code or unknown", search: "Search", email: "Email", web: "Other websites" }

/** Where a visit came from, always one of a fixed set of keys: the address itself is never kept. */
export function sourceOf(referrer: string, userAgent: string): string {
  const app = APPS.find(([re]) => re.test(userAgent))
  if (app) return app[1]
  if (!referrer) return "direct"
  try {
    const host = new URL(referrer).hostname.toLowerCase()
    return HOSTS.find(([re]) => re.test(host))?.[1] ?? platformOf(`https://${host}`)?.key ?? "web"
  } catch {
    return "direct"
  }
}
export const deviceOf = (userAgent: string) => (/Mobi|Android|iPhone|iPad/i.test(userAgent) ? "phone" : "desktop")

/** Name for a source without a brand; brands are named by the caller's platform list. */
export const sourceName = (id: string) => SOURCE_NAMES[id]

// A click after midnight can count a visitor without a visit that day, so a rate is capped at 100.
const pct = (part: number, whole: number) => Math.min(100, Math.round((part / whole) * 100))

/** Two rows, or one of a pair, so there is something left to open. The rest stays on the server as a count. */
function peekAt(list: { id: string; hits: number }[]): Peek {
  const rows = list.slice(0, list.length > 2 ? 2 : 1)
  return { rows, more: list.length - rows.length }
}

export function summarize(rows: StatRow[], days: PeriodDays, paid: boolean, now = Date.now()): LinkPageSummary {
  const size = days === 364 ? 7 : 1
  const start = dayBack(days - 1, now)
  const today = dayBack(0, now)
  const beforeStart = dayBack(days * 2 - 1, now)
  const bars = Array.from({ length: days / size }, (_, i) => ({ from: dayBack(days - 1 - i * size, now), visits: 0, clicks: 0 }))
  const perLink: Record<string, number> = {}
  const from: Record<string, { visits: number; act: number }> = {}
  const dev: Record<string, number> = {}
  const geo: Record<string, number> = {}
  const hours: number[] = Array(24).fill(0)
  let visits = 0
  let clicks = 0
  let before = 0

  for (const r of rows) {
    if (r.day > today) continue
    if (r.day < start) {
      if (!r.link_id && r.day >= beforeStart) before += r.hits
      continue
    }
    const bar = bars[Math.floor((Date.parse(r.day) - Date.parse(start)) / DAY / size)]!
    const [kind, key] = r.link_id.split(":") as [string, string?]
    if (!r.link_id) {
      visits += r.hits
      bar.visits += r.hits
    } else if (key === undefined) {
      clicks += r.hits
      bar.clicks += r.hits
      perLink[r.link_id] = (perLink[r.link_id] ?? 0) + r.hits
    } else if (kind === "dev") dev[key] = (dev[key] ?? 0) + r.hits
    else if (kind === "geo") geo[key] = (geo[key] ?? 0) + r.hits
    else if (kind === "hr") hours[Number(key)] = (hours[Number(key)] ?? 0) + r.hits
    else {
      const s = (from[key] ??= { visits: 0, act: 0 })
      if (kind === "src") s.visits += r.hits
      else s.act += r.hits
    }
  }

  const all = Object.values(from).reduce((a, s) => ({ visits: a.visits + s.visits, act: a.act + s.act }), { visits: 0, act: 0 })
  const devices = (dev.phone ?? 0) + (dev.desktop ?? 0)
  const sources = Object.entries(from)
    .filter(([, s]) => s.visits)
    .map(([id, s]) => ({ id, visits: s.visits, rate: pct(s.act, s.visits) }))
    .sort((a, b) => b.visits - a.visits)
  const countries = Object.entries(geo)
    .map(([code, visits]) => ({ code, visits }))
    .sort((a, b) => b.visits - a.visits)
  const links = Object.entries(perLink)
    .map(([id, hits]) => ({ id, hits }))
    .sort((a, b) => b.hits - a.hits)
  return {
    days,
    visits,
    clicks,
    before: days === 364 || !before ? null : before,
    rate: all.visits ? pct(all.act, all.visits) : null,
    bars,
    top: { link: links[0]?.id ?? null, source: sources[0]?.id ?? null, country: countries[0]?.code ?? null },
    peek: paid
      ? null
      : {
          links: peekAt(links),
          sources: peekAt(sources.map((s) => ({ id: s.id, hits: s.visits }))),
          countries: peekAt(countries.map((c) => ({ id: c.code, hits: c.visits }))),
        },
    detail: paid ? { perLink, sources, countries, phone: devices ? pct(dev.phone ?? 0, devices) : null, hours } : null,
  }
}

const spoken = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso))
const times = (n: number) => (n === 1 ? "once" : `${n.toLocaleString("en")} times`)

/**
 * The numbers as a person would say them, one sentence each, first the visits. Only what was counted: each leader is
 * counted on its own, so no sentence ties one to another. `daily` off where the plan has no day by day view.
 */
export function story(s: LinkPageSummary, { first, what, nameOf, daily }: { first: string; what: string; nameOf: (key: string) => string | null; daily: boolean }): string[] {
  if (!s.visits) return []
  const period = s.days === 364 ? "the last year" : `the last ${s.days} days`
  // Under half a percent reads as "same" on the tile below, so it does here too.
  const diff = s.before === null || Math.abs(s.visits - s.before) * 200 < s.before ? 0 : s.visits - s.before
  const out = [`${first ? `${first}, your` : "Your"} ${what} was opened ${times(s.visits)} in ${period}${s.before === null ? "" : diff ? `, ${diff > 0 ? "up" : "down"} from ${s.before.toLocaleString("en")} in the ${s.days} days before` : `, about the same as the ${s.days} days before`}.`]
  const from = s.top.source && s.top.source !== "direct" && s.top.source !== "web" ? (sourceName(s.top.source) ?? platformName(s.top.source) ?? s.top.source) : null
  const country = s.top.country ? countryName(s.top.country) : null
  if (from && country) out.push(`${from} is your top source and ${country} your top country.`)
  else if (from) out.push(`${from} is your top source.`)
  else if (country) out.push(`${country} is your top country.`)
  const opened = s.top.link ? nameOf(s.top.link) : null
  // Under ten visitors "3 in 10" would describe people who do not exist.
  const inTen = s.rate === null || s.visits < 10 ? 0 : Math.round(s.rate / 10)
  if (inTen) out.push(`About ${inTen} in 10 visitors open a link${opened ? `, most often ${opened}` : ""}.`)
  else if (opened) out.push(`The link people open most is ${opened}.`)
  const best = s.bars.reduce((a, b) => (b.visits > a.visits ? b : a))
  if (daily && s.days !== 364 && best.visits >= 5) out.push(`Your best day was ${spoken(best.from)}, with ${best.visits.toLocaleString("en")} visits.`)
  return out
}

/** The last seven days in one sentence for the dashboard's front page. Null for what the person does not have. */
export function weekLine(first: string, site: number | null, links: number | null): string | null {
  const you = first ? `${first}, your` : "Your"
  if (site === null && links === null) return null
  if (!site && !links) return `${you} ${site === null ? "link page" : links === null ? "site" : "site and link page"} had no visits in the last 7 days. One post or a line in your email signature is a good start.`
  if (site && links) return `${you} site was opened ${times(site)} in the last 7 days, and your link page ${times(links)}.`
  return `${you} ${site ? "site" : "link page"} was opened ${times((site || links)!)} in the last 7 days.`
}

/**
 * What a link opened on a published site counts as: "email", "phone", "pdf", a platform ("github") or the bare host.
 * Null when it must not count: Dossier's own pages, or a host that is not in the site's saved content, so a made-up
 * request cannot add rows.
 */
export function openedKey(href: string, content: string): string | null {
  if (/^mailto:/i.test(href)) return "email"
  if (/^tel:/i.test(href)) return "phone"
  try {
    const u = new URL(href)
    const host = u.hostname.toLowerCase()
    if (!/^https?:$/.test(u.protocol) || !content.toLowerCase().includes(host.replace(/^www\./, ""))) return null
    if (/\.pdf$/i.test(u.pathname)) return "pdf"
    return platformOf(href)?.key ?? host.replace(/^www\./, "").slice(0, 100)
  } catch {
    return null
  }
}
const OPENED: Record<string, string> = { email: "Email address", phone: "Phone number", pdf: "PDF file" }
export const openedName = (key: string) => OPENED[key] ?? platformName(key) ?? key

/** The three busiest hours in a row, as hours in the reader's own time zone, or null under 20 visits: fewer say nothing. */
export function busiest(hours: number[], offsetMinutes: number): { from: number; to: number; local: number[] } | null {
  if (hours.reduce((a, b) => a + b, 0) < 20) return null
  const shift = Math.round(offsetMinutes / 60)
  const local = hours.map((_, h) => hours[(((h - shift) % 24) + 24) % 24]!)
  const sum = (h: number) => local[h]! + local[(h + 1) % 24]! + local[(h + 2) % 24]!
  const from = local.reduce((best, _, h) => (sum(h) > sum(best) ? h : best), 0)
  return { from, to: (from + 3) % 24, local }
}

const regions = new Intl.DisplayNames(["en"], { type: "region" })
/** "IN" to "India". */
export const countryName = (code: string) => {
  try {
    return regions.of(code) ?? code
  } catch {
    return code
  }
}

/** Quoted for CSV. Text a spreadsheet would run as a formula gets a leading apostrophe. */
const cell = (v: string | number) => (typeof v === "number" ? String(v) : `"${(/^[\s]*[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`)

/** Every counted number of one page as CSV, a row per day per thing counted, newest day first. `page` null: a site. */
export function statsCsv(rows: StatRow[], page: LinkPage | null): string {
  const links = new Map(page?.links.map((l) => [l.id, l]))
  const line = (r: StatRow): (string | number)[] => {
    const [kind, key] = r.link_id.split(":") as [string, string?]
    if (!r.link_id) return [r.day, "Visits", "", "", r.hits]
    if (key === undefined && !page) return [r.day, "Clicks on a link", openedName(kind), "", r.hits]
    if (key === undefined) {
      const l = links.get(kind)
      return [r.day, "Clicks on a link", l ? l.title || guessTitle(l.url) : "Link you removed", l?.url ?? "", r.hits]
    }
    if (kind === "dev") return [r.day, "Visits by device", key === "phone" ? "Phone" : "Computer", "", r.hits]
    if (kind === "hr") return [r.day, "Visits by hour (UTC)", `${key!.padStart(2, "0")}:00`, "", r.hits]
    if (kind === "geo") return [r.day, "Visits by country", countryName(key), "", r.hits]
    return [r.day, kind === "src" ? "Visits by source" : "Visitors who opened a link, by source", sourceName(key) ?? platformName(key) ?? key, "", r.hits]
  }
  return [["Day (UTC)", "What", "Name", "Address", "Count"], ...rows.map(line)].map((c) => c.map(cell).join(",")).join("\r\n")
}

/** One thing worth changing, or null. `ids` are the shown links, top first. Quiet until ten clicks: fewer say nothing. */
export function linkTip(ids: string[], perLink: Record<string, number>): { kind: "move-up" | "unused"; id: string } | null {
  const n = (id: string) => perLink[id] ?? 0
  if (ids.length < 2 || ids.reduce((sum, id) => sum + n(id), 0) < 10) return null
  const best = ids.reduce((a, b) => (n(b) > n(a) ? b : a))
  if (best !== ids[0]) return { kind: "move-up", id: best }
  const unused = ids.find((id) => !n(id))
  return unused ? { kind: "unused", id: unused } : null
}
