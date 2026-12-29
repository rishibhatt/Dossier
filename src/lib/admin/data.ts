import "server-only"

import type { SupabaseClient, User } from "@supabase/supabase-js"

import { adminIds } from "@/lib/admin/auth"
import { isTestEnv } from "@/config/site"
import { pagePath } from "@/features/tools/linkPage"
import { NO_LANDING, sourceLabel, toSignupSource } from "@/lib/attribution"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"
import type { Database, Json, PlanId } from "@/types/database"

type Admin = SupabaseClient<Database>

export type Overview = {
  totals: {
    users: number
    users_7d: number
    users_30d: number
    users_range: number
    paid: number
    starter: number
    pro: number
    portfolios: number
    publishers: number
    resumes: number
    resume_makers: number
    test_users: number
    credits_outstanding: number
    messages_new: number
    active_subscriptions: number
  }
  /** People who signed up inside the range, and how many of them reached each step. */
  cohort: { signed_up: number; made_resume: number; published: number; paid: number }
  referrals: Record<string, number>
  usage_by_kind: Record<string, number>
  daily: { day: string; signups: number; publishes: number; resumes: number; builds: number }[]
}

const EMPTY: Overview = {
  totals: { users: 0, users_7d: 0, users_30d: 0, users_range: 0, paid: 0, starter: 0, pro: 0, portfolios: 0, publishers: 0, resumes: 0, resume_makers: 0, test_users: 0, credits_outstanding: 0, messages_new: 0, active_subscriptions: 0 },
  cohort: { signed_up: 0, made_resume: 0, published: 0, paid: 0 },
  referrals: {},
  usage_by_kind: {},
  daily: [],
}

export const RANGES = [7, 30, 90, 180, 365] as const

export async function getOverview(admin: Admin, days = 30, includeTest = false): Promise<Overview> {
  let { data, error } = await admin.rpc("admin_overview", { p_days: days, p_include_test: includeTest })
  // shortcut: before migration 20261030120000 runs, only the one-argument function exists. Drop once applied.
  if (error) ({ data, error } = await admin.rpc("admin_overview", { p_days: days }))
  if (error || !data) return EMPTY
  const o = data as unknown as Partial<Overview>
  return { ...EMPTY, ...o, totals: { ...EMPTY.totals, ...(o.totals ?? {}) }, cohort: { ...EMPTY.cohort, ...(o.cohort ?? {}) } }
}

/**
 * Flags an account as test data: made on a local dev server, or an admin's own account. Runs after every
 * sign in, so it also catches accounts that existed before the flag did. Never throws.
 */
export async function markTestAccount(user: Pick<User, "id">): Promise<void> {
  if (!isTestEnv && !adminIds().has(user.id.toLowerCase())) return
  try {
    await createAdminSupabaseClient()?.from("users").update({ is_test: true }).eq("id", user.id)
  } catch {
    /* A missing flag only means a test row shows up in the console. */
  }
}

const ROW_COLUMNS = "id, email, full_name, username, plan, plan_expires_at, created_at, is_test, signup_source"

export async function getRecentSignups(admin: Admin, limit = 8, includeTest = false): Promise<UserRow[]> {
  let query = admin.from("users").select(ROW_COLUMNS).order("created_at", { ascending: false }).limit(limit)
  if (!includeTest) query = query.eq("is_test", false)
  const { data } = await query
  return withProgress(admin, data ?? [])
}

export async function getRecentSubscriptions(admin: Admin, limit = 8) {
  const { data } = await admin.from("subscriptions").select("id, user_id, provider, plan, status, current_period_end, created_at").order("created_at", { ascending: false }).limit(limit)
  const rows = data ?? []
  const ids = [...new Set(rows.map((r) => r.user_id))]
  const emails = await emailsFor(admin, ids)
  return rows.map((r) => ({ ...r, email: emails.get(r.user_id) ?? null }))
}

