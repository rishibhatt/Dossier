"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"

import { LOOKS } from "@/components/marketing/looks"
import { LookShot } from "@/components/marketing/LookShot"
import { MotionIcon } from "@/components/marketing/MotionIcon"
import { BtnArrow } from "@/components/marketing/primitives"
import { ProblemNote } from "@/features/dossier/components/UploadZone"
import { checkPdfReadable, formatFileSize, problemFromRejection, type ResumeFileProblem } from "@/features/dossier/lib/resumeFile"
import { PDF_UPLOAD_MAX_BYTES } from "@/lib/constants/upload"
import { messages } from "@/config/messages"
import { DEFAULT_GENERATION_CONTEXT, type PortfolioGenerationContext } from "@/lib/design/generationContext"

type PortfolioStyleConfigureCardProps = {
  file: File
  onGenerate: (ctx: PortfolioGenerationContext, options: { auto: boolean }) => void
  onPickDifferent: () => void
  onReplaceFile: (file: File) => void
  busy: boolean
}

/** Three different looks side by side: what "let Dossier choose" means. */
const FAN = ["sugar-rush", "true-north", "paper-trail"] as const

export function PortfolioStyleConfigureCard({ file, onGenerate, onPickDifferent, onReplaceFile, busy }: PortfolioStyleConfigureCardProps) {
  const grid = useRef<HTMLDivElement>(null)
  // A look tapped on the home, looks or gallery page arrives as ?look=<id>.
  const [id, setId] = useState<string | null>(() => LOOKS.find((l) => l.id === new URLSearchParams(window.location.search).get("look"))?.id ?? null)
  const [problem, setProblem] = useState<ResumeFileProblem | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const look = LOOKS.find((l) => l.id === id)

  useEffect(() => {
    grid.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [])

  const pick = (next: string | null) => {
    navigator.vibrate?.(8)
    setId(next)
  }

  const stage = look ? { "--stage": look.stage, "--on-stage": look.ink } : { "--stage": "#0b0b0c", "--on-stage": "#ffffff" }

  return (
    <div className="bf-pickstep">
      <section className="bf-stage" style={stage as React.CSSProperties} aria-label="Preview of the chosen look">
        <div className="bf-stage-copy">
          <h1 className="bf-stage-h1">{messages.build.styleHeading}</h1>
          <div className="bf-stage-name" aria-live="polite">
            <span key={look?.id ?? "auto"}>{look ? look.name : "Dossier picks"}</span>
          </div>
          <p className="bf-stage-line">{look ? `Sample worn by ${look.person}, ${look.role.toLowerCase()}. Yours uses your resume.` : "Dossier reads your resume and picks the look that suits your work. You can switch any time."}</p>

          <div className="bf-file">
            <MotionIcon name="file" className="size-[1.125rem] shrink-0" />
            <p className="min-w-0 flex-1 truncate font-semibold">
              {file.name} <span className="font-normal opacity-70">{formatFileSize(file.size)}</span>
            </p>
            <input
              ref={picker}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={async (e) => {
                const next = e.target.files?.[0]
                e.target.value = ""
                if (!next) return
                if (next.size > PDF_UPLOAD_MAX_BYTES) {
                  setProblem(problemFromRejection([{ file: next, errors: [{ code: "file-too-large", message: "" }] }]))
                  return
                }
                const bad = await checkPdfReadable(next)
                if (bad) {
                  setProblem(bad)
                  return
                }
                setProblem(null)
                onReplaceFile(next)
              }}
            />
            <button type="button" disabled={busy} onClick={() => picker.current?.click()} className="bf-file-btn">
              Replace
            </button>
            <button type="button" disabled={busy} onClick={onPickDifferent} aria-label="Remove this file" title="Remove" className="bf-file-btn !px-0 w-11">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="bf-stage-shot" aria-hidden>
          {look ? (
            <div key={look.id} className="bf-stage-in">
              <LookShot id={look.id} alt="" sizes="(min-width: 1024px) 50vw, 90vw" priority className="bf-stage-desk" />
              <LookShot id={look.id} device="phone" sizes="200px" priority className="bf-stage-phone" />
            </div>
          ) : (
            <div key="auto" className="bf-stage-in bf-stage-fan">
              {FAN.map((f) => (
                <LookShot key={f} id={f} device="phone" sizes="200px" priority />
              ))}
            </div>
          )}
        </div>
      </section>
      {problem ? <ProblemNote problem={problem} /> : null}

      <div ref={grid} role="radiogroup" aria-label="Look" className="bf-chips">
        <button type="button" role="radio" aria-checked={!look} disabled={busy} onClick={() => pick(null)} className="bf-chip" data-mi>
          <span className="bf-chip-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          Dossier picks
        </button>
        {LOOKS.map((l) => (
          <button key={l.id} type="button" role="radio" aria-checked={l.id === id} disabled={busy} onClick={() => pick(l.id)} className="bf-chip">
            <span className="bf-chip-swatch" style={{ background: l.stage }} aria-hidden>
              <LookShot id={l.id} device="phone" alt="" sizes="48px" />
            </span>
            {l.name}
          </button>
        ))}
      </div>

      <div className="bf-go">
        <p className="max-sm:hidden text-[var(--site-ink-2)]">Your words, this look. Switch any time in the editor.</p>
        <button
          type="button"
          disabled={busy}
          className="site-btn site-btn-primary site-btn-lg w-full sm:ml-auto sm:w-auto sm:min-w-64"
          onClick={() =>
            onGenerate(
              {
                portfolioStylePreset: DEFAULT_GENERATION_CONTEXT.portfolioStylePreset,
                templateId: look?.id,
                designNotes: "",
                variationSeed: Math.floor(Math.random() * 1_000_000),
              },
              { auto: !look }
            )
          }
        >
          <span className="site-btn-label">{look ? `Build it in ${look.name}` : "Build my site"}</span>
          <BtnArrow />
        </button>
      </div>
    </div>
  )
}
