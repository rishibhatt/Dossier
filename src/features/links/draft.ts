import { cleanPage, type LinkPage } from "../tools/linkPage"

/**
 * Which version the Studio opens with: the draft kept in this browser, or the page saved in the account. Pure, so the
 * rules are checked by scripts/link-page/draft.check.ts.
 */

/** Kept beside the draft: the saved version it was made from, and whose it is. Missing until the draft meets an account. */
export type DraftBase = { user: string; at: string | null; page: LinkPage | null }

const sorted = (_: string, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v)
const text = (p: LinkPage) => {
  const c = cleanPage(p)
  return JSON.stringify(c.ok ? c.page : p, sorted)
}
/** Same page once saved, whatever order its fields were written in. */
export const samePage = (a: LinkPage | null, b: LinkPage | null) => (a && b ? text(a) === text(b) : a === b)
export const isBlank = (p: LinkPage | null) => !p || !(p.name.trim() || p.bio.trim() || p.links.length)

/**
 * "saved": open the account's page. "draft": keep the draft, it was made from the saved version (or nothing is saved).
 * "ask": the two differ and neither is known to be newer, so the person picks. "other": the draft belongs to another
 * account that used this browser; put it aside and open this account's page.
 */
export function pickDraft({ draft, base, saved, at, user }: { draft: LinkPage | null; base: DraftBase | null; saved: LinkPage | null; at: string | null; user: string }): "saved" | "draft" | "ask" | "other" {
  // Edited while signed out and nothing saved here yet: it is this person's first page, whoever used the browser before.
  if (base && base.user !== user) return !saved && !isBlank(draft) && !samePage(draft, base.page) ? "draft" : "other"
  if (isBlank(draft)) return "saved"
  if (!saved || samePage(draft, saved)) return "draft"
  if (!base) return "ask"
  if (base.at === at) return "draft"
  // Published from another device since. An untouched draft simply moves on; an edited one is never thrown away.
  return samePage(draft, base.page) ? "saved" : "ask"
}
