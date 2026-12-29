import "server-only"

import { createAdminSupabaseClient } from "@/lib/supabase/admin"

import type { Quote } from "./feedback"

/** What people allowed us to show and an admin approved, newest first. Empty when there is none yet, or no database. */
export async function listQuotes(): Promise<Quote[]> {
  const admin = createAdminSupabaseClient()
  if (!admin) return []
  const { data } = await admin.from("feedback").select("id, words, name, role").eq("status", "approved").eq("can_show", true).order("created_at", { ascending: false }).limit(6)
  return data ?? []
}
