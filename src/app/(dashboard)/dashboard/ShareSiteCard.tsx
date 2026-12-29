"use client"

import { useState } from "react"

import { GalleryOptIn } from "@/features/studio/share/GalleryOptIn"
import { NameLink } from "@/features/studio/share/NameLink"
import type { ShareFacts } from "@/features/studio/share/postDraft"
import { ShareSteps } from "@/features/studio/share/ShareSteps"

/**
 * The share tools on the dashboard, for people who published before the first-publish dialog had them (that
 * dialog shows once) and for anyone coming back to share again. Same parts as the dialog and the Share panel.
 */
export function ShareSiteCard({ origin, path, slug, facts }: { origin: string; path: string; slug: string; facts: ShareFacts }) {
  const [current, setCurrent] = useState(path)
  const url = `${origin}${current}`
  return (
    <section aria-label="Share your site" >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ShareSteps url={url} source="dashboard" facts={facts} />
        <div className="grid grid-cols-1 content-start gap-6">
          <NameLink url={url} slug={slug} fullName={facts.name} onClaimed={setCurrent} />
          <GalleryOptIn slug={slug} source="dashboard" />
        </div>
      </div>
    </section>
  )
}
