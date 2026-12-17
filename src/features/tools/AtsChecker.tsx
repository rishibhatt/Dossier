"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, X } from "lucide-react"

import { runAtsScan, type Severity } from "@/features/tools/atsScan"
import { BULLET_HANDOFF_KEY } from "@/features/tools/bulletGen"
import { ScanStage } from "@/features/tools/ScanStage"
import { ToolHandoff } from "@/features/tools/ToolHandoff"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import { useSaved } from "@/features/tools/useSaved"

const MIN_WORDS = 60
const SEV_LABEL: Record<Severity, string> = { high: "Fix first", medium: "Fix next", low: "Polish" }
const CHECKS = ["Keyword match, weighted", "Sections a parser looks for", "Columns, tables and symbols", "Contact details in the header", "Numbers in bullets", "Action verbs and weak openers", "Years and degree asked for", "Job title match", "Bullet rewrites"]

/** The score counts up to its number while the ring fills. */
function ScoreRing({ score }: { score: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100
    let raf = 0
    const t0 = performance.now()
    const run = (t: number) => {
      const k = dur ? Math.min(1, (t - t0) / dur) : 1
      setN(Math.round(score * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [score])
  const ring = score >= 75 ? "#1f9d55" : score >= 50 ? "#e0a100" : "#b42318"
  return (
    <div className="score-ring" style={{ "--p": n, "--ring": ring } as React.CSSProperties} role="img" aria-label={`ATS score ${score} out of 100`}>
      <span>
        <b>{n}</b>
        <span className="text-[0.9375rem] text-[var(--site-ink-2)]">of 100</span>
      </span>
    </div>
  )
}

export function AtsChecker() {
  const [resume, setResume] = useState("")
  const [jd, setJd] = useSaved("ats_jd", "")
  const [ran, setRan] = useState<{ resume: string; jd: string } | null>(null)
  const [scanning, setScanning] = useState(false)
  const words = resume.split(/\s+/).filter(Boolean).length
  const report = useMemo(() => (ran ? runAtsScan(ran.resume, ran.jd) : null), [ran])

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <form
        className="lg:col-span-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (words < MIN_WORDS) return
          setRan({ resume, jd })
          setScanning(true)
          // Phones stack the results under the form: bring the scan into view so it is seen.
          if (window.matchMedia("(max-width: 1023px)").matches) {
            const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            requestAnimationFrame(() => document.getElementById("ats-results")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }))
          }
          track("ats_scan_run", { has_job_description: jd.trim().length >= 120, resume_words: words })
        }}
      >
        <label htmlFor="ats-resume" className="sp-label">
          Your resume text
        </label>
        <textarea
          id="ats-resume"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          rows={11}
          placeholder="Open your resume, select all, copy, and paste it here."
          className="sp-field min-h-60 resize-y"
        />
        <p className="sp-data mt-2 flex justify-between">
          <span>{words} words</span>
          <span>Stays in this browser tab</span>
        </p>

        <label htmlFor="ats-jd" className="sp-label mt-6 block">
          The job post <span className="font-normal text-[var(--site-ink-3)]">(recommended)</span>
        </label>
        <textarea
          id="ats-jd"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={8}
          placeholder="Paste the full job description. Without it you get the parsing and bullet checks, but no keyword match."
          className="sp-field min-h-44 resize-y"
        />
        <button type="submit" disabled={words < MIN_WORDS || scanning} className="site-btn site-btn-primary mt-4 w-full">
          <span className="site-btn-label">{words < MIN_WORDS ? `Paste at least ${MIN_WORDS} words of resume` : ran ? "Scan again" : "Scan my resume"}</span>
        </button>
      </form>

      <div id="ats-results" className="min-w-0 scroll-mt-24 lg:col-span-7" aria-live="polite">
        {report && !scanning ? (
          <div className="reveal-in">
            <div className="flex flex-wrap items-center gap-6 rounded-[2rem] bg-[var(--site-paper-deep)] p-5 sm:p-6">
              <ScoreRing score={report.score} />
              <p className="min-w-0 flex-1 text-[var(--site-ink-2)]">
                <span className="dash-h2 mb-1 block text-[var(--site-ink)]">ATS score</span>
                {report.matchPct === null
                  ? "No job post pasted, so keywords are not scored. Add one for the full scan."
                  : `${report.matchPct}% of the job's weighted keywords found in your resume.`}
              </p>
            </div>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {report.parts.map((p) => (
                <li key={p.label}>
                  <div className="flex justify-between text-sm">
                    <span>{p.label}</span>
                    <span className="font-semibold tabular-nums">{p.score}</span>
                  </div>
                  <div className="score-bar mt-1.5" role="presentation">
                    <div style={{ width: `${p.score}%` }} />
                  </div>
                </li>
              ))}
            </ul>

            {report.keywords ? (
              <section className="mt-10" aria-labelledby="kw-title">
                <h2 id="kw-title" className="site-h3">
                  Keywords from the job post
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {report.keywords.map((k) => (
                    <li key={k.term} className={cn("kw", k.found ? "kw-on" : "kw-off")}>
                      {k.found ? <Check className="size-3.5" aria-label="Found" /> : <X className="size-3.5" aria-label="Missing" />}
                      {k.term}
                      {k.found && !k.inExperience ? <span className="opacity-70">list only</span> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <h2 className="site-h3 mt-10">Fix these, in this order</h2>
            {report.issues.length ? (
              <ol className="mt-4 grid gap-2">
                {report.issues.map((i, k) => (
                  <li key={i.id} className="fix-card">
                    <span className="fix-no">{k + 1}</span>
                    <div>
                      <p className="font-semibold">
                        {i.title} <span className={cn("sev", `sev-${i.severity}`)}>{SEV_LABEL[i.severity]}</span>
                      </p>
                      {i.evidence ? <p className="mt-1 break-words text-[0.9375rem] text-[var(--site-ink-2)]">Found: {i.evidence}</p> : null}
                      <p className="mt-1 text-[0.9375rem] leading-relaxed text-[var(--site-ink-2)]">{i.fix}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="site-body mt-4">Nothing to fix. This resume should parse cleanly.</p>
            )}

            {report.bulletFixes.length ? (
              <section className="mt-10" aria-labelledby="bullets-title">
                <h2 id="bullets-title" className="site-h3">
                  Bullets to rewrite
                </h2>
                <ul className="mt-4 grid gap-4">
                  {report.bulletFixes.map((b) => (
                    <li key={b.line} className="rounded-3xl bg-[var(--site-paper-deep)] p-5 text-[0.9375rem]">
                      <p className="text-[var(--site-ink-2)]">{b.line}</p>
                      <p className="mt-2 font-medium text-[#b42318]">{b.reason}</p>
                      {b.rewrite ? <p className="mt-2 font-medium">{b.rewrite}</p> : null}
                      <Link
                        href="/tools/resume-bullet-point-generator"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-accent-ink)] underline-offset-4 hover:underline"
                        onClick={() => {
                          try {
                            sessionStorage.setItem(BULLET_HANDOFF_KEY, b.line)
                          } catch {
                            /* storage blocked: the generator opens empty */
                          }
                        }}
                      >
                        Rewrite it in the bullet generator <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <p className="site-body mt-8 text-[var(--site-ink-2)]">
              This scan reads text only. It cannot see fonts, colours or layout, so check that the PDF opens with selectable text. Real systems differ, so treat the score as a guide to what to fix, not a promise.
            </p>
            <ToolHandoff className="mt-8" title="Fixed it? See it as a website." body="Upload the updated PDF and Dossier sets it as a portfolio site you can send alongside your application." />
          </div>
        ) : (
          <ScanStage checks={CHECKS} running={scanning} onDone={() => setScanning(false)} />
        )}
      </div>
    </div>
  )
}
