import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import "@/styles/motion-icon.css"

/**
 * Icons that move when the button, link or card around them is hovered, focused or tapped. Glyphs are Lucide (ISC),
 * the movements follow lucide-animated (MIT, pqoqubbw). CSS only, so they work in server components.
 * A part's class names its move: up, down, right, pop, turn, draw (needs pathLength 1).
 */
const D = (d: string, delay = 0) => <path className="mi-draw" pathLength={1} d={d} style={{ animationDelay: `${delay}ms` }} />

const GLYPHS = {
  upload: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path className="mi-up" d="m17 8-5-5-5 5M12 3v12" /></>),
  download: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path className="mi-down" d="m7 10 5 5 5-5M12 15V3" /></>),
  arrow: <path className="mi-right" d="M5 12h14m-7-7 7 7-7 7" />,
  file: (<><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />{D("M8 9h2")}{D("M8 13h8", 90)}{D("M8 17h8", 180)}</>),
  palette: (<><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 5-5 5h-2.2a1.8 1.8 0 0 0-1.4 2.8l.2.4a1.8 1.8 0 0 1-1.6 1.8Z" />{[[13.5, 6.5], [17.5, 10.5], [6.5, 12.5], [8.5, 7.5]].map(([cx, cy], i) => <circle key={i} className="mi-pop" style={{ animationDelay: `${i * 70}ms` }} cx={cx} cy={cy} r=".6" fill="currentColor" />)}</>),
  link: (<><path className="mi-link-a" d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path className="mi-link-b" d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>),
  copy: (<><rect className="mi-link-b" x="8" y="8" width="14" height="14" rx="2" /><path className="mi-link-a" d="M4 16a2 2 0 0 1-2-2V4c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2" /></>),
  check: D("M4 12.5 9.5 18 20 6.5"),
  sliders: (<><path d="M3 7h18M3 17h18" /><circle className="mi-knob-a" cx="8" cy="7" r="2.6" fill="var(--mi-bg, #fff)" /><circle className="mi-knob-b" cx="16" cy="17" r="2.6" fill="var(--mi-bg, #fff)" /></>),
  search: (<g className="mi-look"><circle cx="11" cy="11" r="7.5" /><path d="m21 21-4.6-4.6" /></g>),
  image: (<><rect x="3" y="3" width="18" height="18" rx="3" /><circle className="mi-sun" cx="9" cy="9" r="1.8" />{D("m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21")}</>),
  phone: (<g className="mi-turn"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></g>),
  scan: (<><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" /><path className="mi-scan" d="M7 12h10" /></>),
  mail: (<><rect x="2" y="4" width="20" height="16" rx="3" />{D("m3 7 9 6 9-6")}</>),
  pen: (<g className="mi-write"><path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5Z" /><path d="m15 5 4 4" /></g>),
  chart: (<>{D("M5 21v-6")}{D("M12 21V9", 90)}{D("M19 21V3", 180)}</>),
  globe: (<><circle cx="12" cy="12" r="10" /><path className="mi-globe" d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></>),
  layout: (<><rect x="3" y="3" width="18" height="18" rx="3" />{D("M3 9h18")}{D("M9 21V9", 120)}</>),
  user: (<><circle className="mi-up" cx="12" cy="8" r="4" />{D("M4 21a8 8 0 0 1 16 0")}</>),
  shield: (<><path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.700a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1Z" />{D("m9 12 2 2 4-4")}</>),
  badge: (<><circle cx="12" cy="8" r="6" /><path className="mi-turn" d="m8.5 13-1.5 9 5-3 5 3-1.5-9" /></>),
  settings: (<g className="mi-spin"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.900l2.1 2.100M17 17l2.1 2.100M4.9 19.1 7 17M17 7l2.1-2.1" /></g>),
  plus: <path className="mi-plus" d="M12 5v14M5 12h14" />,
  heart: <path className="mi-pop" d="M19 14c1.5-1.5 3-3.2 3-5.500A5.5 5.5 0 0 0 12 5a5.5 5.5 0 0 0-10 3.500c0 2.3 1.5 4 3 5.500l7 7Z" />,
  back: <path className="mi-left" d="M19 12H5m7 7-7-7 7-7" />,
  open: (<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><path className="mi-out" d="M15 3h6v6M10 14 21 3" /></>),
  out: <path className="mi-out" d="M7 17 17 7M8 7h9v9" />,
  close: <path className="mi-plus" d="M18 6 6 18M6 6l12 12" />,
  star: <path className="mi-star" d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9Z" />,
  chat: (<><path d="M7.900 20A9 9 0 1 0 4 16.100L2 22Z" />{[8, 12, 16].map((cx, i) => <circle key={cx} className="mi-pop" style={{ animationDelay: `${i * 90}ms` }} cx={cx} cy="12" r="0.6" fill="currentColor" />)}</>),
  send: <g className="mi-fly"><path d="M21.500 2.500 14.500 21.500a.5.5 0 0 1-.9 0L10 14 2.500 10.400a.5.5 0 0 1 0-.9Z" /><path d="M21.500 2.500 10 14" /></g>,
  qr: (<>{[[3, 3], [16, 3], [3, 16]].map(([x, y], i) => <rect key={i} className="mi-pop" style={{ animationDelay: `${i * 80}ms` }} x={x} y={y} width="5" height="5" rx="1" />)}<path className="mi-pop" style={{ animationDelay: "240ms" }} d="M21 16h-3a2 2 0 0 0-2 2v3M21 21v.01M12 7v3a2 2 0 0 1-2 2H7M3 12h.01M12 3h.01M12 16v.01M16 12h1M21 12v.01M12 21v-1" /></>),
  desktop: (<><rect x="2" y="3" width="20" height="14" rx="2.500" />{D("M12 17v4")}{D("M8 21h8", 120)}</>),
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2.500" /><path className="mi-up" d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  at: (<><circle className="mi-pop" cx="12" cy="12" r="4" />{D("M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8")}</>),
} as const

export type MotionIconName = keyof typeof GLYPHS

export function MotionIcon({ name, className }: { name: MotionIconName; className?: string }) {
  return (
    <svg className={cn("mi", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {GLYPHS[name]}
    </svg>
  )
}

/** For company marks, which must not be redrawn: the mark leaves at the top and comes back from below. */
export function RollIcon({ children }: { children: ReactNode }) {
  return (
    <span className="mi-roll" aria-hidden>
      {children}
    </span>
  )
}
