"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { History } from "lucide-react"

import { restoreSession } from "@/features/studio/siteSession"
import { clearLastSession, parseLastSession, readLastSessionRaw } from "@/lib/portfolio/lastSession"

const noop = () => () => {}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

function ago(iso: string): string {
  const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60_000)
  if (Math.abs(mins) < 60) return rtf.format(mins, "minute")
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 48) return rtf.format(hours, "hour")
  return rtf.format(Math.round(hours / 24), "day")
}

/** Offers to reopen the portfolio saved on this device, so a reload or a sign-in round trip never costs the work. */
export function ResumeSessionCard() {
  // Read after mount: the saved session only exists in this browser, so the server render has nothing to show.
  const raw = useSyncExternalStore(noop, readLastSessionRaw, () => null)
  const last = useMemo(() => parseLastSession(raw), [raw])
  const [dismissed, setDismissed] = useState(false)

  if (!last || dismissed) return null

  const reopen = () => restoreSession(last)
  const state = last.site ? (last.unpublished ? "Live, with changes not published yet" : "Live") : "Not published yet"

  return (
    <div className="bf-resume">
      <span className="bf-resume-icon" aria-hidden>
        <History />
      </span>
      <div className="min-w-0">
        <p className="bf-resume-title">Continue your last portfolio</p>
        <p className="bf-resume-meta">{last.document.meta.title || "Untitled portfolio"}</p>
        <p className="bf-resume-meta">
          Edited {ago(last.savedAt)} · {state}
        </p>
      </div>
      <div className="bf-resume-actions">
        <button type="button" onClick={reopen} className="bf-resume-go">
          Continue
        </button>
        <button
          type="button"
          onClick={() => {
            clearLastSession()
            setDismissed(true)
          }}
          className="bf-resume-skip"
        >
          {/* Clears this device's copy only. A live site stays online; the dashboard reopens it. */}
          {last.site ? "Start a new one" : "Discard"}
        </button>
      </div>
    </div>
  )
}
