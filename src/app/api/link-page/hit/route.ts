import { z } from "zod"

import { fromOwnPage, hitKeys, saveHits } from "@/lib/analytics/hit"
import { resolveCaller } from "@/lib/api/guard"
import { loadLinkPage } from "@/lib/profile/linkPage"

export const runtime = "nodejs"

const bodySchema = z.object({
  handle: z.string().max(40),
  page: z.string().max(30).default(""),
  link: z.string().regex(/^[\w-]{1,24}$/).optional(),
  ref: z.string().max(500).catch(""),
})

/**
 * Counts a visit to a link page (no `link`) or a click on one of its links.
 * What counts: a real browser on our own page (not a bot, not a request from another site or a script), not the
 * owner, and a link that is on that page now. How often one visitor counts: see `hitKeys`.
 * Where the visitor came from is kept only as a category ("instagram"), never as an address.
 * Always 204, so the page never waits on it or learns anything from it.
 */
export async function POST(request: Request) {
  const none = new Response(null, { status: 204 })
  if (!fromOwnPage(request.headers)) return none
  // sendBeacon posts text/plain, so the body is read as text.
  const parsed = bodySchema.safeParse(await request.text().then((t) => JSON.parse(t)).catch(() => null))
  if (!parsed.success) return none
  const { handle, page, link = "", ref } = parsed.data

  const row = await loadLinkPage(handle, page)
  if (!row?.userId) return none
  if (link && !row.page.links.some((l) => l.id === link && l.on)) return none
  const caller = await resolveCaller()
  if (caller.user?.id === row.userId) return none

  await saveHits(row.userId, row.slug, await hitKeys(request.headers, `l:${row.handle}${row.slug ? `/${row.slug}` : ""}`, link, ref))
  return none
}
