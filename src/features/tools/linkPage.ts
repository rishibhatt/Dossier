import { z } from "zod"

/**
 * The link-in-bio page: one shape for the editor draft (kept in localStorage), the saved row
 * (`link_pages.page`) and the public page at /l/<username>. Pure, so the browser and the server share it.
 * No image is ever stored: the photo and favicons are https URLs the browser loads from their own hosts.
 */

/** Fair-use ceiling only: the site sells "unlimited links". Needs migration 20261220120000 (page size cap). */
export const MAX_LINKS = 1000

/**
 * Looks, all free. Each owns its palette and type (Dossier Links' own faces, src/features/links/fonts.ts).
 * `style`: "rows" is text rows over hairlines, "outline" is ruled pills, "pill" is filled pills, "tiles" is a grid, "cover" is a magazine cover, "board" a departures board, "stickers" and "posters" are tilted.
 * Colours: Links red and Dossier's house set. No violet, no orange, no cream.
 */
export const THEMES = {
  // Minimal. Paper: an editorial list on white, a big serif name, hairline rows that fill with ink under the finger.
  paper: { label: "Paper", face: "serif", style: "rows", bg: "#ffffff", ink: "#121214", mute: "#6b6b70", btn: "transparent", btnInk: "#121214", line: "rgba(18, 18, 20, 0.14)", accent: "#e8344a" },
  // Minimal. Ink: black, a condensed heavy name, ruled pills that fill white from wherever the pointer enters.
  ink: { label: "Ink", face: "sans", style: "outline", bg: "#0c0c0e", ink: "#f4f4f5", mute: "#a1a1a8", btn: "transparent", btnInk: "#f4f4f5", line: "rgba(244, 244, 245, 0.26)", accent: "#f4f4f5" },
  // Minimal. Field: one saturated colour fills the screen (FIELD_TINTS), white pills, the name set huge.
  field: { label: "Field", face: "sans", style: "pill", bg: "#e8344a", ink: "#ffffff", mute: "rgba(255, 255, 255, 0.84)", btn: "#ffffff", btnInk: "#1a0b0f", line: "rgba(255, 255, 255, 0.3)", accent: "#1a0b0f" },
  blush: { label: "Blush", face: "sans", style: "pill", bg: "#f8dfe5", ink: "#2b1219", mute: "#7a4b57", btn: "#ffffff", btnInk: "#2b1219", line: "rgba(43, 18, 25, 0.1)", accent: "#e8344a" },
  // Designed. Cover: a magazine cover. The photo fills the top, the name is the masthead, links are cover lines.
  cover: { label: "Cover", face: "sans", style: "cover", bg: "#ffffff", ink: "#111113", mute: "#5d5d66", btn: "transparent", btnInk: "#111113", line: "rgba(17, 17, 19, 0.12)", accent: "#e8344a" },
  // Designed. Bento: a grid of tiles on soft grey, the featured link wide, each tile its site's own icon.
  bento: { label: "Bento", face: "sans", style: "tiles", bg: "#efeef1", ink: "#141418", mute: "#5d5d66", btn: "#ffffff", btnInk: "#141418", line: "rgba(20, 20, 24, 0.08)", accent: "#e8344a" },
  // An ID card on a lanyard: a white card on cool grey, a red band, a barcode, a slow holographic sheen.
  badge: { label: "Badge", face: "sans", style: "rows", bg: "#dfe3ea", ink: "#141418", mute: "#5d6270", btn: "transparent", btnInk: "#141418", line: "rgba(20, 20, 24, 0.12)", accent: "#e8344a" },
  // A woven carpet: madder field, a zigzag border woven in three colours, an octagon medallion for the photo.
  carpet: { label: "Carpet", face: "serif", style: "pill", bg: "#6b1824", ink: "#fbf5ee", mute: "rgba(251, 245, 238, 0.78)", btn: "#fbf5ee", btnInk: "#3a0b13", line: "rgba(251, 245, 238, 0.24)", accent: "#e7b443" },
  // Jaipur block print: indigo with a printed buti lattice, an arched jharokha frame and turmeric accents.
  jaipur: { label: "Jaipur", face: "serif", style: "pill", bg: "#1c2a5c", ink: "#f8f4ec", mute: "rgba(248, 244, 236, 0.76)", btn: "#f8f4ec", btnInk: "#1c2a5c", line: "rgba(248, 244, 236, 0.22)", accent: "#e7b443" },
  // Animated. Split-flap: a station departures board. The name and each title flip through letters into place.
  flap: { label: "Split-flap", face: "sans", style: "board", bg: "#121214", ink: "#f4f1e8", mute: "#8e8e96", btn: "#1d1d21", btnInk: "#f4f1e8", line: "rgba(244, 241, 232, 0.1)", accent: "#ffd84a" },
  // Animated. Stickers: links are stickers slapped on at angles. They drop in, straighten under the pointer and can be dragged.
  stickers: { label: "Stickers", face: "sans", style: "stickers", bg: "#eef0f5", ink: "#141418", mute: "#5d6270", btn: "#e8344a", btnInk: "#ffffff", line: "rgba(20, 20, 24, 0.1)", accent: "#2148d9" },
  // Animated. Marquee: the bio runs as a red ticker; the links hang as tilted posters that straighten as they scroll in.
  marquee: { label: "Marquee", face: "sans", style: "posters", bg: "#ffb7da", ink: "#160c10", mute: "#5b2a3a", btn: "#160c10", btnInk: "#ffb7da", line: "rgba(22, 12, 16, 0.14)", accent: "#e8344a" },
  // Animated. Aurora: night with a slow red and cobalt aurora, glass buttons lit by a glow that follows the pointer.
  aurora: { label: "Aurora", face: "sans", style: "outline", bg: "#09090d", ink: "#ffffff", mute: "rgba(255, 255, 255, 0.66)", btn: "transparent", btnInk: "#ffffff", line: "rgba(255, 255, 255, 0.22)", accent: "#ffb7da" },
} as const

