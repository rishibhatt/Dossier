"use client"

import { useEffect, useState } from "react"
import QRCode from "qrcode"

import { normalizeUrl } from "@/features/tools/linkPage"

const COLOURS = [
  { id: "ink", label: "Black", dark: "#160c10" },
  { id: "red", label: "Red", dark: "#c61f36" },
  { id: "cobalt", label: "Blue", dark: "#2148d9" },
] as const

/**
 * A QR code for any link, made in this browser with `qrcode`: nothing is sent anywhere and nothing expires,
 * because the code holds the address itself rather than a redirect through us.
 */
export function QrMaker() {
  const [text, setText] = useState("")
  const [colour, setColour] = useState<(typeof COLOURS)[number]["id"]>("ink")
  const [svg, setSvg] = useState("")
  const url = normalizeUrl(text.trim()) ?? ""
  const dark = COLOURS.find((c) => c.id === colour)!.dark
  const opts = { margin: 2, errorCorrectionLevel: "M" as const, color: { dark, light: "#ffffff" } }

  useEffect(() => {
    let live = true
    QRCode.toString(url || "https://dossier-cv.com/links", { ...opts, type: "svg" }).then((s) => live && setSvg(s))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- opts is derived from url and colour
  }, [url, colour])

  const name = `qr-${(url.replace(/^(https?:\/\/|mailto:)/, "").replace(/[^a-z0-9]+/gi, "-").slice(0, 40) || "link").toLowerCase()}`
  function save(href: string, ext: string) {
    const a = document.createElement("a")
    a.href = href
    a.download = `${name}.${ext}`
    a.click()
  }
  async function png() {
    save(await QRCode.toDataURL(url, { ...opts, width: 1200 }), "png")
  }
  function svgFile() {
    const href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    save(href, "svg")
    setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  return (
    <div className="lk-qr">
      <div className="grid content-start gap-5">
        <div className="grid gap-2">
          <label htmlFor="lk-qr-url" className="font-semibold">
            Your link
          </label>
          <div className="lk-claim">
            <input
              id="lk-qr-url"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 500))}
              placeholder="dossier-cv.com/@yourname"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              inputMode="url"
            />
          </div>
          {text.trim() && !url ? <p className="lk-import-error">That is not a web address or email yet.</p> : null}
        </div>
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">Colour</legend>
          <div className="lk-qr-colours">
            {COLOURS.map((c) => (
              <label key={c.id} className="lk-qr-colour" style={{ "--c": c.dark } as React.CSSProperties}>
                <input type="radio" name="lk-qr-colour" checked={colour === c.id} onChange={() => setColour(c.id)} />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="lk-btn" disabled={!url} onClick={png}>
            Download PNG
          </button>
          <button type="button" className="lk-btn lk-btn-ghost" disabled={!url} onClick={svgFile}>
            Download SVG
          </button>
        </div>
        <p className="lk-fine">The code holds your address itself, so it never expires and works without us. Test it with your phone camera before you print.</p>
      </div>
      {/* Keyed by the address and colour, so each new code plays the settle-in once. */}
      <div key={`${url}-${colour}`} className="lk-qr-code" data-empty={!url || undefined} aria-label={url ? `QR code for ${url}` : "Example QR code"} role="img" dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  )
}
