import { z } from "zod"

/**
 * The link-in-bio page: one shape for the editor draft (kept in localStorage), the saved row
 * (`link_pages.page`) and the public page at /l/<username>. Pure, so the browser and the server share it.
 * No image is ever stored: the photo and favicons are https URLs the browser loads from their own hosts.
 */

/** The free cap on links per page; the site copy says "up to 100" to match. */
export const MAX_LINKS = 100

/**
 * Looks, all free. Each owns its palette and type (Dossier Links' own faces, src/features/links/fonts.ts).
 * `style`: "rows" is text rows over hairlines, "outline" is ruled pills, "pill" is filled pills.
 * Colours: Links red and Dossier's house set. No violet, no orange, no cream.
 */
export const THEMES = {
  atelier: { label: "Atelier", face: "serif", style: "rows", bg: "#ffffff", ink: "#121214", mute: "#6b6b70", btn: "transparent", btnInk: "#121214", line: "rgba(18, 18, 20, 0.14)", accent: "#121214" },
  noir: { label: "Noir", face: "serif", style: "outline", bg: "#0d0d0f", ink: "#f4f4f5", mute: "#a1a1a8", btn: "transparent", btnInk: "#f4f4f5", line: "rgba(244, 244, 245, 0.24)", accent: "#ffb7da" },
  blush: { label: "Blush", face: "sans", style: "pill", bg: "#f8dfe5", ink: "#2b1219", mute: "#7a4b57", btn: "#ffffff", btnInk: "#2b1219", line: "rgba(43, 18, 25, 0.1)", accent: "#e8344a" },
  jade: { label: "Jade", face: "serif", style: "pill", bg: "#12382d", ink: "#eef5f0", mute: "#a9c4b6", btn: "#eef5f0", btnInk: "#12382d", line: "rgba(238, 245, 240, 0.2)", accent: "#c9f0d8" },
  cobalt: { label: "Cobalt", face: "sans", style: "pill", bg: "#2148d9", ink: "#ffffff", mute: "rgba(255, 255, 255, 0.8)", btn: "#ffffff", btnInk: "#0b0b0c", line: "rgba(255, 255, 255, 0.3)", accent: "#ffd84a" },
  signal: { label: "Signal", face: "sans", style: "pill", bg: "#e8344a", ink: "#ffffff", mute: "rgba(255, 255, 255, 0.84)", btn: "#ffffff", btnInk: "#1a0b0f", line: "rgba(255, 255, 255, 0.3)", accent: "#1a0b0f" },
  // An ID card on a lanyard: a white card on cool grey, a red band, a barcode, a slow holographic sheen.
  badge: { label: "Badge", face: "sans", style: "rows", bg: "#dfe3ea", ink: "#141418", mute: "#5d6270", btn: "transparent", btnInk: "#141418", line: "rgba(20, 20, 24, 0.12)", accent: "#e8344a" },
  // A woven carpet: madder field, a zigzag border woven in three colours, an octagon medallion for the photo.
  carpet: { label: "Carpet", face: "serif", style: "pill", bg: "#6b1824", ink: "#fbf5ee", mute: "rgba(251, 245, 238, 0.78)", btn: "#fbf5ee", btnInk: "#3a0b13", line: "rgba(251, 245, 238, 0.24)", accent: "#e7b443" },
  // Jaipur block print: indigo with a printed buti lattice, an arched jharokha frame and turmeric accents.
  jaipur: { label: "Jaipur", face: "serif", style: "pill", bg: "#1c2a5c", ink: "#f8f4ec", mute: "rgba(248, 244, 236, 0.76)", btn: "#f8f4ec", btnInk: "#1c2a5c", line: "rgba(248, 244, 236, 0.22)", accent: "#e7b443" },
  // Night with a slow aurora of Links red and cobalt behind glass buttons.
  nova: { label: "Nova", face: "sans", style: "outline", bg: "#09090d", ink: "#ffffff", mute: "rgba(255, 255, 255, 0.66)", btn: "transparent", btnInk: "#ffffff", line: "rgba(255, 255, 255, 0.22)", accent: "#ffb7da" },
} as const

/** Looks retired on 2026-12-18, mapped to the nearest new one so saved pages and drafts keep a look. */
const RETIRED: Record<string, ThemeId> = { specimen: "atelier", ink: "noir", card: "blush", marquee: "cobalt", highlight: "noir", poster: "cobalt", bento: "blush", flap: "noir", paper: "atelier", stock: "atelier" }
const themeOf = (v: unknown) => (typeof v === "string" ? (RETIRED[v] ?? v) : v)

