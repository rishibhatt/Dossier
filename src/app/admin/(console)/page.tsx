import Link from "next/link"

import { BarList, bucket, ColumnChart, Funnel, linkClass, num, PageHead, Panel, pct, Segmented, Stat, StatRow } from "@/components/admin/Charts"
import { PeopleTable } from "@/components/admin/People"
import { requireAdmin } from "@/lib/admin/auth"
import { getInbox, getOverview, getRecentSignups, getRecentSubscriptions, getSources, RANGES } from "@/lib/admin/data"
import { ago } from "@/lib/admin/format"

export const dynamic = "force-dynamic"

type Props = { searchParams: Promise<{ days?: string; test?: string; metric?: string }> }

const METRICS = [
  { key: "signups", label: "Sign-ups" },
  { key: "builds", label: "Resume uploads" },
  { key: "resumes", label: "Resumes saved" },
  { key: "publishes", label: "Sites published" },
] as const
type Metric = (typeof METRICS)[number]["key"]

const rangeName = (d: number) => (d === 365 ? "year" : `${d} days`)

export default async function AdminOverview({ searchParams }: Props) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const days = RANGES.find((r) => String(r) === sp.days) ?? 30
  const includeTest = sp.test === "1"
  const metric: Metric = METRICS.find((m) => m.key === sp.metric)?.key ?? "signups"
  // The database function covers a year at most, so the one-year view has no earlier period to compare with.
  const comparable = days * 2 <= 365

  const [o, wide, signups, subs, sources, inbox] = await Promise.all([
    getOverview(admin, days, includeTest),
    comparable ? getOverview(admin, days * 2, includeTest) : null,
    getRecentSignups(admin, 8, includeTest),
    getRecentSubscriptions(admin, 5),
    getSources(admin, days, includeTest),
    getInbox(admin),
  ])
  const t = o.totals
  const c = o.cohort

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
  const before = (k: Metric) => (wide?.daily.length ? wide.daily.slice(0, -days).reduce((s, d) => s + (d[k] ?? 0), 0) : undefined)
  const { points, unit } = bucket(o.daily.map((d) => ({ label: d.day, value: d[metric] ?? 0 })))
  const current = METRICS.find((m) => m.key === metric)!
  const topSources = sources.slice(0, 7)
  const otherSources = sources.slice(7).reduce((s, x) => s + x.value, 0)
  const todo = [
    inbox.messages ? { href: "/admin/messages", text: `${inbox.messages} message${inbox.messages === 1 ? "" : "s"} to answer` } : null,
    inbox.gallery ? { href: "/admin/gallery", text: `${inbox.gallery} site${inbox.gallery === 1 ? "" : "s"} to review for the gallery` } : null,
  ].filter((x): x is { href: string; text: string } => Boolean(x))

  return (
    <div className="grid gap-6">
      <PageHead title="Overview" actions={<Segmented label="Date range" items={RANGES.map((r) => ({ href: href({ days: r }), label: r === 365 ? "1 year" : `${r} days`, active: r === days }))} />}>
        {includeTest ? "Test accounts are counted." : "Real accounts only."}{" "}
        <Link href={href({ test: !includeTest })} scroll={false} className={linkClass}>
          {includeTest ? "Leave them out" : `Count test accounts too (${num(t.test_users)})`}
        </Link>
      </PageHead>

      {todo.length ? (
        <p role="status" className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-[var(--site-radius)] bg-[#ffd84a] px-4 py-3 text-sm text-[#0b0b0c] sm:px-5">
          <span className="font-semibold">Waiting for you</span>
          {todo.map((x) => (
            <Link key={x.href} href={x.href} className="underline underline-offset-4">
              {x.text}
            </Link>
          ))}
        </p>
      ) : null}

      <StatRow label="Key numbers">
        <Stat label="New sign-ups" value={totalOf("signups")} before={before("signups")} note={`${num(t.users)} people in total`} />
        <Stat label="Sites published" value={totalOf("publishes")} before={before("publishes")} note={`${num(t.portfolios)} live, by ${num(t.publishers)} people`} />
        <Stat label="Resumes saved" value={totalOf("resumes")} before={before("resumes")} note={`${num(t.resume_makers)} people have one`} />
        <Stat label="Paying now" value={t.paid} note={t.paid ? `${t.starter} Starter, ${t.pro} Pro` : "Nobody yet"} />
      </StatRow>
      {comparable ? <p className="-mt-4 text-sm text-[var(--site-ink-2)]">The change beside a number compares it with the {rangeName(days)} before.</p> : null}

      <Panel flush title="Newest people" aside={<Link href="/admin/users" className={linkClass}>See everyone</Link>}>
        <PeopleTable users={signups} empty="No sign-ups yet. New people show up here with where they came from." />
      </Panel>

      <Panel title={`${current.label} per ${unit}`} aside={`Last ${rangeName(days)}`}>
        <div className="mb-6">
          <Segmented label="What to chart" items={METRICS.map((m) => ({ href: href({ metric: m.key }), active: m.key === metric, label: m.label, count: totalOf(m.key) }))} />
        </div>
        <ColumnChart data={points} unit={unit} label={`${current.label} per ${unit}, last ${rangeName(days)}`} />
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Where new people came from" aside={`Last ${rangeName(days)}`}>
          <BarList label="Sign-ups by source" empty="No sign-ups in this range." data={[...topSources, ...(otherSources ? [{ label: "everything else", value: otherSources }] : [])]} />
          <p className="mt-4 text-sm text-[var(--site-ink-2)]">Direct means they typed the address or tapped a link in an app that hides its name, like WhatsApp.</p>
        </Panel>
        <div className="grid gap-6">
          <Panel title="How far new people get" aside={`Joined in the last ${rangeName(days)}`}>
            <Funnel
              steps={[
                { label: "Signed up", value: c.signed_up },
                { label: "Saved a resume", value: c.made_resume },
                { label: "Published a site", value: c.published },
              ]}
            />
          </Panel>
          <Panel title="Latest payments" aside={`${pct(t.paid, t.users)} of people pay`}>
            {subs.length ? (
              <ul className="-my-2 divide-y divide-[var(--site-rule)]">
                {subs.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <Link href={`/admin/users/${s.user_id}`} className={`min-w-0 truncate ${linkClass}`}>
                      {s.email ?? s.user_id}
                    </Link>
                    <span className="shrink-0 text-[var(--site-ink-2)]">
                      {s.plan}, {s.status === "active" ? ago(s.created_at) : s.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--site-ink-2)]">No payments yet. Razorpay purchases show up here.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
