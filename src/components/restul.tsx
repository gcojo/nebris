/* Cum comanzi, întrebări, contact și subsol. */
import { Imagine } from "@/components/ui/imagine"
import { PlusIcon } from "lucide-react"
import { ButonContact } from "@/components/ui/buton"
import { adresa, MENIU } from "@/components/antet"
import { CONVERSATIE, INTREBARI, PASI } from "@/continut"
import { email, MESAJ, numarWhatsApp, telefon, whatsapp } from "@/lib/contact"
import { avertizeaza, ctx, LIPSA } from "@/lib/context"
import { cn } from "@/lib/utils"

export function CumComanzi() {
  return (
    <section id="cum-comanzi" aria-labelledby="titlu-pasi" className="deschis bg-background">
      <div className="pagina grid gap-x-16 gap-y-16 py-24 md:py-36 lg:grid-cols-2">
        <div className="apare">
          <h2 id="titlu-pasi" className="titlu-mare">Cum comanzi, <em>în patru pași</em></h2>
          <ol className="mt-12">
            {PASI.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.6rem_1fr] border-t py-6">
                <span aria-hidden className="font-titlu text-[1.75rem] leading-[1.15] text-destructive">{i + 1}</span>
                <div><h3 className="text-[1.75rem] leading-[1.15]">{t}</h3><p className="mt-1.5 text-muted-foreground">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <figure className="inchis apare flex flex-col self-start rounded-[24px] bg-card p-[20px] md:p-[36px] lg:sticky lg:top-28">
          <div className="flex items-center gap-4 border-b pb-5">
            <img src="/logo/nebris-profil.svg" alt="" width={44} height={44} loading="lazy" className="size-11 rounded-full" />
            <p className="leading-tight">Nebris<br /><span className="text-base text-muted-foreground">pe WhatsApp</span></p>
          </div>
          <ul className="flex flex-col gap-3 py-8">
            {CONVERSATIE.map(([tu, m]) => (
              <li key={m} className={cn("max-w-[82%] rounded-[18px] px-[20px] py-[14px] leading-snug text-balance", tu ? "self-end rounded-br-sm bg-foreground text-background" : "self-start rounded-bl-sm bg-accent")}><span className="sr-only">{tu ? "Tu: " : "Nebris: "}</span>{m}</li>
            ))}
          </ul>
          <ButonContact legatura={whatsapp(MESAJ.pasi)} className="w-full">Începe conversația</ButonContact>
          <figcaption className="mt-4 text-center text-base text-muted-foreground">Conversație de exemplu</figcaption>
        </figure>
      </div>
    </section>
  )
}

