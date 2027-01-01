/* O imagine în mai multe mărimi: browserul alege AVIF sau WebP și mărimea potrivită ecranului.
   Mărimile vin din public/poze/gen/imagini.json (unelte/imagini.ts). */
import type { ComponentProps } from "react"
import { preload } from "react-dom"
import { ctx } from "@/lib/context"

const cale = (fisier: string, latime: number, tip: "avif" | "webp") => `/poze/gen/${fisier.replace(/\.[^.]+$/, "")}-${latime}.${tip}`

export function surse(fisier: string) {
  const info = ctx().imagini[fisier]
  if (!info) return null
  const set = (tip: "avif" | "webp") => info.latimi.map((l) => `${cale(fisier, l, tip)} ${l}w`).join(", ")
  // Rezerva pentru browserele foarte vechi: o mărime de mijloc, WebP
  const mijloc = info.latimi.find((l) => l >= 1080) ?? info.latimi[info.latimi.length - 1]
  return { info, avif: set("avif"), webp: set("webp"), src: cale(fisier, mijloc, "webp") }
}

type Props = Omit<ComponentProps<"img">, "src" | "srcSet" | "width" | "height"> & { fisier: string; sizes: string; prioritar?: boolean }

export function Imagine({ fisier, sizes, prioritar, alt = "", ...rest }: Props) {
  const s = surse(fisier)
  // Fără variante (de exemplu, o poză nouă înainte de build): fișierul original
  if (!s) return <img src={`/poze/${fisier}`} alt={alt} loading={prioritar ? undefined : "lazy"} decoding="async" {...rest} />
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={s.avif} sizes={sizes} />
      <source type="image/webp" srcSet={s.webp} sizes={sizes} />
      <img src={s.src} alt={alt} width={s.info.latime} height={s.info.inaltime} sizes={sizes}
        loading={prioritar ? undefined : "lazy"} decoding={prioritar ? undefined : "async"} fetchPriority={prioritar ? "high" : undefined} {...rest} />
    </picture>
  )
}

/* Fundal care se schimbă după orientare: o imagine pe telefon ținut vertical, alta în rest.
   Prima imagine de pe ecran: o cerem devreme, din <head>. */
export function ImagineFundal({ lat, inalt, media, sizes, className, prioritar }: { lat: string; inalt: string; media: string; sizes: string; className?: string; prioritar?: boolean }) {
  const a = surse(lat), b = surse(inalt)
  if (!a || !b) return <img src={`/poze/${lat}`} alt="" className={className} />
  if (prioritar) {
    // Doar AVIF în preîncărcare: toate browserele de azi îl știu; restul iau WebP din <picture>
    preload(b.src, { as: "image", imageSrcSet: b.avif, imageSizes: sizes, type: "image/avif", media, fetchPriority: "high" })
    preload(a.src, { as: "image", imageSrcSet: a.avif, imageSizes: sizes, type: "image/avif", media: `not all and ${media}`, fetchPriority: "high" })
  }
  return (
    <picture className="contents">
      <source media={media} type="image/avif" srcSet={b.avif} sizes={sizes} />
      <source media={media} type="image/webp" srcSet={b.webp} sizes={sizes} />
      <source type="image/avif" srcSet={a.avif} sizes={sizes} />
      <source type="image/webp" srcSet={a.webp} sizes={sizes} />
      <img src={a.src} alt="" width={a.info.latime} height={a.info.inaltime} sizes={sizes} className={className}
        loading={prioritar ? undefined : "lazy"} decoding={prioritar ? undefined : "async"} fetchPriority={prioritar ? "high" : undefined} />
    </picture>
  )
}
