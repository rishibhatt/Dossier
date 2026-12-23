import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Prose } from "@/components/blog/Prose"
import { buildPageMetadata, SCHEMA_IDS } from "@/config/seo"
import { siteConfig } from "@/config/site"
import { AUTHOR, formatDate } from "@/content/blog/posts"
import { getLinksPost, LINKS_POSTS } from "@/features/links/blog"
import { editorHref, LINKS_HOME, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"

export const dynamicParams = false

export function generateStaticParams() {
  return LINKS_POSTS.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

const image = (slug: string) => `/og/links-blog/${slug}`

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getLinksPost((await params).slug)
  if (!post) return {}
  const base = buildPageMetadata({ title: post.seoTitle ?? post.title, description: post.description, path: `${LINKS_HOME}/blog/${post.slug}`, siteName: LINKS_SITE, image: image(post.slug) })
  return {
    ...base,
    authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
    openGraph: { ...base.openGraph, type: "article", publishedTime: post.published, modifiedTime: post.updated ?? post.published, authors: [AUTHOR.name] },
  }
}

export default async function LinksPostPage({ params }: Props) {
  const post = getLinksPost((await params).slug)
  if (!post) notFound()
  const url = `${siteConfig.url}${LINKS_HOME}/blog/${post.slug}`
  const ld: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      image: `${siteConfig.url}${image(post.slug)}`,
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
      mainEntityOfPage: url,
      inLanguage: "en",
      author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
      publisher: { "@type": "Organization", "@id": SCHEMA_IDS.org, name: siteConfig.name, url: siteConfig.url },
      ...(post.sources?.length ? { citation: post.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: s.url })) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: LINKS_SITE, item: `${siteConfig.url}${LINKS_HOME}` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteConfig.url}${LINKS_HOME}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ]
  if (post.faq?.length) {
    ld.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    })
  }
  const others = LINKS_POSTS.filter((p) => p.slug !== post.slug)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Stage tone="red" className="lk-head lk-sky">
        <p className="lk-fine">
          <Link href={`${LINKS_HOME}/blog`}>Guides</Link> · {formatDate(post.updated ?? post.published)} · {AUTHOR.name}
        </p>
        <h1 className="lk-h1 lk-h1-sm">{post.title}</h1>
        <p className="lk-lead">{post.description}</p>
      </Stage>
      <Stage tone="white">
        {/* eslint-disable-next-line @next/next/no-img-element -- the generated share card, as a cover */}
        <img src={image(post.slug)} alt={`Cover for: ${post.title}`} width={1200} height={630} className="mb-12 h-auto w-full rounded-3xl" />
        <div className="grid gap-12 lg:grid-cols-12">
          <article className="lk-prose min-w-0 lg:col-span-8">
            <Prose blocks={post.body} />
            {post.faq?.length ? (
              <section aria-labelledby="post-faq" className="mt-14 max-w-[40rem] border-t border-[var(--lk-line)] pt-8">
                <h2 id="post-faq" className="text-2xl font-extrabold">
                  Questions people ask
                </h2>
                <dl className="mt-4">
                  {post.faq.map((f) => (
                    <div key={f.q} className="border-b border-[var(--lk-line)] py-5">
                      <dt className="font-semibold">{f.q}</dt>
                      <dd className="mt-2 text-[1.0625rem] leading-[1.75] text-[var(--lk-mute)]">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            {post.sources?.length ? (
              <section aria-labelledby="post-sources" className="mt-14 max-w-[40rem] border-t border-[var(--lk-line)] pt-8">
                <h2 id="post-sources" className="text-2xl font-extrabold">
                  Sources
                </h2>
                <ol className="mt-4 list-decimal space-y-2 pl-6 text-[0.9375rem] leading-relaxed text-[var(--lk-mute)]">
                  {post.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} rel="noopener" target="_blank" className="underline underline-offset-4">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </article>
          <aside className="lg:col-span-4" aria-label="Start your page">
            <div className="grid gap-4 rounded-3xl bg-[var(--lk-blush)] p-6 lg:sticky lg:top-28">
              <p className="text-2xl font-extrabold leading-tight">One link for every bio.</p>
              <p className="text-[var(--lk-mute)]">Unlimited links, six free looks, and your name at dossier-cv.com/@you. Free.</p>
              <Link href={editorHref()} className="lk-btn justify-self-start">
                Start my page
              </Link>
            </div>
          </aside>
        </div>
      </Stage>
      <Stage tone="blush">
        <h2 className="lk-h2">More guides</h2>
        <ul className="lk-guides mt-8">
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={`${LINKS_HOME}/blog/${p.slug}`} className="lk-guide">
                <span className="pt-5 text-xl font-bold leading-snug">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Stage>
      <LinksClose />
    </>
  )
}
