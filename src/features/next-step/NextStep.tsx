"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Check, X } from "lucide-react"

import { LookShot } from "@/components/marketing/LookShot"
import { siteBtnClass } from "@/components/marketing/primitives"
import { siteConfig } from "@/config/site"
import { PriceTag } from "@/features/billing/PlanPrice"
import { LINKS_EDITOR } from "@/features/links/content"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { track } from "@/lib/analytics"
import { ROUTES } from "@/lib/constants/routes"

import { linkPageFrom, loadKit, seedStudio } from "./kit"
import { stepsAfter, withDone, type Kit, type Moment, type StepId } from "./steps"

const COPY: Record<StepId, { title: string; body: string; cta: string; short: string }> = {
  site: { title: "Turn it into a website", body: "Your resume becomes a site with its own link, for LinkedIn, email and job forms. Pick a look, change what you like, publish. One site is free.", cta: "Make my website", short: "Make a website" },
  letter: { title: "Write the cover letter", body: "It starts from your resume and wears the same design. Paste the job ad and edit the draft you get.", cta: "Write my letter", short: "Write a cover letter" },
  links: { title: "Put it all behind one link", body: "A page for your bios with everything you want people to open. Free, with unlimited links.", cta: "Make my link page", short: "Make a link page" },
  resume: { title: "Make the resume to match", body: "Upload your old one or start from a sample. The PDF is free to download.", cta: "Build my resume", short: "Build a resume" },
  "links-on-resume": { title: "Put this link on your resume", body: "One short address in your contact line, and a recruiter can reach everything else. We add it; you check it and download.", cta: "Add it to my resume", short: "Add it to my resume" },
  "site-on-links": { title: "Add your site to your link page", body: "People who tap your bio link should find your new site first. We add it to your page; you publish the change.", cta: "Add it to my links", short: "Add it to my link page" },
}
const TINT: Record<StepId, string> = { site: "#ffb7da", letter: "#c3cde0", links: "#f3d9dc", resume: "#ffd84a", "links-on-resume": "#ffd84a", "site-on-links": "#f3d9dc" }

const PIECES: { id: Moment; label: string }[] = [
  { id: "resume", label: "Resume" },
  { id: "letter", label: "Cover letter" },
  { id: "site", label: "Website" },
  { id: "links", label: "Link page" },
]
const made = (k: Kit, id: Moment) => (id === "letter" ? k.letter : k[id] !== null)

/** What the step makes: real shots of real output, and for a link page the person's own, already filled in. */
function Picture({ step, page }: { step: StepId; page: ReturnType<typeof linkPageFrom> | null }) {
  return (
    <div className="nx-pic" style={{ background: TINT[step] }} data-step={step} aria-hidden inert>
      {step === "site" ? (
        <>
          <LookShot id="true-north" device="phone" sizes="200px" />
          <LookShot id="sugar-rush" device="phone" sizes="200px" />
        </>
      ) : step === "links" || step === "site-on-links" ? (
        <div className="nx-phone">{page ? <LinkPageView preview page={page} credit={false} /> : null}</div>
      ) : step === "letter" ? (
        <div className="nx-letter">
          <p>Dear hiring team,</p>
          <p>I am applying for the role you posted this week. The work you describe is what I have been doing for the last four years.</p>
          <p>Three things from my resume match your ad most closely, and I would like to walk you through them.</p>
          <p>Kind regards</p>
        </div>
      ) : (
        <Image src="/resume-templates/r001-ledger/meera-us-letter-p1-600.webp" alt="" width={600} height={776} sizes="260px" className="nx-sheet" />
      )}
    </div>
  )
}

export type NextStepProps = {
  moment: Moment
  /** The resume in hand, when there is one: it feeds the letter, the site and the link page. */
  resumeId?: string
  /** Opens the website builder with the open resume. Without it, the resume's own editor does that. */
  onMakeWebsite?: () => void
  makingWebsite?: boolean
  /** Runs before leaving this page (the studio saves its work). */
  beforeLeave?: () => void
  /** Dev page only: skip the request. */
  kit?: Kit
}