/** Where people who joined in the range came from (first-touch source), biggest first. */
export async function getSources(admin: Admin, days: number, includeTest = false) {
  const since = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  // shortcut: reads up to 5k sign-ups and groups in JS; move into admin_overview if a range ever exceeds that.
  let query = admin.from("users").select("signup_source").gte("created_at", since).limit(5000)
  if (!includeTest) query = query.eq("is_test", false)
  const { data } = await query
  const counts = new Map<string, number>()
  for (const r of data ?? []) {
    const label = sourceLabel(toSignupSource(r.signup_source))
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

/** Work waiting on an admin, for the sidebar badges. */
export async function getInbox(admin: Admin) {
  const [m, g, f] = await Promise.all([
    admin.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    admin.from("published_portfolios").select("id", { count: "exact", head: true }).eq("gallery_status", "pending"),
    admin.from("feedback").select("id", { count: "exact", head: true }).eq("status", "new"),
  ])
  return { messages: m.count ?? 0, gallery: g.count ?? 0, feedback: f.count ?? 0 }
}

export async function emailsFor(admin: Admin, ids: string[]): Promise<Map<string, string | null>> {
  const map = new Map<string, string | null>()
  if (!ids.length) return map
  const { data } = await admin.from("users").select("id, email").in("id", ids)
  for (const u of data ?? []) map.set(u.id, u.email)
  return map
}

export const PAGE_SIZE = 25

export type UserRow = {
  id: string
  email: string | null
  full_name: string | null
  username: string | null
  plan: PlanId
  plan_expires_at: string | null
  created_at: string
  is_test: boolean
  signup_source: Json | null
  /** False until they open the link in the confirmation email. Null when the sign-in service did not answer. */
  confirmed: boolean | null
  last_seen: string | null
  resumes: number
  portfolios: number
  linkPage: boolean
}

/** Adds how far each person got. One page of rows at a time, so the per-user lookup stays small. */
async function withProgress(admin: Admin, rows: Omit<UserRow, "confirmed" | "last_seen" | "resumes" | "portfolios" | "linkPage">[]): Promise<UserRow[]> {
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const [sites, resumes, links, auth] = await Promise.all([
    admin.from("published_portfolios").select("user_id").in("user_id", ids),
    admin.from("resumes").select("user_id").in("user_id", ids),
    admin.from("link_pages").select("user_id").eq("published", true).in("user_id", ids),
    Promise.all(ids.map((id) => admin.auth.admin.getUserById(id).then((r) => r.data.user, () => null))),
  ])
  const count = (list: { user_id: string | null }[] | null, id: string) => (list ?? []).filter((x) => x.user_id === id).length
  return rows.map((r, i) => ({
    ...r,
    confirmed: auth[i] ? Boolean(auth[i].email_confirmed_at) : null,
    last_seen: auth[i]?.last_sign_in_at ?? null,
    resumes: count(resumes.data, r.id),
    portfolios: count(sites.data, r.id),
    linkPage: count(links.data, r.id) > 0,
  }))
}

export type UserFilters = {
  q: string
  page: number
  plan: string
  /** "real" (default) hides test accounts, "test" shows only them, "all" shows both. */
  who: string
  /** Joined in the last N days; 0 = any time. */
  joined: number
  sort: string
}

/** Search text is cut down to characters that cannot change the meaning of the filter string. */
function cleanQuery(q: string): string {
  return q.toLowerCase().replace(/[^\p{L}\p{M}\p{N}@._+ -]/gu, "").trim().slice(0, 80)
}

export async function listUsers(admin: Admin, { q, page, plan, who, joined, sort }: UserFilters) {
  // "estimated" counts are exact up to the API row cap (1k) and a planner estimate past that, so paging stays fast as the table grows.
  let query = admin
    .from("users")
    .select(ROW_COLUMNS, { count: "estimated" })
    .order("created_at", { ascending: sort === "oldest" })
  const s = cleanQuery(q)
  if (s) query = query.or(`email.ilike.%${s}%,username.ilike.%${s}%,full_name.ilike.%${s}%`)
  if (plan === "free" || plan === "starter" || plan === "pro") query = query.eq("plan", plan)
  if (who !== "all") query = query.eq("is_test", who === "test")
  if (joined > 0) query = query.gte("created_at", new Date(Date.now() - joined * 24 * 60 * 60 * 1000).toISOString())
  const from = Math.max(0, page - 1) * PAGE_SIZE
  const { data, count } = await query.range(from, from + PAGE_SIZE - 1)
  return { users: await withProgress(admin, data ?? []), total: count ?? 0 }
}

export type TimelineItem = { at: string; text: string; detail?: string }

const DID: Record<string, string> = { parse: "Uploaded a resume", regenerate: "Shuffled the design", publish: "Pressed Publish", export: "Downloaded the site as a ZIP", polish: "Used the AI text helper" }

/** Everything known about one person, with their history merged into one list, newest first. */
export async function getUserDetail(admin: Admin, id: string) {
  const { data: user } = await admin.from("users").select("*").eq("id", id).maybeSingle()
  if (!user) return null
  const recent = { ascending: false }

  const [bal, ledger, portfolios, asReferrer, asReferee, subs, usage, emails, resumes, letters, linkPages, auth] = await Promise.all([
    admin.from("credit_balances").select("balance").eq("user_id", id).maybeSingle(),
    admin.from("credit_ledger").select("id, delta, reason, created_at").eq("user_id", id).order("created_at", recent).limit(20),
    admin.from("published_portfolios").select("slug, indexable, created_at, updated_at").eq("user_id", id).order("updated_at", recent),
    admin.from("referrals").select("status").eq("referrer_id", id),
    admin.from("referrals").select("status, reject_reason, created_at").eq("referee_id", id).maybeSingle(),
    admin.from("subscriptions").select("provider, plan, status, current_period_end, created_at").eq("user_id", id).order("created_at", recent),
    admin.from("usage_events").select("kind, created_at").eq("user_id", id).in("kind", Object.keys(DID)).order("created_at", recent).limit(100),
    admin.from("email_log").select("kind, created_at").eq("user_id", id).order("created_at", recent).limit(30),
    admin.from("resumes").select("title, created_at").eq("user_id", id).order("created_at", recent).limit(20),
    admin.from("cover_letters").select("title, created_at").eq("user_id", id).order("created_at", recent).limit(20),
    admin.from("link_pages").select("*").eq("user_id", id).order("created_at", recent),
    admin.auth.admin.getUserById(id).then((r) => r.data.user, () => null),
  ])

  const slugs = (portfolios.data ?? []).map((p) => p.slug)
  const { data: viewRows } = slugs.length ? await admin.from("portfolio_views").select("slug, views").in("slug", slugs) : { data: [] }
  const views = new Map<string, number>()
  for (const v of viewRows ?? []) views.set(v.slug, (views.get(v.slug) ?? 0) + v.views)

  // The addresses their visitors use: /u/<name> only when it is the person's one site (the rule in `canonicalPathFor`).
  const sites = (portfolios.data ?? []).map((p) => ({ ...p, views: views.get(p.slug) ?? 0, path: user.username && slugs.length === 1 ? `/u/${user.username}` : `/p/${p.slug}` }))
  // `slug` is missing until migration 20261224120000 has run. Without a username a page has no address yet.
  const pages = (linkPages.data ?? []).map((l) => ({ created_at: l.created_at, published: l.published, path: user.username ? pagePath(user.username, l.slug ?? "") : null }))

  const referred: Record<string, number> = {}
  for (const r of asReferrer.data ?? []) referred[r.status] = (referred[r.status] ?? 0) + 1

  const source = toSignupSource(user.signup_source)
  const method = auth?.app_metadata?.provider === "google" ? "with Google" : "with email and password"
  const timeline: TimelineItem[] = [
    ...(source && source.landing !== NO_LANDING ? [{ at: source.at, text: "First visit", detail: `${source.landing}, from ${sourceLabel(source)}` }] : []),
    { at: user.created_at, text: "Signed up", detail: auth ? method : undefined },
    ...(auth?.email_confirmed_at && auth.app_metadata?.provider !== "google" ? [{ at: auth.email_confirmed_at, text: "Confirmed their email" }] : []),
    ...(auth?.last_sign_in_at ? [{ at: auth.last_sign_in_at, text: "Last sign-in" }] : []),
    ...(usage.data ?? []).map((u) => ({ at: u.created_at, text: DID[u.kind] })),
    ...(resumes.data ?? []).map((r) => ({ at: r.created_at, text: "Saved a resume", detail: r.title })),
    ...(letters.data ?? []).map((r) => ({ at: r.created_at, text: "Saved a cover letter", detail: r.title })),
    ...sites.map((p) => ({ at: p.created_at, text: "Published a site", detail: p.path })),
    ...pages.map((l) => ({ at: l.created_at, text: "Made a link page", detail: l.published && l.path ? l.path : "not published" })),
    ...(subs.data ?? []).map((s) => ({ at: s.created_at, text: `Paid for ${s.plan}`, detail: `${s.provider}, ${s.status}` })),
    ...(ledger.data ?? []).map((l) => ({ at: l.created_at, text: `${l.delta > 0 ? "Got" : "Used"} ${Math.abs(l.delta)} credit${Math.abs(l.delta) === 1 ? "" : "s"}`, detail: l.reason.replace(/_/g, " ") })),
    ...(emails.data ?? []).map((m) => ({ at: m.created_at, text: "We emailed them", detail: emailLabel(m.kind) })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))

  return {
    user,
    source,
    confirmed: auth ? Boolean(auth.email_confirmed_at) : null,
    lastSeen: auth?.last_sign_in_at ?? null,
    balance: bal.data?.balance ?? 0,
    portfolios: sites,
    linkPages: pages,
    resumes: resumes.data?.length ?? 0,
    linkPage: (linkPages.data ?? []).some((l) => l.published),
    referred,
    referredBy: asReferee.data,
    timeline,
  }
}

const EMAIL_NAME: Record<string, string> = {
  "life:activate": "Tip: upload your resume",
  "life:unpublished": "Tip: publish your site",
  "life:resume_to_site": "Tip: turn your resume into a site",
  "life:published": "Your site is live",
  "life:invite": "Invite a friend",
  "life:comeback": "Tip: check your resume",
  "life:upgrade": "Upgrade to Starter",
  "life:winback": "Your site is still here",
  "news:2026-12-new-looks": "New looks announcement",
  "news:2026-12-founder-note": "Founder note: new templates",
  welcome: "Welcome",
  signin: "Sign-in notice",
  credit: "Credit earned",
  views: "Weekly visits",
  renew: "Pro ends soon",
  expired: "Pro has ended",
}
export const emailLabel = (kind: string) => EMAIL_NAME[kind] ?? EMAIL_NAME[kind.split(":")[0]] ?? kind.replace(/[:_]/g, " ")

/** Emails sent in the last 30 days: totals per kind, and the latest ones with who got them. */
export async function getEmailLog(admin: Admin) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const { data } = await admin.from("email_log").select("id, user_id, kind, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(1000)
  const rows = data ?? []
  const byKind = new Map<string, number>()
  for (const r of rows) byKind.set(emailLabel(r.kind), (byKind.get(emailLabel(r.kind)) ?? 0) + 1)
  const latest = rows.slice(0, 25)
  const emails = await emailsFor(admin, [...new Set(latest.map((r) => r.user_id))])
  return {
    total: rows.length,
    byKind: [...byKind].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    latest: latest.map((r) => ({ ...r, email: emails.get(r.user_id) ?? null })),
  }
}

export async function listMessages(admin: Admin) {
  const { data } = await admin.from("contact_messages").select("id, name, email, message, status, user_id, created_at").order("created_at", { ascending: false }).limit(100)
  return data ?? []
}

export async function listAudit(admin: Admin) {
  const { data } = await admin.from("admin_audit").select("id, admin_id, action, target_user, details, created_at").order("created_at", { ascending: false }).limit(100)
  const rows = data ?? []
  const emails = await emailsFor(admin, [...new Set(rows.flatMap((r) => [r.target_user, r.admin_id]).filter((x): x is string => Boolean(x)))])
  return rows.map((r) => ({ ...r, targetEmail: r.target_user ? (emails.get(r.target_user) ?? null) : null, adminEmail: emails.get(r.admin_id) ?? null, details: r.details as Json }))
}
