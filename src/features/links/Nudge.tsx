"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"

import { useSessionUser } from "@/features/resume/lib/useSessionUser"
import { LINKS_EDITOR, LINKS_HOME } from "@/features/links/content"
import { isBlank } from "@/features/links/draft"
import { ClaimForm } from "@/features/links/LinksClient"
import type { LinkPage } from "@/features/tools/linkPage"
import { track } from "@/lib/analytics/track"
import { ROUTES } from "@/lib/constants/routes"

/**
 * The two cards Links shows without being asked. Both slide in at the bottom corner, cover nothing and take no focus,
 * and share one clock: at most one card a week per browser, never to someone signed in.
 */
const KEY = "dossier_links_nudge"
const WEEK = 7 * 864e5

/** True once per week. Without storage it stays quiet: a card that cannot remember it was closed would nag. */
function claimTurn(): boolean {
  try {
    if (Date.now() - Number(localStorage.getItem(KEY) ?? 0) < WEEK) return false
    localStorage.setItem(KEY, String(Date.now()))
    return true
  } catch {
    return false
  }
}

function Card({ kind, title, body, children, onClose }: { kind: string; title: string; body: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    track("links_nudge_shown", { kind })
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", key)
    return () => document.removeEventListener("keydown", key)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it appears
  }, [])
  return (
    <aside className="lk-nudge" aria-label={title}>
      <button
        type="button"
        className="lk-nudge-x"
        aria-label="Close"
        onClick={() => {
          track("links_nudge_closed", { kind })
          onClose()
        }}
      >
        <X aria-hidden />
      </button>
      <p className="lk-nudge-title">{title}</p>
      <p>{body}</p>
      {children}
    </aside>
  )
}

/** Studio, signed out: the third link is when a draft becomes work worth keeping, and it exists in this browser only. */
export function StudioSavePrompt({ links, next }: { links: number; next: string }) {
  const [open, setOpen] = useState(false)
  // Only on the way up to three: someone returning to a finished draft already knows it is there.
  const last = useRef(links)
  useEffect(() => {
    if (last.current < 3 && links >= 3 && claimTurn()) setOpen(true)
    last.current = links
  }, [links])
  if (!open) return null
  return (
    <Card kind="studio_save" title="Keep this page" body={`Your ${links} links are saved in this browser only. A free account puts the page live and opens it on your phone too.`} onClose={() => setOpen(false)}>
      <div className="lk-nudge-acts">
        <a href={`${ROUTES.signup}?next=${encodeURIComponent(next)}`} className="lk-btn" onClick={() => track("links_nudge_cta", { kind: "studio_save" })}>
          Save it to an account
        </a>
        <a href={`${ROUTES.login}?next=${encodeURIComponent(next)}`}>Log in</a>
      </div>
    </Card>
  )
}

const noop = () => () => {}
const readDraft = () => {
  try {
    return localStorage.getItem("dossier_tool_bio_page")
  } catch {
    return null
  }
}

/** Guides, comparisons and profession pages, halfway down: claim a name, or go back to the draft left in the Studio. */
export function ReadingNudge() {
  const path = usePathname()
  const user = useSessionUser()
  const raw = useSyncExternalStore(noop, readDraft, () => null)
  const [open, setOpen] = useState(false)
  const reading = /^\/(blog|vs|for)\/./.test(path.slice(LINKS_HOME.length))
  useEffect(() => {
    if (!reading || user !== null) return
    const scroll = () => {
      if (window.scrollY + window.innerHeight / 2 < document.documentElement.scrollHeight / 2) return
      window.removeEventListener("scroll", scroll)
      if (claimTurn()) setOpen(true)
    }
    window.addEventListener("scroll", scroll, { passive: true })
    return () => window.removeEventListener("scroll", scroll)
  }, [reading, user])
  if (!open || !reading) return null

  let draft: LinkPage | null = null
  try {
    draft = raw ? (JSON.parse(raw) as LinkPage) : null
  } catch {
    /* not a draft */
  }
  const n = draft && Array.isArray(draft.links) && !isBlank(draft) ? draft.links.length : null
  return n === null ? (
    <Card kind="claim" title="Get your own link page" body="Free, with unlimited links. Pick a name and start with the links you have." onClose={() => setOpen(false)}>
      <ClaimForm id="lk-nudge-claim" />
    </Card>
  ) : (
    <Card kind="draft" title="Your page is almost up" body={`The draft you started${n ? ` has ${n} ${n === 1 ? "link" : "links"} and` : ""} is still in this browser. Publishing is free.`} onClose={() => setOpen(false)}>
      <div className="lk-nudge-acts">
        <Link href={`${LINKS_EDITOR}#lb-publish`} className="lk-btn" onClick={() => track("links_nudge_cta", { kind: "draft" })}>
          Finish my page
        </Link>
      </div>
    </Card>
  )
}
