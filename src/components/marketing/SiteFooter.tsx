"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowUp, ArrowUpRight } from "lucide-react"

import { BuilderAvatar } from "@/components/marketing/BuilderAvatar"
import { FooterWordmark } from "@/components/marketing/FooterWordmark"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { ROUTES } from "@/lib/constants/routes"

const BUILDER = {
  name: "Rishab Bhatt",
  url: "https://rishieee.netlify.app",
  avatar: "/brand/builder.webp",
  initials: "RB",
} as const

const COLUMNS = [
  {
    title: "Websites",
    icon: "globe",
    links: [
      { label: "Looks", href: ROUTES.looks },
      { label: "Gallery", href: ROUTES.portfolioExamples },
      { label: "How it works", href: ROUTES.howItWorks },
      { label: "Link-in-bio page", href: `${ROUTES.tools}/link-in-bio` },
      { label: "Pricing", href: ROUTES.pricing },
    ],
  },
  {
    title: "Resumes",
    icon: "file",
    links: [
      { label: "Resume builder", href: ROUTES.resume },
      { label: "Resume templates", href: ROUTES.resumeTemplates },
      { label: "Resume examples", href: ROUTES.resumeExamples },
      { label: "Cover letter maker", href: ROUTES.coverLetter },
      { label: "Resume keywords by role", href: ROUTES.resumeKeywords },
    ],
  },
  {
    title: "Free tools",
    icon: "pen",
    links: [
      { label: "ATS resume scanner", href: `${ROUTES.tools}/ats-checker` },
      { label: "Cover letter checker", href: ROUTES.coverLetterChecker },
      { label: "Headline writer", href: `${ROUTES.tools}/headline-writer` },
      { label: "LinkedIn About builder", href: `${ROUTES.tools}/linkedin-about` },
      { label: "All tools", href: ROUTES.tools },
    ],
  },
  {
    title: "Dossier",
    icon: "user",
    links: [
      { label: "Create account", href: ROUTES.signup, signedOut: true },
      { label: "Dashboard", href: ROUTES.dashboard, signedIn: true },
      { label: "Invite a friend", href: ROUTES.invite },
      { label: "Questions", href: ROUTES.faq },
      { label: "Blog", href: ROUTES.blog },
      { label: "Contact", href: "/contact" },
    ],
  },
] as const

const LEGAL = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund-policy" },
]

const START: { label: string; href: string; icon: MotionIconName; c: string; ci: string }[] = [
  { label: "Turn my resume into a site", href: ROUTES.build, icon: "upload", c: "#ffb7da", ci: "#2a0716" },
  { label: "Build a resume PDF", href: ROUTES.resumeNew, icon: "file", c: "#ffd84a", ci: "#1a1303" },
  { label: "Scan my resume", href: `${ROUTES.tools}/ats-checker`, icon: "scan", c: "#c3cde0", ci: "#10141c" },
]

/** Back to the top: a round button whose ring fills as the page is read; the arrow flies out and back in on hover. */
function BackToTop() {
  const ring = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = ring.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      el.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 1))
    }
    const onScroll = () => (raf ||= requestAnimationFrame(read))
    read()
    addEventListener("scroll", onScroll, { passive: true })
    return () => (removeEventListener("scroll", onScroll), cancelAnimationFrame(raf))
  }, [])
  return (
    <button
      ref={ring}
      type="button"
      className="site-top"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
    >
      <svg viewBox="0 0 100 100" aria-hidden focusable="false">
        <circle cx="50" cy="50" r="47" pathLength={1} />
        <circle cx="50" cy="50" r="47" pathLength={1} />
      </svg>
      <span className="site-top-arrows" aria-hidden>
        <ArrowUp />
        <ArrowUp />
      </span>
    </button>
  )
}

/** Account links follow the session: signed-in visitors get Dashboard instead of Create account and Log in. */
export function SiteFooter({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <footer className="site-foot">
      <div className="site-wrap site-foot-grid">
        <ul className="grid content-start gap-2 md:grid-cols-3 lg:grid-cols-1">
          {START.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="site-foot-big" style={{ "--c": s.c, "--ci": s.ci } as React.CSSProperties}>
                <MotionIcon name={s.icon} />
                {s.label}
                <MotionIcon name="arrow" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="flex items-center gap-2.5 text-base font-semibold">
                <MotionIcon name={col.icon} />
                {col.title}
              </h2>
              <ul className="mt-3">
                {col.links.filter((link) => ("signedIn" in link ? signedIn : "signedOut" in link ? !signedIn : true)).map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="site-foot-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="site-wrap site-foot-sign">
        <FooterWordmark />
        <BackToTop />
      </div>
      <div className="site-wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-6 text-[0.9375rem] text-[#b9b9c0]">
        <ul className="flex flex-wrap gap-x-5">
          {LEGAL.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="site-foot-link">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p>Sample people and sites on these pages are made with Dossier.</p>
        <a href={BUILDER.url} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-3 font-medium text-white">
          <BuilderAvatar src={BUILDER.avatar} initials={BUILDER.initials} className="builder-pic size-9 !rounded-full" />
          Built by {BUILDER.name}
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </footer>
  )
}
