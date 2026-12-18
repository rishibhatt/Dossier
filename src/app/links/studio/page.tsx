import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_EDITOR, LINKS_SITE } from "@/features/links/content"
import { LinkInBio } from "@/features/tools/LinkInBio"

export const metadata: Metadata = buildPageMetadata({
  title: "Links Studio: build your free link in bio page",
  description: "Make your link-in-bio page in the Links Studio: your name, a short bio, unlimited links and thirteen looks, with a live preview. Free to publish at dossier-cv.com/@yourname.",
  path: LINKS_EDITOR,
  siteName: LINKS_SITE,
  image: `${LINKS_EDITOR}/opengraph-image`,
})

/** The editor, moved here from /tools/link-in-bio: same component and draft, in the Links identity. */
export default function StudioPage() {
  return (
    <div className="lk-studio">
      <header className="lk-wrap lk-studio-head">
        <h1 className="lk-studio-title">Studio</h1>
        <p>Open a step, fill it in and watch the preview change. Everything saves as you type.</p>
      </header>
      <div className="lk-wrap lk-studio-body">
        <LinkInBio />
      </div>
    </div>
  )
}
