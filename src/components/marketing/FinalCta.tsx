import Link from "next/link"

import { LookShot } from "@/components/marketing/LookShot"
import { UploadSlot } from "@/components/marketing/UploadSlot"
import { ROUTES } from "@/lib/constants/routes"

/** The close: one colour, the headline and the same working upload as the hero. */
export function FinalCta({ title = "Your resume is done. Give it a website." }: { title?: string }) {
  return (
    <section aria-labelledby="close-title" className="site-close">
      <div className="site-wrap">
        <h2 id="close-title">{title}</h2>
        <UploadSlot id="close-upload" />
        <p className="mt-6 text-base">
          No resume yet?{" "}
          <Link href={ROUTES.resumeNew} className="font-semibold underline underline-offset-4">
            Build one free
          </Link>
        </p>
      </div>
      <div className="site-close-art" aria-hidden>
        <div data-drift="-10">
          <LookShot id="true-north" device="phone" sizes="272px" />
        </div>
        <div data-drift="10">
          <LookShot id="big-noise" device="phone" sizes="272px" />
        </div>
      </div>
    </section>
  )
}