/** Field's grounds: one colour fills the page. `ink` is the text and button text on that ground. No violet, no orange. */
export const FIELD_TINTS = {
  red: { label: "Red", bg: "#e8344a", ink: "#ffffff", btnInk: "#1a0b0f" },
  cobalt: { label: "Cobalt", bg: "#2148d9", ink: "#ffffff", btnInk: "#0b0b0c" },
  forest: { label: "Forest", bg: "#12382d", ink: "#eef5f0", btnInk: "#12382d" },
  pink: { label: "Pink", bg: "#ffb7da", ink: "#2b1219", btnInk: "#2b1219" },
  sun: { label: "Sun", bg: "#ffd84a", ink: "#1a1408", btnInk: "#1a1408" },
  ink: { label: "Ink", bg: "#160c10", ink: "#ffffff", btnInk: "#160c10" },
} as const
export type TintId = keyof typeof FIELD_TINTS
export const TINT_IDS = Object.keys(FIELD_TINTS) as TintId[]

/** Retired looks, mapped to the nearest live one (and a Field colour) so saved pages and drafts keep their feel. */
const RETIRED: Record<string, ThemeId> = { specimen: "paper", card: "blush", highlight: "ink", poster: "field", stock: "paper", nova: "aurora", atelier: "paper", noir: "ink", cobalt: "field", signal: "field", jade: "field" }
const RETIRED_TINT: Record<string, TintId> = { poster: "cobalt", cobalt: "cobalt", signal: "red", jade: "forest" }
const themeOf = (v: unknown) => (typeof v === "string" ? (RETIRED[v] ?? v) : v)
/** Before parsing: a retired Field-like look brings its colour along as `tint`. */
const withLegacyTint = (raw: unknown) => {
  if (!raw || typeof raw !== "object") return raw
  const r = raw as { theme?: unknown; tint?: unknown }
  return typeof r.theme === "string" && RETIRED_TINT[r.theme] && !r.tint ? { ...r, tint: RETIRED_TINT[r.theme] } : raw
}

export type ThemeId = keyof typeof THEMES
export const THEME_IDS = Object.keys(THEMES) as ThemeId[]

/** The Studio's three groups of looks, in the order the picker shows them. */
export const LOOK_TIERS: { name: string; ids: ThemeId[] }[] = [
  { name: "Minimal", ids: ["paper", "ink", "field", "blush"] },
  { name: "Designed", ids: ["bento", "badge", "cover", "jaipur", "carpet"] },
  { name: "Animated", ids: ["aurora", "flap", "stickers", "marquee"] },
]

/**
 * Pro looks: anyone can preview them, only Links Pro can publish them. Each names the free look a page falls back
 * to when Pro ends (after the grace days), so a page is never taken offline.
 */
export const PRO_LOOKS: Partial<Record<ThemeId, { theme: ThemeId; tint?: TintId }>> = {
  cover: { theme: "paper" },
  jaipur: { theme: "blush" },
  carpet: { theme: "blush" },
  aurora: { theme: "ink" },
  flap: { theme: "ink" },
  stickers: { theme: "bento" },
  marquee: { theme: "field", tint: "pink" },
}
export const isProLook = (id: ThemeId) => id in PRO_LOOKS

