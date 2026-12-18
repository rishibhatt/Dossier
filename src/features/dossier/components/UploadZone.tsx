"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useDropzone } from "react-dropzone"
import { AlertCircle, ArrowUp, FileText, Loader2 } from "lucide-react"

import { gsap, MOTION_OK, useGSAP } from "@/components/marketing/motion/gsap"
import { checkPdfReadable, formatFileSize, MAX_MB, problemFromRejection, type ResumeFileProblem } from "@/features/dossier/lib/resumeFile"
import { PDF_ALLOWED_MIME_TYPES, PDF_UPLOAD_MAX_BYTES } from "@/lib/constants/upload"
import { cn } from "@/lib/utils"

type UploadZoneProps = {
  className?: string
  onSelectFile: (file: File) => void
  disabled?: boolean
}

export function ProblemNote({ problem, className }: { problem: ResumeFileProblem; className?: string }) {
  return (
    <div role="alert" className={cn("flex gap-3 rounded-2xl bg-[#fff0ee] p-3.5 text-[#8a1c13] sm:p-4", className)}>
      <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold">{problem.title}</p>
        <p className="mt-1">{problem.fix}</p>
      </div>
    </div>
  )
}

/** Two coloured sheets behind a resume page; they fan out when the box is hovered or a file is over it. */
function Sheet({ busy }: { busy: boolean }) {
  return (
    <span data-sheet className="bf-papers" aria-hidden>
      <i />
      <i />
      <i>
        <b />
        <s />
        <s />
        <s style={{ width: "70%" }} />
      </i>
      <em>{busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> : <ArrowUp className="size-4" strokeWidth={2.5} />}</em>
    </span>
  )
}

/**
 * First step: pick a PDF. The whole card is the target (drop, click, or Enter / Space),
 * so on a phone it is one large tap. Problems name the cause and the way out.
 */
export function UploadZone({ className, onSelectFile, disabled }: UploadZoneProps) {
  const [problem, setProblem] = useState<ResumeFileProblem | null>(null)
  const [checking, setChecking] = useState<{ name: string; size: number } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const errRef = useRef<HTMLDivElement>(null)

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0]
      if (!file || disabled) return
      setChecking({ name: file.name, size: file.size })
      const bad = await checkPdfReadable(file)
      setChecking(null)
      if (bad) {
        setProblem(bad)
        return
      }
      setProblem(null)
      onSelectFile(file)
    },
    [disabled, onSelectFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (r) => setProblem(problemFromRejection(r)),
    accept: { [PDF_ALLOWED_MIME_TYPES[0]]: [".pdf"] },
    maxSize: PDF_UPLOAD_MAX_BYTES,
    multiple: false,
    disabled: disabled || Boolean(checking),
  })

  // Entrance, once.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from("[data-sheet]", { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", delay: 0.1 })
      })
    },
    { scope: root }
  )

  useEffect(() => {
    if (problem) errRef.current?.classList.add("bf-shake")
    const t = window.setTimeout(() => errRef.current?.classList.remove("bf-shake"), 450)
    return () => window.clearTimeout(t)
  }, [problem])

  return (
    <div ref={root} className={cn("flex min-h-0 flex-col", className)}>
      <div
        {...getRootProps({
          role: "button",
          "aria-label": "Choose a PDF resume. You can also drop a file here.",
          "data-over": isDragActive,
          "data-problem": Boolean(problem) && !isDragActive,
          className: cn(
            "bf-drop group flex min-h-[15rem] flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-[1.5rem] px-5 py-6 text-center outline-none sm:gap-5 sm:px-10",
            
            "focus-visible:ring-2 focus-visible:ring-[var(--site-accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-paper)]",
            (disabled || checking) && "pointer-events-none"
          ),
        })}
      >
        <input {...getInputProps()} />

        <div className="[@media(max-height:620px)]:hidden">
          <Sheet busy={Boolean(checking)} />
        </div>

        {checking ? (
          <div className="flex w-full max-w-xs items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-[0_0.75rem_1.5rem_-0.75rem_rgb(11_11_12/0.35)]" role="status">
            <FileText className="size-5 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{checking.name}</span>
              <span className="text-[0.9375rem] text-[var(--site-ink-2)]">{formatFileSize(checking.size)} · checking</span>
            </span>
          </div>
        ) : (
          <div>
            <p className="text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl" style={{ fontFamily: "var(--site-display)" }}>
              {isDragActive ? "Let go to add it" : "Drop your resume here"}
            </p>
            <p className="mt-2 text-base text-[var(--site-ink-2)]">{isDragActive ? "It stays on your device until you build." : "or choose a PDF from your device"}</p>
          </div>
        )}

        <span className={cn("site-btn site-btn-primary w-full max-w-xs sm:w-auto sm:min-w-52", (checking || isDragActive) && "invisible")} aria-hidden data-mi>
          <span className="site-btn-label">Choose a PDF</span>
        </span>

        <p className="text-[0.9375rem] text-[var(--site-ink-2)]">PDF only, up to {MAX_MB} MB. Text you can select works best.</p>
      </div>
      <p className="mt-4 text-center text-[0.9375rem] text-[var(--site-ink-2)]">
        No resume file? Use your LinkedIn profile: open it on a computer, press <strong className="font-semibold">More</strong>, then{" "}
        <strong className="font-semibold">Save to PDF</strong>, and drop that file here.
      </p>

      <div ref={errRef}>{problem ? <ProblemNote problem={problem} className="mt-3" /> : null}</div>
    </div>
  )
}
