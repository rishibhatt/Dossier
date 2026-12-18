import { getProfession } from "@/features/links/content"
import { linksCard } from "@/lib/og/linksCard"
import { OG_SIZE } from "@/lib/og/specimenCard"

export const alt = "Links by Dossier: a link-in-bio page made for your work."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ profession: string }> }) {
  const p = getProfession((await params).profession)
  return linksCard({ kicker: p ? `Links for ${p.who}` : "Links by Dossier", title: "One link, your work first.", buttons: ["My portfolio", "Case study", "Say hello"] })
}
