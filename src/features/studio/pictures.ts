import { usePortfolioStore } from "@/store/usePortfolioStore"
import { inlinePictures, isImageSrc } from "@/lib/portfolio/media"

/** Longest side, and size on the page: sharp on a large screen without slowing the site. */
const MAX_SIDE = 1600
const TARGET_CHARS = 220_000
/** Room for pictures held in the browser until they are stored online. Work is saved there twice, in about 5 MB. */
const INLINE_ROOM = 1_600_000

export type Crop = { x: number; y: number; width: number; height: number }

/** The largest area of `ratio` (null keeps the picture's own) at `zoom`, centred as close to cx, cy as the edges allow. */
export function cropArea(width: number, height: number, ratio: number | null, zoom: number, cx: number, cy: number): Crop {
  const r = ratio ?? width / height
  const w = Math.min(width, height * r) / zoom
  const h = w / r
  const keep = (c: number, size: number, max: number) => Math.min(Math.max(c - size / 2, 0), max - size)
  return { x: keep(cx, w, width), y: keep(cy, h, height), width: w, height: h }
}

function draw(source: CanvasImageSource, area: Crop): string {
  const canvas = document.createElement("canvas")
  let scale = Math.min(1, MAX_SIDE / Math.max(area.width, area.height))
  let out = ""
  for (let quality = 0.84; ; quality -= 0.12, scale *= 0.85) {
    canvas.width = Math.max(1, Math.round(area.width * scale))
    canvas.height = Math.max(1, Math.round(area.height * scale))
    const g = canvas.getContext("2d")!
    g.imageSmoothingQuality = "high"
    g.drawImage(source, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height)
    out = canvas.toDataURL("image/webp", quality)
    if (!out.startsWith("data:image/webp")) {
      // Safari cannot write WebP. JPEG has no transparency, so clear areas turn white instead of black.
      g.globalCompositeOperation = "destination-over"
      g.fillStyle = "#fff"
      g.fillRect(0, 0, canvas.width, canvas.height)
      out = canvas.toDataURL("image/jpeg", quality)
    }
    if (out.length <= TARGET_CHARS || quality < 0.5) return out
  }
}

/** Stores the picture online for signed-in people; otherwise it stays in the page until it is published. */
async function keep(picture: string): Promise<string> {
  const res = await fetch("/api/pictures", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ picture }) }).catch(() => null)
  const url = res?.ok ? ((await res.json().catch(() => null)) as { url?: string } | null)?.url : null
  if (isImageSrc(url)) return url
  const doc = usePortfolioStore.getState().document
  const used = doc ? inlinePictures(doc).reduce((n, s) => n + s.length, 0) : 0
  if (used + picture.length > INLINE_ROOM) throw new Error("There is no room for more pictures in this browser. Sign in and they are stored online, or paste a link.")
  return picture
}

export async function pictureFromFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error(`${file.name} could not be opened. Use a JPG, PNG or WebP picture.`)
  const picture = draw(bitmap, { x: 0, y: 0, width: bitmap.width, height: bitmap.height })
  bitmap.close()
  return keep(picture)
}

/** Throws when the picture's own site does not let other pages read it (the canvas is then locked). */
export async function pictureFromCrop(image: HTMLImageElement, area: Crop): Promise<string> {
  return keep(draw(image, area))
}
