import { linksCard } from "@/lib/og/linksCard"
import { OG_SIZE } from "@/lib/og/specimenCard"

export const alt = "Links Studio: build your link-in-bio page with a live preview."
export const size = OG_SIZE
export const contentType = "image/png"

export default function Image() {
  return linksCard({ kicker: "Links Studio", title: "Build your page in a few minutes.", buttons: ["Paste a link", "Pick a look", "Publish"] })
}