/** The four pieces with what is made ticked off, the best next one large, the rest as links. */
export function NextStep({ moment, resumeId, onMakeWebsite, makingWebsite: going = false, beforeLeave, kit: given }: NextStepProps) {
  const router = useRouter()
  const [loaded, setLoaded] = useState<Kit | null>(given ?? null)
  useEffect(() => {
    if (given) return
    let live = true
    void loadKit().then((k) => live && setLoaded(k))
    return () => {
      live = false
    }
  }, [given])

  const kit = useMemo(() => loaded && withDone(moment, { ...loaded, resume: resumeId ?? loaded.resume }), [loaded, moment, resumeId])
  const [step, ...rest] = kit ? stepsAfter(moment, kit) : []
  const resume = kit?.resume || null
  const start = useMemo(() => linkPageFrom(resume, kit?.site ? `${siteConfig.url}${kit.site}` : null), [resume, kit?.site])
  const page = useMemo(() => {
    if (step !== "links" && step !== "site-on-links") return null
    const p = start
    return { ...p, name: p.name || "Your name", links: p.links.length ? p.links : ["Portfolio", "LinkedIn", "Email me"].map((title, k) => ({ id: `s${k}`, title, url: `https://example.com/${k}`, on: true, icon: false })) }
  }, [step, start])

  const shown = kit ? (step ?? (kit.plan === "free" ? "starter" : "complete")) : null
  useEffect(() => {
    if (shown) track("next_step_shown", { moment, step: shown })
  }, [shown, moment])

  if (!kit) return <div className="nx-wait" role="status"><span className="sr-only">Loading your next step</span></div>

  const go = (to: StepId | "starter") => {
    track("next_step_click", { moment, step: to, main: to === (step ?? "starter") })
    beforeLeave?.()
    if (to === "site" && onMakeWebsite) return onMakeWebsite()
    if (to === "links") seedStudio(start)
    const id = resume ? encodeURIComponent(resume) : ""
    const href: Record<StepId | "starter", string> = {
      site: id ? `${ROUTES.resumeEdit}?id=${id}&site=1` : ROUTES.build,
      letter: `${ROUTES.coverLetterNew}${id ? `?resume=${id}` : ""}`,
      links: LINKS_EDITOR,
      resume: ROUTES.resumeNew,
      "links-on-resume": `${ROUTES.resumeEdit}?id=${id}&add=links`,
      "site-on-links": `${LINKS_EDITOR}?add=site`,
      starter: `${ROUTES.billing}?buy=starter`,
    }
    router.push(href[to])
  }

  const total = PIECES.filter((p) => made(kit, p.id)).length
  return (
    <div className="nx">
      <div className="nx-copy">
        <ul className="nx-kit" aria-label={`${total} of 4 made`}>
          {PIECES.map((p) => (
            <li key={p.id} data-made={made(kit, p.id) || undefined}>
              <span aria-hidden>{made(kit, p.id) ? <Check /> : null}</span>
              {p.label}
              <span className="sr-only">{made(kit, p.id) ? ", made" : ", not made yet"}</span>
            </li>
          ))}
        </ul>
        {step ? (
          <>
            <h3>{COPY[step].title}</h3>
            <p>
              {COPY[step].body}
              {step === "links" && start.links.length ? ` We start it with ${start.links.length === 1 ? "the link" : `the ${start.links.length} links`} you already have.` : null}
            </p>
            <button type="button" className={siteBtnClass({ variant: "primary" })} disabled={going} data-loading={going || undefined} onClick={() => go(step)}>
              <span className="site-btn-label">{going ? "Opening…" : COPY[step].cta}</span>
            </button>
            {rest.length ? (
              <p className="nx-rest">
                Or{" "}
                {rest.slice(0, 2).map((r, k) => (
                  <span key={r}>
                    {k ? " or " : null}
                    <button type="button" onClick={() => go(r)}>
                      {COPY[r].short.toLowerCase()}
                    </button>
                  </span>
                ))}
              </p>
            ) : null}
          </>
        ) : kit.plan === "free" ? (
          <>
            <h3>All four made. Make them yours.</h3>
            <p>Starter takes the Dossier badge off your site and link page, shows every visit stat for a full year, and lets you download the site.</p>
            <PriceTag plan="starter" cadence="once, no renewal" />
            <button type="button" className={siteBtnClass({ variant: "primary" })} onClick={() => go("starter")}>
              <span className="site-btn-label">Get Starter</span>
            </button>
          </>
        ) : (
          <>
            <h3>All four are made</h3>
            <p>Your dashboard shows who visits your site and link page, and what they open.</p>
          </>
        )}
      </div>
      {step ? <Picture step={step} page={page} /> : null}
    </div>
  )
}

/** The big window after a download or a first publish. A native <dialog>: it traps focus and closes on Escape. */
export function NextStepDialog({ open, onClose, title, detail, extra, ...next }: NextStepProps & { open: boolean; onClose: () => void; title: string; detail?: ReactNode; extra?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (open && d && !d.open) d.showModal()
    if (!open && d?.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="nx-dialog"
      aria-labelledby="nx-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {open ? (
        <div className="nx-body">
          <header>
            <span className="nx-tick" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="nx-title">{title}</h2>
              {detail ? <div className="nx-detail">{detail}</div> : null}
            </div>
            <button type="button" className="nx-x" aria-label="Close" onClick={onClose}>
              <X aria-hidden />
            </button>
          </header>
          <NextStep {...next} />
          <footer>
            {extra}
            <button type="button" onClick={onClose}>
              Not now
            </button>
          </footer>
        </div>
      ) : null}
    </dialog>
  )
}
