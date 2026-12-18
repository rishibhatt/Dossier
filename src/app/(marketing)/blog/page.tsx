import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Byline } from "@/components/blog/Byline"
import { FinalCta } from "@/components/marketing/FinalCta"
import { PageHead } from "@/components/marketing/PageHead"
import { buildPageMetadata } from "@/config/seo"
import { formatDate, POSTS, readingMinutes } from "@/content/blog/posts"
import { ROUTES } from "@/lib/constants/routes"
import { PageLd } from "@/components/marketing/PageLd"

export const metadata: Metadata = buildPageMetadata({
  title: "Resume writing, ATS and portfolio guides | Dossier blog",
  description: "Plain guides on writing a resume, CV formats by country, getting past applicant tracking systems and turning your resume into a portfolio website.",
  path: ROUTES.blog,
})

/** Newest post large, the rest grouped by subject so a reader can jump to theirs. */
export default function BlogIndex() {
  const [first, ...rest] = [...POSTS].sort((a, b) => b.published.localeCompare(a.published))
  const groups = [...new Set(rest.map((p) => p.category))].map((name) => ({ name, id: name.toLowerCase().replace(/ /g, "-"), posts: rest.filter((p) => p.category === name) }))
  return (
    <>
      <PageLd name="Blog" path="/blog" />
      <PageHead title="Guides for getting hired" lead={<p>Short write-ups on resumes, applicant systems and portfolios. Each one ends with something you can use on your own resume.</p>} />
      <div className="site-wrap">
        {first ? (
          <Link href={`${ROUTES.blog}/${first.slug}`} className="post-lead group">
            <span className="text-base">
              {first.category}, {readingMinutes(first)} min read
            </span>
            <span>
              <span className="site-h2 block max-w-[20ch]">{first.title}</span>
              <span className="mt-5 block max-w-[52ch] text-lg opacity-85">{first.description}</span>
            </span>
            <ArrowRight className="size-8 transition-transform duration-300 group-hover:translate-x-2" aria-hidden />
          </Link>
        ) : null}

        <nav aria-label="Subjects" className="mt-12 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="sp-chip">
              {g.name}
            </a>
          ))}
        </nav>

        {groups.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-24 pt-16 sm:pt-24">
            <h2 id={`${g.id}-h`} className="site-h2">
              {g.name}
            </h2>
            <ul className="sp-cells mt-8 sm:grid-cols-2 lg:grid-cols-3">
              {g.posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`${ROUTES.blog}/${p.slug}`} className="sp-cell-link min-h-60">
                    <span className="text-xl font-semibold leading-tight tracking-[-0.015em]" style={{ fontFamily: "var(--site-display)" }}>
                      {p.title}
                    </span>
                    <span className="line-clamp-3 text-base text-[var(--site-ink-2)]">{p.description}</span>
                    <span className="sp-data mt-auto">
                      {readingMinutes(p)} min, {formatDate(p.published)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <Byline className="mt-16" meta="Writes the guides and builds the tools" />
      </div>
      <FinalCta />
    </>
  )
}
