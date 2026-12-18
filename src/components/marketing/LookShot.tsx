import Image from "next/image"

/** A photographed look from `public/looks`, worn by its sample person. Phone shots are 390x844, desktop shots 1440x900. */
export function LookShot({ id, device = "desk", alt = "", sizes, className, priority }: { id: string; device?: "desk" | "phone"; alt?: string; sizes: string; className?: string; priority?: boolean }) {
  const [width, height] = device === "desk" ? [1600, 1000] : [780, 1688]
  return <Image src={`/looks/${id}-${device}.webp`} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={className} />
}
