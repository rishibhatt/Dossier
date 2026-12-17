"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { ConfirmDialog } from "@/components/molecules/ConfirmDialog"

/** Per-site owner controls on the dashboard: taking it offline. Search settings live in SiteSearch. */
export function SiteSettings({ slug }: { slug: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function call(method: "PATCH" | "DELETE", body?: unknown): Promise<boolean> {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/portfolios/${encodeURIComponent(slug)}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      })
      if (!res.ok) {
        const b = (await res.json().catch(() => null)) as { message?: string } | null
        setError(b?.message ?? "That did not save. Try again.")
        return false
      }
      return true
    } catch {
      setError("Could not reach Dossier. Check your connection and try again.")
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid max-w-xl gap-4">
      <div>
        <p className="font-semibold">Take this site offline</p>
        <p className="text-[var(--site-ink-2)]">The link stops working for everyone. You can publish again from the editor.</p>
      </div>

      <button type="button" className="dx-btn dx-btn-outline justify-self-start" disabled={busy} onClick={() => setConfirming(true)}>
        {busy ? "Taking it offline…" : "Take offline"}
      </button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Take this site offline?"
        body="The link stops working for everyone and its visit count is cleared. Your work stays in the editor on this device, so you can publish again."
        confirmLabel="Take offline"
        onConfirm={async () => {
          if (await call("DELETE")) router.refresh()
        }}
      />
      {error ? (
        <p role="alert" className="text-sm text-[var(--site-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
