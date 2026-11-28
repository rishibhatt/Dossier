import Link from "next/link"

import { BarList, bucket, ColumnChart, Funnel, num, PageHead, Panel, pct, Segmented, Stat } from "@/components/admin/Charts"
import { requireAdmin } from "@/lib/admin/auth"
import { getInbox, getOverview, getRecentSignups, getRecentSubscriptions, getSources, RANGES } from "@/lib/admin/data"

export const dynamic = "force-dynamic"

type Props = { searchParams: Promise<{ days?: string; test?: string; metric?: string }> }

const METRICS = [
  { key: "signups", label: "Sign-ups" },
  { key: "builds", label: "Resume uploads" },
  { key: "resumes", label: "Resumes saved" },
  { key: "publishes", label: "Sites published" },
] as const
type Metric = (typeof METRICS)[number]["key"]

const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 60) return `${Math.max(1, m)}m ago`
  if (m < 60 * 24) return `${Math.round(m / 60)}h ago`
  return `${Math.round(m / 60 / 24)}d ago`
}
const rangeName = (d: number) => (d === 365 ? "1 year" : `${d} days`)

export default async function AdminOverview({ searchParams }: Props) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const days = RANGES.find((r) => String(r) === sp.days) ?? 30
  const includeTest = sp.test === "1"
  const metric: Metric = METRICS.find((m) => m.key === sp.metric)?.key ?? "signups"

  const [o, signups, subs, sources, inbox] = await Promise.all([
    getOverview(admin, days, includeTest),
    getRecentSignups(admin, 6, includeTest),
    getRecentSubscriptions(admin, 6),
    getSources(admin, days, includeTest),
    getInbox(admin),
  ])
  const t = o.totals
  const c = o.cohort
  const free = Math.max(0, t.users - t.paid)

  const href = (next: { days?: number; test?: boolean; metric?: Metric }) => {
    const q = new URLSearchParams()
    const d = next.days ?? days
    const m = next.metric ?? metric
    if (d !== 30) q.set("days", String(d))
    if (next.test ?? includeTest) q.set("test", "1")
    if (m !== "signups") q.set("metric", m)
    const s = q.toString()
    return s ? `/admin?${s}` : "/admin"
  }

  const totalOf = (k: Metric) => o.daily.reduce((s, d) => s + (d[k] ?? 0), 0)
  const { points, unit } = bucket(o.daily.map((d) => ({ label: d.day, value: d[metric] ?? 0 })))
  const current = METRICS.find((m) => m.key === metric)!
  const topSources = sources.slice(0, 7)
  const otherSources = sources.slice(7).reduce((s, x) => s + x.value, 0)
  const todo = [
    inbox.messages ? { href: "/admin/messages", text: `${inbox.messages} unanswered message${inbox.messages === 1 ? "" : "s"}` } : null,
    inbox.gallery ? { href: "/admin/gallery", text: `${inbox.gallery} site${inbox.gallery === 1 ? "" : "s"} waiting for gallery review` } : null,
  ].filter((x): x is { href: string; text: string } => Boolean(x))

  return (
    <div className="grid gap-6">
      <PageHead
        title="Overview"
        actions={
          <>
            <Segmented label="Date range" items={RANGES.map((r) => ({ href: href({ days: r }), label: r === 365 ? "1y" : `${r}d`, active: r === days }))} />
            <Link
              href={href({ test: !includeTest })}
              scroll={false}
              className="inline-flex min-h-10 items-center gap-2 text-sm text-[var(--site-ink-2)] hover:text-[var(--site-ink)]"
              aria-pressed={includeTest}
            >
              <span aria-hidden className={`grid size-4 place-items-center rounded-[3px] border ${includeTest ? "border-[var(--site-ink)] bg-[var(--site-ink)]" : "border-[var(--site-rule-strong)] bg-[var(--site-sheet)]"}`}>
                {includeTest ? <span className="size-1.5 rounded-[1px] bg-[var(--site-paper)]" /> : null}
              </span>
              Include test accounts ({t.test_users})
            </Link>
          </>
        }
      >
        Last {rangeName(days)}, {includeTest ? "test accounts included" : "real accounts only"}.
      </PageHead>

      {todo.length ? (
        <div role="status" className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-accent-wash)] px-4 py-3 text-sm">
          <span className="font-semibold">Needs you</span>
          {todo.map((x) => (
            <Link key={x.href} href={x.href} className="underline decoration-[var(--site-accent)] underline-offset-4 hover:decoration-[var(--site-ink)]">
              {x.text}
            </Link>
          ))}
        </div>
      ) : null}

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-rule)] xl:grid-cols-5 [&>*:last-child]:col-span-2 xl:[&>*:last-child]:col-span-1">
        <Stat label={`New sign-ups, ${rangeName(days)}`} value={t.users_range} note={`${num(t.users)} users in total`} />
        <Stat label="Saved a resume" value={pct(c.made_resume, c.signed_up)} note={`${num(c.made_resume)} of ${num(c.signed_up)} new users`} />
        <Stat label="Published a site" value={pct(c.published, c.signed_up)} note={`${num(c.published)} of ${num(c.signed_up)} new users`} />
        <Stat label="Paying now" value={t.paid} note={`${pct(t.paid, t.users)} of all users · ${t.starter} Starter, ${t.pro} Pro`} />
        <Stat label="Live sites" value={t.portfolios} note={`by ${num(t.publishers)} people`} />
      </section>

      <Panel
        title={`${current.label} per ${unit}`}
        aside={
          <span className="sp-no">
            <b className="font-semibold text-[var(--site-ink)]">{num(totalOf(metric))}</b> in {rangeName(days)}
          </span>
        }
      >
        <Segmented
          label="Metric"
          className="mb-4"
          items={METRICS.map((m) => ({
            href: href({ metric: m.key }),
            active: m.key === metric,
            label: (
              <>
                {m.label} <span className="sp-no ml-1.5 opacity-70">{num(totalOf(m.key))}</span>
              </>
            ),
          }))}
        />
        <ColumnChart data={points} unit={unit} label={`${current.label} per ${unit}, last ${rangeName(days)}`} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Activation" aside={`People who joined in the last ${rangeName(days)}`}>
          <Funnel
            steps={[
              { label: "Signed up", value: c.signed_up },
              { label: "Saved a resume", value: c.made_resume },
              { label: "Published a site", value: c.published },
              { label: "Paid", value: c.paid },
            ]}
          />
        </Panel>
        <Panel title="Where new users came from" aside="First visit before sign-up">
          <BarList
            label="Sign-ups by source"
            empty="No sign-ups in this range."
            data={[...topSources, ...(otherSources ? [{ label: "other", value: otherSources }] : [])]}
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Newest users" aside={<Link href="/admin/users" className="underline underline-offset-4">All users</Link>} className="lg:col-span-1">
          <ul className="-my-1">
            {signups.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 border-b border-[var(--site-rule)] py-2.5 text-sm last:border-b-0">
                <Link href={`/admin/users/${u.id}`} className="min-w-0 truncate hover:underline hover:underline-offset-4">
                  {u.email ?? u.id}
                </Link>
                <span className="shrink-0 text-xs text-[var(--site-ink-2)]">
                  {u.plan !== "free" ? <b className="mr-1.5 font-semibold text-[var(--site-ink)]">{u.plan}</b> : null}
                  {ago(u.created_at)}
                </span>
              </li>
            ))}
            {signups.length === 0 ? <li className="text-sm text-[var(--site-ink-3)]">No users yet.</li> : null}
          </ul>
        </Panel>
        <Panel title="Latest payments" className="lg:col-span-1">
          {subs.length ? (
            <ul className="-my-1">
              {subs.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 border-b border-[var(--site-rule)] py-2.5 text-sm last:border-b-0">
                  <Link href={`/admin/users/${s.user_id}`} className="min-w-0 truncate hover:underline hover:underline-offset-4">
                    {s.email ?? s.user_id}
                  </Link>
                  <span className="shrink-0 text-xs text-[var(--site-ink-2)]">
                    <b className="mr-1.5 font-semibold text-[var(--site-ink)]">{s.plan}</b>
                    {s.status === "active" ? ago(s.created_at) : s.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--site-ink-2)]">No payments yet. Razorpay purchases appear here.</p>
          )}
        </Panel>
        <Panel title="Plan mix" aside="All users, today">
          <BarList
            label="Users by plan"
            data={[
              { label: "Free", value: free },
              { label: "Starter", value: t.starter },
              { label: "Pro", value: t.pro },
            ]}
          />
        </Panel>
      </div>
    </div>
  )
}
