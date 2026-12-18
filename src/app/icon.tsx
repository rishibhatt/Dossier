import { ImageResponse } from "next/og"

import { DOSSIER_LANES } from "@/lib/brand/mark"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

/** Browser tab icon: the Dossier lane mark in white on a black tile. */
export default function Icon() {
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
          borderRadius: 15,
        }}
      >
        <svg width="40" height="40" viewBox="0 0 32 32">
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
