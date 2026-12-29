"use client"

import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"

import { encode, type Code } from "@/features/qr/code"
import type { Template, Words } from "@/features/qr/templates"
import { normalizeUrl } from "@/features/tools/linkPage"
import { track } from "@/lib/analytics/track"

const EXAMPLE = "https://dossier-cv.com/links"
const NO_WORDS: Words = { big: "", small: "", more: "" }
/** The visitor's words on this design. Its own extra lines stay until they write theirs. */
const wordsOn = (t: Template, own: Words | null): Words => (own ? { ...own, more: own.more ?? t.words.more } : t.words)
/** Longest side of the PNG: about 17 cm at print quality. */
const PNG_SIDE = 2000

// Our own buttons open this page with `#link=<address>`: after the #, so the address is never sent to a server.
const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb)
  return () => window.removeEventListener("hashchange", cb)
}
const linkInHash = () => new URLSearchParams(location.hash.slice(1)).get("link")?.slice(0, 500) ?? ""

type Art = typeof import("@/features/qr/templates")
type Picture = { svg: string; w: number; h: number }
const src = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`

async function toPng({ svg, w, h }: Picture): Promise<Blob> {
  const img = new Image()
  img.src = src(svg)
  await img.decode()
  const k = PNG_SIDE / Math.max(w, h)
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(w * k)
  canvas.height = Math.round(h * k)
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no image"))), "image/png"))
}

function save(blob: Blob, name: string) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const Thumb = memo(function Thumb({ art, t, code, words, look }: { art: Art; t: Template; code: Code; words: Words | null; look: number }) {
  const { svg, w, h } = useMemo(() => art.render(t, code, wordsOn(t, words), look), [art, t, code, words, look])
  // eslint-disable-next-line @next/next/no-img-element -- an SVG drawn in this browser
  return <img src={src(svg)} width={w} height={h} alt="" />
})

/**
 * QR codes for any link, plain or in one of the designs, with words or without. Drawn in this browser: nothing is
 * sent anywhere and nothing expires, because the code holds the address itself rather than a redirect through us.
 */
export function QrMaker({ children }: { children: ReactNode }) {
  const [art, setArt] = useState<Art | null>(null)
  const [failed, setFailed] = useState(false)
  const [typed, setTyped] = useState<string | null>(null)
  const [id, setId] = useState("label")
  const [looks, setLooks] = useState<Record<string, number>>({})
  const [withWords, setWithWords] = useState(true)
  /** The visitor's own words. Null until they type, so each design shows its own suggestion. */
  const [own, setOwn] = useState<Words | null>(null)
  const [note, setNote] = useState("")
  const input = useRef<HTMLInputElement>(null)

  const fromHash = useSyncExternalStore(onHash, linkInHash, () => "")
  const value = typed ?? fromHash
  const url = normalizeUrl(value.trim()) ?? ""

  useEffect(() => {
    let live = true
    import("@/features/qr/templates").then((m) => live && setArt(m), () => live && setFailed(true))
    return () => {
      live = false
    }
  }, [])

  const code = useMemo(() => encode(url || EXAMPLE), [url])
  const chosen = withWords ? own : NO_WORDS
  // The wall of designs follows a beat behind the typing, so the field never stutters.
  const slowCode = useDeferredValue(code)
  const slowWords = useDeferredValue(chosen)

  const t = art?.ALL.find((x) => x.id === id)
  const look = looks[id] ?? 0
  const words = t ? wordsOn(t, chosen) : NO_WORDS
  /** A suggestion such as "Your shop name" that nobody has replaced yet. */
  const sample = withWords ? `${words.big}\n${words.small}\n${t?.words.more ? words.more : ""}`.split("\n").find((x) => /^@?your|^you@/i.test(x)) : undefined
  const picture = art && t ? art.render(t, code, words, look) : null
  const name = `qr-${id}-${(url.replace(/^(https?:\/\/|mailto:)/, "").replace(/[^a-z0-9]+/gi, "-").slice(0, 40) || "link").toLowerCase()}`

  async function take(kind: "png" | "svg" | "copy") {
    if (!picture) return
    if (!url) {
      setNote("Paste your link first, then download.")
      input.current?.focus()
      return
    }
    try {
      if (kind === "svg") save(new Blob([picture.svg], { type: "image/svg+xml" }), `${name}.svg`)
      else if (kind === "png") save(await toPng(picture), `${name}.png`)
      // The promise goes in unawaited: Safari only allows a copy that starts inside the tap.
      else await navigator.clipboard.write([new ClipboardItem({ "image/png": toPng(picture) })])
      setNote(kind === "copy" ? "Copied. Paste it into your design, document or chat." : sample ? `Downloaded. It still says "${sample}", so change the words if you want your own.` : "Downloaded. Scan it once with your phone before you print it.")
      track("links_qr_download", { template: id, format: kind, words: Boolean(words.big.trim() || words.small.trim()) })
    } catch {
      setNote(kind === "copy" ? "This browser did not allow the copy. Download the PNG instead." : "The picture could not be made in this browser. Try the SVG instead.")
    }
  }

  async function paste() {
    try {
      const got = (await navigator.clipboard.readText()).trim()
      if (got) setTyped(got.slice(0, 500))
    } catch {
      // Not allowed or not supported: the field is focused, so the phone's own paste is one press away.
    }
    input.current?.focus()
  }

  const setWord = (key: keyof Words, v: string) => setOwn({ ...(own ?? t?.words ?? NO_WORDS), [key]: v })

  return (
    <>
      <section className="lk-hero lk-hero-sub">
        <div className="lk-wrap">
          {children}
          <div className="qr-link">
            <label htmlFor="qr-url" className="sr-only">
              Your link
            </label>
            <div className="lk-claim">
              <input
                ref={input}
                id="qr-url"
                value={value}
                onChange={(e) => setTyped(e.target.value.slice(0, 500))}
                placeholder="Paste your link here"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                inputMode="url"
                aria-describedby="qr-url-note"
              />
              <button type="button" className="lk-btn" onClick={paste}>
                Paste
              </button>
            </div>
            <p id="qr-url-note" className="lk-fine">
              {value.trim() && !url ? "That is not a web address or email yet." : url ? "Your link is in every design below." : "Any web address works. It stays in your browser."}
            </p>
          </div>
        </div>
      </section>

      <section className="qr-bench" aria-label="Pick a design">
        <div className="lk-wrap qr-cols">
          {failed ? <p role="status">The designs did not load. Check your connection and reload the page.</p> : null}
          <fieldset className="qr-wall">
            <legend className="qr-label">Pick a design</legend>
            <div className="qr-grid">
              {art
                ? art.ALL.map((x) => (
                    <label key={x.id} className="qr-card">
                      <input type="radio" name="qr-design" checked={id === x.id} onChange={() => setId(x.id)} />
                      <span className="qr-shot">
                        <Thumb art={art} t={x} code={slowCode} words={slowWords} look={looks[x.id] ?? 0} />
                      </span>
                      <span className="qr-name">{x.name}</span>
                    </label>
                  ))
                : Array.from({ length: 21 }, (_, i) => (
                    <span key={i} className="qr-card" aria-hidden>
                      <span className="qr-shot" />
                    </span>
                  ))}
            </div>
          </fieldset>

          <div className="qr-panel">
            <div className="qr-stage">
              {picture ? (
                // eslint-disable-next-line @next/next/no-img-element -- an SVG drawn in this browser
                <img key={id} src={src(picture.svg)} width={picture.w} height={picture.h} alt={`${t?.name}: ${url ? `QR code for ${url}` : "example QR code"}`} />
              ) : null}
            </div>
            {t ? <p className="qr-use">{url ? t.use : "This one opens our Links page. Paste your link to make it yours."}</p> : null}

            <fieldset className="qr-seg">
              <legend className="sr-only">Words on the design</legend>
              {[true, false].map((on) => (
                <label key={String(on)}>
                  <input type="radio" name="qr-words" checked={withWords === on} onChange={() => setWithWords(on)} />
                  <span>{on ? "With words" : "Without words"}</span>
                </label>
              ))}
            </fieldset>
            {withWords ? (
              <div className="qr-words">
                <label>
                  <span>Big line</span>
                  <input value={words.big} maxLength={24} placeholder="Optional" onChange={(e) => setWord("big", e.target.value)} />
                </label>
                <label>
                  <span>Small line</span>
                  <input value={words.small} maxLength={40} placeholder="Optional" onChange={(e) => setWord("small", e.target.value)} />
                </label>
                {t?.words.more === undefined ? null : (
                  <label>
                    <span>{t.id === "social" ? "Handle" : "Details"}</span>
                    {t.id === "social" ? (
                      <input value={words.more} maxLength={40} placeholder="Optional" onChange={(e) => setWord("more", e.target.value)} />
                    ) : (
                      <textarea value={words.more} rows={3} maxLength={120} placeholder="Up to three lines" onChange={(e) => setWord("more", e.target.value)} />
                    )}
                  </label>
                )}
              </div>
            ) : null}

            {t ? (
              <fieldset className="qr-looks">
                <legend className="qr-label">Colours</legend>
                {t.looks.map((l, i) => {
                  const [a, b = a, c = b] = Object.values(l.p)
                  return (
                    <label key={l.name}>
                      <input type="radio" name="qr-look" checked={look === i} onChange={() => setLooks({ ...looks, [id]: i })} />
                      <span aria-hidden style={{ background: `conic-gradient(${a} 0 33%, ${b} 0 67%, ${c} 0)` }} />
                      {l.name}
                    </label>
                  )
                })}
              </fieldset>
            ) : null}

            <div className="qr-get">
              <button type="button" className="lk-btn" onClick={() => take("png")}>
                Download PNG
              </button>
              <button type="button" className="lk-btn lk-btn-ghost" onClick={() => take("svg")}>
                SVG for print
              </button>
              <button type="button" className="lk-btn lk-btn-ghost" onClick={() => take("copy")}>
                Copy image
              </button>
            </div>
            <p role="status" className="qr-note">
              {note || "Free, with no sign-up and no watermark."}
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
