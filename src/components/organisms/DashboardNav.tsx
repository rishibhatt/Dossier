"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CreditCard, Gift, LayoutGrid, Settings } from "lucide-react"

import { messages } from "@/config/messages"
import { ROUTES } from "@/lib/constants/routes"

const NAV = [
  { href: ROUTES.dashboard, label: messages.dashboard.nav.portfolios, Icon: LayoutGrid },
  { href: ROUTES.referrals, label: messages.dashboard.nav.referrals, Icon: Gift },
  { href: ROUTES.billing, label: messages.dashboard.nav.billing, Icon: CreditCard },
  { href: ROUTES.settings, label: messages.dashboard.nav.settings, Icon: Settings },
] as const

/** One nav: pills in the header from `md`, a floating bar at the thumb below it. */
export function DashboardNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Dashboard" className="dash-nav">
      {NAV.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={(href === ROUTES.dashboard ? pathname === href : pathname.startsWith(href)) ? "page" : undefined}>
          <Icon className="size-5 md:hidden" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  )
}
