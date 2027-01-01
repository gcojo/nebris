import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { linkWhatsApp } from "@/lib/date"

const FELURI = [
  ["Piese de schimb", "S-a rupt ceva și nu mai găsești piesa. Pornim de la cea veche sau de la măsuri."],
  ["Prototipuri", "Ții ideea în mână înainte să o faci mai departe."],
  ["Decorațiuni și lămpi", "Pentru casă, în forma și mărimea pe care le vrei."],
  ["Machete", "Pentru școală, pentru un proiect sau pentru o prezentare."],
  ["Cadouri", "Un lucru gândit pentru un singur om."],
  ["Cranii și trofee", "Pentru vânători și taxidermiști. Sunt printate, nu os adevărat."],
] as const

export function CePrintam() {
  return (
    <section id="ce-printam" aria-labelledby="titlu-feluri" className="deschis bg-background">
      <div className="pagina grid gap-x-16 gap-y-12 pt-10 pb-24 md:pb-32 lg:grid-cols-12">
        <div className="apare self-start lg:sticky lg:top-32 lg:col-span-5">
          <h2 id="titlu-feluri" className="titlu-mare">Printăm <em>aproape orice</em></h2>
          <p className="text-intro mt-6 max-w-[26em] text-muted-foreground">Lista e doar un început. Dacă ce ai în minte nu e aici, ne scrii și îți spunem dacă se poate.</p>
          <Button asChild className="mt-9"><a href={linkWhatsApp("Bună ziua. Am o idee și aș vrea să știu dacă se poate printa.")} target="_blank" rel="noopener">Întreabă-ne</a></Button>
        </div>
        <ul className="lg:col-span-7">
          {FELURI.map(([t, d]) => (
            <li key={t} className="rand-orice apare relative isolate border-t py-7 first:border-t-0 md:py-8 md:first:pt-4 *:relative">
              <h3 className="text-[clamp(32px,3.4vw,50px)] leading-[1.05] tracking-[-0.01em]">{t}</h3>
              <p className="mt-2 max-w-[34em] text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* Singura trimitere spre lucrări de pe pagina principală */
export function LegaturaLucrari() {
  return (
    <section aria-label="Lucrări" className="deschis bg-background">
      <a href="./lucrari.html" className="inchis apare group mx-4 flex flex-col gap-10 rounded-[24px] bg-card px-7 py-12 outline-none focus-visible:ring-2 focus-visible:ring-[#B8641C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E9E3D5] md:mx-10 md:flex-row md:items-center md:justify-between md:px-16 md:py-20">
        <span>
          <span className="titlu-mare block font-titlu">Lucrări <em>din atelier</em></span>
          <span className="text-intro mt-4 block max-w-[30em] text-muted-foreground">Ce am făcut până acum, adunat pe o pagină separată.</span>
        </span>
        <span aria-hidden className="grid size-18 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:translate-x-2 md:size-24"><ArrowRightIcon className="size-7 md:size-9" strokeWidth={1.5} /></span>
      </a>
    </section>
  )
}
