import { feedbackSchema, showable } from "@/features/feedback/feedback"
import { apiError, resolveCaller } from "@/lib/api/guard"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

/**
 * One row per person. The first tap saves the rating alone, so it counts even when no words follow; sending the form
 * fills in the rest. Once an admin has reviewed it, it no longer changes: approved words stay the words that were read.
 */
export async function POST(request: Request) {
  const caller = await resolveCaller()
  if (!caller.user) return apiError("unauthorized", 401)
  const parsed = feedbackSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return apiError("invalid_body", 400)
  const admin = createAdminSupabaseClient()
  if (!admin) return apiError("unavailable", 503)
  const { rating, words, name, role } = parsed.data
  const row = { rating, words, name, role, can_show: showable(parsed.data) }
  let { error } = await admin.from("feedback").insert({ user_id: caller.user.id, ...row })
  if (error?.code === "23505") ({ error } = await admin.from("feedback").update(row).eq("user_id", caller.user.id).eq("status", "new"))
  if (error) return apiError("save_failed", 503)
  return Response.json({ ok: true })
}
