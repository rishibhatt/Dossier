import { allowRate, apiError, resolveCaller } from "@/lib/api/guard"
import { INLINE_PICTURE } from "@/lib/portfolio/media"
import { storePicture } from "@/lib/portfolio/pictureStore"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

const MAX_CHARS = 2_800_000

/** POST { picture: data URL } from a signed-in person: stores it and answers { url }. The studio keeps the picture inline on any error. */
export async function POST(request: Request) {
  const { user } = await resolveCaller()
  if (!user) return apiError("unauthorized", 401)
  const body = (await request.json().catch(() => null)) as { picture?: unknown } | null
  const picture = body?.picture
  if (typeof picture !== "string" || picture.length > MAX_CHARS || !INLINE_PICTURE.test(picture)) return apiError("invalid_picture", 400)
  if (!(await allowRate(`u:${user.id}`, "picture", 120, "1 hour"))) return apiError("rate_limited", 429)
  const admin = createAdminSupabaseClient()
  const url = admin ? await storePicture(admin, user.id, picture) : null
  return url ? Response.json({ url }) : apiError("pictures_unavailable", 503)
}
