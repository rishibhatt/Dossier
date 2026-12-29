import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"
import { QrMaker } from "@/features/links/QrMaker"

export const metadata: Metadata = buildPageMetadata({
  title: "Free QR code maker with 20 designs: PNG and SVG, never expires",
  description: "Paste a link, pick one of 20 QR code designs or a plain one, and add your own words. Free PNG and SVG downloads, no sign-up, never expires.",
  path: `${LINKS_HOME}/qr-code`,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

export default function QrCodePage() {
  return (
    <>
      <QrMaker>
        <h1 className="lk-h1 lk-h1-sm">Free QR codes with something to look at</h1>
        <p className="lk-lead">Paste a link and it lands on a label, a ticket, a business card or a cat. Add your own words or leave them off.</p>
      </QrMaker>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">From link to print</h2>
          <div className="lk-copy">
            <ol className="lk-steps">
              <li>Copy the link you want people to open: your link page, your site, a menu, a form.</li>
              <li>Paste it at the top of this page. Every design redraws with your link inside.</li>
              <li>Pick a design and a colour, then type your words or switch them off.</li>
              <li>Download the PNG, or copy the image and paste it straight into Canva, Word or a chat.</li>
            </ol>
          </div>
        </div>
        <div className="lk-split mt-16">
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
              <li>Print a plain code at least 2 cm wide. Print a design at least 5 cm wide, because the code is only part of the picture.</li>
              <li>Say what people get, such as “All my links” or “See the menu”.</li>
            </ul>
          </div>
        </div>
      </Stage>
      <LinksClose />
    </>
  )
}
