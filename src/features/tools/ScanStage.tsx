"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

/** How long the scan plays before the report shows. The check itself is instant; this lets people see what ran. */
export const SCAN_MS = 1800

/**
 * The scanner's face: a page with a beam running down it and the list of checks. Idle, the beam drifts and the
 * checks wait; running, the checks tick off one by one and `onDone` fires when the last one lands.
 * Reduced motion skips straight to done.
 */
export function ScanStage({ checks, running, onDone, title = "What gets checked" }: { checks: string[]; running: boolean; onDone?: () => void; title?: string }) {
  const [ticked, setTicked] = useState(0)

  useEffect(() => {
    if (!running) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone?.()
      return
    }
    const step = SCAN_MS / checks.length
    const timers = checks.map((_, i) => window.setTimeout(() => setTicked(i + 1), step * (i + 1)))
    const end = window.setTimeout(() => onDone?.(), SCAN_MS + 250)
    return () => (timers.forEach(clearTimeout), clearTimeout(end), setTicked(0))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one run per start
  }, [running])

  return (
    <div className="scan" data-running={running || undefined} aria-busy={running}>
      <div className="scan-page" aria-hidden>
        <span className="scan-head" />
        <span className="scan-sub" />
        {[92, 78, 85, 60, 88, 70, 81, 55, 90, 66].map((w, i) => (
          <span key={i} className="scan-line" style={{ width: `${w}%`, "--i": i } as React.CSSProperties} />
        ))}
        <span className="scan-beam" />
      </div>
      <div className="min-w-0">
        <p className="font-semibold">{running ? "Scanning…" : title}</p>
        <ul className="scan-checks">
          {checks.map((c, i) => (
            <li key={c} data-done={i < ticked || undefined}>
              <span aria-hidden>
                <Check />
              </span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
