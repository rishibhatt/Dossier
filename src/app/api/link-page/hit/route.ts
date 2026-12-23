import { z } from "zod"

import { deviceOf, sourceOf } from "@/features/links/stats"
import { BOT_UA } from "@/lib/analytics"
import { allowRate, clientIpFromHeaders, hashIp, resolveCaller } from "@/lib/api/guard"
import { loadLinkPage } from "@/lib/profile/linkPage"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

const bodySchema = z.object({
  handle: z.string().max(40),
  page: z.string().max(30).default(""),
  link: z.string().regex(/^[\w-]{1,24}$/).optional(),
  ref: z.string().max(500).catch(""),
})

/** The visitor's country as Netlify sees it, "" elsewhere. Only the two letters are used; the address is not kept. */
function countryOf(): string {
  try {
    const code = (globalThis as { Netlify?: { context?: { geo?: { country?: { code?: string } } } } }).Netlify?.context?.geo?.country?.code ?? ""
    return /^[A-Z]{2}$/.test(code) ? code : ""
  } catch {
    return ""
  }
}

/**
 * Counts a visit to a link page (no `link`) or a click on one of its links.
 * What counts: a real browser on our own page (not a bot, not a request from another site or a script), not the
 * owner, and a link that is on that page now. One visitor is one address and browser together, so people sharing an
 * office or mobile network are told apart: a visit counts once in 24 hours, a click once per link per hour. Past 120
 * counted events an hour from one address, nothing more counts, so changing browser names cannot run a number up.
 * Where the visitor came from is kept only as a category ("instagram"), never as an address.
 * Always 204, so the page never waits on it or learns anything from it.
 */
export async function POST(request: Request) {
  const none = new Response(null, { status: 204 })
  const ua = request.headers.get("user-agent") ?? ""
  // Browsers send Origin with every beacon, and newer ones also say whether it came from our own site.
  const site = request.headers.get("sec-fetch-site")
  if (!ua || BOT_UA.test(ua) || !request.headers.get("origin") || (site && site !== "same-origin")) return none
  // sendBeacon posts text/plain, so the body is read as text.
  const parsed = bodySchema.safeParse(await request.text().then((t) => JSON.parse(t)).catch(() => null))
  const admin = createAdminSupabaseClient()
  if (!parsed.success || !admin) return none
  const { handle, page, link = "", ref } = parsed.data

  const row = await loadLinkPage(handle, page)
  if (!row?.userId) return none
  if (link && !row.page.links.some((l) => l.id === link && l.on)) return none
  const caller = await resolveCaller()
  if (caller.user?.id === row.userId) return none

  const ip = clientIpFromHeaders(request.headers)
  const where = `l:${row.handle}${row.slug ? `/${row.slug}` : ""}`
  const visitor = `v:${hashIp(`${ip}|${ua}`)}:${where}`
  const ok = link ? await allowRate(`${visitor}:${link}`, "link_click", 1, "1 hour") : await allowRate(visitor, "link_view", 1, "24 hours")
  if (!ok || !(await allowRate(`ip:${hashIp(ip)}:${where}`, "link_ip", 120, "1 hour"))) return none
  const userId = row.userId
  const from = sourceOf(ref, ua)
  const keys = [link]
  if (!link) {
    const country = countryOf()
    keys.push(`src:${from}`, `dev:${deviceOf(ua)}`, ...(country ? [`geo:${country}`] : []))
  }
  // The first link this visitor opens today also counts them as someone who opened a link (the click rate).
  else if (await allowRate(visitor, "link_act", 1, "24 hours")) keys.push(`act:${from}`)
  // `p_page` only for extra pages: the main one keeps counting before migration 20261224120000 has run.
  const saved = await Promise.all(keys.map((k) => admin.rpc("bump_link_page", { p_user: userId, p_link: k, ...(row.slug ? { p_page: row.slug } : {}) })))
  const error = saved.find((s) => s.error)?.error
  if (error) console.error("[link-page] count failed:", error.message)
  return none
}
