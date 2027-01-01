import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { adresa, MENIU } from "@/components/antet"
import { CONFIG, LIPSA, linkTelefon, linkWhatsApp, poza, type Pagina } from "@/lib/date"
import { cn } from "@/lib/utils"

const PASI = [
  ["Ne scrii ideea", "O poză, o schiță sau câteva cuvinte. Atât e destul ca să începem."],
  ["Stabilim dimensiunea și prețul", "Le știi înainte să pornim printarea."],
  ["Printăm și finisăm", "Piesa iese din imprimantă și trece prin mâna noastră."],
  ["Primești piesa", "Gata de folosit sau de pus la locul ei."],
] as const
const MESAJE = [
  [true, "Bună ziua. Mi s-a rupt o piesă de la un sertar. O puteți face din nou?"],
  [false, "Bună ziua. Ne trimiți o poză cu ea și lungimea, în milimetri?"],
  [true, "Da, le trimit acum."],
  [false, "Mulțumim. Revenim cu dimensiunea și prețul."],
] as const

export function CumComanzi() {
  return (
    <section id="cum-comanzi" aria-labelledby="titlu-pasi" className="deschis bg-background">
      <div className="pagina grid gap-x-16 gap-y-16 py-24 md:py-36 lg:grid-cols-2">
        <div className="apare">
          <h2 id="titlu-pasi" className="titlu-mare">Cum comanzi, <em>în patru pași</em></h2>
          <ol className="mt-12">
            {PASI.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.6rem_1fr] border-t py-6">
                <span aria-hidden className="font-titlu text-[28px] leading-[1.15] text-destructive">{i + 1}</span>
                <div><h3 className="text-[28px] leading-[1.15]">{t}</h3><p className="mt-1.5 text-muted-foreground">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <figure className="inchis apare flex flex-col self-start rounded-[24px] bg-card p-5 md:p-9 lg:sticky lg:top-28">
          <div className="flex items-center gap-4 border-b pb-5">
            <img src="./logo/nebris-profil.svg" alt="" width={44} height={44} className="size-11 rounded-full" />
            <p className="leading-tight">Nebris<br /><span className="text-base text-muted-foreground">pe WhatsApp</span></p>
          </div>
          <ul className="flex flex-col gap-3 py-8">
            {MESAJE.map(([tu, m]) => (
              <li key={m} className={cn("max-w-[82%] rounded-[18px] px-5 py-3.5 leading-snug", tu ? "self-end rounded-br-sm bg-foreground text-background" : "self-start rounded-bl-sm bg-accent")}><span className="sr-only">{tu ? "Tu: " : "Nebris: "}</span>{m}</li>
            ))}
          </ul>
          <Button asChild className="w-full"><a href={linkWhatsApp()} target="_blank" rel="noopener">Începe conversația</a></Button>
          <figcaption className="mt-4 text-center text-base text-muted-foreground">Conversație de exemplu</figcaption>
        </figure>
      </div>
    </section>
  )
}

const INTREBARI = [
  ["Din ce material sunt piesele?", LIPSA],
  ["Ce dimensiuni puteți face?", `Mărimea o stabilim împreună, pentru fiecare piesă. Dimensiunea maximă: ${LIPSA}`],
  ["Cât durează o comandă?", LIPSA],
  ["Cum livrați?", LIPSA],
  ["Faceți și piese personalizate?", "Da. Fiecare piesă se face la comandă. Ne scrii ideea, iar noi îți spunem dacă se poate printa."],
] as const

export function Intrebari() {
  return (
    <section aria-labelledby="titlu-intrebari" className="deschis bg-background">
      <div className="pagina grid gap-x-16 gap-y-10 pt-4 pb-24 md:pb-36 lg:grid-cols-12">
        <h2 id="titlu-intrebari" className="titlu-mare lg:col-span-5">Câteva răspunsuri <em>utile</em></h2>
        <Accordion type="single" collapsible defaultValue="4" className="lg:col-span-7">
          {INTREBARI.map(([q, a], i) => (
            <AccordionItem key={q} value={String(i)}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent className="max-w-[38em] text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

export function Contact() {
  const rand = [
    ["Telefon", CONFIG.telefon, linkTelefon],
    ["WhatsApp", CONFIG.whatsapp || CONFIG.telefon, linkWhatsApp()],
    ["Email", CONFIG.email, `mailto:${CONFIG.email}`],
    ["Oraș", CONFIG.oras, ""],
  ] as const
  return (
    <section id="contact" aria-labelledby="titlu-contact" className="inchis relative isolate overflow-hidden bg-background">
      <div aria-hidden className="ceata absolute inset-0 -z-10"><img src={poza("relief-contact.webp")} alt="" loading="lazy" width={2400} height={1500} className="size-full object-cover" /></div>
      <div className="pagina apare relative z-10 flex flex-col items-center pt-32 pb-40 text-center md:pt-52 md:pb-64">
        <h2 id="titlu-contact" className="text-[clamp(54px,7.2vw,116px)] leading-[0.96] font-light tracking-[-0.02em]">Spune-ne <em>ce ai în minte</em></h2>
        <p className="text-intro mt-6 max-w-[28em]">Ne suni sau ne scrii. O poză și câteva cuvinte ajung.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><a href={linkWhatsApp()} target="_blank" rel="noopener">Scrie pe WhatsApp</a></Button>
          <Button asChild size="lg" variant="sticla"><a href={linkTelefon}>Sună</a></Button>
        </div>
        <dl className="mt-16 grid w-full max-w-[1000px] grid-cols-2 gap-x-6 gap-y-8 border-t border-foreground/25 pt-9 text-left lg:grid-cols-4">
          {rand.map(([k, v, h]) => (
            <div key={k} className="min-w-0"><dt className="text-base text-foreground/80">{k}</dt><dd className="mt-1 text-lg break-words">{v && h ? <a href={h} className="underline decoration-foreground/30 underline-offset-4 hover:decoration-primary">{v}</a> : v || LIPSA}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Subsol({ pagina }: { pagina: Pagina }) {
  return (
    <footer className="inchis bg-background">
      <div className="pagina grid gap-14 border-t pt-16 pb-32 md:grid-cols-[1fr_auto] md:pb-16">
        <img src="./logo/nebris-logo-fundal-inchis.svg" alt="Nebris" width={456} height={588} loading="lazy" className="h-52 w-auto" />
        <nav aria-label="Subsol" className="grid grid-cols-2 gap-x-20 gap-y-3 self-start text-base">
          {MENIU.map(([n, h]) => <a key={h} href={adresa(h, pagina)} className="py-1.5 underline-offset-4 hover:underline">{n}</a>)}
          <a href="./confidentialitate.html" className="py-1.5 underline-offset-4 hover:underline">Confidențialitate</a>
        </nav>
        <div className="flex flex-wrap justify-between gap-x-10 gap-y-2 border-t pt-7 text-base text-muted-foreground md:col-span-2">
          <p>Nebris. Printare 3D la comandă.</p>
          {CONFIG.firma && <p>{CONFIG.firma}</p>}
        </div>
      </div>
    </footer>
  )
}
