import type { Metadata } from "next"
import Link from "next/link"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, LINKS_SITE, sampleIn, templateHref } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { isProLook, LOOK_TIERS, THEMES } from "@/features/tools/linkPage"

export const metadata: Metadata = buildPageMetadata({
  title: "Link in bio templates: 13 looks, 6 free",
  description: "Thirteen link in bio templates: minimal, designed and animated. Six are free, seven come with Pro, and every one can be tried free in the Studio.",
  path: `${LINKS_HOME}/templates`,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

export default function TemplatesPage() {
  return (
    <>
      <section className="lk-hero lk-hero-sub">
        <div className="lk-wrap">
          <h1 className="lk-h1 lk-h1-sm">Link in bio templates</h1>
          <p className="lk-lead">Thirteen looks for one page. Six are free, seven come with Pro, and you can try every one on your own page before you pay.</p>
        </div>
      </section>
      {LOOK_TIERS.map((tier, k) => (
        <Stage key={tier.name} tone={k % 2 ? "blush" : "white"}>
          <h2 className="lk-h2">{tier.name}</h2>
          <ul className="lk-tpl-grid">
            {tier.ids.map((id) => (
              <li key={id}>
                {/* The demo holds its own <a> buttons, so the card is not a link: the name is, stretched over the card. */}
                <div className="lk-tpl-card">
                  <span className="lk-tpl-shot" aria-hidden>
                    <span className="lk-tpl-shot-in">
                      <LinkPageView preview page={sampleIn(id)} credit={false} />
                    </span>
                  </span>
                  <Link href={templateHref(id)} className="lk-tpl-name">
                    {THEMES[id].label}
                    {isProLook(id) ? <em className="lb-pro">Pro</em> : null}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Stage>
      ))}
      <LinksClose />
    </>
  )
}
