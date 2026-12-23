"use client"

import { usePlanPrice } from "@/features/billing/PlanPrice"
import { formatPrice } from "@/lib/billing/pricing"

/** A plan's price on the Links pages: the visitor's currency and any running sale, the same number checkout charges. */
export function LivePrice({ plan, note }: { plan: "free" | "starter" | "pro"; note: string }) {
  const paid = usePlanPrice(plan === "free" ? "starter" : plan)
  const { cur, full, price, sale } = plan === "free" ? { cur: paid.cur, full: 0, price: 0, sale: null } : paid
  return (
    <p className="lk-plan-price">
      <b>{formatPrice(price, cur)}</b>
      {sale ? (
        <s>
          <span className="sr-only">was </span>
          {formatPrice(full, cur)}
        </s>
      ) : null}{" "}
      {note}
      {sale ? `. ${sale.name}: ${sale.percent}% off` : ""}
    </p>
  )
}
