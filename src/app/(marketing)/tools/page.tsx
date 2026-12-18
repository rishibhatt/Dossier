import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { FinalCta } from "@/components/marketing/FinalCta"
import { PageHead } from "@/components/marketing/PageHead"
import { buildPageMetadata } from "@/config/seo"
import { FREE_TOOLS } from "@/features/tools/catalog"
import { ROUTES } from "@/lib/constants/routes"
import { PageLd } from "@/components/marketing/PageLd"

export const metadata: Metadata = buildPageMetadata({
  title: "Free resume and portfolio tools | Dossier",
  description:
    "Free tools for job seekers: an ATS resume scanner, resume summary and bullet point generators, a headline writer and a LinkedIn About builder. They run in your browser and need no sign-up.",
  path: ROUTES.tools,
})

export default function ToolsPage() {
  return (
    <>
      <PageLd name="Free career tools" path="/tools" />
      <PageHead
        title="Fix the resume first, free"
        lead={<p>Each one does a single job, runs in your browser and asks for nothing. Use them on their own, or as the warm-up before you build your site.</p>}
      />
      <section aria-label="Tools" className="site-wrap">
        <ul className="sp-cells sm:grid-cols-2 lg:gap-5">
          {FREE_TOOLS.map((t) => (
            <li key={t.slug}>
              <Link href={`${ROUTES.tools}/${t.slug}`} className="sp-cell-link group min-h-52 sm:p-8">
                <span className="flex items-start justify-between gap-4">
                  <span className="site-h3">{t.name}</span>
                  <ArrowUpRight className="size-6 shrink-0 transition-transform duration-300 [transition-timing-function:var(--site-ease)] group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
                </span>
                <span className="mt-auto max-w-[36ch] text-lg text-[var(--site-ink-2)]">{t.output}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="site-body mt-8">
          Writing a cover letter? The{" "}
          <Link href={ROUTES.coverLetter} className="site-link-mark font-medium text-[var(--site-ink)]">
            cover letter maker
          </Link>{" "}
          drafts it from your resume and the job ad, in the same design as your resume.
        </p>
      </section>
      <FinalCta />
    </>
  )
}
