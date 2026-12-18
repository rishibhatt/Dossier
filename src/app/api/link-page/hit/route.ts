import { z } from "zod"

import { BOT_UA } from "@/lib/analytics"
import { allowRate, clientIpFromHeaders, hashIp, resolveCaller } from "@/lib/api/guard"
import { loadLinkPage } from "@/lib/profile/linkPage"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

const bodySchema = z.object({ handle: z.string().max(40), link: z.string().regex(/^[\w-]{1,24}$/).optional() })

/**
 * Counts a view of /l/<handle> (no `link`) or a click on one of its links. Same rules as portfolio views: bots and
 * the owner are not counted, one address counts one view a day and one click per link an hour, and only links that
 * are on the page count. Always 204, so the page never waits on it or learns anything from it.
 */
export async function POST(request: Request) {
  const none = new Response(null, { status: 204 })
  if (BOT_UA.test(request.headers.get("user-agent") ?? "")) return none
  // sendBeacon posts text/plain, so the body is read as text.
  const parsed = bodySchema.safeParse(await request.text().then((t) => JSON.parse(t)).catch(() => null))
  const admin = createAdminSupabaseClient()
  if (!parsed.success || !admin) return none
  const { handle, link = "" } = parsed.data

  const row = await loadLinkPage(handle)
  if (!row?.userId) return none
  if (link && !row.page.links.some((l) => l.id === link && l.on)) return none
  const caller = await resolveCaller()
  if (caller.user?.id === row.userId) return none

  const ip = hashIp(clientIpFromHeaders(request.headers))
  const ok = link ? await allowRate(`ip:${ip}:l:${row.handle}:${link}`, "link_click", 1, "1 hour") : await allowRate(`ip:${ip}:l:${row.handle}`, "link_view", 1, "24 hours")
  if (ok) await admin.rpc("bump_link_page", { p_user: row.userId, p_link: link })
  return none
}
