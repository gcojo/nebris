/* Fundalul primei secțiuni: munții printați strat cu strat.
   - fără JavaScript, cu „reduce motion” sau cu economie de date: imaginea de acum, nemișcată
   - altfel, src/client/intrare.ts pune peste ea muntele care crește și duza care se mișcă
   - dacă în config.js există „video”, apare video-ul (imaginea rămâne ca poster) */
import fs from "node:fs"
import path from "node:path"
import { ImagineFundal, surse } from "@/components/ui/imagine"
import { avertizeaza, ctx } from "@/lib/context"
import { PUBLIC } from "@/lib/date"

export const MEDIA_TELEFON = "(max-width: 1023px) and (orientation: portrait)"

function Video({ fisier }: { fisier: string }) {
  const cale = path.join(PUBLIC, fisier)
  if (!fs.existsSync(cale)) {
    avertizeaza(`Video-ul din config.js nu există: public/${fisier}. Până îl pui, rămâne peisajul.`)
    return null
  }
  const mb = fs.statSync(cale).size / 1024 / 1024
  if (mb > 20) avertizeaza(`Video-ul are ${mb.toFixed(0)} MB. Cloudflare Pages primește fișiere de cel mult 25 MB, iar pe telefon se încarcă greu. Ideal: sub 6 MB, 1280 px lățime, 10–20 secunde.`)
  const poster = surse("relief.webp")
  const tip = fisier.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4"
  // Fără „autoplay”: scriptul pornește video-ul doar dacă nu e cerută mișcare redusă
  return (
    <video data-video muted loop playsInline preload="none" poster={poster?.src} className="absolute inset-0 size-full object-cover">
      <source src={`/${fisier.replace(/^\/+/, "")}`} type={tip} />
    </video>
  )
}

export function Peisaj() {
  const { config } = ctx()
  const video = config.video ? <Video fisier={config.video.replace(/^\/+/, "")} /> : null
  return (
    <div aria-hidden className="peisaj absolute inset-0 -z-10">
      {/* Scena are exact proporțiile imaginii; straturile animate se așază în procente peste ea */}
      <div className="scena" data-animatie={video ? undefined : "da"}>
        <ImagineFundal lat="relief.webp" inalt="relief-telefon.webp" media={MEDIA_TELEFON} sizes="100vw" prioritar />
      </div>
      {video}
    </div>
  )
}
