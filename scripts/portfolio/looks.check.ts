/** Run: npx tsx scripts/portfolio/looks.check.ts */
import assert from "node:assert/strict"

import { VARIANT_IDS } from "@/components/portfolio/sections/registry"
import { themeFor, themedVariantIds } from "@/components/portfolio/themes"
import { yearsOf } from "@/components/portfolio/themes/softSignal"
import { NEW_TEMPLATE_IDS } from "@/config/newTemplates"
import { SAMPLE_RICH } from "@/app/dev/templates/sampleDocument"
import { portfolioDocumentToParsedResume } from "@/lib/parseResume"
import { buildSample } from "@/app/dev/templates/buildSample"
import { portfolioCssVars, portfolioDataAttrs } from "@/lib/design/buildDesignTokens"
import { knownGoogleFont } from "@/lib/design/googleFonts"
import { cropArea } from "@/features/studio/pictures"
import { inlinePictures, mapPictures } from "@/lib/portfolio/media"
import { portfolioDocumentSchema } from "@/lib/validations/portfolioDocument"
import { DEFAULT_TEMPLATE_ID, needsPro, recommendTemplates, templatesForDirection, STYLE_PRESET_TEMPLATE_BIAS, TEMPLATE_SPECS } from "@/lib/design/templates"

assert.deepEqual(yearsOf("Mar 2021 to now", 2026), [2021, 2026])
assert.deepEqual(yearsOf("2014 – 2017", 2026), [2014, 2017])
assert.deepEqual(yearsOf("2019", 2026), [2019, 2019])
assert.equal(yearsOf("Summer internship", 2026), null)

const ids = new Set(TEMPLATE_SPECS.map((s) => s.id))
for (const id of [DEFAULT_TEMPLATE_ID, ...NEW_TEMPLATE_IDS.map((t) => t.id), ...Object.values(STYLE_PRESET_TEMPLATE_BIAS).flat()]) assert.ok(ids.has(id), `unknown look: ${id}`)
for (const s of TEMPLATE_SPECS) {
  assert.ok(themeFor(s.id), `${s.id} has no theme`)
  for (const f of [s.fonts.display, s.fonts.body, s.fonts.mono]) assert.ok(knownGoogleFont(f), `${s.id}: ${f} has no weights listed`)
  for (const [type, v] of Object.entries({ ...s.variants, hero: s.heroSection })) {
    const t = type as keyof typeof VARIANT_IDS
    assert.ok(themedVariantIds(t, VARIANT_IDS[t], s.id).includes(v), `${s.id}: no ${type} style "${v}"`)
  }
}
// a crop keeps its shape and never leaves the picture
assert.deepEqual(cropArea(1000, 500, 1, 1, 0, 0), { x: 0, y: 0, width: 500, height: 500 })
assert.deepEqual(cropArea(1000, 500, 1, 2, 9999, 9999), { x: 750, y: 250, width: 250, height: 250 })

// every picture in a page is found and replaced, and an uploaded one may be published
const BIG = "A".repeat(4000)
const PNG = `data:image/png;base64,${BIG}`
const page = (src: string) =>
  ({ meta: { title: "A", description: "" }, sections: [
    { id: "h", type: "hero", visible: true, data: { name: "A", title: "", tagline: "", imageUrl: src } },
    { id: "p", type: "projects", visible: true, data: { items: [{ name: "P", description: "", tech: [], url: "", imageUrl: src, images: [src, src] }] } },
  ] }) as unknown as Parameters<typeof mapPictures>[0]
assert.equal(new Set(inlinePictures(page(PNG))).size, 1)
assert.deepEqual(inlinePictures(mapPictures(page(PNG), () => "https://x.test/a.png")), [])
for (const [src, ok] of [[PNG, true], ["https://x.test/a.png", true], [`data:image/svg+xml;base64,${BIG}`, false], [`data:text/html;base64,${BIG}`, false]] as const)
  assert.equal(portfolioDocumentSchema.safeParse(page(src)).success, ok, src.slice(0, 30))

// Pro looks: locked below Pro, and never given to someone who did not pick them
{
  const pro = TEMPLATE_SPECS.filter((s) => s.pro)
  assert.equal(pro.length, 3)
  for (const s of pro) assert.deepEqual([needsPro(s.id, "free"), needsPro(s.id, "starter"), needsPro(s.id, "pro")], [true, true, false])
  assert.ok(!needsPro(DEFAULT_TEMPLATE_ID, "free") && !needsPro(undefined, "free") && !needsPro("retired-look", "free"))
  const resume = portfolioDocumentToParsedResume(SAMPLE_RICH, "general")
  const given = [...recommendTemplates(resume, { profession: "musician" }, 99).map((r) => r.template), ...TEMPLATE_SPECS.flatMap((s) => templatesForDirection(s.direction))]
  assert.ok(given.length && given.every((t) => !t.pro))
}

console.log("all looks checks passed")

// studio sliders: untouched looks carry no overrides, touched ones do, and bad stored values are ignored
{
  const cfg = JSON.parse(JSON.stringify(buildSample(DEFAULT_TEMPLATE_ID, "dense", 0)!.designConfig))
  assert.equal(portfolioCssVars(cfg)["--pf-headline"], undefined)
  assert.ok(!("data-pf-corners" in portfolioDataAttrs(cfg)))
  cfg.tokens.typography.headlineScale = 1.2
  cfg.tokens.effects.corners = 0
  assert.equal(portfolioCssVars(cfg)["--pf-headline"], "1.2")
  assert.equal(portfolioCssVars(cfg)["--de-radius"], "0px")
  assert.ok("data-pf-corners" in portfolioDataAttrs(cfg))
  cfg.tokens.typography.headlineScale = "1;}body{display:none"
  assert.equal(portfolioCssVars(cfg)["--pf-headline"], undefined)
}
