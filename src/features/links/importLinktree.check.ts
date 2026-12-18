// Self-check for the Linktree import: run with `npx tsx src/features/links/importLinktree.check.ts`.
import assert from "node:assert/strict"
import { linktreeUser, parseLinktree } from "./importLinktree"

assert.equal(linktreeUser("https://linktr.ee/mira.sol?utm=1"), "mira.sol")
assert.equal(linktreeUser("linktr.ee/mira"), "mira")
assert.equal(linktreeUser("@mira"), "mira")
assert.equal(linktreeUser("https://evil.com/mira"), null)
assert.equal(linktreeUser("linktr.ee/mira/../x"), "mira")
assert.equal(linktreeUser(""), null)

const data = {
  props: {
    pageProps: {
      pageTitle: "@Mira Sol",
      description: "Illustrator.",
      customAvatar: "https://ugc.production.linktr.ee/a.png",
      links: [
        { title: "Shop", url: "https://example.com/shop", type: "CLASSIC" },
        { title: "Section", url: "", type: "HEADER" },
        { title: "Secret", url: "https://example.com/s", type: "CLASSIC", locked: true },
        { title: "Bad", url: "javascript:alert(1)", type: "CLASSIC" },
        { title: "Shop again", url: "https://example.com/shop", type: "CLASSIC" },
      ],
      socialLinks: [{ type: "INSTAGRAM", url: "https://instagram.com/mira" }],
    },
  },
}
const page = parseLinktree(`<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script>`)!
assert.equal(page.name, "Mira Sol")
assert.equal(page.bio, "Illustrator.")
assert.equal(page.photo, true)
assert.deepEqual(page.links.map((l) => [l.title, l.icon]), [["Shop", false], ["Instagram", true]])
assert.equal(parseLinktree("<html></html>"), null)
assert.equal(parseLinktree(`<script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"hasPagePassword":true}}}</script>`), null)
console.log("linktree import: ok")
