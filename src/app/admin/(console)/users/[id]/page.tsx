import { ArrowLeft, ExternalLink } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { z } from "zod"

import { cardClass, linkClass, Panel, Stat, StatRow } from "@/components/admin/Charts"
import { Stage, Tag } from "@/components/admin/People"
import { siteConfig } from "@/config/site"
import { requireAdmin } from "@/lib/admin/auth"
import { getUserDetail } from "@/lib/admin/data"
import { ago, day, TZ_NAME, when } from "@/lib/admin/format"
import { NO_LANDING, sourceLabel } from "@/lib/attribution"
import { resolveEffectivePlan } from "@/lib/billing/plans"
import { HEARD_FROM } from "@/lib/growth"

import { setTestAction } from "../../../actions"

import { CreditsForm, PlanForm } from "./UserForms"

export const dynamic = "force-dynamic"

// Public pages live on the main site; a relative link would open on the admin host.
const site = (path: string) => `${siteConfig.url}${path}`

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-[var(--site-ink-2)]">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

/** A form that stays folded until needed, so the page reads as information first. */
function Tool({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-[var(--site-rule)] last:border-b-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-sm font-medium hover:bg-[var(--site-paper-deep)] [&::-webkit-details-marker]:hidden">
        {title}
        <span className="font-normal text-[var(--site-ink-2)] group-open:hidden">Open</span>
        <span className="hidden font-normal text-[var(--site-ink-2)] group-open:inline">Close</span>
      </summary>
      <div className="px-5 pt-2 pb-5">{children}</div>
    </details>
  )
}

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const { admin } = await requireAdmin()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const d = await getUserDetail(admin, id)
  if (!d) notFound()
  const { user, source } = d
  const known = source && source.landing !== NO_LANDING ? source : null
  const expires = user.plan_expires_at ? user.plan_expires_at.slice(0, 10) : ""
  const expired = user.plan !== "free" && resolveEffectivePlan(user.plan, user.plan_expires_at, user.owns_starter) !== user.plan
  const views = d.portfolios.reduce((s, p) => s + p.views, 0)
  const campaign = [known?.utm_campaign, known?.utm_content, known?.utm_term].filter(Boolean).join(", ")
  const heard = HEARD_FROM.find((h) => h.id === user.heard_from)?.label
  const planName = (expired ? "free" : user.plan).replace(/^./, (x) => x.toUpperCase())

  return (
    <div className="grid gap-6">
      <div>
        <Link href="/admin/users" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-[var(--site-ink-2)] hover:text-[var(--site-ink)]">
          <ArrowLeft aria-hidden className="size-4" /> All users
        </Link>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold leading-tight tracking-[-0.02em]" style={{ fontFamily: "var(--site-display)" }}>
              {user.full_name || user.email || "No name"}
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--site-ink-2)]">
              {user.full_name && user.email ? <span className="break-all">{user.email}</span> : null}
              <Stage of={{ confirmed: d.confirmed, resumes: d.resumes, portfolios: d.portfolios.length, linkPage: d.linkPage }} />
              {/* Plain text: a username is not an address. Their real pages are listed under Live sites and Link pages. */}
              {user.username ? <span>@{user.username}</span> : null}
              {user.is_test ? <Tag>test account</Tag> : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {/* Works for people who signed up or signed in after the account id was sent to PostHog. */}
            <a href={`https://us.posthog.com/person/${user.id}`} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-sm site-btn-ghost">
              <span className="site-btn-label">Recordings</span> <ExternalLink aria-hidden className="size-4" />
            </a>
            {user.email ? (
              <a href={`mailto:${user.email}`} className="site-btn site-btn-sm site-btn-primary">
                <span className="site-btn-label">Write to them</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <StatRow label="Summary">
        <Stat label="Joined" value={ago(user.created_at)} note={when(user.created_at)} />
        <Stat label="Last sign-in" value={d.lastSeen ? ago(d.lastSeen) : "Never"} note={d.confirmed === false ? "Email not confirmed" : undefined} />
        <Stat label="Visits to their sites" value={views} note={`${d.portfolios.length} live site${d.portfolios.length === 1 ? "" : "s"}`} />
        <Stat label="Plan" value={planName} note={expired ? `${user.plan} ended ${day(user.plan_expires_at!)}` : user.plan_expires_at ? `until ${day(user.plan_expires_at)}` : `${d.balance} credit${d.balance === 1 ? "" : "s"}`} />
      </StatRow>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid min-w-0 gap-6">
          <Panel title="How they found Dossier">
            <dl className="grid gap-3 text-sm">
              <Fact label="Came from">
                <b className="font-semibold">{sourceLabel(source)}</b>
                {known?.referrer ? <span className="text-[var(--site-ink-2)]"> ({known.referrer})</span> : null}
              </Fact>
              {known ? (
                <>
                  <Fact label="First page they saw">
                    <a href={site(known.landing)} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {known.landing === "/" ? "Home page" : known.landing}
                    </a>
                  </Fact>
                  <Fact label="First visit">{when(known.at)}</Fact>
                </>
              ) : (
                <Fact label="Why it is missing">{source ? "Their browser had no first-visit cookie when they signed up." : "They signed up before every sign-up was recorded, or confirmed on another device."}</Fact>
              )}
              {campaign ? <Fact label="Campaign">{campaign}</Fact> : null}
              {known?.ref ? <Fact label="Through the badge on">{known.ref}</Fact> : null}
              {source?.device ? <Fact label="Signed up on">a {source.device}</Fact> : null}
              {d.referredBy ? <Fact label="Invited">Yes, {d.referredBy.status.replace("_", " ")}</Fact> : null}
              <Fact label="What they told us">{heard ?? <span className="text-[var(--site-ink-2)]">Not answered yet. We ask after the first publish.</span>}</Fact>
            </dl>
          </Panel>

          <Panel title="Everything they did" aside={`Newest first, ${TZ_NAME}`}>
            <ol className="relative grid gap-4 text-sm before:absolute before:top-2 before:bottom-2 before:left-[3.5px] before:w-px before:bg-[var(--site-rule-strong)]">
              {d.timeline.map((x, i) => (
                <li key={`${x.at}-${i}`} className="relative grid gap-x-4 pl-6 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <span aria-hidden className="absolute top-1.5 left-0 size-2 rounded-full bg-[var(--site-ink)] ring-4 ring-[var(--site-sheet)]" />
                  <span className="min-w-0 break-words">
                    {x.text}
                    {x.detail ? <span className="text-[var(--site-ink-2)]"> · {x.detail}</span> : null}
                  </span>
                  <time dateTime={x.at} className="sp-no text-[var(--site-ink-2)]">
                    {when(x.at)}
                  </time>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="grid min-w-0 gap-6">
          <Panel title="Live sites">
            {d.portfolios.length ? (
              <ul className="-my-2 divide-y divide-[var(--site-rule)] text-sm">
                {d.portfolios.map((p) => (
                  <li key={p.slug} className="flex items-center justify-between gap-3 py-2.5">
                    <a href={site(p.path)} target="_blank" rel="noopener noreferrer" className={`min-w-0 truncate ${linkClass}`}>
                      {p.path}
                    </a>
                    <span className="sp-no shrink-0 text-[var(--site-ink-2)]">
                      {p.views} visit{p.views === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--site-ink-2)]">Nothing published yet.</p>
            )}
          </Panel>

          <Panel title="Link pages">
            {d.linkPages.length ? (
              <ul className="-my-2 divide-y divide-[var(--site-rule)] text-sm">
                {d.linkPages.map((l) => (
                  <li key={l.path ?? l.created_at} className="flex items-center justify-between gap-3 py-2.5">
                    {l.published && l.path ? (
                      <a href={site(l.path)} target="_blank" rel="noopener noreferrer" className={`min-w-0 truncate ${linkClass}`}>
                        {l.path}
                      </a>
                    ) : (
                      <span className="min-w-0 truncate text-[var(--site-ink-2)]">{l.path ?? "No address yet"}</span>
                    )}
                    <span className="shrink-0 text-[var(--site-ink-2)]">{l.published ? "Live" : "Not published"}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--site-ink-2)]">No link page yet.</p>
            )}
          </Panel>

          <section aria-label="Account tools" className={`${cardClass} overflow-hidden`}>
            <Tool title="Change plan">
              <PlanForm userId={user.id} plan={user.plan} expires={expires} />
            </Tool>
            <Tool title="Add or remove credits">
              <CreditsForm userId={user.id} />
            </Tool>
            <Tool title={user.is_test ? "Mark as a real account" : "Mark as a test account"}>
              <form action={setTestAction} className="text-sm">
                <input type="hidden" name="userId" value={user.id} />
                <input type="hidden" name="isTest" value={user.is_test ? "0" : "1"} />
                <p className="text-[var(--site-ink-2)]">Test accounts are left out of every number and never get news emails.</p>
                <button type="submit" className="site-btn site-btn-sm site-btn-ghost mt-3 w-full">
                  <span className="site-btn-label">{user.is_test ? "Mark as real" : "Mark as test"}</span>
                </button>
              </form>
            </Tool>
          </section>
          <p className="break-all text-sm text-[var(--site-ink-2)]">
            Account id, for finding their recordings in Clarity (filter by Custom user ID): <span className="select-all text-[var(--site-ink)]">{user.id}</span>
          </p>
        </aside>
      </div>
    </div>
  )
}
