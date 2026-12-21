import type { Metadata } from "next"
import Link from "next/link"

import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import { LINKS_POSTS } from "@/features/links/blog"
import { LINKS_HOME, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"

export const metadata: Metadata = buildPageMetadata({
  title: "Link in bio guides: Instagram, TikTok and Linktree alternatives",
  description: "Short, checked guides to link-in-bio: adding links on Instagram and TikTok, choosing a Linktree alternative, and getting clicks on the link you have.",
  path: `${LINKS_HOME}/blog`,
  siteName: LINKS_SITE,
  image: `${LINKS_HOME}/opengraph-image`,
})

export default function LinksBlogPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Link in bio guides",
    url: `${siteConfig.url}${LINKS_HOME}/blog`,
    hasPart: LINKS_POSTS.map((p) => ({ "@type": "Article", headline: p.title, url: `${siteConfig.url}${LINKS_HOME}/blog/${p.slug}`, datePublished: p.published })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Stage tone="red" className="lk-head lk-sky">
        <h1 className="lk-h1 lk-h1-sm">Link in bio guides</h1>
        <p className="lk-lead">How to add links where people look for them, and what to put behind the one link you get.</p>
      </Stage>
      <Stage tone="white">
        <ul className="lk-guides">
          {LINKS_POSTS.map((p, i) => (
            <li key={p.slug}>
              <Link href={`${LINKS_HOME}/blog/${p.slug}`} className="lk-guide">
                {/* eslint-disable-next-line @next/next/no-img-element -- generated share card */}
                <img src={`/og/links-blog/${p.slug}`} alt="" width={1200} height={630} loading={i < 2 ? "eager" : "lazy"} />
                <span className="text-xl font-bold leading-snug">{p.title}</span>
                <span className="text-[var(--lk-mute)]">{p.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Stage>
      <LinksClose />
    </>
  )
}
