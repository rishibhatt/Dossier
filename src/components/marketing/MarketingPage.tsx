"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Check, FileText, Link2, RotateCcw } from "lucide-react"

import { gsap, MOTION_OK, useGSAP } from "@/components/marketing/motion/gsap"
import { Faq } from "@/components/marketing/Faq"
import { FinalCta } from "@/components/marketing/FinalCta"
import { LOOKS, type Look } from "@/components/marketing/looks"
import { LooksDeck } from "@/components/marketing/LooksDeck"
import { MotionIcon } from "@/components/marketing/MotionIcon"
import { Pricing } from "@/components/marketing/Pricing"
import { SiteButton } from "@/components/marketing/primitives"
import { UploadSlot } from "@/components/marketing/UploadSlot"
import { ROUTES } from "@/lib/constants/routes"

import "@/styles/home.css"

/** A light tick on phones that support it (Android). iOS Safari has no vibration API, so there it is silent. */
const tick = () => navigator.vibrate?.(8)

const stageVars = (l: Look) => ({ "--stage": l.stage, "--on-stage": l.ink }) as React.CSSProperties

/** The page colour. A new look floods in from the point that was tapped. */
function Flood({ look, from, x, y }: { look: Look; from: Look; x: string; y: string }) {
  return (
    <div className="hm-flood" style={{ background: from.stage }} aria-hidden>
      <div key={look.id} style={{ background: look.stage, "--x": x, "--y": y } as React.CSSProperties} />
    </div>
  )
}

function Hero() {
  const root = useRef<HTMLElement>(null)
  const touched = useRef(false)
  const [picked, setPicked] = useState(false)
  const [on, setOn] = useState<{ look: Look; from: Look; x: string; y: string }>({ look: LOOKS[0], from: LOOKS[0], x: "50%", y: "50%" })

  const wear = (look: Look, x: string, y: string) => setOn((s) => (s.look.id === look.id ? s : { look, from: s.look, x, y }))

  // One change by itself, so people see that the page can change. After that it waits for them.
  useEffect(() => {
    if (!matchMedia(MOTION_OK).matches) return
    const t = window.setTimeout(() => !touched.current && wear(LOOKS[1], "72%", "60%"), 2600)
    return () => window.clearTimeout(t)
  }, [])

  // The header sits on this section, so the shell wears the same two colours.
  useEffect(() => {
    const shell = root.current?.closest<HTMLElement>(".site")
    shell?.style.setProperty("--stage", on.look.stage)
    shell?.style.setProperty("--on-stage", on.look.ink)
    return () => {
      shell?.style.removeProperty("--stage")
      shell?.style.removeProperty("--on-stage")
    }
  }, [on.look])

  useGSAP(
    () => {
      // Phones stack the device under the copy, so drifting up would cover the text there.
      gsap.matchMedia().add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        gsap.to("[data-phone-drift]", { yPercent: -9, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
      })
    },
    { scope: root }
  )

  return (
    <section ref={root} className="hm-hero" style={stageVars(on.look)}>
      <Flood {...on} />
      <div className="site-wrap hm-hero-grid">
        <div className="hm-hero-copy">
          <h1>
            {["Turn your", "resume into", "a website."].map((l) => (
              <span key={l} data-line>
                <span>{l} </span>
              </span>
            ))}
          </h1>
          <p className="hm-lead">Upload the PDF you already have, pick a look and share the link. You can do all of it on your phone.</p>
          <UploadSlot className="hm-actions" id="hero-upload" look={picked ? on.look.id : undefined} />
          <div className="hm-dock" role="group" aria-label="Try a look on this page">
            {LOOKS.slice(0, 10).map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={l.id === on.look.id}
                aria-label={l.name}
                onClick={(e) => {
                  touched.current = true
                  setPicked(true)
                  tick()
                  const b = root.current!.getBoundingClientRect()
                  const r = e.currentTarget.getBoundingClientRect()
                  wear(l, `${r.left + r.width / 2 - b.left}px`, `${r.top + r.height / 2 - b.top}px`)
                }}
              >
                <Image src={`/looks/${l.id}-phone.webp`} alt="" width={96} height={208} sizes="64px" />
              </button>
            ))}
          </div>
          <p className="hm-wearing" aria-live="polite">
            {on.look.name}, worn by {on.look.person}
          </p>
        </div>

        <div className="hm-devices">
          <div className="hm-desk">
            <Image src={`/looks/${on.from.id}-desk.webp`} alt="" width={1600} height={1000} sizes="(min-width: 1024px) 60vw, 100vw" priority />
            <Image key={on.look.id} className="hm-swap" src={`/looks/${on.look.id}-desk.webp`} alt={`${on.look.person}'s sample website in the ${on.look.name} look`} width={1600} height={1000} sizes="(min-width: 1024px) 60vw, 100vw" priority />
          </div>
          <div className="hm-phone-pos">
            <div className="hm-phone" data-phone-drift>
              <Image src={`/looks/${on.from.id}-phone.webp`} alt="" width={780} height={1688} sizes="300px" priority />
              <Image key={on.look.id} className="hm-swap" src={`/looks/${on.look.id}-phone.webp`} alt="The same site on a phone" width={780} height={1688} sizes="300px" priority />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  { icon: "upload", title: "Drop in your PDF", text: "Dossier reads your jobs, projects and skills, so you start with a full page.", bg: "#ffd84a", ink: "#1a1303" },
  { icon: "palette", title: "Pick a look", text: "Your own words show up in every one, so you choose with the real thing in front of you.", bg: "#ffb7da", ink: "#2a0716" },
  { icon: "link", title: "Share the link", text: "Send it in a chat, add it to LinkedIn or print it at the top of your resume.", bg: "#14432f", ink: "#ffffff" },
] as const

