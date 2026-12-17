import type { Metadata } from "next"
import Link from "next/link"

import { FinalCta } from "@/components/marketing/FinalCta"
import { PageHead } from "@/components/marketing/PageHead"
import { SpecimenIndex } from "@/components/marketing/SpecimenIndex"
import { getSpecimens } from "@/components/marketing/specimens"
import { buildPageMetadata } from "@/config/seo"
import { ROUTES } from "@/lib/constants/routes"
import { PageLd } from "@/components/marketing/PageLd"

export const metadata: Metadata = buildPageMetadata({
  title: "Every portfolio look in the Dossier design engine",
  description:
    "Each look is a full design for your portfolio site: type pairing, palette, layout and hero. Filter by field, see who each one suits, and switch any time without retyping.",
  path: ROUTES.looks,
})

/** Every website look, for people who want to choose before they upload. */
export default function LooksPage() {
  return (
    <>
      <PageLd name="Website looks" path="/looks" />
      <PageHead
        title="Find the one that looks like you"
        lead={
          <p>
            Open the builder with any of these, or let Dossier pick from your resume. You can switch later and every word stays where you put it. See them in use in the{" "}
            <Link href={ROUTES.portfolioExamples} className="site-link-mark font-medium text-[var(--site-ink)]">
              gallery
            </Link>
            .
          </p>
        }
      />
      <SpecimenIndex specimens={getSpecimens()} />
      <FinalCta title="Not sure? Upload it and see." />
    </>
  )
}
