/* „Printăm aproape orice”: lista de exemple și legătura spre pagina Lucrări. */
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { ButonContact } from "@/components/ui/buton"
import { FELURI } from "@/continut"
import { MESAJ, whatsapp } from "@/lib/contact"

export function CePrintam() {
  return (
    <section id="ce-printam" aria-labelledby="titlu-feluri" className="deschis bg-background">
      <div className="pagina grid gap-x-16 gap-y-12 pt-10 pb-24 md:pb-32 lg:grid-cols-12">
        <div className="apare self-start lg:sticky lg:top-32 lg:col-span-5">
          <h2 id="titlu-feluri" className="titlu-mare">Printăm <em>aproape orice</em></h2>
          <p className="text-intro mt-6 max-w-[26em] text-muted-foreground">Lista e doar un început. Dacă ce ai în minte nu e aici, ne scrii și îți spunem dacă se poate.</p>
          <ButonContact legatura={whatsapp(MESAJ.idee)} className="mt-9">Întreabă-ne</ButonContact>
        </div>
        <ul className="lg:col-span-7">
          {FELURI.map(([t, d, mesaj]) => {
            // Fiecare rând deschide WhatsApp cu un mesaj despre ce ai ales. Fără număr, rămâne text simplu.
            const l = whatsapp(mesaj)
            const continut = (
              <>
                <h3 className="text-[clamp(32px,3.4vw,50px)] leading-[1.05] tracking-[-0.01em]">{t}</h3>
                <p className="mt-2 max-w-[34em] text-muted-foreground">{d}</p>
              </>
            )
            return (
              <li key={t} className="rand-orice apare relative isolate border-t first:border-t-0">
                {l ? (
                  <a href={l.href} data-lipsa={l.lipsa || undefined} target="_blank" rel="noopener" className="group relative grid grid-cols-[1fr_auto] items-start gap-6 rounded-[20px] py-7 outline-none focus-visible:ring-2 focus-visible:ring-ring md:py-8">
                    <span className="block">{continut}<span className="sr-only"> Scrie-ne pe WhatsApp.</span></span>
                    <ArrowUpRightIcon aria-hidden strokeWidth={1.25} className="mt-2 size-7 text-muted-foreground opacity-60 transition-[opacity,transform,color] duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-destructive group-hover:opacity-100 md:size-9" />
                  </a>
                ) : (
                  <div className="relative py-7 md:py-8">{continut}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* Singura trimitere spre lucrări de pe pagina principală */
export function LegaturaLucrari() {
  return (
    <section aria-label="Lucrări" className="deschis bg-background">
      <a href="/lucrari" className="inchis apare group mx-4 flex flex-col gap-10 rounded-[24px] bg-card px-7 py-12 outline-none focus-visible:ring-2 focus-visible:ring-[#B8641C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E9E3D5] md:mx-10 md:flex-row md:items-center md:justify-between md:px-16 md:py-20 min-[1700px]:mx-auto min-[1700px]:max-w-[1600px]">
        <span>
          <span className="titlu-mare block font-titlu">Lucrări <em>din atelier</em></span>
          <span className="text-intro mt-4 block max-w-[30em] text-muted-foreground">Ce am făcut până acum, adunat pe o pagină separată.</span>
        </span>
        <span aria-hidden className="grid size-18 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:translate-x-2 md:size-24"><ArrowRightIcon className="size-7 md:size-9" strokeWidth={1.5} /></span>
      </a>
    </section>
  )
}