export type ThemeId = keyof typeof THEMES
export const THEME_IDS = Object.keys(THEMES) as ThemeId[]

/**
 * `featured`: shown larger (a wide tile in grid looks). One per page; the first one wins.
 * `icon`: show it in the row of logos under the buttons instead of as a button (known profiles only).
 * `favicon`: an https icon URL read from the site's own tags when the link was added (websites only).
 */
export type LinkItem = { id: string; title: string; url: string; on: boolean; icon: boolean; favicon?: string; featured?: boolean }

/** `photo` on: show `photoUrl`, or the account photo when `photoUrl` is empty. */
export type LinkPage = { name: string; bio: string; theme: ThemeId; photo: boolean; photoUrl: string; links: LinkItem[] }

export const blankPage = (): LinkPage => ({ name: "", bio: "", theme: "atelier", photo: false, photoUrl: "", links: [] })

/** Known profiles: the name suggested as a title, and the key of its logo in brandIcons. */
const PLATFORMS: [RegExp, string, string][] = [
  [/(^|\.)linkedin\.com$/, "LinkedIn", "linkedin"],
  [/(^|\.)github\.com$/, "GitHub", "github"],
  [/(^|\.)gitlab\.com$/, "GitLab", "gitlab"],
  [/(^|\.)(x|twitter)\.com$/, "X", "x"],
  [/(^|\.)instagram\.com$/, "Instagram", "instagram"],
  [/(^|\.)threads\.(net|com)$/, "Threads", "threads"],
  [/(^|\.)bsky\.app$/, "Bluesky", "bluesky"],
  [/(^|\.)tiktok\.com$/, "TikTok", "tiktok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube", "youtube"],
  [/(^|\.)(facebook\.com|fb\.com)$/, "Facebook", "facebook"],
  [/(^|\.)behance\.net$/, "Behance", "behance"],
  [/(^|\.)dribbble\.com$/, "Dribbble", "dribbble"],
  [/(^|\.)figma\.com$/, "Figma", "figma"],
  [/(^|\.)medium\.com$/, "Medium", "medium"],
  [/(^|\.)substack\.com$/, "Substack", "substack"],
  [/(^|\.)spotify\.com$/, "Spotify", "spotify"],
  [/(^|\.)soundcloud\.com$/, "SoundCloud", "soundcloud"],
  [/(^|\.)twitch\.tv$/, "Twitch", "twitch"],
  [/(^|\.)(discord\.gg|discord\.com)$/, "Discord", "discord"],
  [/(^|\.)(wa\.me|whatsapp\.com)$/, "WhatsApp", "whatsapp"],
  [/(^|\.)(t\.me|telegram\.me)$/, "Telegram", "telegram"],
  [/(^|\.)pinterest\.[a-z.]+$/, "Pinterest", "pinterest"],
  [/(^|\.)reddit\.com$/, "Reddit", "reddit"],
  [/(^|\.)snapchat\.com$/, "Snapchat", "snapchat"],
  [/(^|\.)codepen\.io$/, "CodePen", "codepen"],
  [/(^|\.)stackoverflow\.com$/, "Stack Overflow", "stackoverflow"],
  [/(^|\.)kaggle\.com$/, "Kaggle", "kaggle"],
  [/(^|\.)producthunt\.com$/, "Product Hunt", "producthunt"],
]

/**
 * What a typed link means as an href: `name@site.com` becomes mailto:, a bare host gets https://.
 * Anything else that is not http(s) or mailto (javascript:, data:...) returns null and is never rendered.
 */
