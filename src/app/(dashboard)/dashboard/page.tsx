import type { Metadata } from "next"

import { DashboardHome, type SiteLook } from "@/app/(dashboard)/dashboard/DashboardHome"
import type { DashboardLinks } from "@/app/(dashboard)/dashboard/LinksFolder"
import { messages } from "@/config/messages"
import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import { dayBack, PERIODS, summarize } from "@/features/links/stats"
import { shareFacts } from "@/features/studio/share/postDraft"
import { ROUTES } from "@/lib/constants/routes"
import { getDashboardContext } from "@/lib/dashboard/context"
import { linksPro, loadLinkStats, loadSiteViews, siteRows } from "@/lib/profile/linkPage"
import { seoOf } from "@/lib/portfolio/siteSeo"
import { knownGoogleFont } from "@/lib/design/googleFonts"
import { publicLook, readPage } from "@/features/tools/linkPage"
import type { PortfolioDocument } from "@/types/dossier"

export const metadata: Metadata = buildPageMetadata({
  title: messages.seo.dashboardTitle,
  description: messages.seo.dashboardDescription,
  path: ROUTES.dashboard,
  indexable: false,
})

function portfolioTitle(payload: unknown): string {
  const doc = (payload as { document?: { meta?: { title?: unknown } } } | null)?.document
  const title = doc?.meta?.title
  return typeof title === "string" && title.trim() ? title : "Untitled portfolio"
}

/** "Role at Company" from the first experience entry, for the refresh nudge. */
function latestJob(payload: unknown): string | null {
  const sections = (payload as { document?: { sections?: unknown } } | null)?.document?.sections
  if (!Array.isArray(sections)) return null
  const exp = sections.find((s): s is { type: "experience"; data: { items?: { role?: unknown; company?: unknown }[] } } =>
    Boolean(s && typeof s === "object" && (s as { type?: unknown }).type === "experience")
  )
  const first = exp?.data?.items?.[0]
  const role = typeof first?.role === "string" ? first.role.trim() : ""
  const company = typeof first?.company === "string" ? first.company.trim() : ""
  if (role && company) return `${role} at ${company}`
  return role || company || null
}

/** The site's own colours and display face: each card on the dashboard wears its site's look. */
function lookOf(payload: unknown): SiteLook {
  const t = (payload as { designConfig?: { tokens?: { colors?: Record<string, unknown>; typography?: { displayFont?: unknown } } } } | null)?.designConfig?.tokens
  const c = t?.colors ?? {}
  const pick = (v: unknown, fallback: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)
  const font = typeof t?.typography?.displayFont === "string" && knownGoogleFont(t.typography.displayFont) ? t.typography.displayFont : ""
  return { bg: pick(c.bg, "#ffffff"), text: pick(c.text, "#0b0b0c"), font }
}

/** Day strings (UTC) for the visit counts: 30 days back, 7 days back, and the last 14 days in order. */
function viewWindow() {
  const day = (back: number) => new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10)
  return { monthAgo: day(29), weekAgo: day(6), days14: Array.from({ length: 14 }, (_, i) => day(13 - i)) }
}

/** The account's link pages, the main one first, each with its stats: 7 and 28 days, and a year on paid plans. */
async function linksOf(ctx: Awaited<ReturnType<typeof getDashboardContext>>, allStats: ReturnType<typeof loadLinkStats>): Promise<DashboardLinks[]> {
  const { supabase, userId, username } = ctx
  if (!supabase || !userId || !username) return []
  const paid = ctx.plan !== "free"
  const [{ data: rows }, { data: me }, pro, stats] = await Promise.all([
    // "*" and not names: `slug` is missing until migration 20261224120000 has run.
    supabase.from("link_pages").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("users").select("avatar_url").eq("id", userId).maybeSingle(),
    linksPro(userId),
    allStats,
  ])
  const pages = (rows ?? []).map((r) => ({ ...r, slug: r.slug ?? "" })).sort((a, b) => Number(Boolean(a.slug)) - Number(Boolean(b.slug)))
  return pages.map((row) => ({
    handle: username,
    slug: row.slug,
    page: publicLook(readPage(row.page), pro),
    avatarUrl: me?.avatar_url ?? null,
    published: row.published,
    updatedAt: row.updated_at,
    credit: !paid,
    stats: PERIODS.filter((p) => paid || p.days < 364).map((p) => summarize(stats.filter((s) => s.page === row.slug), p.days, paid)),
  }))
}

