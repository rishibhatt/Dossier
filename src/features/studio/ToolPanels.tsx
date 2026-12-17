"use client"

import { ArrowLeft } from "lucide-react"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"

import { AddSectionPanel } from "@/features/studio/panels/AddSectionPanel"
import { ContentPanel } from "@/features/studio/panels/ContentPanel"
import { DesignPanel } from "@/features/studio/panels/DesignPanel"
import { SharePanel } from "@/features/studio/panels/SharePanel"
import { cn } from "@/lib/utils"
import { useStudioUiStore, type StudioPanelId } from "@/store/useStudioUiStore"

export const TOOL_TABS: { id: Exclude<StudioPanelId, "add">; label: string; icon: MotionIconName }[] = [
  { id: "content", label: "Edit", icon: "pen" },
  { id: "design", label: "Design", icon: "palette" },
  { id: "share", label: "Share", icon: "link" },
]

const TITLE: Record<StudioPanelId, string> = { content: "Edit", design: "Design", share: "Share", add: "Add a section" }

/** Phones pick a tool from the action bar, so the sheet only says which one is open and how to leave it. */
export function SheetBar() {
  const panel = useStudioUiStore((s) => s.panel)
  const setSnap = useStudioUiStore((s) => s.setSnap)
  return (
    <div className="flex items-center justify-between gap-3 pb-1 pl-5 pr-3">
      <span aria-hidden className="text-2xl font-semibold tracking-[-0.03em]" style={{ fontFamily: "var(--site-display)" }}>
        {TITLE[panel]}
      </span>
      <button type="button" onClick={() => setSnap("closed")} className="ws-quiet-btn !text-[var(--site-ink)]">
        Done
      </button>
    </div>
  )
}

/** Tool tabs beside the canvas. The section gallery has no tab; it shows a way back instead. */
export function ToolTabs({ trailing }: { trailing?: React.ReactNode }) {
  const panel = useStudioUiStore((s) => s.panel)
  const setPanel = useStudioUiStore((s) => s.setPanel)

  if (panel === "add") {
    return (
      <div className="flex items-center gap-1 px-3 pt-3">
        <button type="button" onClick={() => setPanel("content")} className="ws-quiet-btn mr-auto">
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </button>
        {trailing}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1 px-3 pt-3">
      <div role="tablist" aria-label="Studio tools" className="ws-tabs grid flex-1 grid-cols-3">
        {TOOL_TABS.map(({ id, label, icon }) => (
          <button key={id} type="button" role="tab" id={`studio-tab-${id}`} aria-selected={panel === id} aria-controls={`studio-panel-${id}`} onClick={() => setPanel(id)} className="ws-tab">
            <MotionIcon name={icon} className="size-4 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>
      {trailing}
    </div>
  )
}

const PANELS: { id: StudioPanelId; node: (onStartOver: () => void) => React.ReactNode }[] = [
  { id: "content", node: () => <ContentPanel /> },
  { id: "design", node: () => <DesignPanel /> },
  { id: "share", node: (go) => <SharePanel onStartOver={go} /> },
  { id: "add", node: () => <AddSectionPanel /> },
]

/** Every panel stays mounted, each with its own scroll, so switching tabs keeps place and drafts. */
export function ToolPanelBodies({ onStartOver, className }: { onStartOver: () => void; className?: string }) {
  const panel = useStudioUiStore((s) => s.panel)
  return (
    <div className={cn("relative min-h-0 flex-1", className)}>
      {PANELS.map(({ id, node }) => (
        <div
          key={id}
          id={`studio-panel-${id}`}
          role="region"
          aria-label={TITLE[id]}
          hidden={panel !== id}
          data-panel-scroll
          className="absolute inset-0 overflow-y-auto overscroll-contain"
        >
          {node(onStartOver)}
        </div>
      ))}
    </div>
  )
}
