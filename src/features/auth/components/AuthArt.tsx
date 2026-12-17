import { LookShot } from "@/components/marketing/LookShot"
import { LOOKS } from "@/components/marketing/looks"

const look = LOOKS.find((l) => l.id === "sugar-rush")!

/** Beside the form on desktop: what the account is for, as one finished site on its own colour. */
export function AuthArt() {
  return (
    <aside aria-label="What you get" className="relative hidden min-h-[44rem] overflow-hidden rounded-[2rem] p-10 lg:block" style={{ background: look.stage, color: look.ink }}>
      <p className="max-w-[16ch] text-4xl font-semibold leading-[1.02] tracking-[-0.04em]" style={{ fontFamily: "var(--site-display)" }}>
        One link for your whole career
      </p>
      <p className="mt-4 max-w-[34ch] text-lg">A free account keeps your site and resumes, so you can edit from any device.</p>
      <div className="absolute inset-x-0 bottom-0 top-[17rem] mx-auto w-[19rem] rounded-t-[2.75rem] bg-[#060607] p-2 pb-0 shadow-[0_2.5rem_5rem_-1.5rem_rgb(0_0_0/0.45)]">
        <LookShot id={look.id} device="phone" alt={`Sample site for ${look.person}, ${look.role.toLowerCase()}`} sizes="304px" className="h-full w-full rounded-t-[2.25rem] object-cover object-top" priority />
      </div>
    </aside>
  )
}