export function Intrebari() {
  const { dev } = ctx()
  // În varianta publicată apar doar răspunsurile scrise; ce lipsește rămâne în lista de la build.
  const lista = INTREBARI.flatMap(({ q, raspuns, completare }) => {
    if (completare?.includes(LIPSA)) avertizeaza(`Întrebarea „${q}” nu are încă răspuns complet (src/continut.ts).`)
    const parti = [raspuns, completare && (dev || !completare.includes(LIPSA)) ? completare : undefined].filter(Boolean)
    return parti.length ? [{ q, a: parti.join(" ") }] : []
  })
  if (!lista.length) return null
  return (
    <section id="intrebari" aria-labelledby="titlu-intrebari" className="deschis bg-background">
      <div className="pagina grid gap-x-[64px] gap-y-10 pt-4 pb-24 md:pb-36 lg:grid-cols-12">
        <h2 id="titlu-intrebari" className="titlu-mare lg:col-span-5">Câteva răspunsuri <em>utile</em></h2>
        <div className="lg:col-span-7">
          {lista.map(({ q, a }, i) => (
            // <details> se deschide și fără JavaScript; „name” lasă deschisă o singură întrebare
            <details key={q} name="intrebari" open={i === lista.length - 1} className="intrebare group border-b last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-6 text-left text-lg font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {q}
                <PlusIcon aria-hidden className="pointer-events-none size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[38em] pb-7 text-lg text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { config, dev, pagina } = ctx()
  const randuri = [
    ["Telefon", config.telefon, telefon()],
    ["WhatsApp", numarWhatsApp(), whatsapp(MESAJ.contact)],
    ["Email", config.email, email()],
    ["Oraș", config.oras, null],
  ] as const
  if (!config.oras) avertizeaza("Lipsește orașul în public/config.js: rândul „Oraș” e ascuns în varianta publicată.")
  // În varianta publicată, doar rândurile completate
  const vizibile = randuri.filter(([, v]) => v || dev)
  const scrie = whatsapp(pagina === "lucrari" ? MESAJ.lucrari : MESAJ.contact)
  const suna = telefon()
  return (
    <section id="contact" aria-labelledby="titlu-contact" className="inchis relative isolate overflow-hidden bg-background">
      <div aria-hidden className="ceata absolute inset-0 -z-10"><Imagine fisier="relief-contact.webp" sizes="100vw" className="size-full object-cover" /></div>
      <div className="pagina apare relative z-10 flex flex-col items-center pt-32 pb-40 text-center md:pt-52 md:pb-64">
        <h2 id="titlu-contact" className="text-[clamp(3.375rem,7.2vw,7.25rem)] leading-[0.96] font-light tracking-[-0.02em]">Spune-ne <em>ce ai în minte</em></h2>
        <p className="text-intro mt-6 max-w-[28em]">{suna || scrie ? "Ne suni sau ne scrii. O poză și câteva cuvinte ajung." : "O poză și câteva cuvinte ajung."}</p>
        {(suna || scrie) && (
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButonContact legatura={scrie} size="lg">Scrie pe WhatsApp</ButonContact>
            <ButonContact legatura={suna} size="lg" variant="sticla">Sună</ButonContact>
          </div>
        )}
        {vizibile.length > 0 && (
          <dl className={cn("mt-16 grid w-full max-w-[1000px] grid-cols-2 gap-x-6 gap-y-8 border-t border-foreground/25 pt-9 text-left", vizibile.length >= 4 ? "lg:grid-cols-4" : vizibile.length === 3 ? "sm:grid-cols-3" : "")}>
            {vizibile.map(([k, v, l]) => (
              <div key={k} className="min-w-0">
                <dt className="text-base text-foreground/80">{k}</dt>
                <dd className="mt-1 text-lg break-words">
                  {v && l ? <a href={l.href} {...(l.href.startsWith("https://") ? { target: "_blank", rel: "noopener" } : {})} className="underline decoration-foreground/30 underline-offset-4 hover:decoration-primary">{v}</a> : v || LIPSA}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}

export function Subsol() {
  const { config } = ctx()
  if (!config.firma) avertizeaza("Lipsesc datele firmei (denumire, CUI, sediu) în public/config.js: rândul din subsol nu apare.")
  return (
    <footer className="inchis bg-background">
      <div className="pagina grid gap-14 border-t pt-16 pb-32 md:grid-cols-[1fr_auto] md:pb-16">
        <img src="/logo/nebris-logo-fundal-inchis.svg" alt="Nebris" width={456} height={588} loading="lazy" className="h-52 w-auto" />
        <nav aria-label="Subsol" className="grid grid-cols-2 gap-x-20 gap-y-1 self-start text-base">
          {MENIU.map(([n, h]) => <a key={h} href={adresa(h)} className="rounded-sm py-2 underline-offset-4 hover:underline">{n}</a>)}
          <a href="/confidentialitate" className="rounded-sm py-2 underline-offset-4 hover:underline">Confidențialitate</a>
        </nav>
        <div className="flex flex-wrap justify-between gap-x-10 gap-y-2 border-t pt-7 text-base text-muted-foreground md:col-span-2">
          <p>{config.nume}. Printare 3D la comandă.</p>
          {config.firma && <p>{config.firma}</p>}
        </div>
      </div>
    </footer>
  )
}
