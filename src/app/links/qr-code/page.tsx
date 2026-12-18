import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"
import { QrMaker } from "@/features/links/QrMaker"

export const metadata: Metadata = buildPageMetadata({
  title: "Free QR code for your link in bio: PNG and SVG, never expires",
  description: "Make a QR code for your link in bio or any web address. Free PNG and SVG downloads, no sign-up, made in your browser, and the code never expires.",
  path: `${LINKS_HOME}/qr-code`,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

export default function QrCodePage() {
  return (
    <>
      <section className="lk-hero lk-hero-sub">
        <div className="lk-wrap grid gap-8">
          <div>
            <h1 className="lk-h1 lk-h1-sm">QR code for your link in bio</h1>
            <p className="lk-lead">Type your link and download a QR code for a poster, a business card or a shop counter. Free, no sign-up, and it never expires.</p>
          </div>
          <QrMaker />
        </div>
      </section>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">Why it never expires</h2>
          <div className="lk-copy">
            <p>Many QR generators put their own short link in the code and switch it off when a trial ends. This one writes your address straight into the code, so it keeps working whether or not you use Dossier.</p>
            <p>Use PNG for social posts and documents, and SVG for print: it stays sharp at any size.</p>
          </div>
        </div>
        <div className="lk-split mt-16">
          <h2 className="lk-h2">Before you print</h2>
          <div className="lk-copy">
            <ul className="lk-steps">
              <li>Scan it with two different phones.</li>
              <li>Print it at least 2 cm wide, with white space around it.</li>
              <li>Put one short line next to it, such as “All my links”.</li>
            </ul>
          </div>
        </div>
      </Stage>
      <LinksClose />
    </>
  )
}
