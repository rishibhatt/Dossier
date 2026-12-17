"use client"

import { useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { ChevronDown, CreditCard, LogOut, Settings } from "lucide-react"

import { messages } from "@/config/messages"
import { signOutAction } from "@/features/auth/actions/auth.actions"
import { clearLetterDrafts } from "@/features/cover-letter/lib/drafts"
import { clearResumeDrafts } from "@/features/resume/lib/drafts"
import { ROUTES } from "@/lib/constants/routes"

const itemClass =
  "flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3 font-medium text-[var(--site-ink)] transition-colors hover:bg-black/[0.05] focus-visible:bg-black/[0.05]"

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

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={messages.dashboard.userMenuLabel}
        className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--site-paper-deep)] p-1 pr-3 font-medium transition-colors hover:bg-[#e9e9eb]"
      >
        <span className="grid size-9 place-items-center rounded-full bg-[var(--site-ink)] font-semibold text-[var(--site-paper)]" aria-hidden>
          {initial}
        </span>
        <ChevronDown className="size-4 text-[var(--site-ink-2)]" aria-hidden />
      </button>
      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-3xl bg-white p-2 shadow-[0_0_0_1px_rgb(11_11_12/0.06),0_1.5rem_3rem_-1rem_rgb(11_11_12/0.25)]"
        >
          <div className="px-3 pb-2 pt-2">
            <p className="truncate text-sm font-semibold" title={email ?? undefined}>
              {email ?? "Signed in"}
            </p>
            <p className="mt-0.5 text-xs text-[var(--site-ink-2)]">{planName} plan</p>
          </div>
          <div className="border-t border-[var(--site-rule)] pt-1.5">
            <Link href={ROUTES.settings} className={itemClass} onClick={() => setOpen(false)}>
              <Settings className="size-4 text-[var(--site-ink-2)]" aria-hidden />
              {messages.dashboard.nav.settings}
            </Link>
            <Link href={ROUTES.billing} className={itemClass} onClick={() => setOpen(false)}>
              <CreditCard className="size-4 text-[var(--site-ink-2)]" aria-hidden />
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
              <button type="submit" className={itemClass}>
                <LogOut className="size-4 text-[var(--site-ink-2)]" aria-hidden />
                {messages.common.signOut}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
