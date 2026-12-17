import Link from "next/link"

import { Logo } from "@/components/marketing/primitives"
import { AccountMenu } from "@/components/organisms/AccountMenu"
import { DashboardNav } from "@/components/organisms/DashboardNav"
import { ROUTES } from "@/lib/constants/routes"
import type { PlanId } from "@/lib/billing/plans"

const PLAN_NAME: Record<PlanId, string> = { free: "Free", starter: "Starter", pro: "Pro" }

export function DashboardShellTemplate({ userEmail, plan, children }: { userEmail: string | null; plan: PlanId; children: React.ReactNode }) {
  return (
    <div className="site dash min-h-dvh w-full">
      <header className="sticky top-0 z-30 bg-[var(--site-paper)]">
        <div className="site-wrap grid h-16 grid-cols-[auto_1fr] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <Link href={ROUTES.home} aria-label="Dossier home" className="justify-self-start rounded-lg">
            <Logo />
          </Link>
          <DashboardNav />
          <div className="justify-self-end">
            <AccountMenu email={userEmail} planName={PLAN_NAME[plan]} />
          </div>
        </div>
      </header>
      <main className="site-wrap pb-36 pt-2 sm:pt-4 md:pb-16">{children}</main>
    </div>
  )
}
