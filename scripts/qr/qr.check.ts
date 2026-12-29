/**
 * Every QR design, in every colour, with and without words, for a short and a long address.
 *   npx jiti scripts/qr/qr.check.ts            pure checks
 *   npx jiti scripts/qr/qr.check.ts --scan     also scans each one with macOS's own QR reader, at two sizes
 */
import assert from "node:assert/strict"
import { execFile, execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"

import { encode } from "../../src/features/qr/code"
import { line } from "../../src/features/qr/letters"
import { ALL, render, TEMPLATES } from "../../src/features/qr/templates"

const URLS = ["https://dossier-cv.com/@sam", "https://example.com/a/rather/long/address/that-people-do-paste?utm_source=instagram&utm_medium=bio&utm_campaign=winter-sale-2027"]
const WORDS = { own: null, none: { big: "", small: "" }, long: { big: "Follow the whole journey", small: "Everything I make, in one place @samokafor", more: "+91 98765 43210\nhello@averylongdomainname.com\nBengaluru, India" } }

assert(TEMPLATES.length === 20)
assert.equal(new Set(ALL.map((t) => t.id)).size, ALL.length)
// Typed words never become markup, in outlines or in the fallback for other scripts.
const nasty = line(`नमस्ते <script>"&'`, 0, 0, { size: 10, fill: "#000" })
assert(nasty.includes("<text") && !nasty.includes("<script"))
assert(!line("<b>hi</b>", 0, 0, { size: 10, fill: "#000", voice: "grot" }).includes("<b>"))

const jobs: { name: string; url: string; svg: string }[] = []
for (const [u, url] of URLS.entries()) {
  const code = encode(url)
  for (const t of ALL) for (const l of t.looks.keys()) for (const [k, w] of Object.entries(WORDS)) {
    const { svg } = render(t, code, w ?? t.words, l)
    assert(!/NaN|undefined|Infinity/.test(svg), `${t.id} ${l} ${k} has a bad number or colour`)
    jobs.push({ name: `${t.id}-${l}-${k}-${u}`, url, svg })
  }
}
console.log(`qr designs: ok (${jobs.length})`)

if (process.argv.includes("--scan")) void scan()
async function scan() {
  const { default: sharp } = await import("sharp")
  const dir = mkdtempSync(join(tmpdir(), "qr-"))
  try {
    const list: string[] = []
    // 340 px wide is about a phone camera's view of a sticker from arm's length; a long address needs a closer look.
    for (const size of [1200, 340]) {
      await Promise.all(jobs.map(async (j) => {
        const px = size === 340 && j.url === URLS[1] ? 560 : size
        const file = join(dir, `${j.name}-${size}.png`)
        // On mid grey, so a design cut to a shape cannot lean on a white page around it.
        await sharp(Buffer.from(j.svg)).resize({ width: px }).flatten({ background: "#8a8a8a" }).png().toFile(file)
        list.push(`${file}\t${j.url}`)
      }))
    }
    writeFileSync(join(dir, "scan.swift"), `import CoreImage
import Foundation
let d = CIDetector(ofType: CIDetectorTypeQRCode, context: nil, options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!
for l in try String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8).split(separator: "\\n") {
  let p = l.split(separator: "\\t")
  let found = d.features(in: CIImage(contentsOf: URL(fileURLWithPath: String(p[0])))!).compactMap { ($0 as? CIQRCodeFeature)?.messageString }
  if !found.contains(String(p[1])) { print(p[0].split(separator: "/").last!) }
}`)
    const bin = join(dir, "scan")
    execFileSync("swiftc", ["-O", join(dir, "scan.swift"), "-o", bin])
    const parts = await Promise.all([0, 1, 2, 3].map(async (n) => {
      const file = join(dir, `list-${n}.txt`)
      writeFileSync(file, list.filter((_, i) => i % 4 === n).join("\n"))
      return (await promisify(execFile)(bin, [file])).stdout
    }))
    const missed = parts.join("").trim()
    assert.equal(missed, "", `did not scan:\n${missed}`)
    console.log(`scanned: all ${list.length}`)
  } finally {
    rmSync(dir, { recursive: true })
  }
}
