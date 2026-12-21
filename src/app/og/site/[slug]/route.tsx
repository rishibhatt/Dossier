import { siteCard } from "@/lib/og/specimenCard"
import { canonicalPathFor, loadPublishedBySlug } from "@/lib/portfolio/published"
import { siteConfig } from "@/config/site"
import { seoOf, SHARE_STYLES, type ShareStyle } from "@/lib/portfolio/siteSeo"

export const runtime = "nodejs"

type Doc = { meta?: { title?: string }; sections?: { type?: string; data?: { name?: string; title?: string; tagline?: string; imageUrl?: string | null } }[] }
type Tokens = { colors?: { bg?: string; text?: string; textMuted?: string; surface?: string; primary?: string; accent?: string }; typography?: { displayFont?: string } }

const hex = (v: unknown, fallback: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)

/**
 * Share card for a published site (/p and /u pages point og:image here), in the site's own colours and face.
 * `?s=line|name|photo` previews another style for the dashboard; otherwise the owner's saved choice.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const row = await loadPublishedBySlug(slug)
  const payload = row?.payload as { document?: Doc; designConfig?: { tokens?: Tokens } } | undefined
  const doc = payload?.document
  if (!doc) return new Response("Not found", { status: 404 })
  const hero = doc.sections?.find((s) => s.type === "hero")?.data
  const asked = new URL(req.url).searchParams.get("s")
  const style: ShareStyle = SHARE_STYLES.find((s) => s === asked) ?? seoOf(row?.payload).image ?? "name"
  const t = payload?.designConfig?.tokens
  const photo = typeof hero?.imageUrl === "string" && /^https:\/\//.test(hero.imageUrl) ? hero.imageUrl : null
  const bg = hex(t?.colors?.bg, "#ffffff")
  const ink = hex(t?.colors?.text, "#0b0b0c")
  const res = await siteCard({
    style,
    name: (hero?.name || doc.meta?.title || "Portfolio").trim().slice(0, 60),
    role: (hero?.title ?? "").trim().slice(0, 70),
    line: (hero?.tagline ?? "").trim(),
    bg,
    ink,
    muted: hex(t?.colors?.textMuted, ink),
    surface: hex(t?.colors?.surface, bg),
    accent: hex(t?.colors?.accent, hex(t?.colors?.primary, ink)),
    address: `${new URL(siteConfig.url).host}${await canonicalPathFor(row!)}`,
    font: typeof t?.typography?.displayFont === "string" ? t.typography.displayFont : "",
    photo,
  })
  // Owners change these: let link previews refresh within the hour (the page also adds ?v= when settings change).
  res.headers.set("Cache-Control", asked ? "private, max-age=60" : "public, max-age=3600, s-maxage=3600")
  return res
}
