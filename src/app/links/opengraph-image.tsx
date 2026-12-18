import { linksCard } from "@/lib/og/linksCard"
import { OG_SIZE } from "@/lib/og/specimenCard"

export const alt = "Links by Dossier: one link for your bio, in a look with some taste."
export const size = OG_SIZE
export const contentType = "image/png"

export default function Image() {
  return linksCard({ kicker: "Free link-in-bio page", title: "All of you behind one link.", buttons: ["My portfolio", "Book a call", "Latest video"] })
}
