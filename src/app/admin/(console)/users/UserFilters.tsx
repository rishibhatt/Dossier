"use client"

import { Search } from "lucide-react"
import Form from "next/form"
import { useRef } from "react"

type Values = { q: string; plan: string; who: string; joined: string; sort: string }

const field = "h-10 rounded-lg border border-[var(--site-rule-strong)] bg-[var(--site-sheet)] px-3 text-sm text-[var(--site-ink)] focus-visible:border-[var(--site-ink)]"

/** Filters apply as soon as a choice changes (search after a short pause), and live in the URL. */
export function UserFilters({ values, filtered }: { values: Values; filtered: boolean }) {
  const form = useRef<HTMLFormElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const submit = () => form.current?.requestSubmit()

  return (
    <Form ref={form} action="/admin/users" scroll={false} role="search" aria-label="Filter users" className="flex flex-wrap items-center gap-2" onChange={(e) => {
      if ((e.target as HTMLElement).tagName === "SELECT") submit()
    }}>
      <label className="relative min-w-full flex-1 sm:min-w-[14rem]">
        <span className="sr-only">Name, email or username</span>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--site-ink-3)]" />
        <input
          name="q"
          type="search"
          defaultValue={values.q}
          placeholder="Search name, email or username"
          autoComplete="off"
          className={`${field} w-full pl-9`}
          onInput={() => {
            clearTimeout(timer.current)
            timer.current = setTimeout(submit, 400)
          }}
        />
      </label>
      <label>
        <span className="sr-only">Plan</span>
        <select name="plan" defaultValue={values.plan} className={field}>
          <option value="">All plans</option>
          <option value="free">Free</option>
          <option value="starter">Starter</option>
          <option value="pro">Pro</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Joined</span>
        <select name="joined" defaultValue={values.joined} className={field}>
          <option value="">Joined any time</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Accounts</span>
        <select name="who" defaultValue={values.who} className={field}>
          <option value="real">Real accounts</option>
          <option value="test">Test accounts</option>
          <option value="all">Real and test</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Order</span>
        <select name="sort" defaultValue={values.sort} className={field}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
      {filtered ? (
        <button
          type="button"
          className="min-h-10 px-2 text-sm text-[var(--site-ink-2)] underline underline-offset-4 hover:text-[var(--site-ink)]"
          onClick={() => {
            for (const el of Array.from(form.current?.elements ?? [])) {
              if (el instanceof HTMLInputElement) el.value = ""
              if (el instanceof HTMLSelectElement) el.selectedIndex = 0
            }
            submit()
          }}
        >
          Clear filters
        </button>
      ) : null}
      {/* Enter in the search box still submits without the pause; kept for no-JS too. */}
      <noscript>
        <button type="submit" className={field}>Apply</button>
      </noscript>
    </Form>
  )
}
