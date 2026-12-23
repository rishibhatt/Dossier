import type { Metadata } from "next"

import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import Link from "next/link"

import { LINKS_EDITOR, LINKS_FAQ, LINKS_HOME, SAMPLE, LINKS_SITE } from "@/features/links/content"
import { LivePrice } from "@/features/links/LivePrice"
import { ClaimForm, RotatingWord } from "@/features/links/LinksClient"
import { LinksClose, Stage } from "@/features/links/parts"
import { MotionIcon } from "@/components/marketing/MotionIcon"
import { Wordmark } from "@/components/marketing/primitives"
import { BrandIcon } from "@/features/tools/BrandIcon"
import { THEMES } from "@/features/tools/linkPage"
import { formatPrice, PRODUCTS } from "@/lib/billing/pricing"

export const metadata: Metadata = buildPageMetadata({
  title: "Links by Dossier: a free link in bio page with unlimited links",
  description:
    "Make a free link-in-bio page for Instagram, TikTok or LinkedIn: unlimited links, six free looks, visit and click counts. Remove the badge with a one-time $9 plan.",
  path: LINKS_HOME,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

/** Made-up links for the hero river, each a button in one of the looks. */
const RIVER: [string, string | null, keyof typeof THEMES][][] = [
  [
    ["New single, out Friday", "spotify", "aurora"],
    ["Book a 20-minute call", null, "paper"],
    ["Shop the summer prints", "instagram", "jaipur"],
    ["Case study: checkout for 2M riders", null, "badge"],
    ["Latest video", "youtube", "field"],
    ["Commissions open", null, "carpet"],
  ],
  [
    ["Read the newsletter", "substack", "ink"],
    ["My portfolio", null, "bento"],
    ["Code on GitHub", "github", "ink"],
    ["Tickets for the Pune show", null, "blush"],
    ["Hire me on Behance", "behance", "jaipur"],
    ["Say hi by email", null, "aurora"],
  ],
]

/**
 * The hero's river: two rows of link buttons drifting in opposite directions, in the looks' colours. Each row is
 * written twice so the loop has no seam; it pauses on hover and stands still under reduced motion.
 */
function LinkRiver() {
  return (
    <div className="lk-river" aria-hidden>
      {RIVER.map((row, r) => (
        <div key={r} className="lk-river-row">
          {[0, 1].map((copy) =>
            row.map(([title, icon, look]) => {
              const t = THEMES[look]
              const fill = t.btn === "transparent" ? t.bg : t.btn
              const ink = t.btn === "transparent" ? t.ink : t.btnInk
              return (
                <span key={`${copy}-${title}`} className="lk-river-pill" style={{ background: fill, color: ink, "--ring": t.line } as React.CSSProperties}>
                  <span className="lk-river-ico">{icon ? <BrandIcon name={icon} /> : title[0]}</span>
                  {title}
                </span>
              )
            })
          )}
        </div>
      ))}
    </div>
  )
}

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

      <section className="lk-hero lk-sky" aria-labelledby="lk-hero-title">
        <div className="lk-wrap lk-hero-center">
          <div className="lk-hero-copy">
            <h1 id="lk-hero-title" className="lk-h1">
              All your <RotatingWord words={["work", "shop", "music", "writing", "videos"]} /> behind one link.
            </h1>
            <p className="lk-lead">A free link-in-bio page at dossier-cv.com/@you. Paste your links, choose a look, and use one short address in every bio.</p>
            <ClaimForm />
            <p className="lk-fine">Free. No card. Live in a minute.</p>
          </div>
        </div>
        <LinkRiver />
      </section>

      <Stage tone="white" id="how" className="lk-bento-stage">
        <h2 className="lk-h2">Made for the one link in your bio.</h2>
        <p className="lk-lead">Set it up in a few minutes in the Studio. Change it whenever you like; the address never moves.</p>
        <div className="lk-bento">
          <article className="lk-tile lk-tile-paste" data-tone="blush">
            <div className="lk-tile-ui" aria-hidden>
              <span className="lk-paste-field">
                <span className="lk-paste-url">github.com/mirasol</span>
              </span>
              <span className="lk-paste-btn">
                <span className="lk-mini-ico">
                  <BrandIcon name="github" />
                </span>
                GitHub
              </span>
            </div>
            <h3>Paste a link, get a button.</h3>
            <p>The title and logo fill themselves in. Drag to reorder, switch a link off to hide it.</p>
          </article>

          <article className="lk-tile lk-tile-count" data-tone="ink">
            <p className="lk-tile-big" aria-hidden>
              ∞
            </p>
            <h3>Unlimited links, free.</h3>
            <p>More than any bio needs. Profiles count too, and nothing is held back for a paid plan.</p>
          </article>

          <article className="lk-tile lk-tile-pin">
            <div className="lk-tile-ui" aria-hidden>
              <span className="lk-pin-btn">New book: The Night Garden</span>
              <span className="lk-pin-ghost" />
              <span className="lk-pin-ghost" />
            </div>
            <h3>Pin the one that matters.</h3>
            <p>One featured link sits larger, with a light that runs its edge when the page opens.</p>
          </article>

          <article className="lk-tile lk-tile-stats">
            <div className="lk-tile-ui" aria-label="Sample clicks for a made-up page">
              <span className="lk-sample">Sample</span>
              <ul className="lk-stat-rows">
                {SAMPLE.links
                  .filter((l) => !l.icon)
                  .slice(0, 3)
                  .map((l, k) => (
                    <li key={l.id} style={{ "--w": `${(sampleClicks[k]! / sampleClicks[0]!) * 100}%` } as React.CSSProperties}>
                      <span>{l.title}</span>
                      <b>{sampleClicks[k]}</b>
                    </li>
                  ))}
              </ul>
            </div>
            <h3>See what people open.</h3>
            <p>Visits and clicks for 28 days, free. Clicks per link for a year on any paid plan.</p>
          </article>

          <article className="lk-tile lk-tile-looks" data-tone="red">
            <div className="lk-fan" aria-hidden>
              {(["badge", "jaipur", "carpet"] as const).map((id) => (
                <span key={id} className="lk-fan-card" data-look={id} style={{ background: THEMES[id].bg, "--acc": THEMES[id].accent, "--ink": THEMES[id].ink } as React.CSSProperties}>
                  <i />
                  <u />
                  <u />
                </span>
              ))}
            </div>
            <h3>Looks with some taste.</h3>
            <p>A magazine cover, a departures board, stickers you can drag, and quieter ones. Six are free; try every one before you pay.</p>
            <Link href={`${LINKS_HOME}/templates`} className="lk-link">
              See all 13 templates
            </Link>
          </article>

          <article className="lk-tile lk-tile-icons" data-tone="ink">
            <ul className="lk-icon-row" aria-label="Profiles that show as small icons">
              {(["instagram", "tiktok", "youtube", "linkedin", "github", "spotify", "behance", "x"] as const).map((b) => (
                <li key={b}>
                  <BrandIcon name={b} />
                </li>
              ))}
            </ul>
            <h3>Profiles as small icons.</h3>
            <p>Instagram, LinkedIn, GitHub and the rest sit in one quiet row under your buttons.</p>
          </article>

          <article className="lk-tile lk-tile-dossier" data-tone="blush">
            <div className="lk-tile-ui" aria-hidden>
              <span className="lk-paste-btn">
                <span className="lk-mini-ico">
                  <Wordmark className="lk-wm" />
                </span>
                Portfolio
                <span className="lk-dossier-url">dossier-cv.com/u/mira</span>
              </span>
              <span className="lk-pin-ghost" />
            </div>
            <h3>Your portfolio goes first.</h3>
            <p>Made a site with Dossier? It is the same account and the same username, so your portfolio is one tap from your bio.</p>
            <Link href="/" className="lk-link">
              See Dossier portfolios
            </Link>
          </article>
        </div>
      </Stage>

      <Stage tone="blush" className="lk-plans-stage">
        <div className="lk-plans-head">
          <h2 className="lk-h2">Free to start. Pay once to lose the badge.</h2>
          <p className="lk-lead">No subscription. One payment covers your link page and your Dossier portfolio.</p>
        </div>
        <div className="lk-plans">
          {[
            {
              name: "Free",
              plan: "free" as const,
              note: "for as long as you like",
              items: ["Unlimited links", "Six free looks", "Visits and clicks, last 28 days", "A small Dossier badge"],
              cta: ["Start free", LINKS_EDITOR],
            },
            {
              name: "Starter",
              plan: "starter" as const,
              note: "one payment",
              items: ["Everything in Free", "No badge", "Clicks for each link, last 365 days", "Which apps visitors come from, and a CSV download", "Your portfolio site without the badge too"],
              cta: ["See plans", "/pricing"],
              dark: true,
            },
            {
              name: "Pro",
              plan: "pro" as const,
              note: "for a year",
              items: ["Everything in Starter", "The seven Pro looks", "Up to five link pages, each with its own address and counts", "Up to five portfolio sites"],
              cta: ["See plans", "/pricing"],
            },
          ].map((p) => (
            <article key={p.name} className="lk-plan" data-dark={p.dark || undefined}>
              <p className="lk-plan-name">{p.name}</p>
              <LivePrice plan={p.plan} note={p.note} />
              <ul>
                {p.items.map((it) => (
                  <li key={it}>
                    <span className="lk-check">
                      <MotionIcon name="check" />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
              <Link href={p.cta[1]!} className={p.dark ? "lk-btn" : "lk-btn lk-btn-ink"}>
                {p.cta[0]}
                <MotionIcon name="arrow" />
              </Link>
            </article>
          ))}
        </div>
        <p className="lk-fine">In India you pay in rupees: Starter {formatPrice(PRODUCTS.starter.price.INR, "INR")}, Pro {formatPrice(PRODUCTS.pro_year.price.INR, "INR")} a year before any sale. Nothing renews by itself.</p>
      </Stage>

      <Stage tone="white" className="lk-faq-stage">
        <div className="lk-faq-grid">
          <div className="lk-faq-side">
            <h2 className="lk-h2">Questions, answered.</h2>
            <p className="lk-lead">Something else on your mind? Send us a message.</p>
            <Link href="/contact" className="lk-btn lk-btn-ink lk-btn-sm">
              Ask a question
              <MotionIcon name="arrow" />
            </Link>
          </div>
          <div className="lk-faq">
            {LINKS_FAQ.map(([q, a], i) => (
              <details key={q} name="lk-faq" open={i === 0}>
                <summary>
                  <span className="lk-faq-q">{q}</span>
                  <span className="lk-faq-x" aria-hidden />
                </summary>
                <div className="lk-faq-a">
                  <p>{a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </Stage>

      <LinksClose />
    </>
  )
}
