/** Run: npx tsx scripts/portfolio/looks.check.ts */
import assert from "node:assert/strict"

import { VARIANT_IDS } from "@/components/portfolio/sections/registry"
import { themeFor, themedVariantIds } from "@/components/portfolio/themes"
import { yearsOf } from "@/components/portfolio/themes/softSignal"
import { NEW_TEMPLATE_IDS } from "@/config/newTemplates"
import { knownGoogleFont } from "@/lib/design/googleFonts"
import { DEFAULT_TEMPLATE_ID, STYLE_PRESET_TEMPLATE_BIAS, TEMPLATE_SPECS } from "@/lib/design/templates"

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
console.log("all looks checks passed")
