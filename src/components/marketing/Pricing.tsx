import { Check, Minus, ShieldCheck } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { PlanPrice } from "@/features/billing/PlanPrice"
import { PricingCta } from "@/features/billing/PricingCta"
import { INTERNATIONAL, PLAN_CARDS } from "@/lib/billing/pricing"
import { cn } from "@/lib/utils"

const COMPARE: { row: string; free: string | boolean; starter: string | boolean; pro: string | boolean; soon?: boolean }[] = [
  { row: "Published portfolios", free: "1", starter: "1", pro: "5" },
  { row: "Public Dossier link", free: true, starter: true, pro: true },
  { row: "Edit every line", free: true, starter: true, pro: true },
  { row: "Design shuffles", free: "3 a day", starter: "Unlimited", pro: "Unlimited" },
  { row: "\"Made with Dossier\" badge", free: "Shown", starter: "Removed", pro: "Removed" },
  { row: "Download the site as a ZIP", free: false, starter: true, pro: true },
  { row: "Your own domain", free: false, starter: false, pro: true, soon: true },
  { row: "Visit counts", free: "Weekly total", starter: "Weekly total", pro: "Day by day" },
  { row: "Resume PDF download", free: true, starter: true, pro: true },
  { row: "Saved resumes", free: "2", starter: "200", pro: "200" },
]

const STAGE: Record<string, { bg: string; ink: string; shots: string[]; chip: string }> = {
  free: { bg: "#c3cde0", ink: "#10141c", shots: ["paper-trail"], chip: "Made with Dossier" },
  starter: { bg: "#ffd84a", ink: "#1a1303", shots: ["sugar-rush"], chip: "No badge · site.zip" },
  pro: { bg: "#2148d9", ink: "#ffffff", shots: ["true-north", "zero-g", "night-shift"], chip: "Up to 5 sites" },
}

function Cell({ v }: { v: string | boolean }) {
  if (v === true) return <Check className="mx-auto size-4" aria-label="Included" />
  if (v === false) return <Minus className="mx-auto size-4 opacity-40" aria-label="Not included" />
  return <span>{v}</span>
}

/** Three plan cards. Starter is the filled one. `full` adds the row-by-row comparison. */
export function Pricing({ as: Heading = "h2", full = false }: { as?: "h1" | "h2"; full?: boolean }) {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className={cn("scroll-mt-20 pb-24 sm:pb-40", Heading === "h1" ? "pt-12 sm:pt-20" : "pt-24 sm:pt-40")}>
      <div className="site-wrap">
          <Heading id="pricing-title" className={Heading === "h1" ? "site-h1 max-w-[14ch]" : "site-h2 max-w-[16ch]"}>
            Publish free. Pay once to own it.
          </Heading>
          <p className="site-lead mt-6">
            Start with a free account, no card. Paid plans remove the badge and give you the files.
          </p>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 lg:grid-cols-3 lg:gap-5">
          {PLAN_CARDS.map((plan) => {
            const main = plan.id === "starter"
            const stage = STAGE[plan.id]
            return (
              <article key={plan.id} aria-labelledby={`plan-${plan.id}`} className={cn("pr-card", main && "pr-card-main")}>
                {/* What your site gets on this plan, shown rather than listed. */}
                <div className="pr-stage" style={{ background: stage.bg, color: stage.ink }} aria-hidden>
                  {stage.shots.map((id, n) => (
                    <Image key={id} src={`/looks/${id}-desk.webp`} alt="" width={1600} height={1000} sizes="20rem" className="pr-shot" style={{ "--n": n } as React.CSSProperties} />
                  ))}
                  <span className="pr-chip">{stage.chip}</span>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 id={`plan-${plan.id}`} className="site-h3">
                      {plan.name}
                    </h3>
                    <span className={cn("text-[0.9375rem]", main ? "text-white/70" : "text-[var(--site-ink-2)]")}>{plan.cadence}</span>
                  </div>
                  <PlanPrice plan={plan.id} onInk={main} />
                  <p className={cn("mt-3 text-base", main ? "text-white/80" : "text-[var(--site-ink-2)]")}>{plan.summary}</p>

                  <ul className="mt-6 flex-1 text-base">
                    {plan.features.map((f) => (
                      <li key={f.text} className="flex gap-3 py-1.5">
                        <span className="pr-tick" aria-hidden>
                          <Check />
                        </span>
                        <span className={cn(f.soon && (main ? "text-white/70" : "text-[var(--site-ink-2)]"))}>
                          {f.text}
                          {f.soon ? <span className="ml-2 opacity-70">(planned)</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <PricingCta plan={plan.id} label={plan.cta} variant={main ? "paper" : "primary"} onInk={main} position={full ? "pricing_page" : "home"} />
                </div>
              </article>
            )
          })}
        </div>

        <p className="pr-refund">
          <ShieldCheck className="size-5 shrink-0" aria-hidden />
          <span>
          Changed your mind? Write to us within 7 days of paying and we refund the full amount. No reason needed.{" "}
          <Link href="/refund-policy" className="site-link-mark">
            Refund policy
          </Link>
          </span>
        </p>
        <p className="mt-2 max-w-2xl text-[0.9375rem] text-[var(--site-ink-2)]">
          Pay with UPI, a card or net banking through Razorpay. {INTERNATIONAL ? "Prices are in US dollars, or rupees in India." : "Prices are in Indian rupees."} Every
          payment is one time: Starter is yours for good, and Pro runs for the month or year you paid for. Nothing renews by itself.
        </p>

        {full ? (
          <div className="mt-16 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-[0.9375rem]">
              <caption className="site-h3 pb-6 text-left">Plan by plan</caption>
              <thead>
                <tr className="border-b border-[var(--site-rule-strong)] text-left">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    <span className="sr-only">Feature</span>
                  </th>
                  {PLAN_CARDS.map((p) => (
                    <th key={p.id} scope="col" className="w-[22%] py-3 text-center font-semibold">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.row} className="border-b border-[var(--site-rule)]">
                    <th scope="row" className="py-3 pr-4 text-left font-normal">
                      {r.row}
                      {r.soon ? <span className="ml-2 text-[var(--site-ink-2)]">(planned)</span> : null}
                    </th>
                    <td className="py-3 text-center">
                      <Cell v={r.free} />
                    </td>
                    <td className="bg-[var(--site-paper-deep)] py-4 text-center">
                      <Cell v={r.starter} />
                    </td>
                    <td className="py-3 text-center">
                      <Cell v={r.pro} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  )
}
