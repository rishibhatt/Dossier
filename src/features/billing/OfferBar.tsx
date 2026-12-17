"use client"

import { X } from "lucide-react"
import Link from "next/link"
import { useState, useSyncExternalStore } from "react"

import { timeLeft, useOffer } from "@/features/billing/useOffer"
import { ROUTES } from "@/lib/constants/routes"

const noop = () => () => {}

/**
 * The sale strip, shown only while a real sale runs. One ink line: the discount, when it ends, one button.
 * Dismissed per offer, in this browser. `cta={false}` drops the button where buy buttons are already on screen.
 */
export function OfferBar({ cta = true }: { cta?: boolean }) {
  const { now, offer } = useOffer()
  const key = offer ? `dossier_offer_${offer.id}` : ""
  const dismissed = useSyncExternalStore(
    noop,
    () => {
      try {
        return key ? localStorage.getItem(key) === "1" : false
      } catch {
        return false
      }
    },
    () => true
  )
  const [hidden, setHidden] = useState<string | null>(null)
  if (!offer || dismissed || hidden === offer.id) return null

  const t = timeLeft(Date.parse(offer.ends) - now)
  const spoken = t.d > 0 ? `${t.d} ${t.d === 1 ? "day" : "days"}` : t.h > 0 ? `${t.h} ${t.h === 1 ? "hour" : "hours"}` : `${t.m} minutes`

  return (
    <aside aria-label={`${offer.name}: ${offer.percent}% off`} className="bg-[var(--site-ink)] text-[var(--site-paper)]">
      <div className="site-wrap flex items-center gap-3 py-2">
        <p className="min-w-0 flex-1 leading-snug">
          <b className="font-semibold">
            {offer.name}: {offer.percent}% off
          </b>{" "}
          <span className="text-white/70">
            <span className="max-sm:hidden">Starter and Pro. </span>Ends in {spoken}.
          </span>
        </p>
        {cta ? (
          <Link href={ROUTES.pricing} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-white px-5 font-semibold text-[var(--site-ink)] transition-transform duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            See prices
          </Link>
        ) : null}
        <button
          type="button"
          aria-label="Hide this offer"
          onClick={() => {
            try {
              localStorage.setItem(key, "1")
            } catch {
              /* hides for this page view only */
            }
            setHidden(offer.id)
          }}
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-white/70 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
    </aside>
  )
}
