import { ImageResponse } from "next/og"

import { DOSSIER_LANES } from "@/lib/brand/mark"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

/** iOS home-screen icon. iOS rounds the corners itself, so the tile is full-bleed. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0c",
        }}
      >
        <svg width="112" height="112" viewBox="0 0 32 32">
          <g fill="none" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round">
            {DOSSIER_LANES.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>
      </div>
    ),
    { ...size }
  )
}
