import { notFound } from "next/navigation"

import { Quotes } from "@/components/marketing/Quotes"

import { DevNextStep, DevNote } from "./dev-next-step"

import "@/styles/home.css"

/** Dev-only: the next-step window, or `?show=quotes|note`. `?moment=resume|letter|site|links&made=resume,letter,site,links&plan=free`. */
export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string; moment?: string; made?: string; plan?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound()
  const { show, moment = "resume", made = "", plan = "free" } = await searchParams
  if (show === "note") return <DevNote />
  if (show === "quotes")
    return (
      <div className="site hm">
        <Quotes quotes={["Placeholder one, long enough to wrap over a few lines so the columns can be judged before anyone real has written.", "Placeholder two.", "Placeholder three, of a middling length for the second column."].slice(0, moment === "links" ? 1 : 3).map((words, i) => ({ id: String(i), words, name: `Sample ${i + 1}`, role: i === 1 ? "" : "Sample role" }))} />
      </div>
    )
  return <DevNextStep moment={moment} made={made.split(",")} plan={plan} />
}
