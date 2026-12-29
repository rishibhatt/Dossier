import { dayBack, statsCsv } from "@/features/links/stats"
import { PAGE_SLUG, readPage } from "@/features/tools/linkPage"
import { apiError, resolveCaller } from "@/lib/api/guard"
import { SLUG_PATTERN } from "@/lib/portfolio/published"
import { loadLinkStats, loadSiteViews, siteRows } from "@/lib/profile/linkPage"

export const runtime = "nodejs"

/** A year of one link page's (`?page=`) or site's (`?site=`) counts as a CSV file. Any paid plan, like the per-link numbers in it. */
export async function GET(request: Request) {
  const caller = await resolveCaller()
  if (!caller.user || !caller.supabase) return apiError("unauthorized", 401, { message: "Log in to download your stats." })
  if (caller.plan === "free") return apiError("plan_required", 402, { message: "Downloading stats is part of Starter and Pro." })
  const params = new URL(request.url).searchParams
  const site = params.get("site")
  if (site) {
    if (!SLUG_PATTERN.test(site)) return apiError("not_found", 404)
    // Row level security: another person's site finds no row here.
    const { data: own } = await caller.supabase.from("published_portfolios").select("slug").eq("slug", site).eq("user_id", caller.user.id).maybeSingle()
    if (!own) return apiError("not_found", 404)
    const [views, rows] = await Promise.all([loadSiteViews(caller.supabase, [site], dayBack(363)), loadLinkStats(caller.supabase, caller.user.id, dayBack(363))])
    return csv(statsCsv(siteRows(site, views, rows), null), `site-${site}`)
  }
  const slug = params.get("page") ?? ""
  if (slug && !PAGE_SLUG.test(slug)) return apiError("not_found", 404)
  // The owner's own client: row level security returns only their pages and counts.
  const [{ data, error }, rows] = await Promise.all([
    caller.supabase.from("link_pages").select("*").eq("user_id", caller.user.id),
    loadLinkStats(caller.supabase, caller.user.id, dayBack(363)),
  ])
  const page = data?.find((p) => (p.slug ?? "") === slug)
  if (error || !page) return apiError(error ? "load_failed" : "not_found", error ? 503 : 404)
  return csv(statsCsv(rows.filter((r) => r.page === slug), readPage(page.page)), `link-page-${slug || "main"}`)
}

function csv(text: string, name: string) {
  // The byte order mark makes Excel read the file as UTF-8.
  return new Response(`\uFEFF${text}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${dayBack(0)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  })
}