export default async function DashboardHomePage() {
  const ctx = await getDashboardContext()

  const paid = ctx.plan !== "free"
  // 56 days: the last 28 and the 28 before them, to compare. One read serves the link pages and the sites.
  const since = dayBack(paid ? 363 : 55)
  const allStats = ctx.supabase && ctx.userId ? loadLinkStats(ctx.supabase, ctx.userId, since) : Promise.resolve([])

  // Sites and resumes load together. Sites read only the parts of the payload this page shows, not the whole site.
  const [{ data: portfolios }, { data: resumeRows }, { data: letterRows }, links] =
    ctx.supabase && ctx.userId
      ? await Promise.all([
          ctx.supabase
            .from("published_portfolios")
            .select("slug, updated_at, indexable, title:payload->document->meta->title, sections:payload->document->sections, tokens:payload->designConfig->tokens, seo:payload->seo")
            .eq("user_id", ctx.userId)
            .order("updated_at", { ascending: false }),
          ctx.supabase
            .from("resumes")
            .select("id, title, template_id, updated_at")
            .eq("user_id", ctx.userId)
            .order("updated_at", { ascending: false })
            .limit(200),
          ctx.supabase
            .from("cover_letters")
            .select("id, title, company, updated_at")
            .eq("user_id", ctx.userId)
            .order("updated_at", { ascending: false })
            .limit(200),
          linksOf(ctx, allStats),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }, []]
  const resumes = resumeRows ?? []
  const resumeLimit = ctx.plan === "free" ? 2 : null
  // Empty (not an error) until the cover_letters migration has run.
  const letters = letterRows ?? []
  const letterLimit = ctx.plan === "free" ? 3 : null

  const rows = (portfolios ?? []).map(({ title, sections, tokens, seo, ...r }) => ({
    ...r,
    seo: seoOf({ seo }),
    payload: { document: { meta: { title }, sections }, designConfig: { tokens } },
  }))
  // Visits per site per day (row level security returns only this owner's sites).
  const { monthAgo, weekAgo, days14 } = viewWindow()
  const [answered, viewRows, statRows] = await Promise.all([
    ctx.supabase && ctx.userId ? ctx.supabase.from("feedback").select("id").eq("user_id", ctx.userId).maybeSingle() : null,
    ctx.supabase ? loadSiteViews(ctx.supabase, rows.map((r) => r.slug), since) : [], allStats,
  ])
  const visits = (slug: string, from: string) => viewRows.filter((v) => v.slug === slug && v.day >= from).reduce((n, v) => n + v.views, 0)
  const perDay = (slug: string) => days14.map((d) => viewRows.find((v) => v.slug === slug && v.day === d)?.views ?? 0)
  // Asked once something they made is a day old. An error means the table is not there yet, so an answer could not be saved.
  const askFeedback = Boolean(answered && !answered.error && !answered.data) && [...rows, ...resumes, ...letters].some((r) => r.updated_at < dayBack(1))
  const limit = ctx.limits.portfolios
  const isPro = ctx.plan === "pro"

  return (
    <DashboardHome
      plan={ctx.plan}
      planExpiresAt={ctx.planExpiresAt}
      siteLimit={limit}
      linkLimit={ctx.limits.linkPages}
      resumeLimit={resumeLimit}
      letterLimit={letterLimit}
      shuffles={{ used: ctx.shufflesUsed, limit: ctx.limits.daily.regenerate + ctx.shuffleBonus }}
      origin={siteConfig.url}
      sites={rows.map((row) => ({
        slug: row.slug,
        // Same rule as publishing: /u/<name> only when it is the person's one site.
        path: ctx.username && rows.length === 1 ? `/u/${ctx.username}` : `/p/${row.slug}`,
        title: portfolioTitle(row.payload),
        job: latestJob(row.payload),
        look: lookOf(row.payload),
        facts: shareFacts(row.payload.document as unknown as PortfolioDocument),
        updatedAt: row.updated_at,
        indexable: Boolean(row.indexable),
        week: visits(row.slug, weekAgo),
        month: visits(row.slug, monthAgo),
        days: isPro ? perDay(row.slug) : null,
        stats: PERIODS.filter((p) => paid || p.days < 364).map((p) => summarize(siteRows(row.slug, viewRows, statRows), p.days, paid)),
        seo: row.seo,
        hasPhoto: (row.payload.document.sections as { type?: string; data?: { imageUrl?: unknown } }[] | null)?.some((s) => s?.type === "hero" && typeof s.data?.imageUrl === "string" && /^https:\/\//.test(s.data.imageUrl)) ?? false,
      }))}
      resumes={resumes.map((r) => ({ id: r.id, title: r.title || "Untitled resume", updatedAt: r.updated_at }))}
      letters={letters.map((l) => ({ id: l.id, title: l.title || (l.company ? `Letter to ${l.company}` : "Untitled cover letter"), updatedAt: l.updated_at }))}
      links={links}
      name={ctx.name ?? ""}
      askFeedback={askFeedback}
    />
  )
}
