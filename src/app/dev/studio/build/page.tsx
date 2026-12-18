"use client"

import { ResumeSessionCard } from "@/features/dossier/components/ResumeSessionCard"
import { useEffect, useSyncExternalStore } from "react"

import "@/styles/build-flow.css"
import { PortfolioStyleConfigureCard } from "@/features/dossier/components/PortfolioStyleConfigureCard"
import { ParsingLoader } from "@/features/dossier/components/ParsingLoader"
import { BuilderHeader } from "@/features/dossier/components/DossierPortfolioWorkspace"
import { UploadZone } from "@/features/dossier/components/UploadZone"
import { buildProgress, useParseProgressStore } from "@/store/useParseProgressStore"
import type { BuildPreview, BuildStage } from "@/types/buildStream"

/** Dev-only: replays the build stream with sample previews, so the live build can be checked without a PDF. */
const SCRIPT: [number, BuildStage, BuildPreview][] = [
  [300, "stream_started", {}],
  [1500, "pdf_text_extracted", { name: "Maya Lindqvist", title: "Programme Lead", sections: ["hero", "about", "experience", "projects", "skills", "education", "contact"], counts: { roles: 4, projects: 3, skills: 12, education: 2 } }],
  [5000, "llm_extract_done", { title: "Programme Lead, public sector delivery", counts: { roles: 4, projects: 3, skills: 14, education: 2 }, source: "ai" }],
  [7000, "layout_done", { template: { id: "true-north", name: "True North", display: "Archivo", bg: "#1B45C9", text: "#FFFFFF", accent: "#FFD84A" } }],
  [8500, "response_done", {}],
]

function BuildBar() {
  const stage = useParseProgressStore((s) => s.stageIndex)
  return <BuilderHeader visualStep={2} progress={buildProgress(stage)} showStartOver onStartOver={() => location.reload()} />
}

export default function DevBuildPage() {
  // `?step=look` shows the pick-a-look step, `?step=upload` the first step, instead of the build.
  const step = useSyncExternalStore(() => () => {}, () => new URLSearchParams(window.location.search).get("step") ?? "build", () => "build")
  useEffect(() => {
    const s = useParseProgressStore.getState()
    s.start()
    const timers = SCRIPT.map(([at, stage, preview]) => window.setTimeout(() => useParseProgressStore.getState().setStage(stage, at, preview), at))
    return () => timers.forEach(clearTimeout)
  }, [])
  if (process.env.NODE_ENV === "production") return null
  if (step === "upload")
    return (
      <main className="workspace-redesign site">
        <div className="bf-root">
          <BuilderHeader visualStep={0} showStartOver={false} onStartOver={() => {}} />
          <div className="bf-main">
            <div className="bf-step site-wrap max-w-[72rem] py-3 sm:py-6">
              <div className="bf-upload">
                <div className="bf-upload-copy">
                  <h1 className="bf-h1">Start with your resume.</h1>
                  <p className="bf-lead">Upload a PDF. Dossier reads it and builds the first version of your site.</p>
                  <ResumeSessionCard />
                  <p className="bf-privacy">Your file is read once to build your site.</p>
                </div>
                <UploadZone className="min-h-[17rem]" onSelectFile={() => {}} />
              </div>
            </div>
          </div>
        </div>
      </main>
    )
  if (step === "look")
    return (
      <main className="workspace-redesign site">
        <div className="bf-root">
          <BuilderHeader visualStep={1} showStartOver onStartOver={() => {}} />
          <div className="bf-main">
            <div className="bf-step site-wrap max-w-[80rem] gap-3 py-3 sm:py-6">
              <PortfolioStyleConfigureCard file={new File([""], "Sample resume.pdf")} busy={false} onPickDifferent={() => {}} onReplaceFile={() => {}} onBack={() => {}} onGenerate={() => {}} />
            </div>
          </div>
        </div>
      </main>
    )
  return (
    <main className="workspace-redesign site">
      <div className="bf-root" data-fit>
        <BuildBar />
        <div className="bf-main">
          <div className="bf-step site-wrap max-w-[72rem] py-3 sm:py-6">
            <ParsingLoader onCancel={() => location.reload()} />
          </div>
        </div>
      </div>
    </main>
  )
}
