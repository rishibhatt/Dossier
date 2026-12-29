"use client"

import { Images, Inbox, LayoutDashboard, MessageSquareQuote, ScrollText, Send, Users } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/emails", label: "Emails", icon: Send },
  { href: "/admin/gallery", label: "Gallery", icon: Images, badge: "gallery" },
  { href: "/admin/feedback", label: "Feedback", icon: MessageSquareQuote, badge: "feedback" },
  { href: "/admin/messages", label: "Messages", icon: Inbox, badge: "messages" },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
] as const

export function AdminNav({ inbox }: { inbox: { messages: number; gallery: number; feedback: number } }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className="-m-1 flex gap-0.5 overflow-x-auto p-1 lg:grid">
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
              "inline-flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors lg:min-h-10 lg:rounded-lg lg:border-b-0",
              active
                ? "border-[var(--site-ink)] text-[var(--site-ink)] lg:bg-[var(--site-sheet)] lg:shadow-[0_1px_2px_rgba(11,11,12,0.12)]"
                : "border-transparent text-[var(--site-ink-2)] hover:text-[var(--site-ink)]"
            )}
          >
            <Icon aria-hidden className="hidden size-4 lg:block" />
            <span className="flex-1">{l.label}</span>
            {count ? (
              <span
                aria-label={`${count} waiting`}
                className="sp-no min-w-5 rounded-md bg-[var(--site-ink)] px-1.5 text-center text-xs leading-5 text-[var(--site-paper)]"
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
