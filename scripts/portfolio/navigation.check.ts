/** Run: npx tsx scripts/portfolio/navigation.check.ts */
import assert from "node:assert/strict"

import { buildSample } from "@/app/dev/templates/buildSample"
import { TEMPLATE_SPECS } from "@/lib/design/templates"
import { renderStaticPortfolioHtml } from "@/lib/export/buildPortfolioExportZip"

const ids = (html: string) => Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]!)
const targets = (html: string) => Array.from(html.matchAll(/\shref="#([^"]+)"/g), (m) => m[1]!)

async function main() {
  // "retired-look" stands for a site saved with a look that is no longer listed
  for (const look of [...TEMPLATE_SPECS.map((s) => s.id), "retired-look"]) {
    const { document, designConfig } = structuredClone(buildSample(look === "retired-look" ? TEMPLATE_SPECS[0]!.id : look, "dense", 0)!)
    if (look === "retired-look") designConfig.meta.templateId = look
    // a second projects section, and the sections heroes like to link to hidden
    const projects = document.sections.find((s) => s.type === "projects")!
    document.sections.push({ ...structuredClone(projects), id: "second" })
    const hidden = document.sections.filter((s) => s.type === "experience" || s.type === "highlights" || s === projects).map((s) => s.id)

    for (const hiddenSectionIds of [[], hidden]) {
      const html = await renderStaticPortfolioHtml({ document, designConfig, hiddenSectionIds })
      const found = ids(html)
      for (const t of targets(html)) assert.equal(found.filter((x) => x === t).length, 1, `${look}: a link points at #${t}, which must be on the page once`)
      assert.equal(html.match(/<details class="th-drawer"/g)?.length, 1, `${look}: one phone menu`)
      if (!hiddenSectionIds.length) assert.ok(/>Work 2</.test(html.replace(/<!-- -->/g, "")), `${look}: two sections of one type need two names`)
      // the script travels as text: it must still be a whole function
      new Function(`return ${html.match(/<script>\((function[\s\S]+)\)\(document\.getElementById/)![1]}`)()
    }
  }
  console.log("all navigation checks passed")
}
void main()