/** The page as visitors see it: a Pro look without Pro shows its free fallback. */
export function publicLook(page: LinkPage, pro: boolean): LinkPage {
  const fall = pro ? undefined : PRO_LOOKS[page.theme]
  return fall ? { ...page, theme: fall.theme, tint: fall.tint ?? page.tint } : page
}

/**
 * `featured`: shown larger (a wide tile in grid looks). One per page; the first one wins.
 * `icon`: show it in the row of logos under the buttons instead of as a button (known profiles only).
 * `favicon`: an https icon URL read from the site's own tags when the link was added (websites only).
 */
export type LinkItem = { id: string; title: string; url: string; on: boolean; icon: boolean; favicon?: string; featured?: boolean }

/** `photo` on: show `photoUrl`, or the account photo when `photoUrl` is empty. */
/** `tint`: Field's ground colour; other looks ignore it. */
export type LinkPage = { name: string; bio: string; theme: ThemeId; tint?: TintId; photo: boolean; photoUrl: string; links: LinkItem[] }

export const blankPage = (): LinkPage => ({ name: "", bio: "", theme: "paper", photo: false, photoUrl: "", links: [] })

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

/** "instagram" to "Instagram", for a key from platformOf. */
export const platformName = (key: string) => (key === "email" ? "Email" : PLATFORMS.find((p) => p[2] === key)?.[1])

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

/** The last part of an extra page's address, /@name/<slug>. '' is the main page. Same rule as the database check. */
export const PAGE_SLUG = /^[a-z0-9][a-z0-9-]{0,29}$/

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
  page: z.preprocess(withLegacyTint, z.object({
    name: z.string().trim().min(1).max(60),
    bio: z.string().trim().max(160),
    // Retired looks map to their nearest new one; anything else unknown falls back to the first look.
    theme: z.preprocess(themeOf, z.enum(THEME_IDS as [ThemeId, ...ThemeId[]])).catch("paper"),
    tint: z.enum(TINT_IDS as [TintId, ...TintId[]]).optional().catch(undefined),
    photo: z.boolean(),
    photoUrl: z.string().trim().max(500).catch(""),
    links: z.array(linkSchema).max(MAX_LINKS),
  })),
  published: z.boolean(),
  slug: z.string().regex(PAGE_SLUG).or(z.literal("")).default(""),
  /** `updatedAt` of the version this draft was made from; null when the page is new. A mismatch is refused, not overwritten. */
  base: z.string().max(40).nullable().default(null),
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

/** What someone typed as a page name, as an address: "Wedding Photos" to "wedding-photos". */
export const toPageSlug = (raw: string) => raw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 30).replace(/-+$/, "")
export const pagePath = (handle: string, slug = "") => `/@${handle}${slug ? `/${slug}` : ""}`

/** Same destination: campaign tags and a trailing slash do not make a new link. */
const target = (url: string) => {
  const href = normalizeUrl(url) ?? url
  try {
    const u = new URL(href)
    for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k)
    return u.href.replace(/\/$/, "")
  } catch {
    return href
  }
}

/**
 * Clicks are counted by link id, so a link that now goes somewhere else gets a new id: its count starts at zero
 * and the old clicks are never shown against the new address. Ids used twice are split the same way.
 */
export function freshIds(page: LinkPage, saved: LinkPage | null, newId: () => string): LinkPage {
  const before = new Map((saved?.links ?? []).map((l) => [l.id, target(l.url)]))
  const used = new Set<string>()
  const links = page.links.map((l) => {
    const old = before.get(l.id)
    const id = used.has(l.id) || (old !== undefined && old !== target(l.url)) ? newId() : l.id
    used.add(id)
    return id === l.id ? l : { ...l, id }
  })
  return { ...page, links }
}

/** A stored row or saved draft read back defensively: anything that no longer parses shows as a blank page. */
export function readPage(raw: unknown): LinkPage {
  const parsed = linkPageBodySchema.shape.page.safeParse(raw)
  return parsed.success ? parsed.data : blankPage()
}

/** Drafts from before photoUrl and the new looks: fill what is missing so old drafts keep working. */
export function upgradeDraft(p: Partial<LinkPage> & Pick<LinkPage, "links">): LinkPage {
  const q = withLegacyTint(p) as typeof p
  return { ...blankPage(), ...q, theme: (() => {
      const t = themeOf(q.theme)
      return typeof t === "string" && t in THEMES ? (t as ThemeId) : "paper"
    })(), photoUrl: q.photoUrl ?? "" }
}
