/* Fundalul primei secțiuni: munții printați strat cu strat. */
import { ImagineFundal } from "@/components/ui/imagine"

export const MEDIA_TELEFON = "(max-width: 1023px) and (orientation: portrait)"

export function Peisaj() {
  return (
    <div aria-hidden className="peisaj absolute inset-0 -z-10">
      <ImagineFundal lat="relief.webp" inalt="relief-telefon.webp" media={MEDIA_TELEFON} sizes="100vw" prioritar />
    </div>
  )
}
