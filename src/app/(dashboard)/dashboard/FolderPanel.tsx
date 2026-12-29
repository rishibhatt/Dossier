import type { ReactNode } from "react"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"

/** An open tool as an open folder: its tab names the tool, the paper inside holds it. Same shape as the folders on the home. */
export function FolderPanel({ title, icon, front, onBack, children }: { title: string; icon: MotionIconName; front: string; onBack?: () => void; children: ReactNode }) {
  return (
    <div className="fp" style={{ "--front": front } as React.CSSProperties}>
      <div className="fp-top">
        <h3 className="fp-tab" data-play="true">
          <MotionIcon name={icon} />
          {title}
          <svg className="fp-curve" viewBox="0 0 40 44" preserveAspectRatio="none" aria-hidden focusable="false">
            <path d="M0 0c17 0 17 44 40 44H0Z" />
          </svg>
        </h3>
        {onBack ? (
          <button type="button" className="fp-back" onClick={onBack} aria-label="Back to the preview">
            <MotionIcon name="back" />
            <span>Preview</span>
          </button>
        ) : null}
      </div>
      <div className="fp-body">
        <div className="fp-paper">{children}</div>
      </div>
    </div>
  )
}
