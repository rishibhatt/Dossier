import Link from "next/link"

import { BarList, linkClass, num, PageHead, Panel, pct, Segmented, Stat, StatRow } from "@/components/admin/Charts"
import { requireAdmin } from "@/lib/admin/auth"
import { emailLabel, getEmailLog } from "@/lib/admin/data"
import { ago } from "@/lib/admin/format"
import { getEmailHealth } from "@/lib/email/brevo"
import { getNewsAudience } from "@/lib/email/events"
import { founderNoteEmail } from "@/lib/email/templates"

import { CampaignForms, TestCopiesForm } from "./SendForms"

export const dynamic = "force-dynamic"

const VERSIONS = [
  { has: "nothing", label: "No portfolio yet" },
  { has: "resume", label: "Has a resume" },
  { has: "site", label: "Site is live" },
] as const
const PER_RUN = 20

export default async function AdminEmails({ searchParams }: { searchParams: Promise<{ version?: string }> }) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const { has } = VERSIONS.find((v) => v.has === sp.version) ?? VERSIONS[0]
  const [audience, health, log] = await Promise.all([getNewsAudience(admin).catch(() => null), getEmailHealth(), getEmailLog(admin)])
  const mail = founderNoteEmail({ name: "Asha", joinedAt: new Date().toISOString(), has, unsubscribe: "#" })
  const bounced = health ? health.hardBounces + health.blocked : 0

  return (
    <div className="grid gap-6">
      <PageHead title="Emails">What members get from us, whether it arrives, and the announcement waiting to go out.</PageHead>

      {health ? (
        <StatRow label="Delivery, last 30 days">
          <Stat label="Delivered" value={pct(health.delivered, health.requests)} note={`${num(health.delivered)} of ${num(health.requests)} in 30 days`} />
          <Stat label="Opened" value={pct(health.uniqueOpens, health.delivered)} note={`${num(health.uniqueClicks)} clicked a link`} />
          <Stat label="Bounced or blocked" value={bounced} note={health.requests && bounced / health.requests > 0.02 ? "Over 2%: hurts delivery" : "Under 2% is healthy"} />
          <Stat label="Marked as spam" value={health.spamReports} note={health.spamReports ? "Stop and check who gets mail" : "None"} />
        </StatRow>
      ) : (
        <p role="alert" className="rounded-[var(--site-radius)] bg-[#ffd84a] px-4 py-3 text-sm text-[#0b0b0c] sm:px-5">
          Brevo did not answer, so delivery numbers are missing. If BREVO_API_KEY is not set on Netlify, no email is being sent at all.
        </p>
      )}

      <Panel title="New templates, a note from the founder" aside={audience?.sent ? `Sent to ${num(audience.sent)}` : "Not started"}>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <Segmented label="Version to preview" items={VERSIONS.map((v) => ({ href: v.has === "nothing" ? "/admin/emails" : `/admin/emails?version=${v.has}`, label: v.label, active: v.has === has }))} />
            <p className="mt-4 text-sm">
              <span className="text-[var(--site-ink-2)]">Subject: </span>
              {mail.subject}
            </p>
            <iframe title="Email preview" srcDoc={mail.html} sandbox="allow-same-origin" className="mt-3 h-[46rem] w-full rounded-xl border border-[var(--site-rule)] bg-white" />
          </div>
          <div className="grid gap-5 lg:sticky lg:top-8">
            {audience ? (
              <>
                <dl className="grid gap-2 text-sm">
                  {[
                    ["Can get it now", audience.due.length],
                    ["Waiting, mailed in the last few days", audience.waiting],
                    ["Already have it", audience.sent],
                    ["Skipped, email not confirmed", audience.unconfirmed],
                    ["Skipped, turned emails off", audience.optedOut],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-[var(--site-ink-2)]">{label}</dt>
                      <dd className="sp-no font-semibold">{num(Number(value))}</dd>
                    </div>
                  ))}
                </dl>
                <CampaignForms has={has} next={Math.min(PER_RUN, audience.due.length)} />
                <p className="text-sm text-[var(--site-ink-2)]">Each person gets the version that fits them. After your first send, the daily job continues with {PER_RUN} a day.</p>
              </>
            ) : (
              <p role="alert" className="text-sm text-[var(--site-danger)]">The member list could not be read. Reload to try again.</p>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Sent in the last 30 days" aside={`${num(log.total)} in total`}>
          <BarList label="Emails by kind" data={log.byKind} empty="No emails in 30 days. The daily job may not be running: check CRON_SECRET on Netlify." />
          <div className="mt-5">
            <TestCopiesForm />
          </div>
        </Panel>
        <Panel title="Latest emails">
          {log.latest.length ? (
            <ul className="-my-2 divide-y divide-[var(--site-rule)] text-sm">
              {log.latest.map((m) => (
                <li key={m.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <Link href={`/admin/users/${m.user_id}`} className={`block truncate ${linkClass}`}>
                      {m.email ?? m.user_id}
                    </Link>
                    <span className="text-[var(--site-ink-2)]">{emailLabel(m.kind)}</span>
                  </span>
                  <span className="shrink-0 text-[var(--site-ink-2)]">{ago(m.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--site-ink-2)]">Nothing sent yet.</p>
          )}
        </Panel>
      </div>
    </div>
  )
}
