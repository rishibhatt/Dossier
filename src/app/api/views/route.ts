import { z } from "zod"

import { openedKey } from "@/features/links/stats"
import { fromOwnPage, hitKeys, saveHits, sitePageKey } from "@/lib/analytics/hit"
import { resolveCaller } from "@/lib/api/guard"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

const bodySchema = z.object({
  slug: z.string().regex(/^[\w-]{4,40}$/),
  /** The address of a link opened on the site. Left out for a visit. */
  link: z.string().max(500).optional(),
  ref: z.string().max(500).catch(""),
})

/**
 * Counts a visit to a published site (sent once per browser per day, after a scroll or tap), or a link opened on it.
 * Same rules as link pages (`hitKeys`), and the owner never counts. Visits stay in `portfolio_views`, where they have
 * always been, so earlier counts carry on; what is known about them (source, country, device, hour) and the links
 * opened go to the shared stats table.
 */
export async function POST(request: Request) {
  const none = new Response(null, { status: 204 })
  if (!fromOwnPage(request.headers)) return none
  const parsed = bodySchema.safeParse(await request.text().then((t) => JSON.parse(t)).catch(() => null))
  const admin = createAdminSupabaseClient()
  if (!parsed.success || !admin) return none
  const { slug, link, ref } = parsed.data

  const { data: site } = await admin.from("published_portfolios").select(link ? "user_id, payload" : "user_id").eq("slug", slug).maybeSingle<{ user_id: string | null; payload?: unknown }>()
  if (!site) return none
  const caller = await resolveCaller()
  if (caller.user && caller.user.id === site.user_id) return none
  const key = link ? openedKey(link, JSON.stringify(site.payload)) : ""
  if (key === null) return none

  const keys = await hitKeys(request.headers, `s:${slug}`, key, ref)
  if (keys.includes("")) await admin.rpc("bump_portfolio_view", { p_slug: slug })
  if (site.user_id) await saveHits(site.user_id, sitePageKey(slug), keys.filter(Boolean))
  return none
}
