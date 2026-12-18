import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, LINKS_SITE } from "@/features/links/content"
import { ImportLinktree } from "@/features/links/LinktreeImport"
import { LinksClose, Stage } from "@/features/links/parts"

export const metadata: Metadata = buildPageMetadata({
  title: "Import your Linktree: move every link in one paste, free",
  description: "Paste your Linktree link and get the same page on Dossier Links: name, bio, photo and every link, ready to restyle and publish free at dossier-cv.com/@yourname.",
  path: `${LINKS_HOME}/import/linktree`,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

export default function ImportLinktreePage() {
  return (
    <>
      <section className="lk-hero lk-hero-sub">
        <div className="lk-wrap grid gap-8">
          <div>
            <h1 className="lk-h1 lk-h1-sm">Import your Linktree</h1>
            <p className="lk-lead">Paste your Linktree link. Your name, bio, photo and every public link come across, ready to restyle and publish free.</p>
          </div>
          <ImportLinktree />
        </div>
      </section>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">What comes across</h2>
          <div className="lk-copy">
            <ul className="lk-steps">
              <li>Your page title as your name, and your bio.</li>
              <li>Every public link, in the same order, with its title.</li>
              <li>Your social icons, shown as icons at the foot of the page.</li>
              <li>Your profile photo, still loaded from Linktree until you change it.</li>
            </ul>
            <p>Section headers, locked or password-protected links, and Linktree-only blocks (shops, forms, embeds) stay behind. Nothing changes on your Linktree.</p>
          </div>
        </div>
        <div className="lk-split mt-16">
          <h2 className="lk-h2">Then switch your bio link</h2>
          <div className="lk-copy">
            <ol className="lk-steps">
              <li>Open the import in the Studio, pick a look, and publish with a free account.</li>
              <li>Put dossier-cv.com/@yourname in your Instagram, TikTok or LinkedIn bio.</li>
              <li>Keep the Linktree for a few weeks, pointing to your new page, so old links still land.</li>
            </ol>
          </div>
        </div>
      </Stage>
      <LinksClose />
    </>
  )
}
