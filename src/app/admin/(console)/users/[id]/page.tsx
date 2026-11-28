import { ArrowLeft, ExternalLink } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"

import { BarList, Panel, Stat } from "@/components/admin/Charts"
import { siteConfig } from "@/config/site"
import { requireAdmin } from "@/lib/admin/auth"
import { getUserDetail } from "@/lib/admin/data"
import { sourceLabel, toSignupSource } from "@/lib/attribution"
import { resolveEffectivePlan } from "@/lib/billing/plans"

import { setTestAction } from "../../../actions"

import { CreditsForm, PlanForm } from "./UserForms"

export const dynamic = "force-dynamic"

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
// Public pages live on the main site; a relative link would open on the admin host.
const site = (path: string) => `${siteConfig.url}${path}`
const row = "flex items-center justify-between gap-3 border-b border-[var(--site-rule)] py-2.5 text-sm last:border-b-0"

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const { admin } = await requireAdmin()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const d = await getUserDetail(admin, id)
  if (!d) notFound()
  const { user } = d
  const expires = user.plan_expires_at ? user.plan_expires_at.slice(0, 10) : ""
  const source = toSignupSource(user.signup_source)
  const expired = user.plan !== "free" && resolveEffectivePlan(user.plan, user.plan_expires_at, user.owns_starter) !== user.plan
  const sourceDetail = source
    ? [
        source.utm_campaign && `campaign ${source.utm_campaign}`,
        source.utm_content && `content ${source.utm_content}`,
        source.utm_term && `term ${source.utm_term}`,
        source.referrer && `via ${source.referrer}`,
        source.ref && `badge on /p/${source.ref}`,
        `landed on ${source.landing}`,
      ].filter(Boolean)
    : []

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 border-b border-[var(--site-rule)] pb-5">
        <Link href="/admin/users" className="inline-flex w-fit items-center gap-1.5 text-sm text-[var(--site-ink-2)] hover:text-[var(--site-ink)]">
          <ArrowLeft aria-hidden className="size-4" /> Users
        </Link>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 break-all text-[1.75rem] font-bold leading-tight tracking-[-0.03em]" style={{ fontFamily: "var(--site-display)" }}>
            {user.email ?? user.id}
          </h1>
          {user.is_test ? <span className="sp-data rounded-[2px] border border-[var(--site-rule-strong)] px-1.5 py-0.5">test</span> : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--site-ink-2)]">
          <span>Joined {when(user.created_at)}</span>
          {user.username ? (
            <a href={site(`/u/${user.username}`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--site-ink)]">
              @{user.username} <ExternalLink aria-hidden className="size-3.5" />
            </a>
          ) : null}
          <span className="sp-data break-all text-[var(--site-ink-3)]">{user.id}</span>
        </div>
      </div>

      <section aria-label="Summary" className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-rule)] lg:grid-cols-4">
        <Stat label="Plan" value={expired ? "free" : user.plan} note={expired ? `${user.plan} expired ${expires}` : user.plan_expires_at ? `until ${day(user.plan_expires_at)}` : user.plan === "free" ? "never paid" : "no end date"} />
        <Stat label="Credits" value={d.balance} />
        <Stat label="Sites published" value={d.portfolios.length} />
        <Stat label="Friends invited" value={d.referred.qualified ?? 0} note={d.referredBy ? `was invited (${d.referredBy.status.replace("_", " ")})` : "joined on their own"} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-6">
          <Panel title="Where they came from">
            <p className="text-sm">
              <b>{source ? sourceLabel(source) : "Unknown"}</b>
              {source ? null : <span className="text-[var(--site-ink-2)]"> (joined before tracking)</span>}
              {sourceDetail.length ? <span className="mt-1 block break-all text-xs text-[var(--site-ink-2)]">{sourceDetail.join(" · ")}</span> : null}
            </p>
            <p className="mt-3 text-sm">
              <span className="text-[var(--site-ink-2)]">Said they heard about Dossier from </span>
              <b>{user.heard_from ?? "no answer yet"}</b>
            </p>
          </Panel>

          <Panel title="Published sites">
            <ul className="-my-1">
              {d.portfolios.map((p) => (
                <li key={p.slug} className={row}>
                  <a href={site(`/p/${p.slug}`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1.5 truncate underline underline-offset-4">
                    /p/{p.slug} <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                  </a>
                  <span className="shrink-0 text-xs text-[var(--site-ink-2)]">
                    {p.indexable ? "in search · " : ""}updated {day(p.updated_at)}
                  </span>
                </li>
              ))}
              {d.portfolios.length === 0 ? <li className="text-sm text-[var(--site-ink-2)]">Nothing published yet.</li> : null}
            </ul>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Activity, last 7 days">
              <BarList label="Actions in the last 7 days" empty="No activity this week." data={Object.entries(d.usageByKind).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)} />
            </Panel>
            <Panel title="Credit history" aside="Last 20">
              <ul className="-my-1">
                {d.ledger.map((l) => (
                  <li key={l.id} className={row}>
                    <span className="min-w-0 truncate">{l.reason.replace(/_/g, " ")}</span>
                    <span className="shrink-0 text-xs text-[var(--site-ink-2)]">
                      <b className={`sp-no mr-2 ${l.delta > 0 ? "text-[var(--site-ok)]" : "text-[var(--site-danger)]"}`}>{l.delta > 0 ? `+${l.delta}` : l.delta}</b>
                      {day(l.created_at)}
                    </span>
                  </li>
                ))}
                {d.ledger.length === 0 ? <li className="text-sm text-[var(--site-ink-2)]">No credit activity.</li> : null}
              </ul>
            </Panel>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Payments">
              <ul className="-my-1">
                {d.subscriptions.map((s) => (
                  <li key={`${s.provider}-${s.created_at}`} className={row}>
                    <span>
                      <b>{s.plan}</b> · {s.status}
                    </span>
                    <span className="text-xs text-[var(--site-ink-2)]">
                      {s.provider} · {day(s.created_at)}
                    </span>
                  </li>
                ))}
                {d.subscriptions.length === 0 ? <li className="text-sm text-[var(--site-ink-2)]">No payments.</li> : null}
              </ul>
            </Panel>
            <Panel title="Emails sent" aside="Last 10">
              <ul className="-my-1">
                {d.emails.map((m) => (
                  <li key={`${m.kind}-${m.created_at}`} className={row}>
                    <span className="min-w-0 truncate">{m.kind.split(":")[0].replace(/_/g, " ")}</span>
                    <span className="shrink-0 text-xs text-[var(--site-ink-2)]">{day(m.created_at)}</span>
                  </li>
                ))}
                {d.emails.length === 0 ? <li className="text-sm text-[var(--site-ink-2)]">No emails yet.</li> : null}
              </ul>
            </Panel>
          </div>
        </div>

        <aside className="grid content-start gap-6 lg:sticky lg:top-8 lg:self-start">
          <Panel title="Change plan">
            <PlanForm userId={user.id} plan={user.plan} expires={expires} />
          </Panel>
          <Panel title="Add or remove credits">
            <CreditsForm userId={user.id} />
          </Panel>
          <form action={setTestAction} className="rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-sheet)] p-4 text-sm">
            <input type="hidden" name="userId" value={user.id} />
            <input type="hidden" name="isTest" value={user.is_test ? "0" : "1"} />
            <p className="text-[var(--site-ink-2)]">{user.is_test ? "Test account: left out of every number." : "Real account: counted in the numbers."}</p>
            <button type="submit" className="site-btn site-btn-sm site-btn-ghost mt-3 w-full">
              <span className="site-btn-label">{user.is_test ? "Mark as real" : "Mark as test"}</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  )
}
