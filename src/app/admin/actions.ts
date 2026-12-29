"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { after } from "next/server"
import { z } from "zod"

import { requireAdminAction } from "@/lib/admin/auth"
import { sendEmail } from "@/lib/email/brevo"
import { FOUNDER_SENDER, notifyPlanChanged, runNewsEmails, unsubscribeUrl } from "@/lib/email/events"
import { founderNoteEmail, lifecycleEmail, purchaseEmail, welcomeEmail } from "@/lib/email/templates"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import type { Json } from "@/types/database"

export type ActionState = { ok: boolean; message: string; nonce: number } | null

const fail = (message: string): ActionState => ({ ok: false, message, nonce: Date.now() })
const done = (message: string): ActionState => ({ ok: true, message, nonce: Date.now() })

const uuid = z.string().uuid()

/** Every admin change is written to the audit trail with who did it, to whom, and what changed. */
async function audit(admin: Awaited<ReturnType<typeof requireAdminAction>>["admin"], adminId: string, action: string, target: string | null, details: Json) {
  await admin.from("admin_audit").insert({ admin_id: adminId, action, target_user: target, details })
}

const planSchema = z.object({
  userId: uuid,
  plan: z.enum(["free", "starter", "pro"]),
  expires: z.string().trim().optional(),
  note: z.string().trim().max(300).optional(),
  notify: z.boolean(),
})

export async function setPlanAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user, admin } = await requireAdminAction()

  const parsed = planSchema.safeParse({
    userId: formData.get("userId"),
    plan: formData.get("plan"),
    expires: String(formData.get("expires") ?? ""),
    note: String(formData.get("note") ?? ""),
    notify: formData.get("notify") === "on",
  })
  if (!parsed.success) return fail("Check the plan and the date.")
  const { userId, plan, note, notify } = parsed.data

  let expiresAt: string | null = null
  if (plan !== "free" && parsed.data.expires) {
    const d = new Date(`${parsed.data.expires}T23:59:59Z`)
    if (Number.isNaN(d.getTime())) return fail("That date is not valid.")
    if (d.getTime() < Date.now()) return fail("The expiry date is in the past.")
    expiresAt = d.toISOString()
  }

  const { data: before } = await admin.from("users").select("plan, plan_expires_at").eq("id", userId).maybeSingle()
  if (!before) return fail("User not found.")

  const { error } = await admin.from("users").update({ plan, plan_expires_at: expiresAt }).eq("id", userId)
  if (error) return fail("The update failed. Try again.")

  await audit(admin, user.id, "set_plan", userId, { from: before.plan, to: plan, expires_from: before.plan_expires_at, expires_to: expiresAt, note: note || null, notified: notify })
  if (notify) after(() => notifyPlanChanged(userId, plan, expiresAt))

  revalidatePath(`/admin/users/${userId}`)
  revalidatePath("/admin/users")
  return done(`Plan set to ${plan}${expiresAt ? ` until ${expiresAt.slice(0, 10)}` : ""}.`)
}

const creditSchema = z.object({
  userId: uuid,
  delta: z.coerce.number().int().min(-1000).max(1000).refine((n) => n !== 0, "zero"),
  note: z.string().trim().min(3).max(300),
})

export async function adjustCreditsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user, admin } = await requireAdminAction()

  const parsed = creditSchema.safeParse({ userId: formData.get("userId"), delta: formData.get("delta"), note: formData.get("note") })
  if (!parsed.success) return fail("Enter a whole number other than 0 (up to 1000) and a short reason.")
  const { userId, delta, note } = parsed.data

  const [{ data: exists }, { data: bal }] = await Promise.all([
    admin.from("users").select("id").eq("id", userId).maybeSingle(),
    admin.from("credit_balances").select("balance").eq("user_id", userId).maybeSingle(),
  ])
  if (!exists) return fail("User not found.")
  const balance = bal?.balance ?? 0
  if (balance + delta < 0) return fail(`This would take the balance below zero. It is ${balance} now.`)

  const { error } = await admin.from("credit_ledger").insert({ user_id: userId, delta, reason: "admin_adjustment" })
  if (error) return fail("The update failed. Try again.")

  await audit(admin, user.id, "adjust_credits", userId, { delta, note, balance_before: balance, balance_after: balance + delta })
  revalidatePath(`/admin/users/${userId}`)
  return done(`Balance is now ${balance + delta}.`)
}

export async function setMessageStatusAction(formData: FormData): Promise<void> {
  const { user, admin } = await requireAdminAction()
  const id = uuid.safeParse(formData.get("id"))
  const status = z.enum(["new", "handled"]).safeParse(formData.get("status"))
  if (!id.success || !status.success) return
  await admin.from("contact_messages").update({ status: status.data }).eq("id", id.data)
  await audit(admin, user.id, "message_status", null, { id: id.data, status: status.data })
  revalidatePath("/admin/messages")
  revalidatePath("/admin")
}

