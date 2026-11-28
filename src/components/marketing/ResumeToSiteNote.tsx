import Link from "next/link"

import { ROUTES } from "@/lib/constants/routes"

/** One line on resume pages: the same resume can also be a portfolio website. Cross-sell to the site builder. */
export function ResumeToSiteNote({ className = "" }: { className?: string }) {
  return (
    <p className={`site-body max-w-[65ch] text-[var(--site-ink-2)] ${className}`}>
      Want a link as well as a PDF?{" "}
      <Link href={ROUTES.build} className="site-link-mark font-medium text-[var(--site-ink)]">
        Turn your resume into a portfolio website
      </Link>
      : upload the PDF and publish it at one link, free for one site. See{" "}
      <Link href={ROUTES.portfolioExamples} className="site-link-mark font-medium text-[var(--site-ink)]">
        portfolio examples
      </Link>{" "}
      people made this way.
    </p>
  )
}
