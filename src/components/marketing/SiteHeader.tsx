"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, Menu, Plus, X } from "lucide-react"

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/components/marketing/motion/gsap"
import { LookShot } from "@/components/marketing/LookShot"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { BtnArrow, Logo, SiteButton, siteBtnClass } from "@/components/marketing/primitives"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { SessionUser } from "@/features/resume/lib/useSessionUser"
import { ROUTES } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"

type Menu = { label: string; pane: string; ink: string; card: { text: string; href: string; look: string }; items: { label: string; note: string; href: string; icon: MotionIconName }[] }

const MENUS: Menu[] = [
  {
    label: "Websites",
    pane: "#ffb7da",
    ink: "#2a0716",
    card: { text: "See every look worn by someone", href: ROUTES.looks, look: "sugar-rush" },
    items: [
      { label: "Looks", note: "Every design you can wear", href: ROUTES.looks, icon: "palette" },
      { label: "Gallery", note: "Sites people made", href: ROUTES.portfolioExamples, icon: "image" },
      { label: "How it works", note: "From PDF to live link", href: ROUTES.howItWorks, icon: "layout" },
      { label: "Link in bio", note: "One page for all your links", href: `${ROUTES.tools}/link-in-bio`, icon: "link" },
    ],
  },
  {
    label: "Resumes",
    pane: "#ffd84a",
    ink: "#1a1303",
    card: { text: "Write it once, get the PDF and the site", href: ROUTES.resume, look: "big-noise" },
    items: [
      { label: "Resume builder", note: "Free PDF, no watermark", href: ROUTES.resume, icon: "file" },
      { label: "Templates", note: "Each one read back by a parser", href: ROUTES.resumeTemplates, icon: "layout" },
      { label: "Examples", note: "Full resumes by role", href: ROUTES.resumeExamples, icon: "user" },
      { label: "Cover letters", note: "Matched to your resume", href: ROUTES.coverLetter, icon: "mail" },
    ],
  },
  {
    label: "Free tools",
    pane: "#2148d9",
    ink: "#ffffff",
    card: { text: "No account, nothing to install", href: ROUTES.tools, look: "true-north" },
    items: [
      { label: "ATS scanner", note: "See what a parser sees", href: `${ROUTES.tools}/ats-checker`, icon: "scan" },
      { label: "Headline writer", note: "The line under your name", href: `${ROUTES.tools}/headline-writer`, icon: "pen" },
      { label: "Letter checker", note: "Find weak lines before they do", href: ROUTES.coverLetterChecker, icon: "check" },
      { label: "LinkedIn About", note: "A first draft from four answers", href: `${ROUTES.tools}/linkedin-about`, icon: "user" },
      { label: "All tools", note: "Everything that is free", href: ROUTES.tools, icon: "heart" },
    ],
  },
]

/**
 * Desktop links. Hover or press opens one shared panel; moving to the next menu slides its contents and resizes it.
 * Keyboard: Enter opens, Escape closes and returns to the button.
 */
