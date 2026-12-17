"use client"

import { ArrowLeft, ArrowRight, Crop, X } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"

import { CropDialog } from "@/components/studio/editors/CropDialog"
import { pictureFromFile } from "@/features/studio/pictures"
import { isImageSrc, shareLinkHint } from "@/lib/portfolio/media"

/** Picks or takes dropped pictures from the device, several at once when there is room for them. */
export function AddPictures({ label, room, onAdd }: { label: string; room: number; onAdd: (srcs: string[]) => void }) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // pictures take a moment: add to the list as it is when they are ready, not as it was when they were picked
  const latest = useRef(onAdd)
  useEffect(() => {
    latest.current = onAdd
  })
  const take = async (files: FileList | null) => {
    const all = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"))
    const list = all.slice(0, room)
    if (!list.length) return
    setBusy(true)
    setError(all.length > room ? `Only the first ${room} were added: that is the limit here.` : null)
    const done: string[] = []
    // one at a time, so a phone is not asked to open twelve photos at once
    for (const f of list) {
      try {
        done.push(await pictureFromFile(f))
      } catch (e) {
        setError(e instanceof Error ? e.message : "One picture could not be added.")
      }
    }
    setBusy(false)
    if (done.length) latest.current(done)
  }
  if (room < 1) return null
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        aria-disabled={busy}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          if (!busy) void take(e.dataTransfer.files)
        }}
        className={`flex min-h-14 cursor-pointer items-center justify-center rounded-xl border border-dashed px-4 text-center text-sm font-medium transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 hover:bg-[var(--site-paper-deep)] ${over ? "border-[var(--site-ink)] bg-[var(--site-paper-deep)]" : "border-[var(--site-rule-strong)]"}`}
      >
        {busy ? "Adding..." : label}
        <input
          id={id}
          type="file"
          accept="image/*"
          multiple={room > 1}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            // the list empties when the field is cleared, so clear it after the files are taken
            void take(e.target.files)
            e.target.value = ""
          }}
        />
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-[var(--site-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}

const TOOL = "grid size-9 place-items-center rounded-xl text-[var(--site-ink-2)] hover:bg-[var(--site-paper-deep)] hover:text-[var(--site-ink)] disabled:opacity-35"

/** Pictures from the device or by link: crop, reorder, remove. With `max` 1 it is a single picture that can be replaced. */
export function PicturesField({ label, values, onChange, max, firstIs }: { label: string; values: string[]; onChange: (v: string[]) => void; max: number; firstIs?: string }) {
  const id = useId()
  const [draft, setDraft] = useState("")
  const [note, setNote] = useState<{ bad?: boolean; text: string } | null>(null)
  const [cropping, setCropping] = useState<number | null>(null)
  const single = max === 1
  const add = (srcs: string[]) => {
    setNote(null)
    onChange(single ? srcs.slice(0, 1) : [...values, ...srcs].slice(0, max))
  }
  const applyLink = () => {
    const t = draft.trim()
    if (!t) return
    const share = shareLinkHint(t)
    if (share) return setNote({ text: share })
    const href = /^https?:\/\//i.test(t) ? t.replace(/^http:/i, "https:") : `https://${t}`
    if (!isImageSrc(href)) return setNote({ bad: true, text: "That doesn't look like a web address." })
    setDraft("")
    add([href])
  }
  const swap = (i: number, j: number) => {
    const next = [...values]
    ;[next[i], next[j]] = [next[j]!, next[i]!]
    onChange(next)
  }
  const full = !single && values.length >= max
  return (
    <div className="min-w-0">
      <p className="sp-label !text-[0.8125rem]">{label}</p>
      {values.length ? (
        <ul className={`mb-2 grid gap-2 ${single ? "grid-cols-1" : "grid-cols-2"}`}>
          {values.map((src, i) => {
            const nth = single ? "picture" : `picture ${i + 1}`
            return (
              <li key={`${i}-${src.slice(-24)}`} className="min-w-0 overflow-hidden rounded-xl border border-[var(--site-rule-strong)]">
                <div className="relative aspect-[16/10] bg-[var(--site-paper-deep)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="size-full object-contain" onError={() => setNote({ bad: true, text: "A picture did not load. Check that its link opens the image itself." })} />
                  {firstIs && i === 0 ? <span className="absolute left-1.5 top-1.5 rounded-lg bg-[var(--site-ink)] px-1.5 py-0.5 text-xs text-[var(--site-paper)]">{firstIs}</span> : null}
                </div>
                <div className="flex items-center">
                  <button type="button" className={TOOL} onClick={() => setCropping(i)} aria-label={`Crop ${nth}`} title="Crop">
                    <Crop className="size-4" aria-hidden />
                  </button>
                  {single ? null : (
                    <>
                      <button type="button" className={TOOL} disabled={i === 0} onClick={() => swap(i, i - 1)} aria-label={`Move ${nth} earlier`} title="Move earlier">
                        <ArrowLeft className="size-4" aria-hidden />
                      </button>
                      <button type="button" className={TOOL} disabled={i === values.length - 1} onClick={() => swap(i, i + 1)} aria-label={`Move ${nth} later`} title="Move later">
                        <ArrowRight className="size-4" aria-hidden />
                      </button>
                    </>
                  )}
                  <button type="button" className={`${TOOL} ml-auto`} onClick={() => onChange(values.filter((_, j) => j !== i))} aria-label={`Remove ${nth}`} title="Remove">
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
      {full ? (
        <p className="sp-data">{max} pictures is the limit here.</p>
      ) : (
        <>
          <AddPictures label={single ? (values.length ? "Replace picture" : "Choose or drop a picture") : "Choose or drop pictures"} room={single ? 1 : max - values.length} onAdd={add} />
          <div className="mt-2 flex gap-2">
            <label htmlFor={`${id}-link`} className="sr-only">
              {label}: image link
            </label>
            <input
              id={`${id}-link`}
              value={draft}
              inputMode="url"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="or paste an image link"
              aria-invalid={Boolean(note?.bad)}
              onChange={(e) => (setDraft(e.target.value), setNote(null))}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return
                e.preventDefault()
                applyLink()
              }}
              className="sp-field min-w-0 flex-1"
            />
            <button type="button" disabled={!draft.trim()} onClick={applyLink} className="site-btn site-btn-secondary site-btn-sm !h-12 shrink-0">
              <span className="site-btn-label">Use link</span>
            </button>
          </div>
        </>
      )}
      {note ? (
        <p role={note.bad ? "alert" : "status"} className={`mt-1.5 text-sm ${note.bad ? "text-[var(--site-danger)]" : "text-[var(--site-ink-2)]"}`}>
          {note.text}
        </p>
      ) : null}
      {cropping !== null && values[cropping] ? (
        <CropDialog src={values[cropping]} onClose={() => setCropping(null)} onDone={(src) => onChange(values.map((v, i) => (i === cropping ? src : v)))} />
      ) : null}
    </div>
  )
}

export function ImageField({ label, value, onChange }: { label: string; value: string | null | undefined; onChange: (v: string | null) => void }) {
  return <PicturesField label={label} max={1} values={value ? [value] : []} onChange={(v) => onChange(v[0] ?? null)} />
}
