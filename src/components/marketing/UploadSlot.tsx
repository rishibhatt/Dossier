"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { useDropzone } from "react-dropzone"
import { AlertCircle, Loader2 } from "lucide-react"

import { BtnArrow, BtnLabel, siteBtnClass } from "@/components/marketing/primitives"
import { setPendingUpload } from "@/features/dossier/lib/pendingUpload"
import { checkPdfReadable, MAX_MB, problemFromRejection, type ResumeFileProblem } from "@/features/dossier/lib/resumeFile"
import { ROUTES } from "@/lib/constants/routes"
import { PDF_ALLOWED_MIME_TYPES, PDF_UPLOAD_MAX_BYTES } from "@/lib/constants/upload"

/**
 * The primary action: one button that opens the file picker, with a PDF drop target around it. The file is
 * checked here, handed to the builder in memory, and the builder opens on the "pick a look" step.
 */
export function UploadSlot({ className, label = "Upload my resume", id = "upload", look }: { className?: string; label?: string; id?: string; /** A look already chosen on the page; the builder opens with it selected. */ look?: string }) {
  const router = useRouter()
  const [problem, setProblem] = useState<ResumeFileProblem | null>(null)
  const [busy, setBusy] = useState(false)

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0]
      if (!file) return
      setBusy(true)
      setProblem(null)
      const bad = await checkPdfReadable(file)
      if (bad) {
        setProblem(bad)
        setBusy(false)
        return
      }
      setPendingUpload(file)
      router.push(look ? `${ROUTES.build}?look=${look}` : ROUTES.build)
    },
    [router, look]
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: (files) => void onDrop(files),
    onDropRejected: (r) => setProblem(problemFromRejection(r)),
    accept: Object.fromEntries(PDF_ALLOWED_MIME_TYPES.map((m) => [m, [".pdf"]])),
    maxSize: PDF_UPLOAD_MAX_BYTES,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    disabled: busy,
  })

  return (
    <div className={className}>
      <div {...getRootProps()} data-over={isDragActive || undefined} className="sp-slot">
        <input {...getInputProps()} id={`${id}-input`} aria-label={label} />
        <button
          type="button"
          className={siteBtnClass({ size: "lg" })}
          disabled={busy}
          aria-describedby={`${id}-hint`}
          onClick={open}
        >
          <BtnLabel>{busy ? "Opening the builder" : label}</BtnLabel>
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <BtnArrow icon="upload" />}
        </button>
        <p id={`${id}-hint`} className="text-base">
          <span className="block">PDF, up to {MAX_MB} MB</span>
          <span className="block opacity-75">Free to publish, no card</span>
        </p>
      </div>
      {problem ? (
        <p role="alert" className="mt-4 flex max-w-lg gap-2 rounded-2xl bg-white p-4 text-base text-[var(--site-danger)]">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <b className="font-semibold">{problem.title}</b> {problem.fix}
          </span>
        </p>
      ) : null}
    </div>
  )
}
