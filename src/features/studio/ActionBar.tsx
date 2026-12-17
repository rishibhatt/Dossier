"use client"

import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"

import { publish } from "@/features/studio/studioActions"
import { useStudioStatus } from "@/features/studio/studioStatus"
import { useStudioUiStore, type StudioPanelId } from "@/store/useStudioUiStore"

const TOOLS: { id: StudioPanelId; label: string; icon: MotionIconName }[] = [
  { id: "content", label: "Edit", icon: "pen" },
  { id: "design", label: "Design", icon: "palette" },
  { id: "add", label: "Add", icon: "plus" },
]

/**
 * Phone action bar. Always on screen under the sheet, 56px cells, safe-area aware.
 * Tapping the open tool again closes the sheet. Publish is the one ink cell.
 */
export function ActionBar() {
  const router = useRouter()
  const panel = useStudioUiStore((s) => s.panel)
  const snap = useStudioUiStore((s) => s.snap)
  const openTool = useStudioUiStore((s) => s.openTool)
  const setSnap = useStudioUiStore((s) => s.setSnap)
  const publishing = useStudioUiStore((s) => s.busy.publish)
  const published = useStudioUiStore((s) => s.publishedPath)
  const waiting = useStudioStatus((s) => s.unpublished)
  const open = snap !== "closed"

  return (
    <nav aria-label="Studio actions" className="ws-actionbar">
      {TOOLS.map(({ id, label, icon }) => {
        const on = open && panel === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            onClick={() => (on ? setSnap("closed") : openTool(id, id === "add" ? "full" : undefined))}
          >
            <MotionIcon name={icon} className="size-[1.125rem]" />
            <span>{label}</span>
          </button>
        )
      })}
      <button type="button" className="ws-actionbar-ink" disabled={publishing} onClick={() => void publish(router)}>
        {publishing ? <Loader2 className="size-[1.125rem] animate-spin motion-reduce:animate-none" aria-hidden /> : <MotionIcon name="globe" className="size-[1.125rem]" />}
        <span>{published ? "Update" : "Publish"}</span>
        {published && waiting ? <span className="ws-pending-dot" aria-label="Changes not live yet" /> : null}
      </button>
    </nav>
  )
}
