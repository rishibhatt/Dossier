import Link from "next/link"

import { cn } from "@/lib/utils"

/** Building blocks of the admin console: page head, cards, numbers and small dependency-free charts. */
type Point = { label: string; value: number }

const fmt = new Intl.NumberFormat("en")
export const num = (n: number) => fmt.format(n)
export const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–")

export const cardClass = "rounded-[var(--site-radius)] border border-[var(--site-rule)] bg-[var(--site-sheet)]"
export const linkClass = "underline decoration-[var(--site-rule-strong)] underline-offset-4 hover:decoration-current"

function niceMax(max: number): number {
  if (max <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(max))
  const n = max / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 6 ? 6 : 10) * pow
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

/** One bar per day (or week). HTML, not SVG, so the labels keep their size on a phone. Hover or tap a bar for its value. */
export function ColumnChart({ data, label, unit = "day" }: { data: Point[]; label: string; unit?: "day" | "week" }) {
  const peak = Math.max(0, ...data.map((d) => d.value))
  const max = niceMax(peak)
  const total = data.reduce((s, d) => s + d.value, 0)
  const last = data.length - 1

  return (
    <div role="img" aria-label={`${label}. ${total} in total across ${data.length} ${unit}s, peak ${peak} in one ${unit}.`}>
      <div className="flex gap-3">
        <div aria-hidden className="sp-no relative w-6 shrink-0 text-right text-xs text-[var(--site-ink-3)]">
          <span className="absolute right-0 -top-2">{max}</span>
          <span className="absolute right-0 top-1/2 -translate-y-1/2">{max / 2}</span>
          <span className="absolute right-0 -bottom-2">0</span>
        </div>
        <div className="relative h-48 min-w-0 flex-1 sm:h-56">
          <span aria-hidden className="absolute inset-x-0 top-0 border-t border-dashed border-[var(--site-rule)]" />
          <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--site-rule)]" />
          <span aria-hidden className="absolute inset-x-0 bottom-0 border-t border-[var(--site-rule-strong)]" />
          <div className="absolute inset-0 flex">
            {data.map((d, i) => (
              <div key={d.label} className="group relative flex min-w-0 flex-1 items-end justify-center">
                <span
                  className="w-[68%] max-w-8 min-w-0.5 rounded-t-[3px] bg-[var(--site-ink)] group-hover:opacity-60"
                  style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }}
                />
                <span
                  className={cn(
                    "sp-no pointer-events-none absolute top-0 z-10 hidden whitespace-nowrap rounded-lg bg-[var(--site-ink)] px-2 py-1 text-xs text-[var(--site-paper)] group-hover:block",
                    i > last / 2 ? "right-1/2" : "left-1/2"
                  )}
                >
                  {unit === "week" ? "Week of " : ""}
                  {short(d.label)}: <b>{d.value}</b>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {data.length ? (
        <div aria-hidden className="mt-3 flex justify-between pl-9 text-xs text-[var(--site-ink-3)]">
          {[...new Set([0, Math.round(last / 2), last])].map((i) => (
            <span key={i}>{short(data[i].label)}</span>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** Steps of a funnel: bar width is share of the first step, with the step-to-step conversion beside it. */
export function Funnel({ steps }: { steps: Point[] }) {
  const first = steps[0]?.value ?? 0
  return (
    <ol className="grid gap-4">
      {steps.map((s, i) => (
        <li key={s.label} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>{s.label}</span>
            <span className="sp-no text-[var(--site-ink-2)]">
              {i ? <span className="mr-2 text-xs">{pct(s.value, steps[i - 1].value)} of the step above</span> : null}
              <b className="font-semibold text-[var(--site-ink)]">{num(s.value)}</b>
            </span>
          </div>
          <span className="block h-2 overflow-hidden rounded-full bg-[var(--site-paper-deep)]" role="presentation">
            <span className="block h-full rounded-full bg-[var(--site-ink)]" style={{ width: first ? `${(s.value / first) * 100}%` : 0 }} />
          </span>
        </li>
      ))}
    </ol>
  )
}

export function BarList({ data, label, empty = "No data yet." }: { data: Point[]; label: string; empty?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const total = data.reduce((s, d) => s + d.value, 0)
  if (!data.length) return <p className="text-sm text-[var(--site-ink-2)]">{empty}</p>
  return (
    <ul aria-label={label} className="grid gap-1.5">
      {data.map((d) => (
        <li key={d.label} className="relative flex items-center justify-between gap-3 px-2.5 py-2 text-sm">
          <span className="absolute inset-y-0 left-0 rounded-lg bg-[var(--site-paper-deep)]" style={{ width: `${(d.value / max) * 100}%` }} role="presentation" />
          <span className="relative min-w-0 truncate">{d.label}</span>
          <span className="sp-no relative shrink-0 text-[var(--site-ink-2)]">
            <b className="font-semibold text-[var(--site-ink)]">{num(d.value)}</b> <span className="ml-1 inline-block w-9 text-right">{pct(d.value, total)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** One number. `before` is the same number for the period just before, shown as a change. */
export function Stat({ label, value, note, before }: { label: string; value: string | number; note?: React.ReactNode; before?: number }) {
  const diff = typeof value === "number" && before !== undefined ? value - before : null
  return (
    <div className="min-w-0 bg-[var(--site-sheet)] p-4 sm:p-5">
      <p className="text-sm text-[var(--site-ink-2)]">{label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] tabular-nums" style={{ fontFamily: "var(--site-display)" }}>
          {typeof value === "number" ? num(value) : value}
        </span>
        {diff ? (
          <span className={cn("sp-no text-sm font-medium", diff > 0 ? "text-[var(--site-ok)]" : "text-[var(--site-danger)]")}>
            {diff > 0 ? "+" : "−"}
            {num(Math.abs(diff))}
          </span>
        ) : null}
      </p>
      {note ? <p className="mt-1 text-sm text-[var(--site-ink-2)]">{note}</p> : null}
    </div>
  )
}

/** Numbers that belong together, in one card with thin dividers. */
export function StatRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--site-radius)] border border-[var(--site-rule)] bg-[var(--site-paper-deep)] lg:grid-cols-4">
      {children}
    </section>
  )
}

/** A row of link tabs that write to the URL, so every filter is shareable and survives a reload. */
export function Segmented({ items, label }: { items: { href: string; label: string; count?: number; active: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="flex w-fit max-w-full overflow-x-auto rounded-xl bg-[var(--site-paper-deep)] p-1">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          scroll={false}
          aria-current={it.active ? "page" : undefined}
          className={cn(
            "inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors",
            it.active ? "bg-[var(--site-sheet)] text-[var(--site-ink)] shadow-[0_1px_2px_rgba(11,11,12,0.12)]" : "text-[var(--site-ink-2)] hover:text-[var(--site-ink)]"
          )}
        >
          {it.label}
          {it.count === undefined ? null : <span className="sp-no text-[var(--site-ink-2)]">{num(it.count)}</span>}
        </Link>
      ))}
    </nav>
  )
}

/** Page title row: heading, optional one-line description, actions on the right. */
export function PageHead({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold leading-tight tracking-[-0.02em]" style={{ fontFamily: "var(--site-display)" }}>
          {title}
        </h1>
        {children ? <p className="mt-1 max-w-[65ch] text-sm text-[var(--site-ink-2)]">{children}</p> : null}
      </div>
      {actions ? <div className="flex max-w-full flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

/** A titled block on a console page. `flush` drops the padding, for tables and lists that run edge to edge. */
export function Panel({ title, aside, children, className, flush = false }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section aria-label={title} className={cn(cardClass, "min-w-0", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4 sm:px-5">
        <h2 className="font-semibold">{title}</h2>
        {aside ? <div className="text-sm text-[var(--site-ink-2)]">{aside}</div> : null}
      </div>
      <div className={flush ? "mt-2" : "p-4 sm:p-5"}>{children}</div>
    </section>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-[var(--site-radius)] bg-[var(--site-paper-deep)] px-4 py-12 text-center text-sm text-[var(--site-ink-2)]">{children}</p>
}
