"use client"

import { useEffect, useRef, useState } from "react"

import { cropArea, pictureFromCrop } from "@/features/studio/pictures"

const SHAPES: [string, number | null][] = [
  ["Original", null],
  ["Wide", 16 / 10],
  ["Square", 1],
  ["Tall", 3 / 4],
]

/** Crop one picture: pick a shape, zoom, drag the picture (or use the arrow keys) until it sits right. */
export function CropDialog({ src, onDone, onClose }: { src: string; onDone: (src: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [ratio, setRatio] = useState<number | null>(null)
  const [zoom, setZoom] = useState(1)
  const [centre, setCentre] = useState<[number, number]>([0, 0])

  useEffect(() => {
    dialog.current?.showModal()
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setCentre([img.naturalWidth / 2, img.naturalHeight / 2])
      setImage(img)
    }
    img.onerror = () => setError("This picture's website does not allow cropping. Save the picture to your device and upload it here.")
    img.src = src
    return () => {
      img.onload = img.onerror = null
    }
  }, [src])

  const area = image ? cropArea(image.naturalWidth, image.naturalHeight, ratio, zoom, ...centre) : null
  const move = (dx: number, dy: number) => {
    if (!area || !frame.current) return
    const k = area.width / frame.current.clientWidth
    // from where the picture really is, so a drag past the edge does not build up
    setCentre([area.x + area.width / 2 - dx * k, area.y + area.height / 2 - dy * k])
  }
  const save = async () => {
    if (!image || !area) return
    setBusy(true)
    try {
      onDone(await pictureFromCrop(image, area))
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work. Try again.")
      setBusy(false)
    }
  }
  const pct = (n: number) => `${n * 100}%`

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="crop-title" className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-xl border border-[var(--site-rule-strong)] bg-[var(--site-paper)] p-5 text-[var(--site-ink)] backdrop:bg-black/60">
      <h2 id="crop-title" className="text-lg font-semibold">
        Crop picture
      </h2>
      <div className="mt-4 grid min-h-48 place-items-center bg-[var(--site-paper-deep)]">
        {image && area ? (
          <div
            ref={frame}
            tabIndex={0}
            role="group"
            aria-label="Picture position. Drag, or use the arrow keys."
            className="relative max-h-[22rem] cursor-grab touch-none overflow-hidden active:cursor-grabbing"
            style={{ aspectRatio: area.width / area.height, width: `min(100%, ${(22 * area.width) / area.height}rem)` }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e.movementX, e.movementY)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]
              if (!step) return
              e.preventDefault()
              move(step[0]!, step[1]!)
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{ width: pct(image.naturalWidth / area.width), left: pct(-area.x / area.width), top: pct(-area.y / area.height) }}
            />
          </div>
        ) : (
          <p className="p-6 text-sm text-[var(--site-ink-2)]">{error ? "No preview" : "Opening..."}</p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Shape">
        {SHAPES.map(([label, r]) => (
          <button key={label} type="button" aria-pressed={ratio === r} disabled={!image} onClick={() => setRatio(r)} className={`site-btn site-btn-sm ${ratio === r ? "site-btn-primary" : "site-btn-ghost"}`}>
            <span className="site-btn-label">{label}</span>
          </button>
        ))}
      </div>
      <label className="mt-4 flex items-center gap-3 text-sm">
        Zoom
        <input type="range" min={1} max={4} step={0.02} value={zoom} disabled={!image} onChange={(e) => setZoom(Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--site-ink)]" />
      </label>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-[var(--site-danger)]">
          {error}
        </p>
      ) : null}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="site-btn site-btn-quiet site-btn-sm">
          <span className="site-btn-label">Cancel</span>
        </button>
        <button type="button" onClick={save} disabled={!image || busy} className="site-btn site-btn-primary site-btn-sm">
          <span className="site-btn-label">{busy ? "Saving..." : "Use crop"}</span>
        </button>
      </div>
    </dialog>
  )
}
