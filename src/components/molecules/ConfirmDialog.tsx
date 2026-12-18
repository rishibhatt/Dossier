"use client"

import { useRef } from "react"
import { Dialog as D } from "@base-ui/react/dialog"

/**
 * The one "are you sure?" for anything that cannot be put back by itself: a soft sheet that rises from the
 * bottom on phones and scales in on larger screens. Escape, the backdrop and Keep it all cancel; focus starts on Keep it.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  body: React.ReactNode
  confirmLabel: string
  onConfirm: () => void
}) {
  const keep = useRef<HTMLButtonElement>(null)
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Backdrop className="dx-confirm-back" />
        <D.Popup className="dx-confirm" initialFocus={keep}>
          <span className="dx-confirm-icon" aria-hidden>
            !
          </span>
          <D.Title className="dash-h2 mt-4">{title}</D.Title>
          <D.Description className="mt-2 text-[var(--site-ink-2)]">{body}</D.Description>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <D.Close ref={keep} className="dx-btn dx-btn-outline">
              Keep it
            </D.Close>
            <button
              type="button"
              className="dx-btn dx-confirm-go"
              onClick={() => {
                onOpenChange(false)
                onConfirm()
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </D.Popup>
      </D.Portal>
    </D.Root>
  )
}
