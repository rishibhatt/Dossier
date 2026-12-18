import { z } from "zod"

/** How a published site shows up in search results and link previews. Stored as `payload.seo`; every field optional. */
export const SEO_LIMITS = { title: 60, description: 160 } as const
export const SHARE_STYLES = ["name", "line", "photo"] as const
export type ShareStyle = (typeof SHARE_STYLES)[number]

export const siteSeoSchema = z.object({
  title: z.string().trim().max(SEO_LIMITS.title).optional(),
  description: z.string().trim().max(SEO_LIMITS.description).optional(),
  image: z.enum(SHARE_STYLES).optional(),
})
export type SiteSeo = z.infer<typeof siteSeoSchema>

/** Reads `payload.seo` from a stored row, dropping anything malformed. */
export function seoOf(payload: unknown): SiteSeo {
  const parsed = siteSeoSchema.safeParse((payload as { seo?: unknown } | null)?.seo ?? {})
  return parsed.success ? parsed.data : {}
}

/** Changes when the share settings change, so link previews fetch the new card instead of a cached one. */
export const seoVersion = (seo: SiteSeo) => [...JSON.stringify(seo)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)

/** The share card URL for a site, as /p and /u pages and the dashboard preview ask for it. */
export const shareImagePath = (slug: string, seo: SiteSeo) => `/og/site/${encodeURIComponent(slug)}?v=${seoVersion(seo)}`
