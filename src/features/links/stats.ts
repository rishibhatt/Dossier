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
 * Link ids never contain ":", so the kinds cannot collide.
 */
export type StatRow = { day: string; link_id: string; hits: number }

/** Free sees the first two. 364 days is 52 whole weeks, one bar each. */
export const PERIODS = [
  { days: 7, label: "7 days" },
  { days: 28, label: "28 days" },
  { days: 364, label: "1 year" },
] as const
export type PeriodDays = (typeof PERIODS)[number]["days"]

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
  /** Paid plans only, null on Free. */
  detail: { perLink: Record<string, number>; sources: { id: string; visits: number; rate: number }[]; countries: { code: string; visits: number }[]; phone: number | null } | null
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
    else {
      const s = (from[key] ??= { visits: 0, act: 0 })
      if (kind === "src") s.visits += r.hits
      else s.act += r.hits
    }
  }

  const all = Object.values(from).reduce((a, s) => ({ visits: a.visits + s.visits, act: a.act + s.act }), { visits: 0, act: 0 })
  const devices = (dev.phone ?? 0) + (dev.desktop ?? 0)
  return {
    days,
    visits,
    clicks,
    before: days === 364 || !before ? null : before,
    rate: all.visits ? pct(all.act, all.visits) : null,
    bars,
    detail: paid
      ? {
          perLink,
          sources: Object.entries(from)
            .filter(([, s]) => s.visits)
            .map(([id, s]) => ({ id, visits: s.visits, rate: pct(s.act, s.visits) }))
            .sort((a, b) => b.visits - a.visits),
          countries: Object.entries(geo)
            .map(([code, visits]) => ({ code, visits }))
            .sort((a, b) => b.visits - a.visits),
          phone: devices ? pct(dev.phone ?? 0, devices) : null,
        }
      : null,
  }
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

/** Every counted number of one page as CSV, a row per day per thing counted, newest day first. */
export function statsCsv(rows: StatRow[], page: LinkPage): string {
  const links = new Map(page.links.map((l) => [l.id, l]))
  const line = (r: StatRow): (string | number)[] => {
    const [kind, key] = r.link_id.split(":") as [string, string?]
    if (!r.link_id) return [r.day, "Visits", "", "", r.hits]
    if (key === undefined) {
      const l = links.get(kind)
      return [r.day, "Clicks on a link", l ? l.title || guessTitle(l.url) : "Link you removed", l?.url ?? "", r.hits]
    }
    if (kind === "dev") return [r.day, "Visits by device", key === "phone" ? "Phone" : "Computer", "", r.hits]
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
