"use client"

import { startTransition, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, FileText } from "lucide-react"

import { toast } from "sonner"

import { gsap, MOTION_OK, REDUCED_MOTION, useGSAP } from "@/components/marketing/motion/gsap"
import { MotionIcon } from "@/components/marketing/MotionIcon"
import { Logo } from "@/components/marketing/primitives"
import { ParsingLoader } from "@/features/dossier/components/ParsingLoader"
import { PortfolioBuildStepper, type BuildVisualStep } from "@/features/dossier/components/PortfolioBuildStepper"
import { PortfolioStudioView } from "@/features/dossier/components/PortfolioStudioView"
import { PortfolioStyleConfigureCard } from "@/features/dossier/components/PortfolioStyleConfigureCard"
import { useStudioStatus } from "@/features/studio/studioStatus"
import { ResumeSessionCard } from "@/features/dossier/components/ResumeSessionCard"
import { openSite, restoreSession } from "@/features/studio/siteSession"
import { UploadZone } from "@/features/dossier/components/UploadZone"
import { usePortfolioParse } from "@/features/dossier/hooks/usePortfolioParse"
import { clearPendingUpload, peekPendingUpload, restorePendingUpload } from "@/features/dossier/lib/pendingUpload"
import { messages } from "@/config/messages"
import { ROUTES } from "@/lib/constants/routes"
import { clearLastSession, parseLastSession, peekAfterAuthIntent, readLastSessionRaw, takeAfterAuthIntent } from "@/lib/portfolio/lastSession"
import { cn } from "@/lib/utils"
import { useDossierStore } from "@/store/useDossierStore"
import { buildProgress, useParseProgressStore } from "@/store/useParseProgressStore"
import { usePortfolioStore } from "@/store/usePortfolioStore"
import { useStudioUiStore } from "@/store/useStudioUiStore"

function clearWorkspaceStorage() {
  if (typeof window === "undefined") return
  for (let i = window.localStorage.length - 1; i >= 0; i--) {
    const key = window.localStorage.key(i)
    if (key?.startsWith("dossier:canvas:v1:") || key?.startsWith("dossier:preview:v1:")) {
      window.localStorage.removeItem(key)
    }
  }
}

export function BuilderHeader({
  visualStep,
  progress,
  showStartOver,
  onStartOver,
}: {
  visualStep: BuildVisualStep
  progress?: number
  showStartOver: boolean
  onStartOver: () => void
}) {
  return (
    <header className="bf-bar">
      <Link href={ROUTES.home} aria-label={messages.build.backHome} className="rounded-lg px-2">
        <Logo />
      </Link>
      <PortfolioBuildStepper visualStep={visualStep} progress={progress} />
      <div className="flex justify-end">
        {showStartOver ? (
          <button type="button" onClick={onStartOver} className="ws-quiet-btn">
            {messages.build.startOver}
          </button>
        ) : null}
      </div>
    </header>
  )
}

function ParseFailure({ message, onRetry, onChooseAnother }: { message: string; onRetry: () => void; onChooseAnother: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-[#f0b4ae] bg-[#fdf1f0] p-3.5 text-[#8a1c13] sm:p-4">
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="min-w-0">
          <p className="font-semibold">We could not build your site.</p>
          <p className="mt-0.5">{message}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={onRetry} className="site-btn site-btn-primary site-btn-sm">
          <span className="site-btn-label">Try again</span>
        </button>
        <button type="button" onClick={onChooseAnother} className="site-btn site-btn-ghost site-btn-sm bg-white">
          <span className="site-btn-label">Choose a different PDF</span>
        </button>
      </div>
    </div>
  )
}

/** Wraps one step. When the step changes it slides up and opens with a clip-path wipe; reduced motion just swaps. */
function StepFrame({ stepKey, className, children }: { stepKey: string; className?: string; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el.current,
          { autoAlpha: 0, y: 22, clipPath: "inset(0 0 12% 0 round 16px)" },
          { autoAlpha: 1, y: 0, clipPath: "inset(0 0 0% 0 round 16px)", duration: 0.7, ease: "power3.out", clearProps: "clipPath,transform" }
        )
      })
    },
    { dependencies: [stepKey] }
  )
  return (
    <div ref={el} className={cn("bf-step site-wrap py-3 sm:py-6", className)}>
      {children}
    </div>
  )
}

/**
 * The hand-off from build to studio: the finished plate sits over the real studio, then fades off it,
 * so the page seems to settle into the editor. The intro section is selected; a fallback read is flagged.
 */
function BuildCurtain({ onDone }: { onDone: () => void }) {
  const el = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const first = usePortfolioStore.getState().document?.sections[0]?.id
    if (first) useStudioUiStore.getState().select(first)
    if (useParseProgressStore.getState().preview.source === "fallback")
      toast.warning("Read without AI", { description: "Check names, dates and links in Edit.", duration: 8000 })
    const finish = () => {
      useParseProgressStore.getState().reset()
      onDone()
    }
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.to(el.current, { autoAlpha: 0, scale: 1.015, duration: 0.6, delay: 0.35, ease: "power2.inOut", onComplete: finish })
    })
    mm.add(REDUCED_MOTION, finish)
  })
  return (
    <div ref={el} className="lb-curtain bf-root" aria-hidden>
      <BuilderHeader visualStep={2} progress={1} showStartOver={false} onStartOver={onDone} />
      <div className="bf-main">
        <div className="bf-step site-wrap max-w-[72rem] py-3 sm:py-6">
          <ParsingLoader frozen />
        </div>
      </div>
    </div>
  )
}