/** Sends one copy of every app email to the signed-in admin, so each template can be checked in a real inbox. */
export async function sendTestEmailsAction(): Promise<ActionState> {
  const { user, admin } = await requireAdminAction()
  if (!user.email) return fail("Your admin account has no email address.")
  const { data: me } = await admin.from("users").select("email_token").eq("id", user.id).maybeSingle()
  const unsubscribe = unsubscribeUrl(user.id, me?.email_token ?? "00000000-0000-0000-0000-000000000000")
  const week = new Date(Date.now() + 4 * 86_400_000).toISOString()
  const mails = [
    welcomeEmail("Test"),
    purchaseEmail({ product: "pro_year", expiresAt: week }),
    ...["life:activate", "life:resume_to_site", "life:published", "life:invite", "views:test", "life:winback", "renew:test", "expired:test"].map((kind) =>
      lifecycleEmail({ kind, name: "Test", views: 12, expiresAt: week, unsubscribe })
    ),
  ]
  const to = user.email
  const results = await Promise.all(mails.map((m) => (m ? sendEmail({ to, ...m, subject: `[TEST] ${m.subject}`, tags: ["test"], unsubscribe }) : null)))
  const ok = results.filter((r) => r?.ok).length
  await audit(admin, user.id, "send_test_emails", null, { count: ok })
  return ok === mails.length ? done(`${ok} test emails sent to ${to}.`) : fail(`${ok} of ${mails.length} sent. Check the Brevo key and sender.`)
}

/** Sends the founder note to the admin only, exactly as members get it (same subject, sender and headers). */
export async function sendNewsTestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user, admin } = await requireAdminAction()
  if (!user.email) return fail("Your admin account has no email address.")
  const has = z.enum(["site", "resume", "nothing"]).catch("nothing").parse(formData.get("has"))
  const { data: me } = await admin.from("users").select("email_token, full_name").eq("id", user.id).maybeSingle()
  const unsubscribe = unsubscribeUrl(user.id, me?.email_token ?? "00000000-0000-0000-0000-000000000000")
  const mail = founderNoteEmail({ name: me?.full_name?.trim().split(" ")[0], joinedAt: new Date().toISOString(), has, unsubscribe })
  const res = await sendEmail({ to: user.email, ...mail, tags: ["test"], unsubscribe, ...FOUNDER_SENDER })
  return res.ok ? done(`Sent to ${user.email}. Check that it lands in the inbox, not spam.`) : fail(`Not sent: ${res.error.replace(/_/g, " ")}.`)
}

/** Sends the announcement to the next 20 members. The daily job then carries on with the rest. */
export async function sendNewsAction(): Promise<ActionState> {
  const { user, admin } = await requireAdminAction()
  try {
    const { sent, left } = await runNewsEmails()
    await audit(admin, user.id, "send_news", null, { sent, left })
    revalidatePath("/admin/emails")
    if (!sent) return fail("Nothing was sent. Check the Brevo key, or everyone already has it.")
    return done(`Sent to ${sent}. ${left ? `${left} left: the daily job sends 20 a day.` : "Everyone has it now."}`)
  } catch {
    return fail("The member list could not be read, so nothing was sent. Try again.")
  }
}

/** Marks an account as test data (hidden from the console's numbers) or back as real. */
export async function setTestAction(formData: FormData): Promise<void> {
  const { user, admin } = await requireAdminAction()
  const id = uuid.safeParse(formData.get("userId"))
  if (!id.success) return
  const isTest = formData.get("isTest") === "1"
  await admin.from("users").update({ is_test: isTest }).eq("id", id.data)
  await audit(admin, user.id, "set_test", id.data, { is_test: isTest })
  revalidatePath(`/admin/users/${id.data}`)
  revalidatePath("/admin/users")
  revalidatePath("/admin")
}

export async function adminSignOutAction(): Promise<void> {
  const supabase = await createServerSupabaseClient()
  await supabase.auth.signOut()
  redirect("/admin/login")
}

/** Puts someone's words on the home page, or keeps them private. Without their permission the update matches no row. */
export async function setFeedbackStatusAction(formData: FormData): Promise<void> {
  const { user, admin } = await requireAdminAction()
  const id = uuid.safeParse(formData.get("id"))
  const status = z.enum(["approved", "rejected"]).safeParse(formData.get("status"))
  if (!id.success || !status.success) return
  let query = admin.from("feedback").update({ status: status.data }).eq("id", id.data)
  if (status.data === "approved") query = query.eq("can_show", true)
  const { data } = await query.select("user_id").maybeSingle()
  if (!data) return
  await audit(admin, user.id, "feedback_status", data.user_id, { status: status.data })
  revalidatePath("/admin/feedback")
  revalidatePath("/")
}

const galleryStatus = z.enum(["approved", "rejected", "pending"])

/** Gallery review: approve (shown on /portfolio-examples), reject, or send back to the queue. */
export async function setGalleryStatusAction(formData: FormData): Promise<void> {
  const { user, admin } = await requireAdminAction()
  const id = uuid.safeParse(formData.get("siteId"))
  const status = galleryStatus.safeParse(formData.get("status"))
  if (!id.success || !status.success) return
  const { data } = await admin.from("published_portfolios").update({ gallery_status: status.data }).eq("id", id.data).not("gallery_status", "is", null).select("user_id, slug").maybeSingle()
  if (!data) return
  await audit(admin, user.id, "gallery_status", data.user_id, { slug: data.slug, status: status.data })
  revalidatePath("/admin/gallery")
  revalidatePath("/portfolio-examples")
}
