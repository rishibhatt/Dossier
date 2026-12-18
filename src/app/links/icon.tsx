import { ImageResponse } from "next/og"

import { LinksMarkSvg } from "@/lib/og/linksCard"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

/** Tab icon on Links pages: the three-lane mark in white on a red tile, so the tab reads as Links, not Dossier. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e8344a", borderRadius: 15 }}>
        <LinksMarkSvg size={42} color="#fff" />
      </div>
    ),
    { ...size }
  )
}
