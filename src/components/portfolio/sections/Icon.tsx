import type { ReactNode } from "react"

/**
 * Small icons that act out what they stand for when their link or button is hovered or focused: the envelope opens,
 * the phone rings, the pin drops. Drawn on the Lucide grid (ISC); the movement is CSS (portfolioCss), so it also works in exports.
 */
const ICONS = {
  mail: (
    <>
      <rect x="2.5" y="5" width="19" height="14.5" rx="2" />
      <path className="pf-ic__a" d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <>
      <path d="M21 16.4v3a2 2 0 0 1-2.2 2A18.6 18.6 0 0 1 2.6 5.2 2 2 0 0 1 4.6 3h3a1 1 0 0 1 1 .8l.8 3.2a1 1 0 0 1-.3 1L7.6 9.5a15 15 0 0 0 6.9 6.9l1.5-1.5a1 1 0 0 1 1-.3l3.2.8a1 1 0 0 1 .8 1z" />
      <path className="pf-ic__a" d="M14.5 6.5a4 4 0 0 1 3 3M15 2.5A8 8 0 0 1 21.5 9" />
    </>
  ),
  pin: (
    <>
      <path className="pf-ic__b" d="M8 21.5h8" />
      <g className="pf-ic__a">
        <path d="M12 19c4.4-4 6.5-7 6.5-9.8a6.5 6.5 0 0 0-13 0C5.5 12 7.6 15 12 19z" />
        <circle cx="12" cy="9" r="2.2" />
      </g>
    </>
  ),
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof ICONS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={`pf-ic pf-ic--${name}`} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  )
}
