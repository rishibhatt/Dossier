import { getTemplate } from "@/features/links/content"
import { THEMES } from "@/features/tools/linkPage"
import { linksCard } from "@/lib/og/linksCard"
import { OG_SIZE } from "@/lib/og/specimenCard"

export const alt = "Links by Dossier: a link-in-bio page made for your work."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getTemplate((await params).slug)
  return linksCard({ kicker: p ? `${THEMES[p.id].label} template` : "Links by Dossier", title: "One link, your work first.", buttons: ["My portfolio", "Case study", "Say hello"] })
}
