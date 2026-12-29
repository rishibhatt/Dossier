import "server-only"

import { deviceOf, sourceOf } from "@/features/links/stats"
import { BOT_UA } from "@/lib/analytics"
import { allowRate, clientIpFromHeaders, hashIp } from "@/lib/api/guard"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

/** Site stats share the link page table. A link page's slug never holds ":", so the two cannot collide. */
export const sitePageKey = (slug: string) => `site:${slug}`

/** A real browser on our own page: not a bot, a script or a request from another site. Browsers send Origin with every POST. */
export function fromOwnPage(headers: Headers): boolean {
  const ua = headers.get("user-agent") ?? ""
  const from = headers.get("sec-fetch-site")
  return Boolean(ua) && !BOT_UA.test(ua) && Boolean(headers.get("origin")) && (!from || from === "same-origin")
}

/** The visitor's country as Netlify sees it, "" elsewhere. Only the two letters are used; the address is not kept. */
function countryOf(headers: Headers): string {
  let code = headers.get("x-country") ?? ""
  try {
    code = (globalThis as { Netlify?: { context?: { geo?: { country?: { code?: string } } } } }).Netlify?.context?.geo?.country?.code ?? code
  } catch {
    /* outside a Netlify request: the header, if any, is all there is */
  }
  return /^[A-Z]{2}$/.test(code) ? code : ""
}

/**
 * What one hit adds, as `link_id` keys (see features/links/stats), or [] when it must not count. `link` "" is a visit.
 * One visitor is one address and browser together, so people sharing an office or mobile network are told apart: a visit
 * counts once in 24 hours, a click once per link per hour. Past 120 counted events an hour from one address, nothing
 * more counts, so changing browser names cannot run a number up.
 */
export async function hitKeys(headers: Headers, where: string, link: string, ref: string): Promise<string[]> {
  const ua = headers.get("user-agent") ?? ""
  const ip = clientIpFromHeaders(headers)
  const visitor = `v:${hashIp(`${ip}|${ua}`)}:${where}`
  const ok = link ? await allowRate(`${visitor}:${link}`, "link_click", 1, "1 hour") : await allowRate(visitor, "link_view", 1, "24 hours")
  if (!ok || !(await allowRate(`ip:${hashIp(ip)}:${where}`, "link_ip", 120, "1 hour"))) return []
  const from = sourceOf(ref, ua)
  if (link) {
    // The first link this visitor opens today also counts them as someone who opened a link (the click rate).
    return (await allowRate(visitor, "link_act", 1, "24 hours")) ? [link, `act:${from}`] : [link]
  }
  const country = countryOf(headers)
  return ["", `src:${from}`, `dev:${deviceOf(ua)}`, `hr:${new Date().getUTCHours()}`, ...(country ? [`geo:${country}`] : [])]
}

export async function saveHits(userId: string, page: string, keys: string[]): Promise<void> {
  const admin = createAdminSupabaseClient()
  if (!admin) return
  // `p_page` only when it is not the main link page: that one keeps counting before migration 20261224120000 has run.
  const saved = await Promise.all(keys.map((k) => admin.rpc("bump_link_page", { p_user: userId, p_link: k, ...(page ? { p_page: page } : {}) })))
  const error = saved.find((s) => s.error)?.error
  if (error) console.error("[stats] count failed:", error.message)
}
