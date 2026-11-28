import { SCHEMA_IDS } from "@/config/seo"
import { siteConfig } from "@/config/site"

/** WebPage + BreadcrumbList for a top-level page (Home > name), tied to the site's organisation node. */
export function PageLd({ name, path, description }: { name: string; path: string; description?: string }) {
  const url = `${siteConfig.url}${path}`
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#page`, url, name, ...(description ? { description } : {}), isPartOf: { "@id": SCHEMA_IDS.website }, publisher: { "@id": SCHEMA_IDS.org } },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name, item: url },
      ],
    },
  ]
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
}
