import "server-only"

import { cache } from "react"

import type { StatRow } from "@/features/links/stats"
import { PAGE_SLUG, publicLook, readPage, type LinkPage } from "@/features/tools/linkPage"
import { sitePageKey } from "@/lib/analytics/hit"
import { shouldShowCredit } from "@/lib/portfolio/published"
import { USERNAME_PATTERN } from "@/lib/profile/username"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

/** `userId` stays on the server (stats); `credit`: show the "Made with Dossier" badge (free plans). */
export type PublicLinkPage = { handle: string; slug: string; page: LinkPage; avatarUrl: string | null; userId?: string; credit: boolean }

/** Days a page keeps its Pro look after Pro ends, before it switches to the look's free fallback. */
export const PRO_GRACE_DAYS = 7

/** Links Pro: the Pro plan, or a Pro pass that ended less than PRO_GRACE_DAYS ago. Starter alone is not Pro. */
export async function linksPro(userId: string): Promise<boolean> {
  const admin = createAdminSupabaseClient()
  if (!admin) return false
  const { data } = await admin.from("users").select("plan, plan_expires_at").eq("id", userId).maybeSingle()
  if (data?.plan !== "pro") return false
  return !data.plan_expires_at || new Date(data.plan_expires_at).getTime() + PRO_GRACE_DAYS * 864e5 > Date.now()
}

/**
 * One owner's stat rows since `since`, for all their pages. Read in pages: Supabase answers at most 1,000 rows at a time, and a year of
 * a busy page is more than that. Works with the owner's own client (row level security) or the service role.
 */
export async function loadLinkStats(client: SupabaseClient<Database>, userId: string, since: string): Promise<(StatRow & { page: string })[]> {
  const rows: (StatRow & { page: string })[] = []
  for (;;) {
    const { data, error } = await client
      .from("link_page_stats")
      // "*" and not names: `page` is missing until migration 20261224120000 has run, and counts must still load.
      .select("*")
      .eq("user_id", userId)
      .gte("day", since)
      .order("day", { ascending: false })
      .order("link_id")
      .range(rows.length, rows.length + 999)
    if (error) console.error("[link-page] stats read failed:", error.message)
    rows.push(...(data ?? []).map((r) => ({ ...r, page: r.page ?? "" })))
    // shortcut: 50,000 rows at most (newest first), sum in SQL if a page ever gets there.
    if (!data || data.length < 1000 || rows.length >= 50_000) return rows
  }
}

/** Visits per day for these sites since `since`. Sites keep their visit count in `portfolio_views`. */
export async function loadSiteViews(client: SupabaseClient<Database>, slugs: string[], since: string) {
  if (!slugs.length) return []
  // Five sites for a year is under 2,000 rows; Supabase answers 1,000 at a time.
  const read = (from: number) => client.from("portfolio_views").select("slug, day, views").in("slug", slugs).gte("day", since).order("day", { ascending: false }).order("slug").range(from, from + 999)
  const [a, b] = await Promise.all([read(0), read(1000)])
  if (a.error) console.error("[stats] site views read failed:", a.error.message)
  return [...(a.data ?? []), ...(b.data ?? [])]
}

/** One site's rows in the shape link pages use: its visits from `portfolio_views`, the rest from the shared table. */
export const siteRows = (slug: string, views: { slug: string; day: string; views: number }[], rows: (StatRow & { page: string })[]): StatRow[] => [
  ...views.filter((v) => v.slug === slug).map((v) => ({ day: v.day, link_id: "", hits: v.views })),
  ...rows.filter((r) => r.page === sitePageKey(slug)),
]

/** Shown at /l/sample in development only, so the page can be checked without a database row. */
const SAMPLE: PublicLinkPage = {
  handle: "sample",
  slug: "",
  credit: true,
  avatarUrl: null,
  page: {
    name: "Dev Raman",
    bio: "Freelance product designer in Pune. This is a sample page made with Dossier's link-in-bio tool.",
    theme: "field",
    photo: true,
    photoUrl: "https://github.com/github.png",
    links: [
      { id: "s1", title: "Portfolio", url: "https://dossier-cv.com/u/sample", on: true, icon: false },
      { id: "s2", title: "Case study: a checkout for 2M riders", url: "https://example.com/checkout", on: true, icon: false },
      { id: "s3", title: "Book a 20-minute call", url: "https://cal.com/sample", on: true, icon: false, favicon: "https://cal.com/favicon.ico" },
      { id: "s4", title: "Resume (PDF)", url: "https://example.com/resume.pdf", on: true, icon: false },
      { id: "s5", title: "LinkedIn", url: "https://linkedin.com/in/sample", on: true, icon: true },
      { id: "s8", title: "GitHub", url: "https://github.com/sample", on: true, icon: true },
      { id: "s9", title: "Instagram", url: "https://instagram.com/sample", on: true, icon: true },
      { id: "s6", title: "Dribbble", url: "https://dribbble.com/sample", on: true, icon: true },
      { id: "s7", title: "Email", url: "mailto:dev@example.com", on: true, icon: true },
    ],
  },
}

/**
 * `/l/<username>`: that person's published link page, or `/l/<username>/<slug>` for one of their other pages. Visitors cannot read `users` or `link_pages` (row level
 * security), so the one row asked for is read with the service-role client. The account photo is returned only
 * when the owner turned it on.
 */
export const loadLinkPage = cache(async (handle: string, slug = ""): Promise<PublicLinkPage | null> => {
  const name = handle.toLowerCase()
  const wanted = slug.toLowerCase()
  if (!USERNAME_PATTERN.test(name) || (wanted && !PAGE_SLUG.test(wanted))) return null
  if (process.env.NODE_ENV !== "production" && name === SAMPLE.handle) return wanted ? null : SAMPLE
  const admin = createAdminSupabaseClient()
  if (!admin) return null
  try {
    const { data: user } = await admin.from("users").select("id, avatar_url").eq("username", name).maybeSingle()
    if (!user) return null
    // All of this person's live pages (five at most), so the main page also loads before the `slug` column exists.
    const { data: rows } = await admin.from("link_pages").select("*").eq("user_id", user.id).eq("published", true)
    const data = rows?.find((r) => (r.slug ?? "") === wanted)
    if (!data) return null
    const saved = readPage(data.page)
    const [credit, pro] = await Promise.all([shouldShowCredit(user.id), linksPro(user.id)])
    const page = publicLook(saved, pro)
    return { handle: name, slug: wanted, page, avatarUrl: page.photo && !page.photoUrl ? user.avatar_url : null, userId: user.id, credit }
  } catch {
    return null
  }
})
