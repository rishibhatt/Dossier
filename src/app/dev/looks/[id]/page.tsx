import { notFound } from "next/navigation"

import { buildSample } from "@/app/dev/templates/buildSample"
import { LOOKS } from "@/components/marketing/looks"
import { TemplatePreviewClient } from "@/app/dev/templates/preview-client"

export const dynamic = "force-dynamic"

/** Dev-only: one look worn by its invented person (?as=<look id> borrows another look's person). The shots in `public/looks` are taken from here. */
export default async function LookShotPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ as?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound()
  const { id } = await params
  const { as } = await searchParams
  const look = LOOKS.find((l) => l.id === (as ?? id))
  const built = look && buildSample(id, "dense", 0)
  if (!look || !built) notFound()
  // The whole document, so the menu bar and receipt-style parts carry the same name as the headline.
  const document = JSON.parse(JSON.stringify(built.document).replaceAll("Maya Lindqvist-Featherstonehaugh", look.person).replaceAll("Programme Lead", look.role)) as typeof built.document
  const hero = document.sections.find((s) => s.type === "hero")
  if (hero?.type === "hero") hero.data = { ...hero.data, tagline: look.line }
  const skills = document.sections.find((s) => s.type === "skills")
  if (skills?.type === "skills") skills.data = { items: look.skills }
  const stats = document.sections.find((s) => s.type === "highlights")
  if (stats?.type === "highlights") stats.data = { ...stats.data, items: (look.stats ?? []).map(([value = "", label = ""]) => ({ value, label })) }
  return <TemplatePreviewClient document={document} designConfig={built.designConfig} />
}
