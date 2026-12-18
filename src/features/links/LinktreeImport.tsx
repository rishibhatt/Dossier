"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { LINKS_EDITOR } from "@/features/links/content"
import { Phone } from "@/features/links/parts"
import { LinkPageMotion } from "@/features/tools/LinkPageClient"
import { LinkPageView } from "@/features/tools/LinkPageView"
import type { LinkPage } from "@/features/tools/linkPage"

/** The Studio keeps its draft here (useSaved("bio_page")), so an import becomes the draft the Studio opens with. */
const DRAFT_KEY = "dossier_tool_bio_page"

/**
 * Paste a Linktree link, see the page rebuilt in Links, open it in the Studio. Nothing is saved to an account here:
 * the draft goes into this browser, the same place the Studio keeps one.
 */
export function ImportLinktree() {
  const router = useRouter()
  const [from, setFrom] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [found, setFound] = useState<{ page: LinkPage; from: string } | null>(null)
  const [replaces, setReplaces] = useState(false)

  async function find(e: FormEvent) {
    e.preventDefault()
    if (!from.trim()) return setError("Paste your Linktree link first.")
    setBusy(true)
    setError("")
    try {
      const res = await fetch(`/api/link-import?from=${encodeURIComponent(from.trim())}`)
      const j = await res.json().catch(() => ({}))
      if (!res.ok) return setError(j.message ?? "That did not work. Try again.")
      setFound(j)
      try {
        const old = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Partial<LinkPage> | null
        setReplaces(Boolean(old?.name?.trim() || old?.links?.length))
      } catch {
        setReplaces(false)
      }
    } catch {
      setError("You seem to be offline. Try again.")
    } finally {
      setBusy(false)
    }
  }

  function open() {
    if (!found) return
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(found.page))
    } catch {
      return setError("This browser blocks saving drafts. Allow site data, then try again.")
    }
    router.push(LINKS_EDITOR)
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={find} className="lk-claim" noValidate>
        <label htmlFor="lk-import" className="sr-only">
          Your Linktree link
        </label>
        <input
          id="lk-import"
          value={from}
          onChange={(e) => setFrom(e.target.value.slice(0, 200))}
          placeholder="linktr.ee/yourname"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          inputMode="url"
        />
        <button type="submit" className="lk-btn" disabled={busy} data-loading={busy || undefined}>
          {busy ? "Reading your page…" : "Import"}
        </button>
      </form>
      {error ? (
        <p className="lk-import-error" role="alert">
          {error}
        </p>
      ) : null}
      {found ? (
        <div className="lk-import-result" aria-live="polite">
          <Phone className="lk-import-phone">
            <LinkPageMotion theme={found.page.theme} name={found.page.name}>
              <LinkPageView preview page={found.page} credit={false} />
            </LinkPageMotion>
          </Phone>
          <div className="grid content-start gap-3">
            <p className="lk-import-found">
              Found {found.page.links.length} {found.page.links.length === 1 ? "link" : "links"} on {found.from}.
            </p>
            <p>Pick a look, reorder anything, then publish at dossier-cv.com/@yourname. Your Linktree stays as it is.</p>
            {found.page.photoUrl ? (
              <p className="lk-fine">Your photo still loads from Linktree. If you plan to delete that account, swap the photo in the Studio first.</p>
            ) : null}
            <button type="button" className="lk-btn justify-self-start" onClick={open}>
              Open in the Studio
            </button>
            {replaces ? <p className="lk-fine">This replaces the draft already in your Studio on this device.</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
