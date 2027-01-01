/* Trofeul, în trei imagini: coarnele singure, piesa pe imprimantă, piesa la locul ei */
import { Imagine } from "@/components/ui/imagine"

const MARIME = "(max-width: 767px) 92vw, 32vw"

const strat = "absolute inset-0 size-full object-contain"
const Coarne = ({ cuPiesa }: { cuPiesa?: boolean }) => (
  <span className="absolute inset-x-[5%] top-1/2 aspect-16/15 -translate-y-1/2">
    <Imagine fisier="trofeu-baza.webp" sizes={MARIME} className={strat} />
    {cuPiesa && <Imagine fisier="trofeu-piesa.webp" sizes={MARIME} className={strat} />}
    {cuPiesa && <Imagine fisier="trofeu-fata.webp" sizes={MARIME} className={strat} />}
  </span>
)

const PASI = [
  ["Coarnele sunt pe placă. Restul craniului lipsește.", "Coarne de cerb pe placă de lemn sculptat, fără craniu dedesubt", <Coarne key="a" />],
  ["Printăm partea care lipsește, după măsurile lui.", "Craniul alb, pe placa imprimantei 3D", <Imagine key="b" fisier="cerb-imprimanta.webp" sizes={MARIME} className="absolute inset-0 size-full object-cover" />],
  ["Piesa urcă la locul ei, sub coarne.", "Același trofeu, cu craniul printat ținut la locul lui, sub coarne", <Coarne key="c" cuPiesa />],
] as const

/* Trei imagini, câte una pentru fiecare pas */
export function Trofeu() {
  return (
    <section aria-labelledby="titlu-trofeu" className="inchis bg-background">
      <div className="mx-auto max-w-[1600px] px-4 pt-12 pb-16 md:px-10 md:pt-20 md:pb-24">
        <h2 id="titlu-trofeu" className="titlu-mare apare text-center">Un trofeu, <em>din nou întreg</em></h2>
        <ol className="mt-12 grid gap-x-6 gap-y-12 md:mt-16 md:grid-cols-3 md:gap-x-4 lg:gap-x-6">
          {PASI.map(([text, alt, imagine], i) => (
            <li key={text} className="apare">
              <div role="img" aria-label={alt} className="relative aspect-square overflow-hidden rounded-[24px] bg-card lg:aspect-4/5">
                <div aria-hidden className="lumina absolute -inset-[12%]" />
                {imagine}
              </div>
              <p className="grid grid-cols-[1.8rem_1fr] px-2 pt-5 text-balance"><span aria-hidden className="font-titlu text-[1.625rem] leading-[1.1] text-primary">{i + 1}</span>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
