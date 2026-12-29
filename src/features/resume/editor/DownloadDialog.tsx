"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"

import { siteBtnClass } from "@/components/marketing/primitives"
import { OAuthSection } from "@/features/auth/components/OAuthSection"

export type DownloadDialogState = { kind: "closed" } | { kind: "signin"; next: string }

/**
 * Sign-in step before the first download (what comes after it is NextStepDialog). A native <dialog>: it traps
 * focus, closes on Escape and returns focus to the button that opened it.
 */
export function DownloadDialog({
  state,
  onClose,
  noun = "resume",
}: {
  state: DownloadDialogState
  onClose: () => void
  /** What the sign-in step says it saves ("resume", "letter"). */
  noun?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (state.kind !== "closed" && !d.open) d.showModal()
    if (state.kind === "closed" && d.open) d.close()
  }, [state.kind])

  return (
    <dialog
      ref={ref}
      className="rz-dialog"
      aria-labelledby="rz-dl-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {state.kind === "signin" ? (
        <div className="rz-dialog-body">
          <h2 id="rz-dl-title">Download is free</h2>
          <p>Sign in or create an account so we can save your {noun}. It downloads as soon as you’re back.</p>
          <p className="rz-mono">Your work is already saved on this device. Nothing is lost if you leave.</p>
          {/* Google first: it returns to this browser in seconds. Email sign up waits on an inbox, often in another app. */}
          <OAuthSection next={state.next} primary />
          <div className="rz-dialog-actions">
            <Link className={siteBtnClass({ variant: "secondary" })} href={`/signup?next=${encodeURIComponent(state.next)}`}>
              <span className="site-btn-label">Sign up with email</span>
            </Link>
            <Link className={siteBtnClass({ variant: "secondary" })} href={`/login?next=${encodeURIComponent(state.next)}`}>
              <span className="site-btn-label">I have an account</span>
            </Link>
          </div>
          <button type="button" className={siteBtnClass({ variant: "quiet", size: "sm" })} onClick={onClose} style={{ alignSelf: "flex-start" }}>
            <span className="site-btn-label">Keep editing</span>
          </button>
        </div>
      ) : null}
    </dialog>
  )
}
