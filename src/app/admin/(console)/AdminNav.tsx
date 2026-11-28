"use client"

import { Images, Inbox, LayoutDashboard, ScrollText, Users } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/gallery", label: "Gallery", icon: Images, badge: "gallery" },
  { href: "/admin/messages", label: "Messages", icon: Inbox, badge: "messages" },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
] as const

export function AdminNav({ inbox }: { inbox: { messages: number; gallery: number } }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className="flex gap-0.5 overflow-x-auto lg:grid">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href)
        const count = "badge" in l ? inbox[l.badge] : 0
        const Icon = l.icon
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors lg:min-h-10 lg:rounded-[3px] lg:border-b-0 lg:px-2.5",
              active
                ? "border-[var(--site-ink)] text-[var(--site-ink)] lg:bg-[var(--site-ink)] lg:text-[var(--site-paper)]"
                : "border-transparent text-[var(--site-ink-2)] hover:text-[var(--site-ink)] lg:hover:bg-[var(--site-paper-deep)]"
            )}
          >
            <Icon aria-hidden className="hidden size-4 lg:block" />
            <span className="flex-1">{l.label}</span>
            {count ? (
              <span
                aria-label={`${count} waiting`}
                className={cn(
                  "sp-no min-w-5 rounded-[2px] px-1.5 text-center text-[0.6875rem] leading-5",
                  active ? "bg-[var(--site-paper)] text-[var(--site-ink)]" : "bg-[var(--site-accent)] text-white"
                )}
              >
                {count}
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}
