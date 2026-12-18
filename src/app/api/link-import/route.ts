import { allowRate, apiError, clientIpFromHeaders, hashIp } from "@/lib/api/guard"
import { linktreeUser, parseLinktree } from "@/features/links/importLinktree"

export const runtime = "nodejs"

/**
 * GET ?from=<Linktree URL or username>: that public Linktree page as a draft Links page, for the import tool.
 * Only linktr.ee is ever fetched (the username is checked, the host is fixed), so this cannot be pointed at
 * another server. Open to visitors, so it is throttled per IP.
 */
export async function GET(request: Request) {
  const user = linktreeUser(new URL(request.url).searchParams.get("from") ?? "")
  if (!user) return apiError("invalid_username", 400, { message: "Paste a Linktree link, like linktr.ee/yourname." })
  if (!(await allowRate(`ip:${hashIp(clientIpFromHeaders(request.headers))}`, "link_import", 20, "10 minutes")))
    return apiError("rate_limited", 429, { message: "Too many imports in a row. Try again in a few minutes." })
  let html: string
  try {
    const res = await fetch(`https://linktr.ee/${encodeURIComponent(user)}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; DossierLinksImport/1.0)", Accept: "text/html" },
      signal: AbortSignal.timeout(8000),
    })
    // A redirect off linktr.ee is not followed into the parser.
    if (new URL(res.url).hostname !== "linktr.ee") return apiError("not_found", 404, { message: "That Linktree page was not found." })
    if (res.status === 404) return apiError("not_found", 404, { message: "That Linktree page was not found. Check the name." })
    if (!res.ok) return apiError("upstream", 502, { message: "Linktree did not answer. Try again in a minute." })
    html = (await res.text()).slice(0, 3_000_000)
  } catch {
    return apiError("upstream", 502, { message: "Linktree did not answer. Try again in a minute." })
  }
  const page = parseLinktree(html)
  if (!page) return apiError("empty", 422, { message: "That page is private or has no links we can read." })
  return Response.json({ page, from: `linktr.ee/${user}` }, { headers: { "Cache-Control": "public, max-age=600" } })
}
