"use client"

import { useState } from "react"
import { MotionIcon } from "@/components/marketing/MotionIcon"

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="sx-btn"
      onClick={() =>
        void navigator.clipboard.writeText(url).then(() => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1800)
        }, () => undefined)
      }
    >
      <span key={String(copied)} className="grid" data-play={copied || undefined}>
        <MotionIcon name={copied ? "check" : "copy"} />
      </span>
      <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
    </button>
  )
}
