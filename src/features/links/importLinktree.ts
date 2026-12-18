import { blankPage, MAX_LINKS, normalizeUrl, platformOf, safeImageUrl, type LinkItem, type LinkPage } from "@/features/tools/linkPage"

/** "linktr.ee/mira", "https://linktr.ee/mira", "@mira" or "mira": the Linktree username, or null. */
export function linktreeUser(raw: string): string | null {
  const bare = raw.trim().replace(/^https?:\/\//i, "")
  // Another site's address is not a Linktree page.
  if (bare.includes("/") && !/^(www\.)?linktr\.ee\//i.test(bare)) return null
  const v = bare.replace(/^(www\.)?linktr\.ee\//i, "").replace(/^@/, "").split(/[/?#]/)[0] ?? ""
  return /^[A-Za-z0-9_.-]{1,60}$/.test(v) ? v : null
}

type Raw = { title?: unknown; url?: unknown; type?: unknown; locked?: unknown }
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")

/**
 * A public Linktree page as a draft Links page. Linktree renders with Next.js, so everything visible sits in the
 * `__NEXT_DATA__` JSON: the page title, bio, avatar, links and social icons. Headers, locked links and anything that
 * is not a web address or email are dropped. Returns null when the page has no data (a private or missing page).
 */
export function parseLinktree(html: string): LinkPage | null {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json"[^>]*>([\s\S]*?)<\/script>/)
  if (!m) return null
  let pp: Record<string, unknown>
  try {
    pp = JSON.parse(m[1]!)?.props?.pageProps
  } catch {
    return null
  }
  if (!pp || typeof pp !== "object" || pp.hasPagePassword) return null
  const account = (pp.account ?? {}) as Record<string, unknown>
  const links: LinkItem[] = []
  const add = (r: Raw, icon: boolean) => {
    const url = normalizeUrl(str(r.url))
    if (!url || url.length > 500 || r.locked || links.some((l) => l.url === url)) return
    const title = str(r.title) || platformOf(url)?.name || url.replace(/^(https?:\/\/|mailto:)/, "")
    links.push({ id: `lt${links.length}`, title: title.slice(0, 60), url, on: true, icon: icon && Boolean(platformOf(url)) })
  }
  for (const r of Array.isArray(pp.links) ? (pp.links as Raw[]) : []) if (str(r.type) !== "HEADER") add(r, false)
  for (const r of Array.isArray(pp.socialLinks) ? (pp.socialLinks as Raw[]) : []) add(r, true)
  const name = (str(pp.pageTitle) || str(account.pageTitle) || str(pp.username)).replace(/^@/, "")
  if (!name && !links.length) return null
  const photoUrl = safeImageUrl(str(pp.customAvatar) || str(account.profilePictureUrl)) ?? ""
  return {
    ...blankPage(),
    name: name.slice(0, 60),
    bio: (str(pp.description) || str(account.description)).slice(0, 160),
    photo: Boolean(photoUrl),
    photoUrl,
    links: links.slice(0, MAX_LINKS),
  }
}
