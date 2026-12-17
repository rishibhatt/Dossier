import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import Link from "next/link"

import { LINKS_EDITOR, LINKS_FAQ, LINKS_HOME, SAMPLE } from "@/features/links/content"
import { ClaimForm, HeroPhone, LooksRail, RotatingWord } from "@/features/links/LinksClient"
import { LinksClose, Stage } from "@/features/links/parts"
import { BrandIcon } from "@/features/tools/BrandIcon"
import { formatPrice, PRODUCTS } from "@/lib/billing/pricing"

export const metadata: Metadata = buildPageMetadata({
  title: "Links by Dossier: a free link in bio page with unlimited links",
  description:
    "Make a free link-in-bio page for Instagram, TikTok or LinkedIn: unlimited links, six looks, visit and click counts. Remove the badge with a one-time $9 plan.",
  path: LINKS_HOME,
})

const starter = `${formatPrice(PRODUCTS.starter.price.USD, "USD")} once`

export default function LinksHome() {
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Dossier Links",
      applicationCategory: "WebApplication",
      operatingSystem: "Any",
      url: `${siteConfig.url}${LINKS_HOME}`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: "Dossier", url: siteConfig.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: LINKS_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ]
  // Sample numbers for the stats card, labelled as a sample on the page.
  const sampleClicks = [412, 236, 171, 88]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <section className="lk-hero" aria-labelledby="lk-hero-title">
        <div className="lk-wrap lk-hero-grid">
          <div className="lk-hero-copy" data-lk-enter>
            <h1 id="lk-hero-title" className="lk-h1">
              All your <RotatingWord words={["work", "shop", "music", "writing", "videos"]} /> behind one link.
            </h1>
            <p className="lk-lead">A free link-in-bio page at dossier-cv.com/l/you. Paste your links, pick a look, and put one short address in every bio.</p>
            <ClaimForm />
            <p className="lk-fine">Free. Unlimited links. No card.</p>
          </div>
          <HeroPhone />
        </div>
      </section>

      <Stage tone="white" id="how" className="lk-how">
        <h2 className="lk-h2">Live in three steps.</h2>
        <ol className="lk-how-grid">
          <li className="lk-step">
            <div className="lk-step-ui" aria-hidden>
              <span className="lk-mini-field">
                dossier-cv.com/l/<b>mira</b>
              </span>
            </div>
            <h3>Claim your name</h3>
            <p>Your page lives at dossier-cv.com/l/yourname. It is the same username as your Dossier portfolio.</p>
          </li>
          <li className="lk-step">
            <div className="lk-step-ui" aria-hidden>
              <span className="lk-mini-row">
                <span className="lk-mini-ico">
                  <BrandIcon name="github" />
                </span>
                GitHub
              </span>
              <span className="lk-mini-row">
                <span className="lk-mini-ico">
                  <BrandIcon name="youtube" />
                </span>
                Process videos
              </span>
            </div>
            <h3>Paste your links</h3>
            <p>As many as you like. Paste a profile link and the title and logo fill in by themselves.</p>
          </li>
          <li className="lk-step">
            <div className="lk-step-ui" aria-hidden>
              {["Instagram", "TikTok", "LinkedIn", "Email"].map((b) => (
                <span key={b} className="lk-mini-chip">
                  {b}
                </span>
              ))}
            </div>
            <h3>Share one address</h3>
            <p>Put it in your bios, your email signature and the top of your CV. Change the links any time; the address stays.</p>
          </li>
        </ol>
      </Stage>

      <section className="lk-stage lk-rail-stage" data-tone="ink" aria-label="Looks">
        <LooksRail />
      </section>

      <Stage tone="blush" className="lk-stats">
        <div className="lk-split">
          <div>
            <h2 className="lk-h2">See what people open.</h2>
            <p className="lk-lead">Visits and clicks for the last 28 days, free. On any paid plan, clicks for each link over 365 days, so you know which link to put first.</p>
          </div>
          <figure className="lk-stat-card" aria-label="Sample stats for a made-up page">
            <div className="lk-stat-top">
              <span>Last 28 days</span>
              <span className="lk-sample">Sample</span>
            </div>
            <div className="lk-stat-nums">
              <p>
                <b>2,140</b> visits
              </p>
              <p>
                <b>907</b> clicks
              </p>
            </div>
            <ul className="lk-stat-rows">
              {SAMPLE.links
                .filter((l) => !l.icon)
                .slice(0, 4)
                .map((l, k) => (
                  <li key={l.id} style={{ "--w": `${(sampleClicks[k]! / sampleClicks[0]!) * 100}%` } as React.CSSProperties}>
                    <span>{l.title}</span>
                    <b>{sampleClicks[k]}</b>
                  </li>
                ))}
            </ul>
          </figure>
        </div>
      </Stage>

      <Stage tone="white" className="lk-plans-stage">
        <h2 className="lk-h2">Free to start. Pay once to lose the badge.</h2>
        <div className="lk-plans">
          <div className="lk-plan">
            <p className="lk-plan-name">Free</p>
            <ul>
              <li>Unlimited links</li>
              <li>All six looks</li>
              <li>Visits and clicks, last 28 days</li>
              <li>Small Dossier badge</li>
            </ul>
            <Link href={LINKS_EDITOR} className="lk-btn">
              Start free
            </Link>
          </div>
          <div className="lk-plan" data-tone="red">
            <p className="lk-plan-name">Any paid plan, from {starter}</p>
            <ul>
              <li>No badge</li>
              <li>Clicks for each link, last 365 days</li>
              <li>Your portfolio site without the badge too</li>
            </ul>
            <Link href="/pricing" className="lk-btn lk-btn-light">
              See plans
            </Link>
          </div>
        </div>
        <p className="lk-fine">{formatPrice(PRODUCTS.starter.price.INR, "INR")} in India. One payment; nothing renews by itself.</p>
      </Stage>

      <Stage tone="white" className="lk-faq-stage">
        <h2 className="lk-h2">Questions</h2>
        <div className="lk-faq">
          {LINKS_FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Stage>

      <LinksClose />
    </>
  )
}