export function normalizeUrl(raw: string): string | null {
  const s = raw.trim()
  if (!s) return null
  if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(s)) return `mailto:${s}`
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`
  try {
    const u = new URL(withScheme)
    if (u.protocol === "mailto:") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.pathname) ? u.href : null
    if (u.protocol !== "https:" && u.protocol !== "http:") return null
    if (!u.hostname.includes(".") || u.username || u.password) return null
    return u.href
  } catch {
    return null
  }
}

/** An image URL safe to put in <img src>: https only (no mixed content, no data: or javascript:). */
export function safeImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  const href = normalizeUrl(raw)
  return href?.startsWith("https://") ? href : null
}

export function platformOf(href: string): { name: string; key: string } | null {
  if (href.startsWith("mailto:")) return { name: "Email", key: "email" }
  try {
    const host = new URL(href).hostname.toLowerCase()
    const hit = PLATFORMS.find(([re]) => re.test(host))
    return hit ? { name: hit[1], key: hit[2] } : null
  } catch {
    return null
  }
}

/** A title for a freshly pasted link: the platform's name, else the bare host ("rishab.design"). */
export function guessTitle(href: string): string {
  const p = platformOf(href)
  if (p) return p.name
  try {
    return new URL(href).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

/** Short display form of a link: no scheme, no trailing slash. */
export const displayUrl = (href: string) => href.replace(/^(https?:\/\/(www\.)?|mailto:)/, "").replace(/\/$/, "")

/** `github.com/<name>.png` is the account's public avatar: a photo with nothing stored here. */
export function githubPhoto(page: LinkPage): string | null {
  for (const l of page.links) {
    const m = normalizeUrl(l.url)?.match(/^https:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/?$/)
    if (m) return `https://github.com/${m[1]}.png`
  }
  return null
}

/** The live links a page shows, split into buttons and the logo row, each with a safe href. */
export function visibleLinks(page: LinkPage) {
  const live = page.links.flatMap((l) => {
    const href = l.on ? normalizeUrl(l.url) : null
    return href ? [{ ...l, href, title: l.title.trim() || guessTitle(href), platform: platformOf(href), favicon: safeImageUrl(l.favicon) }] : []
  })
  return { buttons: live.filter((l) => !(l.icon && l.platform)), icons: live.filter((l) => l.icon && l.platform) }
}

const linkSchema = z.object({
  id: z.string().regex(/^[\w-]{1,24}$/),
  title: z.string().trim().max(60),
  url: z.string().trim().max(500),
  on: z.boolean(),
  icon: z.boolean(),
  favicon: z.string().trim().max(500).optional(),
  featured: z.boolean().optional(),
})

/** Request body for saving: the page and whether it is live. Links are normalized and checked after parsing. */
export const linkPageBodySchema = z.object({
  page: z.object({
    name: z.string().trim().min(1).max(60),
    bio: z.string().trim().max(160),
    // Retired looks map to their nearest new one; anything else unknown falls back to the first look.
    theme: z.preprocess(themeOf, z.enum(THEME_IDS as [ThemeId, ...ThemeId[]])).catch("atelier"),
    photo: z.boolean(),
    photoUrl: z.string().trim().max(500).catch(""),
    links: z.array(linkSchema).max(MAX_LINKS),
  }),
  published: z.boolean(),
})

/**
 * The page as stored: empty rows dropped, every URL normalized, image URLs kept only when https. Returns the
 * position of the first link that is not a usable http(s) or mailto address, so the editor can point at it.
 */
export function cleanPage(page: LinkPage): { ok: true; page: LinkPage } | { ok: false; badLink: number } {
  const links: LinkItem[] = []
  let featured = false
  for (const [k, l] of page.links.entries()) {
    if (!l.url.trim()) continue
    const href = normalizeUrl(l.url)
    if (!href) return { ok: false, badLink: k }
    const favicon = safeImageUrl(l.favicon)
    const feat: boolean = Boolean(l.featured) && !featured
    featured ||= feat
    links.push({ id: l.id, title: l.title, url: href, on: l.on, icon: l.icon, ...(favicon ? { favicon } : {}), ...(feat ? { featured: true } : {}) })
  }
  return { ok: true, page: { ...page, photoUrl: safeImageUrl(page.photoUrl) ?? "", links } }
}

/** A stored row or saved draft read back defensively: anything that no longer parses shows as a blank page. */
export function readPage(raw: unknown): LinkPage {
  const parsed = linkPageBodySchema.shape.page.safeParse(raw)
  return parsed.success ? parsed.data : blankPage()
}

/** Drafts from before photoUrl and the new looks: fill what is missing so old drafts keep working. */
export function upgradeDraft(p: Partial<LinkPage> & Pick<LinkPage, "links">): LinkPage {
  return { ...blankPage(), ...p, theme: (() => {
      const t = themeOf(p.theme)
      return typeof t === "string" && t in THEMES ? (t as ThemeId) : "atelier"
    })(), photoUrl: p.photoUrl ?? "" }
}