function DesktopNav({ onPath }: { onPath: (p: string) => boolean }) {
  const row = useRef<HTMLElement>(null)
  const panes = useRef<(HTMLDivElement | null)[]>([])
  const timer = useRef(0)
  const [open, setOpen] = useState<number | null>(null)
  const [last, setLast] = useState(0)
  const [height, setHeight] = useState(320)
  const pathname = usePathname()
  const [seen, setSeen] = useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    setOpen(null)
  }

  const show = (i: number) => {
    window.clearTimeout(timer.current)
    setOpen(i)
    setLast(i)
    setHeight(panes.current[i]?.offsetHeight ?? 320)
  }
  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }
  const pill = (el: HTMLElement | null) => {
    row.current?.style.setProperty("--on", el ? "1" : "0")
    if (!el) return
    row.current?.style.setProperty("--x", `${el.offsetLeft}px`)
    row.current?.style.setProperty("--w", `${el.offsetWidth}px`)
  }

  useEffect(() => {
    if (open === null) return
    const away = (e: PointerEvent) => !row.current?.contains(e.target as Node) && setOpen(null)
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])

  return (
    <nav
      ref={row}
      className="site-nav-links hidden items-center lg:flex"
      aria-label="Primary"
      onPointerLeave={() => {
        pill(null)
        later(() => setOpen(null), 180)
      }}
      onPointerEnter={() => window.clearTimeout(timer.current)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || open === null) return
        row.current?.querySelectorAll<HTMLElement>("button")[open]?.focus()
        setOpen(null)
      }}
    >
      <span className="site-nav-hover" aria-hidden />
      {MENUS.map((m, i) => (
        <button
          key={m.label}
          type="button"
          className="site-nav-link"
          aria-expanded={open === i}
          aria-controls={`nav-pane-${i}`}
          aria-current={m.items.some((it) => onPath(it.href)) ? "true" : undefined}
          onPointerEnter={(e) => {
            pill(e.currentTarget)
            if (e.pointerType === "mouse") later(() => show(i), open === null ? 90 : 0)
          }}
          onClick={(e) => (e.detail === 0 && open === i ? setOpen(null) : show(i))}
        >
          {m.label}
          <ChevronDown aria-hidden />
        </button>
      ))}
      <Link
        href={ROUTES.pricing}
        className="site-nav-link"
        aria-current={onPath(ROUTES.pricing) ? "page" : undefined}
        onPointerEnter={(e) => {
          pill(e.currentTarget)
          later(() => setOpen(null), 60)
        }}
      >
        Pricing
      </Link>

      <div className="site-nav-drop" data-open={open !== null} style={{ "--h": `${height}px` } as React.CSSProperties}>
        {MENUS.map((m, i) => (
          <div
            key={m.label}
            id={`nav-pane-${i}`}
            ref={(el) => {
              panes.current[i] = el
            }}
            className="site-nav-pane"
            data-on={last === i}
            style={{ "--pane": m.pane, "--pane-ink": m.ink, "--from": Math.sign(i - last) } as React.CSSProperties}
          >
            <ul>
              {m.items.map((it) => (
                <li key={it.href}>
                  <Link href={it.href} className="site-nav-item" onClick={() => setOpen(null)}>
                    <span>
                      <MotionIcon name={it.icon} />
                    </span>
                    <span>
                      <span className="block font-semibold">{it.label}</span>
                      <span className="block text-[0.9375rem] text-[#5c5c62]">{it.note}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={m.card.href} className="site-nav-card" onClick={() => setOpen(null)}>
              {m.card.text}
              <LookShot id={m.card.look} device="phone" sizes="144px" />
            </Link>
          </div>
        ))}
      </div>
    </nav>
  )
}

/**
 * Full-screen phone menu. It only mounts while open, so the entrance runs each time: rows rise one after another,
 * a tapped group opens in place and takes its colour.
 */
function MobileMenu({ account }: { account: { href: string; label: string } }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-menu-row]", { y: 48, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.05, delay: 0.1 })
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className="flex h-dvh flex-col">
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between px-5">
        <Logo />
        <SheetClose aria-label="Close menu" className="grid size-12 place-items-center rounded-full bg-white/10 text-white active:scale-90">
          <X className="size-6" aria-hidden />
        </SheetClose>
      </div>

      <nav className="faq flex-1 overflow-y-auto px-3 py-2" aria-label="Mobile" data-lenis-prevent>
        {MENUS.map((m) => (
          <details key={m.label} name="menu" data-menu-row className="site-menu-group" style={{ "--c": m.pane, "--ci": m.ink } as React.CSSProperties}>
            <summary>
              <span className="faq-q !text-[2rem]">{m.label}</span>
              <span className="faq-plus">
                <Plus className="size-5" aria-hidden />
              </span>
            </summary>
            <ul className="px-3 pb-3">
              {m.items.map((it) => (
                <li key={it.href}>
                  <SheetClose nativeButton={false} render={<Link href={it.href} className="flex min-h-14 items-center gap-4 rounded-2xl px-3 text-lg font-semibold active:bg-black/10" />}>
                    <MotionIcon name={it.icon} className="size-6" />
                    {it.label}
                  </SheetClose>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <SheetClose
          nativeButton={false}
          render={<Link href={ROUTES.pricing} data-menu-row className="faq-q mt-2 flex min-h-20 items-center rounded-[1.75rem] bg-[#1a1a1c] px-5 text-white !text-[2rem] active:bg-[#2a2a2d]" />}
        >
          Pricing
        </SheetClose>
      </nav>

      <div data-menu-row className="grid shrink-0 grid-cols-[auto_1fr] gap-2 p-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <SheetClose nativeButton={false} render={<Link href={account.href} className={siteBtnClass({ variant: "secondary", size: "lg" })} />}>
          <span className="site-btn-label">{account.label}</span>
        </SheetClose>
        <SheetClose nativeButton={false} render={<Link href={ROUTES.build} className={siteBtnClass({ size: "lg" })} />}>
          <span className="site-btn-label">Upload my resume</span>
          <BtnArrow icon="upload" />
        </SheetClose>
      </div>
    </div>
  )
}

/** Phone-only CTA that slides up once the hero is behind you and steps aside at the footer. */
function FloatingCta({ hidden, href = ROUTES.build, label = "Upload my resume" }: { hidden: boolean; href?: string; label?: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [atFooter, setAtFooter] = useState(false)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 560))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    // Hidden while the closing section or the footer is on screen: both carry the same action.
    const inView = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)))
      setAtFooter(inView.size > 0)
    })
    document.querySelectorAll(".site-close, .site-foot").forEach((el) => io.observe(el))
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      io.disconnect()
    }
  }, [])

  const show = scrolled && !atFooter && !hidden
  return (
    <div className="site-float-cta" data-show={show} aria-hidden={!show}>
      <SiteButton href={href} size="lg" arrow className="shadow-[0_12px_28px_-10px_rgba(11,11,12,0.6)]">
        {label}
      </SiteButton>
    </div>
  )
}