export function DossierPortfolioWorkspace() {
  const loading = useDossierStore((s) => s.loading)
  const error = useDossierStore((s) => s.error)
  const file = useDossierStore((s) => s.file)
  const portfolioData = useDossierStore((s) => s.portfolioData)
  const stageIndex = useParseProgressStore((s) => s.stageIndex)
  const build = messages.build
  const { submit, cancel, retry } = usePortfolioParse()
  // A file picked on the home page or a free tool skips straight to the look step.
  const [draftFile, setDraftFile] = useState<File | null>(() => (typeof window === "undefined" ? null : peekPendingUpload()))
  useEffect(() => {
    // A file in memory is consumed now. After a sign-up or Google round trip memory is empty, so restore the saved copy.
    if (peekPendingUpload()) {
      clearPendingUpload()
      return
    }
    let alive = true
    void restorePendingUpload().then((f) => {
      if (alive && f) {
        setDraftFile(f)
        clearPendingUpload()
      }
    })
    return () => {
      alive = false
    }
  }, [])

  // `/build?site=<slug>` (dashboard "Edit site") opens that live site. Edits made on this device and not yet
  // published win over the server copy, so nothing is lost. After a sign-up round trip the work reopens by itself.
  const [opening, setOpening] = useState(false)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const slug = params.get("site")
    const last = parseLastSession(readLastSessionRaw())
    if (!slug) {
      if (peekAfterAuthIntent()) {
        if (last) restoreSession(last)
        else takeAfterAuthIntent()
      }
      return
    }
    params.delete("site")
    window.history.replaceState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`)
    if (last?.site?.slug === slug && last.unpublished) {
      restoreSession(last)
      toast.info("Opened your unpublished edits", { description: "They are from this device. Publish to put them live." })
      return
    }
    startTransition(() => setOpening(true))
    void openSite(slug).then((r) => {
      setOpening(false)
      if (!r.ok) toast.error(r.message)
    })
  }, [])

  // Back from the look step returns to upload and keeps the file, so it is one tap to carry on.
  const [revisit, setRevisit] = useState(false)
  const onLook = Boolean(draftFile) && !revisit
  const visualStep: BuildVisualStep = loading ? 2 : onLook ? 1 : 0
  const progress = loading ? buildProgress(stageIndex) : undefined

  // Build finished: keep the live plate over the studio for a moment and fade it off (see BuildCurtain).
  const [wasLoading, setWasLoading] = useState(loading)
  const [curtain, setCurtain] = useState(false)
  if (wasLoading !== loading) {
    setWasLoading(loading)
    if (!loading && portfolioData) setCurtain(true)
  }

  useEffect(() => {
    return () => {
      document.title = messages.seo.buildTitle
    }
  }, [])

  const startOver = () => {
    cancel()
    setDraftFile(null)
    setRevisit(false)
    useDossierStore.getState().reset()
    usePortfolioStore.getState().reset()
    useStudioUiStore.getState().reset()
    useStudioStatus.getState().reset()
    useParseProgressStore.getState().reset()
    clearLastSession()
    clearWorkspaceStorage()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Editor: the studio owns the whole screen once a portfolio exists.
  if (portfolioData && !loading) {
    return (
      <>
        <PortfolioStudioView onStartOver={startOver} />
        {curtain ? <BuildCurtain onDone={() => setCurtain(false)} /> : null}
      </>
    )
  }

  const stepKey = loading ? "parse" : onLook ? "look" : "upload"

  if (opening) {
    return (
      <div className="bf-root">
        <div className="grid min-h-dvh w-full place-items-center" role="status">
          <p className="sp-data">Opening your site</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bf-root" data-fit={loading}>
      <BuilderHeader visualStep={visualStep} progress={progress} showStartOver={Boolean(draftFile) || loading} onStartOver={startOver} />

      <div className="bf-main">
        {loading ? (
          <StepFrame stepKey={stepKey} className="max-w-[72rem]">
            <ParsingLoader key={file ? `${file.name}-${file.size}` : "parse"} onCancel={cancel} />
          </StepFrame>
        ) : !onLook ? (
          <StepFrame stepKey={stepKey} className="max-w-[72rem]">
            <div className="bf-upload">
              <div className="bf-upload-copy">
                <h1 className="bf-h1">{build.uploadHeading}</h1>
                <p className="bf-lead">{build.uploadSub}</p>
                {draftFile ? (
                  <button type="button" className="bf-carry" onClick={() => setRevisit(false)}>
                    <FileText aria-hidden />
                    <span className="min-w-0 flex-1">
                      <b>Carry on with {draftFile.name}</b>
                      <span>Or drop a different PDF</span>
                    </span>
                    <ArrowRight aria-hidden />
                  </button>
                ) : (
                  <ResumeSessionCard />
                )}
                <p className="bf-privacy">
                  <MotionIcon name="shield" className="size-5 shrink-0" />
                  {build.privacyNote}
                </p>
              </div>
              <UploadZone className="min-h-[17rem]" onSelectFile={(f) => (setDraftFile(f), setRevisit(false))} disabled={loading} />
            </div>
          </StepFrame>
        ) : (
          <StepFrame stepKey={stepKey} className="max-w-[80rem] gap-3">
            {error ? (
              <ParseFailure
                message={error}
                onRetry={retry}
                onChooseAnother={() => {
                  useDossierStore.getState().setError(null)
                  setDraftFile(null)
                }}
              />
            ) : null}
            <PortfolioStyleConfigureCard
              file={draftFile!}
              busy={loading}
              onPickDifferent={() => {
                useDossierStore.getState().setError(null)
                setDraftFile(null)
              }}
              onReplaceFile={(next) => {
                useDossierStore.getState().setError(null)
                setDraftFile(next)
              }}
              onBack={() => setRevisit(true)}
              onGenerate={(ctx, options) => void submit(draftFile!, ctx, options)}
            />
          </StepFrame>
        )}
      </div>
    </div>
  )
}
