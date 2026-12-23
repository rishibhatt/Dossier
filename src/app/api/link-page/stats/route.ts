import { dayBack, statsCsv } from "@/features/links/stats"
import { PAGE_SLUG, readPage } from "@/features/tools/linkPage"
import { apiError, resolveCaller } from "@/lib/api/guard"
import { loadLinkStats } from "@/lib/profile/linkPage"

export const runtime = "nodejs"

/** A year of one link page's counts as a CSV file. Any paid plan, like the per-link numbers in it. */
export async function GET(request: Request) {
  const caller = await resolveCaller()
  if (!caller.user || !caller.supabase) return apiError("unauthorized", 401, { message: "Log in to download your stats." })
  if (caller.plan === "free") return apiError("plan_required", 402, { message: "Downloading stats is part of Starter and Pro." })
  const slug = new URL(request.url).searchParams.get("page") ?? ""
  if (slug && !PAGE_SLUG.test(slug)) return apiError("not_found", 404)
  // The owner's own client: row level security returns only their pages and counts.
  const [{ data, error }, rows] = await Promise.all([
    caller.supabase.from("link_pages").select("*").eq("user_id", caller.user.id),
    loadLinkStats(caller.supabase, caller.user.id, dayBack(363)),
  ])
  const page = data?.find((p) => (p.slug ?? "") === slug)
  if (error || !page) return apiError(error ? "load_failed" : "not_found", error ? 503 : 404)
  // The byte order mark makes Excel read the file as UTF-8.
  return new Response(`\uFEFF${statsCsv(rows.filter((r) => r.page === slug), readPage(page.page))}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="link-page-${slug || "main"}-${dayBack(0)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  })
}
