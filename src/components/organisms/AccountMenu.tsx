"use client"

import { useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { ChevronDown, CreditCard, LogOut, Settings } from "lucide-react"

import { messages } from "@/config/messages"
import { signOutAction } from "@/features/auth/actions/auth.actions"
import { clearLetterDrafts } from "@/features/cover-letter/lib/drafts"
import { clearResumeDrafts } from "@/features/resume/lib/drafts"
import { ROUTES } from "@/lib/constants/routes"

export function AccountMenu({ email, planName }: { email: string | null; planName: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const initial = (email?.trim()[0] ?? "?").toUpperCase()

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const name = email?.split("@")[0] ?? "Account"

  return (
    <div ref={root} className="acct">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={messages.dashboard.userMenuLabel}
        className="acct-btn"
      >
        <span className="acct-avatar" aria-hidden>
          {initial}
        </span>
        <span className="acct-name" aria-hidden>
          {name}
        </span>
        <ChevronDown className="acct-chev" aria-hidden />
      </button>
      <div id={panelId} className="acct-menu" data-open={open || undefined} inert={!open}>
        <div className="acct-head">
          <span className="acct-avatar acct-avatar-lg" aria-hidden>
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold" title={email ?? undefined}>
              {email ?? "Signed in"}
            </p>
            <p className="acct-plan">{planName} plan</p>
          </div>
        </div>
        <Link href={ROUTES.settings} className="acct-item" onClick={() => setOpen(false)}>
          <Settings aria-hidden />
          {messages.dashboard.nav.settings}
        </Link>
        <Link href={ROUTES.billing} className="acct-item" onClick={() => setOpen(false)}>
          <CreditCard aria-hidden />
          {messages.dashboard.nav.billing}
        </Link>
        {/* Resumes kept on this device go with the account, so a shared computer doesn't keep them. */}
        <form
          action={signOutAction}
          onSubmit={() => {
            clearResumeDrafts()
            clearLetterDrafts()
          }}
        >
          <button type="submit" className="acct-item acct-out">
            <LogOut aria-hidden />
            {messages.common.signOut}
          </button>
        </form>
      </div>
    </div>
  )
}
