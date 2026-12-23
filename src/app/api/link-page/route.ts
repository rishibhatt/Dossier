import { dayBack, summarize } from "@/features/links/stats"
import { apiError, resolveCaller } from "@/lib/api/guard"
import { cleanPage, isProLook, linkPageBodySchema, PAGE_SLUG, pagePath, readPage } from "@/features/tools/linkPage"
import { linksPro, loadLinkStats } from "@/lib/profile/linkPage"
import { shouldShowCredit } from "@/lib/portfolio/published"
import { PRIVATE_HEADERS, isJsonRequest } from "@/lib/resume/server"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"
import type { Json } from "@/types/database"

export const runtime = "nodejs"

async function signedIn() {
  const caller = await resolveCaller()
  if (!caller.user) return { error: apiError("unauthorized", 401, { message: "Sign in to publish your link page." }) } as const
  const admin = createAdminSupabaseClient()
  if (!admin) return { error: apiError("not_configured", 503, { message: "Publishing is not set up on this server yet." }) } as const
  return { user: caller.user, limits: caller.limits, admin } as const
}

/** `?page=`: which of the account's pages. '' (the main one) when missing or not a page address. */
const slugOf = (request: Request) => {
  const slug = new URL(request.url).searchParams.get("page") ?? ""
  return PAGE_SLUG.test(slug) ? slug : ""
}

/** Every page of one account. "*" and not names: `slug` is missing until migration 20261224120000 has run. */
async function pagesOf(admin: NonNullable<ReturnType<typeof createAdminSupabaseClient>>, userId: string) {
  const { data, error } = await admin.from("link_pages").select("*").eq("user_id", userId).order("created_at")
  return { rows: (data ?? []).map((r) => ({ ...r, slug: r.slug ?? "" })), error }
}

/**
 * The caller's username, account photo, the asked page (null when it has not been saved yet) and the list of all
 * their pages. Signed out is an ordinary answer here, not an error: the free tool asks on every visit.
 */
export async function GET(request: Request) {
  const r = await signedIn()
  if (r.error) return r.error.status === 401 ? Response.json({ signedIn: false }, { headers: PRIVATE_HEADERS }) : r.error
  const slug = slugOf(request)
  const [{ data: me }, { rows, error }, free, pro] = await Promise.all([
    r.admin.from("users").select("username, avatar_url").eq("id", r.user.id).maybeSingle(),
    pagesOf(r.admin, r.user.id),
    shouldShowCredit(r.user.id),
    linksPro(r.user.id),
  ])
  if (error) return apiError("load_failed", 503, { message: "Your saved page did not load. Your draft on this device is still here." })
  const row = rows.find((p) => p.slug === slug)
  // The Studio shows two totals; the dashboard's Links folder has the rest.
  const stats = row ? summarize((await loadLinkStats(r.admin, r.user.id, dayBack(27))).filter((s) => s.page === slug), 28, false) : null
  return Response.json(
    {
      signedIn: true,
      user: r.user.id,
      username: me?.username ?? null,
      avatarUrl: me?.avatar_url ?? null,
      page: row ? readPage(row.page) : null,
      updatedAt: row?.updated_at ?? null,
      published: row?.published ?? false,
      pages: rows.map((p) => ({ slug: p.slug, name: readPage(p.page).name })),
      pageLimit: r.limits.linkPages,
      paid: !free,
      pro,
      stats: stats && { visits: stats.visits, clicks: stats.clicks },
    },
    { headers: PRIVATE_HEADERS }
  )
}

/**
 * Saves one page and whether it is live. Written with the service role (users cannot write the table directly),
 * so every link has passed the http(s)/mailto check before it can reach a visitor. The save names the version it was
 * edited from (`base`); when the account holds a newer one the answer is 409 with that version, and nothing is written.
 */
export async function PUT(request: Request) {
  const r = await signedIn()
  if ("error" in r) return r.error
  if (!isJsonRequest(request)) return apiError("unsupported_media_type", 415)
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return apiError("invalid_json", 400)
  }
  const parsed = linkPageBodySchema.safeParse(json)
  if (!parsed.success) return apiError("invalid_body", 400, { message: "Add your name, then try again." })
  const clean = cleanPage(parsed.data.page)
  if (!clean.ok) return apiError("invalid_link", 400, { index: clean.badLink, message: "One link is not a web address or email. Fix it or remove it." })

  // Pro looks preview free; going live in one needs Links Pro. A draft (published: false) always saves.
  if (parsed.data.published && isProLook(clean.page.theme) && !(await linksPro(r.user.id)))
    return apiError("pro_required", 402, { message: "This look is part of Links Pro. Pick a free look or upgrade to publish." })

  const { data: me } = await r.admin.from("users").select("username").eq("id", r.user.id).maybeSingle()
  if (!me?.username) return apiError("username_required", 409, { message: "Pick a username first. It becomes your link." })

  const { slug, base, published } = parsed.data
  const page = clean.page as unknown as Json
  const done = (updatedAt: string) => Response.json({ path: pagePath(me.username!, slug), published, page: clean.page, updatedAt }, { headers: PRIVATE_HEADERS })
  const failed = (message: string) => {
    console.error("[link-page] save failed:", message)
    return apiError("save_failed", 503, { message: "Your page did not save. Try again." })
  }

  if (base) {
    const { data, error } = await r.admin.from("link_pages").update({ page, published }).eq("user_id", r.user.id).eq("slug", slug).eq("updated_at", base).select("updated_at")
    if (error) return failed(error.message)
    if (data[0]) return done(data[0].updated_at)
  }
  const { rows, error: readError } = await pagesOf(r.admin, r.user.id)
  if (readError) return failed(readError.message)
  const newer = rows.find((p) => p.slug === slug)
  if (newer)
    return apiError("newer_version", 409, { message: "This page was changed somewhere else after you opened it here.", page: readPage(newer.page), updatedAt: newer.updated_at, published: newer.published })

  // The main page always has its place; the limit is on the extra ones.
  if (slug && rows.filter((p) => p.slug).length >= r.limits.linkPages - 1)
    return apiError("page_limit", 402, { message: r.limits.linkPages > 1 ? `You have ${r.limits.linkPages} link pages, the most Pro holds. Delete one to make room.` : "More than one link page is part of Pro." })
  const { data, error } = await r.admin.from("link_pages").insert({ user_id: r.user.id, slug, page, published }).select("updated_at").single()
  // 23505: the same page was created from another tab a moment ago.
  if (error?.code === "23505") return apiError("newer_version", 409, { message: "This page was just created somewhere else. Reload to see it." })
  return error ? failed(error.message) : done(data.updated_at)
}

/** Deletes one of the extra pages and its counts. The main page is never deleted here, only taken offline. */
export async function DELETE(request: Request) {
  const r = await signedIn()
  if ("error" in r) return r.error
  const slug = slugOf(request)
  if (!slug) return apiError("invalid_body", 400, { message: "Your main page cannot be deleted. Take it offline in the Studio instead." })
  const { error } = await r.admin.from("link_pages").delete().eq("user_id", r.user.id).eq("slug", slug)
  // Counts go too, or a new page at the same address would start with the old one's numbers.
  const stats = error ? null : await r.admin.from("link_page_stats").delete().eq("user_id", r.user.id).eq("page", slug)
  if (error || stats?.error) {
    console.error("[link-page] delete failed:", (error ?? stats?.error)?.message)
    return apiError("delete_failed", 503, { message: "The page was not deleted. Try again." })
  }
  return Response.json({ deleted: slug }, { headers: PRIVATE_HEADERS })
}
