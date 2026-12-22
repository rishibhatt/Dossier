import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { FinalCta } from "@/components/marketing/FinalCta"
import { LOOKS } from "@/components/marketing/looks"
import { getTemplate } from "@/lib/design/templates"
import { LookShot } from "@/components/marketing/LookShot"
import { PageHead } from "@/components/marketing/PageHead"
import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import { ROUTES } from "@/lib/constants/routes"
import { listGallerySites } from "@/lib/portfolio/gallery"

// Approvals revalidate this path at once (admin action); the hour is a backstop.
export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Portfolio website examples made from real resumes | Dossier",
  description:
    "Portfolio sites made from a resume with Dossier: ones real people chose to share, plus labelled samples for designers, engineers, nurses, accountants and more.",
  path: ROUTES.portfolioExamples,
})

/** One site: its picture, whose it is, and whether it is real or a sample. */
function Card({ href, external, picture, name, role, tag }: { href: string; external?: boolean; picture: React.ReactNode; name: string; role?: string | null; tag?: string }) {
  return (
    <li>
      <Link href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="look-card group">
        <span className="look-card-shot">{picture}</span>
        <span className="mt-5 flex items-start justify-between gap-4">
          <span className="min-w-0">
            <span className="site-h3 block [overflow-wrap:anywhere]">{name}</span>
            {role ? <span className="mt-1 block text-base text-[var(--site-ink-2)]">{role}</span> : null}
          </span>
          {tag ? <span className="look-card-tag">{tag}</span> : <ArrowUpRight className="mt-1 size-5 shrink-0" aria-hidden />}
          {external ? <span className="sr-only">(opens in a new tab)</span> : null}
        </span>
      </Link>
    </li>
  )
}

const GRID = "grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-16"

export default async function PortfolioExamplesPage() {
  const sites = await listGallerySites()

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Portfolio examples", item: `${siteConfig.url}${ROUTES.portfolioExamples}` },
      ],
    },
    ...(sites.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Portfolio sites made with Dossier",
            itemListElement: sites.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.role ? `${s.name}, ${s.role}` : s.name, url: `${siteConfig.url}${s.path}` })),
          },
        ]
      : []),
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHead
        title="Portfolio sites made with Dossier"
        lead={<p>One resume went into each of these. Sites by real people are here because they asked to be shown. The rest are samples, and say so.</p>}
      />

      {sites.length ? (
        <section aria-labelledby="real-h" className="site-wrap pb-20 sm:pb-28">
          <h2 id="real-h" className="site-h2 mb-10">
            Made by people
          </h2>
          <ul className={GRID}>
            {sites.map((s, i) => (
              <Card
                key={s.slug}
                href={s.path}
                external
                name={s.name}
                role={s.role}
                picture={
                  // eslint-disable-next-line @next/next/no-img-element -- generated share card, fixed 1200x630
                  <img src={`/og/site/${encodeURIComponent(s.slug)}`} width={1200} height={630} alt={`${s.name}'s portfolio`} loading={i < 2 ? "eager" : "lazy"} />
                }
              />
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-label="Sample sites" className="site-wrap">
        {sites.length ? <h2 className="site-h2 mb-10">Samples by job</h2> : null}
        <ul className={GRID}>
          {LOOKS.map((l, i) => (
            <Card
              key={l.id}
              href={`${ROUTES.build}?look=${l.id}`}
              name={l.person}
              role={`${l.role}, in ${l.name}`}
              tag={getTemplate(l.id)?.pro ? "Sample, Pro look" : "Sample"}
              picture={<LookShot id={l.id} alt={`Sample portfolio site for a ${l.role.toLowerCase()}`} sizes="(min-width: 640px) 46vw, 92vw" priority={i < 2} />}
            />
          ))}
        </ul>
        <p className="site-body mt-16">
          Want yours here? Publish your site and leave <span className="font-semibold text-[var(--site-ink)]">Feature my site in Dossier&rsquo;s examples</span> ticked. We look at each one before it
          goes up. Untick it in your site&rsquo;s Share panel and it leaves straight away, or{" "}
          <Link href="/contact" className="site-link-mark font-medium text-[var(--site-ink)]">
            write to us
          </Link>
          .
        </p>
      </section>
      <FinalCta title="Put your name on one of these." />
    </>
  )
}
