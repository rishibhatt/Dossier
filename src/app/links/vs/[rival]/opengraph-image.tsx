import { getRival } from "@/features/links/content"
import { linksCard } from "@/lib/og/linksCard"
import { OG_SIZE } from "@/lib/og/specimenCard"

export const alt = "Links by Dossier compared with another link-in-bio tool."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ rival: string }> }) {
  const r = getRival((await params).rival)
  return linksCard({ kicker: "Compare link-in-bio tools", title: r ? `Links vs ${r.name}` : "Links by Dossier", buttons: ["Pay once", "Ten free looks", "Portfolio first"] })
}
