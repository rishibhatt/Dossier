"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { LookShot } from "@/components/marketing/LookShot"
import type { Specimen } from "@/components/marketing/specimens"
import { ROUTES } from "@/lib/constants/routes"

const FILTERS = [
  { id: "all", label: "All", test: () => true },
  { id: "students", label: "Students", test: (s: Specimen) => /student|graduate|intern|junior|early career|first-time/i.test(s.audience.join(" ")) },
  { id: "tech", label: "Developers", test: (s: Specimen) => /develop|engineer|devops|data/i.test(s.audience.join(" ")) },
  { id: "design", label: "Design and creative", test: (s: Specimen) => /design|artist|writer|illustrat|film|photo/i.test(s.audience.join(" ")) },
  { id: "pro", label: "Finance, law, health", test: (s: Specimen) => /account|finance|lawyer|legal|nurse|health|clinic|pharma|compliance/i.test(s.audience.join(" ")) },
  { id: "people", label: "Teaching, sales, people", test: (s: Specimen) => /teach|tutor|sales|account exec|hr|recruit|people|customer|market/i.test(s.audience.join(" ")) },
  { id: "dark", label: "Dark", test: (s: Specimen) => s.mode === "dark" },
] as const

type FilterId = (typeof FILTERS)[number]["id"]

/** Every look as a picture of a finished site. A card opens the builder with that look selected. */
export function SpecimenIndex({ specimens }: { specimens: Specimen[] }) {
  const [filter, setFilter] = useState<FilterId>("all")
  const shown = useMemo(() => specimens.filter((s) => FILTERS.find((x) => x.id === filter)!.test(s)), [filter, specimens])

  return (
    <section aria-label="Every look" className="site-wrap">
      <div role="toolbar" aria-label="Filter looks" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:-mx-1 sm:flex-wrap sm:px-1">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="sp-chip shrink-0">
            {f.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} looks shown
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-16">
        {shown.map((s, i) => (
          <li key={s.id}>
            <Link href={`${ROUTES.build}?look=${s.id}`} className="look-card group">
              <span className="look-card-shot">
                <LookShot id={s.id} alt={`${s.name}: a sample portfolio site`} sizes="(min-width: 640px) 46vw, 92vw" priority={i < 2} />
              </span>
              <span className="mt-5 flex items-start justify-between gap-4">
                <span>
                  <span className="site-h3 block">{s.name}</span>
                  <span className="mt-1.5 block max-w-[46ch] text-base text-[var(--site-ink-2)]">{s.tagline}</span>
                </span>
                <span className="look-card-go">Use it</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
