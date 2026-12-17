import "server-only"

import { createHash } from "node:crypto"

import type { createAdminSupabaseClient } from "@/lib/supabase/admin"
import type { PortfolioDocument } from "@/types/dossier"

import { INLINE_PICTURE, inlinePictures, mapPictures } from "./media"

type Admin = NonNullable<ReturnType<typeof createAdminSupabaseClient>>

/** Public bucket, created by migration 20261218120000. */
const BUCKET = "portfolio-pictures"

/** Puts one inline picture in storage and returns its web address. Named by content, so the same picture is stored once. */
export async function storePicture(admin: Admin, userId: string, src: string): Promise<string | null> {
  const m = src.match(INLINE_PICTURE)
  if (!m) return null
  const bytes = Buffer.from(m[2]!, "base64")
  const path = `${userId}/${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}.${m[1]!.slice(6)}`
  const { error } = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: m[1], upsert: true, cacheControl: "31536000" })
  if (error) {
    console.error("[pictures] not stored:", error.message)
    return null
  }
  return admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Moves every inline picture out of the document. One that cannot be stored stays inline: the size cap on publish decides. */
export async function storePictures(admin: Admin, userId: string, doc: PortfolioDocument): Promise<PortfolioDocument> {
  const list = inlinePictures(doc)
  if (!list.length) return doc
  const urls = new Map(await Promise.all(list.map(async (src) => [src, await storePicture(admin, userId, src)] as const)))
  return mapPictures(doc, (src) => urls.get(src) ?? src)
}
