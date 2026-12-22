import "server-only"

/**
 * Sends one transactional email through Brevo's API. Never throws: a failed email must not break sign in,
 * publishing or a contact form. Env: BREVO_API_KEY, BREVO_SENDER_EMAIL (a verified sender), BREVO_SENDER_NAME.
 */
export type SendInput = {
  to: string
  toName?: string
  /** Name shown in the inbox. Defaults to BREVO_SENDER_NAME. */
  fromName?: string
  subject: string
  html: string
  text: string
  replyTo?: { email: string; name?: string }
  /** Shows up in Brevo's logs so you can filter by kind. */
  tags?: string[]
  /** One-click unsubscribe URL (sets List-Unsubscribe, which Gmail and Yahoo require for bulk mail). */
  unsubscribe?: string
}

export type SendResult = { ok: true } | { ok: false; error: string }

const ENDPOINT = "https://api.brevo.com/v3/smtp/email"

export function emailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL)
}

async function attempt(body: string, apiKey: string): Promise<{ status: number; text: string } | { error: string }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body,
      signal: controller.signal,
    })
    return { status: res.status, text: await res.text().catch(() => "") }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "network error" }
  } finally {
    clearTimeout(timer)
  }
}

export type EmailHealth = { requests: number; delivered: number; uniqueOpens: number; uniqueClicks: number; hardBounces: number; softBounces: number; blocked: number; spamReports: number }

/** Brevo's own totals for the last 30 days. Null when Brevo is not set up or does not answer. */
export async function getEmailHealth(): Promise<EmailHealth | null> {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) return null
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/statistics/aggregatedReport?days=30", { headers: { "api-key": apiKey, accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(4000) })
    if (!res.ok) return null
    const d = (await res.json()) as Partial<EmailHealth>
    return { requests: d.requests ?? 0, delivered: d.delivered ?? 0, uniqueOpens: d.uniqueOpens ?? 0, uniqueClicks: d.uniqueClicks ?? 0, hardBounces: d.hardBounces ?? 0, softBounces: d.softBounces ?? 0, blocked: d.blocked ?? 0, spamReports: d.spamReports ?? 0 }
  } catch {
    return null
  }
}

export async function sendEmail(input: SendInput): Promise<SendResult> {
  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.BREVO_SENDER_EMAIL
  if (!apiKey || !senderEmail) return { ok: false, error: "brevo_not_configured" }

  const body = JSON.stringify({
    sender: { email: senderEmail, name: input.fromName || process.env.BREVO_SENDER_NAME || "Dossier" },
    to: [{ email: input.to, ...(input.toName ? { name: input.toName } : {}) }],
    subject: input.subject,
    htmlContent: input.html,
    textContent: input.text,
    ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    ...(input.tags?.length ? { tags: input.tags } : {}),
    ...(input.unsubscribe ? { headers: { "List-Unsubscribe": `<${input.unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
  })

  let out = await attempt(body, apiKey)
  // One retry for a network failure or a 5xx. A 4xx (bad key, unverified sender) will not improve.
  if ("error" in out || out.status >= 500) out = await attempt(body, apiKey)

  if ("error" in out) {
    console.error("[email] send failed:", out.error)
    return { ok: false, error: out.error }
  }
  if (out.status >= 200 && out.status < 300) return { ok: true }
  console.error(`[email] Brevo ${out.status}:`, out.text.slice(0, 300))
  return { ok: false, error: `brevo_${out.status}` }
}
