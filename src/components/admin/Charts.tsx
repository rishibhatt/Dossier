import Link from "next/link"

import { cn } from "@/lib/utils"

/**
 * Small dependency-free charts in the site's ink-and-violet palette. Each carries a text summary for screen
 * readers and a <title> on every mark for hover.
 */
type Point = { label: string; value: number }

const fmt = new Intl.NumberFormat("en")
export const num = (n: number) => fmt.format(n)
export const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–")

function niceMax(max: number): number {
  if (max <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(max))
  const n = max / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const short = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`

/** Days into weeks once a range is too long for one bar per day to read. */
export function bucket(daily: Point[]): { points: Point[]; unit: "day" | "week" } {
  if (daily.length <= 45) return { points: daily, unit: "day" }
  const points: Point[] = []
  for (let i = 0; i < daily.length; i += 7) {
    const slice = daily.slice(i, i + 7)
    points.push({ label: slice[0].label, value: slice.reduce((s, d) => s + d.value, 0) })
  }
  return { points, unit: "week" }
}

/** Column chart: one bar per day (or week), gridlines at quarter steps, first and last dates labelled. */
export function ColumnChart({ data, label, unit = "day", className }: { data: Point[]; label: string; unit?: "day" | "week"; className?: string }) {
  const W = 720
  const H = 220
  const P = { l: 36, r: 4, t: 8, b: 24 }
  const peak = Math.max(0, ...data.map((d) => d.value))
  const max = niceMax(peak)
  const iw = W - P.l - P.r
  const ih = H - P.t - P.b
  const slot = data.length ? iw / data.length : iw
  const bw = Math.max(1, Math.min(28, slot * 0.68))
  const y = (v: number) => P.t + ih - (v / max) * ih
  const total = data.reduce((s, d) => s + d.value, 0)
  const labelEvery = Math.max(1, Math.ceil(data.length / 6))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}. ${total} in total across ${data.length} ${unit}s, peak ${peak} in one ${unit}.`} className={cn("h-auto w-full", className)}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={P.l} x2={W - P.r} y1={y(max * f)} y2={y(max * f)} stroke={f === 0 ? "var(--site-rule-strong)" : "var(--site-rule)"} />
          {f === 0 || f === 0.5 || f === 1 ? (
            <text x={P.l - 8} y={y(max * f) + 3.5} textAnchor="end" fontSize="11" fill="var(--site-ink-3)" style={{ fontVariantNumeric: "tabular-nums" }}>
              {Math.round(max * f)}
            </text>
          ) : null}
        </g>
      ))}
      {data.map((d, i) => {
        const cx = P.l + slot * i + slot / 2
        const h = P.t + ih - y(d.value)
        return (
          <g key={d.label} className="group">
            {/* Full-height hit area so thin bars still show their value on hover. */}
            <rect x={P.l + slot * i} y={P.t} width={slot} height={ih} fill="transparent">
              <title>{`${unit === "week" ? "Week of " : ""}${short(d.label)}: ${d.value}`}</title>
            </rect>
            <rect
              x={cx - bw / 2}
              y={y(d.value)}
              width={bw}
              height={Math.max(d.value ? 2 : 0, h)}
              rx="1"
              className="pointer-events-none fill-[var(--site-ink)] transition-colors group-hover:fill-[var(--site-accent)]"
            />
            {i % labelEvery === 0 || i === data.length - 1 ? (
              <text x={cx} y={H - 6} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} fontSize="11" fill="var(--site-ink-3)">
                {short(d.label)}
              </text>
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}

/** Steps of a funnel: bar width is share of the first step, with the step-to-step conversion beside it. */
export function Funnel({ steps, className }: { steps: Point[]; className?: string }) {
  const first = steps[0]?.value ?? 0
  return (
    <ol className={cn("grid gap-4", className)}>
      {steps.map((s, i) => {
        const prev = i ? steps[i - 1].value : 0
        return (
          <li key={s.label} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium">{s.label}</span>
              <span className="sp-no text-[var(--site-ink-2)]">
                <b className="font-semibold text-[var(--site-ink)]">{num(s.value)}</b>
                {i ? <span className="ml-2">{pct(s.value, prev)} of previous</span> : null}
              </span>
            </div>
            <span className="block h-2 rounded-[1px] bg-[var(--site-rule)]" role="presentation">
              <span className="block h-full rounded-[1px] bg-[var(--site-ink)]" style={{ width: first ? `${(s.value / first) * 100}%` : "0%" }} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function BarList({ data, label, className, empty = "No data yet." }: { data: Point[]; label: string; className?: string; empty?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <ul aria-label={label} className={cn("grid gap-2.5", className)}>
      {data.map((d) => (
        <li key={d.label} className="relative flex items-center justify-between gap-3 px-2.5 py-1.5 text-sm">
          <span className="absolute inset-y-0 left-0 rounded-[2px] bg-[var(--site-paper-deep)]" style={{ width: `${(d.value / max) * 100}%` }} role="presentation" />
          <span className="relative min-w-0 truncate">{d.label}</span>
          <span className="sp-no relative shrink-0 text-[var(--site-ink-2)]">
            <b className="font-semibold text-[var(--site-ink)]">{num(d.value)}</b> <span className="ml-1 inline-block w-9 text-right">{pct(d.value, total)}</span>
          </span>
        </li>
      ))}
      {data.length === 0 ? <li className="text-sm text-[var(--site-ink-3)]">{empty}</li> : null}
    </ul>
  )
}

export function Stat({ label, value, note }: { label: string; value: string | number; note?: React.ReactNode }) {
  return (
    <div className="bg-[var(--site-sheet)] px-4 py-4">
      <p className="text-[0.8125rem] font-medium text-[var(--site-ink-2)]">{label}</p>
      <p className="mt-1.5 text-[1.75rem] font-bold leading-none tracking-[-0.03em] tabular-nums" style={{ fontFamily: "var(--site-display)" }}>
        {typeof value === "number" ? num(value) : value}
      </p>
      {note ? <p className="mt-1.5 text-xs text-[var(--site-ink-2)]">{note}</p> : null}
    </div>
  )
}

/** A row of link tabs that write to the URL, so every filter is shareable and survives a reload. */
export function Segmented({ items, label, className }: { items: { href: string; label: React.ReactNode; active: boolean }[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn("inline-flex flex-wrap rounded-[4px] border border-[var(--site-rule-strong)] bg-[var(--site-sheet)] p-0.5", className)}>
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          scroll={false}
          aria-current={it.active ? "page" : undefined}
          className={cn(
            "inline-flex min-h-9 items-center whitespace-nowrap rounded-[3px] px-3 text-sm font-medium transition-colors",
            it.active ? "bg-[var(--site-ink)] text-[var(--site-paper)]" : "text-[var(--site-ink-2)] hover:bg-[var(--site-paper-deep)] hover:text-[var(--site-ink)]"
          )}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  )
}

/** Page title row: heading, optional one-line description, actions on the right. */
export function PageHead({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-[var(--site-rule)] pb-5">
      <div className="min-w-0">
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.03em]" style={{ fontFamily: "var(--site-display)" }}>
          {title}
        </h1>
        {children ? <p className="mt-1 text-sm text-[var(--site-ink-2)]">{children}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

/** A titled block on a console page. */
export function Panel({ title, aside, children, className }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-sheet)]", className)}>
      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--site-rule)] px-4 py-3">
        <h2 className="text-[0.9375rem] font-semibold">{title}</h2>
        {aside ? <div className="text-xs text-[var(--site-ink-2)]">{aside}</div> : null}
      </div>
      <div className="p-4">{children}</div>
    </section>
  )
}