/** Three full cards that stack as you scroll; the ones underneath step back (after Fancy Components "Stacking Cards"). */
function Steps() {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION_OK} and (min-height: 44rem)`, () => {
        const cards = gsap.utils.toArray<HTMLElement>(".hm-step")
        cards.slice(0, -1).forEach((card, i) => {
          gsap.to(card.firstElementChild, { scale: 0.93 + i * 0.02, ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 20%", scrub: true } })
        })
      })
    },
    { scope: root }
  )
  const art = [
    <div key="scan" className="hm-pane" aria-hidden>
      <div className="hm-scan">
        <Image src="/resume-templates/r001-ledger/meera-a4-p1-600.webp" alt="" width={600} height={849} sizes="300px" />
        <i />
      </div>
      <div className="hm-file">
        <FileText />
        <span>
          meera-resume.pdf<small>2 jobs, 4 skills found</small>
        </span>
        <Check />
      </div>
    </div>,
    <div key="deck" className="hm-pane hm-deck" aria-hidden>
      {["driftglass", "big-noise", "true-north"].map((id) => (
        <Image key={id} src={`/looks/meera-${id}.webp`} alt="" width={780} height={1688} sizes="240px" />
      ))}
    </div>,
    <div key="share" className="hm-pane hm-share" aria-hidden>
      <div className="hm-link">
        <Link2 />
        <span>dossier-cv.com/p/meera</span>
        <b>Copied</b>
      </div>
      <div className="hm-bubble">Hi, here is my portfolio</div>
      <div className="hm-bubble hm-bubble-card">
        <Image src="/looks/paper-trail-desk.webp" alt="" width={1600} height={1000} sizes="300px" />
        <span>Meera Iyer, Senior Accountant</span>
      </div>
    </div>,
  ]
  return (
    <section ref={root} className="hm-sec site-wrap" aria-labelledby="steps-t">
      <h2 id="steps-t">From a PDF to a live link</h2>
      <ol className="hm-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="hm-step" style={{ "--n": i } as React.CSSProperties} data-mi data-play-in>
            <div style={{ background: s.bg, color: s.ink }}>
              <div className="hm-step-copy">
                <MotionIcon name={s.icon} className="hm-step-icon" />
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </div>
              {art[i]}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The rail starts on another colour than the hero above it. */

/**
 * The rail moves on by itself every few seconds while it is on screen, and the look in front colours the section.
 * Hovering, focusing or touching it pauses it; so does the pause button and reduced motion.
 */
function Looks() {
  const [look, setLook] = useState<Look>(LOOKS[1]!)
  return (
    <section id="looks" className="hm-sec hm-looks" style={stageVars(look)} aria-labelledby="looks-t">
      <div className="site-wrap hm-split-head">
        <h2 id="looks-t">Looks with a point of view</h2>
        <p className="hm-lead">Switch whenever you like. Your words and your link stay the same.</p>
      </div>
      <div className="site-wrap">
        <LooksDeck onLook={setLook} />
      </div>
    </section>
  )
}

/** Colour schemes and faces as the studio's Design panel offers them; Shuffle picks a new pair, like the real one. */
const SCHEMES = [
  { label: "Paper", bg: "#f5f1e8", ink: "#1b1a17", dot: "#c2410c" },
  { label: "Sun", bg: "#ffd84a", ink: "#1a1303", dot: "#1a1303" },
  { label: "Cobalt", bg: "#2148d9", ink: "#ffffff", dot: "#ffd84a" },
  { label: "Night", bg: "#17181b", ink: "#ffffff", dot: "#ffb7da" },
  { label: "Candy", bg: "#ffb7da", ink: "#2a0716", dot: "#2a0716" },
  { label: "Forest", bg: "#14432f", ink: "#ffffff", dot: "#c3cde0" },
] as const
const FACES = ["var(--site-display)", "Georgia, 'Times New Roman', serif", "var(--font-geist-mono), monospace"] as const
const START = { headline: 100, corners: 18, face: 0, scheme: 0 }
const TOOLS = [
  { label: "Edit", icon: "pen" },
  { label: "Design", icon: "palette" },
  { label: "Add", icon: "plus" },
] as const

/** A working slice of the studio's Design panel and action bar: every control changes the page above it at once. */
function ThumbStudio() {
  const [s, setS] = useState(START)
  const set = (patch: Partial<typeof START>) => setS((v) => ({ ...v, ...patch }))
  const scheme = SCHEMES[s.scheme]!
  const changed = JSON.stringify(s) !== JSON.stringify(START)
  const shuffle = () => {
    tick()
    set({ scheme: (s.scheme + 1 + Math.floor(Math.random() * (SCHEMES.length - 1))) % SCHEMES.length, face: (s.face + 1) % FACES.length })
  }
  return (
    <section className="hm-sec site-wrap hm-edit" aria-labelledby="edit-t">
      <div>
        <h2 id="edit-t">Edit it with your thumb</h2>
        <p className="hm-lead">This is the studio&rsquo;s Design panel, working. The page changes as you drag, and Reset puts everything back.</p>
      </div>
      <div className="hm-phone hm-studio">
        <div className="hm-canvas" style={{ background: scheme.bg, color: scheme.ink, fontFamily: FACES[s.face] }}>
          <p className="hm-canvas-name" style={{ fontSize: `${(46 * s.headline) / 100}px` }}>
            Kai Tanaka
          </p>
          <p>I build sites that float a little.</p>
          <div className="hm-canvas-work">
            {["zero-g", "sugar-rush"].map((id) => (
              <Image key={id} src={`/looks/${id}-desk.webp`} alt="" width={1600} height={1000} sizes="200px" style={{ borderRadius: s.corners }} />
            ))}
          </div>
        </div>
        <div className="hm-sheet">
          <div className="hm-sheet-top">
            <b>Design</b>
            <button type="button" disabled={!changed} onClick={() => (tick(), setS(START))}>
              <RotateCcw aria-hidden /> Reset
            </button>
          </div>
          <div className="hm-sheet-row">
            <span>Look</span>
            <button type="button" className="site-btn site-btn-ghost site-btn-sm" onClick={shuffle} data-mi>
              <MotionIcon name="sliders" className="size-4" />
              <span className="site-btn-label">Shuffle</span>
            </button>
          </div>
          <div className="hm-schemes" role="radiogroup" aria-label="Colour scheme">
            {SCHEMES.map((p, i) => (
              <button key={p.label} type="button" role="radio" aria-checked={i === s.scheme} aria-label={p.label} style={{ background: p.bg, color: p.ink }} onClick={() => (tick(), set({ scheme: i }))}>
                <span>Aa</span>
                <i style={{ background: p.dot }} />
              </button>
            ))}
          </div>
          <label>
            <span>
              Headline <output>{s.headline}%</output>
            </span>
            <input type="range" min={60} max={130} step={5} value={s.headline} onChange={(e) => set({ headline: +e.target.value })} />
          </label>
          <label>
            <span>
              Corners <output>{s.corners ? `${s.corners}px` : "Square"}</output>
            </span>
            <input type="range" min={0} max={40} step={2} value={s.corners} onChange={(e) => set({ corners: +e.target.value })} />
          </label>
        </div>
        <div className="hm-actionbar" aria-hidden>
          {TOOLS.map((t) => (
            <span key={t.label} data-on={t.label === "Design" || undefined}>
              <MotionIcon name={t.icon} />
              {t.label}
            </span>
          ))}
          <span className="hm-actionbar-ink">
            <MotionIcon name="globe" />
            Publish
          </span>
        </div>
      </div>
    </section>
  )
}

const BARS = [3, 5, 4, 8, 6, 11, 9, 14, 12, 19]

/** What comes with every site, each tile a small working piece of it. */
function Kit() {
  const [listed, setListed] = useState(true)
  return (
    <section className="hm-sec site-wrap" aria-labelledby="kit-t">
      <h2 id="kit-t">It comes with the rest of it</h2>
      <div className="hm-kit">
        <div className="hm-tile hm-tile-pdf" data-mi data-play-in>
          <div>
            <MotionIcon name="download" />
            <h3>The PDF as well</h3>
            <p>Build your resume here and download it free, with no watermark. The same details fill your site.</p>
            <SiteButton href={ROUTES.resumeNew} arrow>
              Build my resume
            </SiteButton>
          </div>
          <Image src="/resume-templates/r001-ledger/meera-a4-p1-1200.webp" alt="Sample resume PDF for Meera Iyer" width={1200} height={1697} sizes="(min-width: 1024px) 420px, 60vw" />
        </div>

        <div className="hm-tile" style={{ "--t": "#c3cde0" } as React.CSSProperties} data-mi data-play-in>
          <div className="hm-result" data-listed={listed}>
            <span>dossier-cv.com › p › sam</span>
            <b>Sam Okafor, Solutions Architect</b>
            <span>I draw the map, then get the team there. AWS, Terraform and system design.</span>
          </div>
          <MotionIcon name="search" />
          <h3>You decide who finds it</h3>
          <button
            type="button"
            role="switch"
            aria-checked={listed}
            className="hm-switch"
            onClick={() => {
              tick()
              setListed((v) => !v)
            }}
          >
            Show in Google
            <i aria-hidden />
          </button>
        </div>

        <div className="hm-tile" style={{ "--t": "#ffd84a" } as React.CSSProperties} data-mi data-play-in>
          <div className="hm-card-shot">
            <Image src="/looks/sugar-rush-desk.webp" alt="" width={1600} height={1000} sizes="360px" />
            <span>
              <b>Lily Chen</b>Brand Illustrator
            </span>
          </div>
          <MotionIcon name="image" />
          <h3>A proper picture when you share it</h3>
          <p>Chats and LinkedIn show a card with your name, in your colours.</p>
        </div>

        <div className="hm-tile" style={{ "--t": "#2148d9", "--ti": "#fff" } as React.CSSProperties} data-mi data-play-in>
          <div className="hm-bars" aria-hidden>
            {BARS.map((n, i) => (
              <i key={i} style={{ height: `${(n / 19) * 100}%`, "--i": i } as React.CSSProperties} />
            ))}
          </div>
          <MotionIcon name="chart" />
          <h3>See when people open it</h3>
          <p>Weekly visits on every plan. Day by day on Pro.</p>
        </div>
      </div>
    </section>
  )
}

/** The public home page. FAQ stays visible because the page carries FAQ structured data. */
export function MarketingPage() {
  return (
    <>
      <div className="hm">
        <Hero />
        <Steps />
        <Looks />
        <ThumbStudio />
        <Kit />
      </div>
      <Pricing />
      <Faq />
      <FinalCta title="Your resume is done. Give it a website." />
    </>
  )
}