/** `user`: undefined while the session check runs, null when signed out. */
export function SiteHeader({ user }: { user: SessionUser | null | undefined }) {
  const root = useRef<HTMLElement>(null)
  const pathname = usePathname()

  // The bar becomes a floating pill once you scroll (CSS does the transition).
  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 24,
        end: 1e8,
        onToggle: (self) => {
          if (root.current) root.current.dataset.condensed = String(self.isActive)
        },
      })
    },
    { scope: root }
  )

  // A path matches itself and its children, so /resume does not also claim /resume-keywords.
  const onPath = (p: string) => pathname === p || Boolean(pathname?.startsWith(`${p}/`))

  // Resume pages float their own action: a template detail page has a fixed "Use this template" bar instead.
  // Template and example detail pages carry their own fixed action bar, so the floating button would stack on it.
  const onDetailWithBar = pathname?.startsWith(`${ROUTES.resumeTemplates}/`) || pathname?.startsWith(`${ROUTES.resumeExamples}/`)
  const onResumePages = pathname === ROUTES.resume || pathname === ROUTES.resumeTemplates || pathname === ROUTES.resumeExamples
  const onResumeSide = pathname === ROUTES.resume || pathname?.startsWith(ROUTES.resumeTemplates) || pathname?.startsWith(ROUTES.resumeExamples)
  const onLetterPage = pathname === ROUTES.coverLetter
  const hideFloating = pathname === ROUTES.login || pathname === ROUTES.signup || onDetailWithBar || pathname === `${ROUTES.tools}/link-in-bio`
  const account = user ? { href: ROUTES.dashboard, label: "Dashboard" } : { href: ROUTES.login, label: "Log in" }

  return (
    <>
      <header ref={root} data-condensed="false" data-stage={pathname === ROUTES.home || undefined} className="site-masthead sticky top-0 z-50">
        <div className="site-wrap">
          <div className="site-nav-bar">
            <Link href={ROUTES.home} aria-label="Dossier home" className="py-1">
              <Logo />
            </Link>

            <DesktopNav onPath={onPath} />

            <div className="flex items-center gap-1.5">
              {/* Hidden until the session check answers, so a signed-in visitor never sees "Log in" flash. */}
              <SiteButton href={account.href} variant="quiet" size="sm" className={cn("hidden sm:inline-flex", user === undefined && "invisible")}>
                {account.label}
              </SiteButton>
              {/* On resume pages the main action is the resume; everywhere else it is the website. */}
              {onLetterPage ? (
                <SiteButton href={ROUTES.coverLetterNew} size="sm" arrow className="site-nav-cta hidden sm:inline-flex">
                  Write my letter
                </SiteButton>
              ) : onResumeSide ? (
                <SiteButton href={ROUTES.resumeNew} size="sm" arrow className="site-nav-cta hidden sm:inline-flex">
                  Build my resume
                </SiteButton>
              ) : (
                <SiteButton href={ROUTES.build} size="sm" arrow className="site-nav-cta hidden sm:inline-flex">
                  Upload my resume
                </SiteButton>
              )}

              <Sheet>
                <SheetTrigger aria-label="Open menu" className={siteBtnClass({ variant: "quiet", size: "sm", className: "!px-0 aspect-square lg:hidden" })}>
                  <Menu className="size-6" aria-hidden />
                </SheetTrigger>
                <SheetContent side="top" showCloseButton={false} className={"site site-dark h-dvh w-full gap-0 border-0 bg-[var(--site-paper)] p-0"}>
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <MobileMenu account={account} />
                </SheetContent>
              </Sheet>
            </div>

          </div>
        </div>
      </header>
      <FloatingCta
        hidden={hideFloating}
        {...(onLetterPage
          ? { href: ROUTES.coverLetterNew, label: "Write my cover letter" }
          : onResumePages
            ? { href: pathname === ROUTES.resume ? ROUTES.resumeTemplates : ROUTES.resumeNew, label: pathname === ROUTES.resume ? "Pick a template" : "Start my resume" }
            : user
              ? { href: ROUTES.dashboard, label: "Open my dashboard" }
              : {})}
      />
    </>
  )
}
