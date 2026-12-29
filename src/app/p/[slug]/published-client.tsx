"use client"

import { useEffect } from "react"

import { HUMAN_EVENTS, isTestVisit, OWN_SITES_KEY } from "@/lib/analytics"
import { PortfolioView } from "@/components/portfolio/page/PortfolioView"
import type { DesignConfig } from "@/types/designEngine"
import type { PortfolioDocument } from "@/types/dossier"

export type PublishedPayload = {
  document: PortfolioDocument
  designConfig: DesignConfig
  /** Sections the owner hid in the studio (never rendered publicly). */
  hiddenSectionIds?: string[]
  sectionSurfaceOverrides?: Record<string, { bg?: string }>
}

const ownSites = (): string[] => {
  try {
    return (localStorage.getItem(OWN_SITES_KEY) ?? "").split(",")
  } catch {
    return []
  }
}

/** Server-rendered published portfolio (no store hydration, so the first paint is the real page). */
export function PublishedPortfolioClient({ payload, showBadge = true, slug }: { payload: PublishedPayload; showBadge?: boolean; slug?: string }) {
  useEffect(() => {
    // Not `looksAutomated()`: its zero window width check can match the in-app browsers shared links open in.
    if (!slug || navigator.webdriver || isTestVisit()) return
    // The owner, signed out: their dashboard marked this browser. Signed in, the server knows them.
    if (ownSites().includes(slug)) return
    const send = (link?: string) => navigator.sendBeacon?.("/api/views", JSON.stringify({ slug, link, ref: document.referrer.slice(0, 500) }))
    const opened = (e: MouseEvent) => {
      // Middle click opens a link, right click does not.
      if (e.button > 1) return
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href]")
      if (a && (a.host !== location.host || !/^https?:$/.test(a.protocol))) send(a.href.slice(0, 500))
    }
    document.addEventListener("click", opened)
    document.addEventListener("auxclick", opened)
    const quiet = () => {
      document.removeEventListener("click", opened)
      document.removeEventListener("auxclick", opened)
    }
    // One visit per browser per site per day, counted only once a person scrolls, taps or types.
    const key = `dossier_view_${slug}`
    const today = new Date().toISOString().slice(0, 10)
    try {
      if (localStorage.getItem(key) === today) return quiet
    } catch {
      /* private mode: count anyway */
    }
    const count = () => {
      for (const e of HUMAN_EVENTS) window.removeEventListener(e, count)
      try {
        localStorage.setItem(key, today)
      } catch {
        /* storage blocked */
      }
      send()
    }
    for (const e of HUMAN_EVENTS) window.addEventListener(e, count, { once: true, passive: true })
    return () => {
      quiet()
      for (const e of HUMAN_EVENTS) window.removeEventListener(e, count)
    }
  }, [slug])

  return (
    <main className="min-h-screen">
      <PortfolioView
        document={payload.document}
        config={payload.designConfig}
        hidden={payload.hiddenSectionIds ?? []}
        surfaces={payload.sectionSurfaceOverrides}
        credit={{ show: showBadge, slug }}
      />
    </main>
  )
}
