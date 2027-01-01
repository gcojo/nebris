/* Prima secțiune: peisajul printat, titlul și cele două butoane. */
import { Buton, ButonContact } from "@/components/ui/buton"
import { MESAJ, whatsapp } from "@/lib/contact"
import { Peisaj } from "@/components/peisaj"

// Fiecare cuvânt urcă puțin, pe rând. Textul e în pagină de la început (îl citesc și motoarele de căutare).
const Cuvinte = ({ text, de = 0 }: { text: string; de?: number }) => (
  <>{text.split(" ").map((c, i) => <span key={i}><span className="cuvant" style={{ "--i": i + de } as React.CSSProperties}>{c}</span>{" "}</span>)}</>
)

export function Intrare() {
  return (
    <section id="sus" aria-labelledby="titlu-principal" className="intrare inchis relative isolate flex min-h-[max(100svh,640px)] flex-col overflow-hidden bg-background">
      <Peisaj />
      <div className="intrare-centru pagina flex flex-1 flex-col items-center justify-center pt-28 pb-10 text-center">
        <h1 id="titlu-principal" className="text-[clamp(2.5rem,1.0625rem+6.4vw,7rem)] leading-[0.98] font-light tracking-[-0.02em]">
          <Cuvinte text="Tu ai ideea," /><br /><em><Cuvinte text="noi o printăm" de={3} /></em>
        </h1>
        <p className="text-intro mt-7 max-w-[24em]">Atelier de printare 3D la comandă. Ne scrii ce îți trebuie, stabilim dimensiunea, apoi facem piesa.</p>
        <div id="intrare-actiuni" className="mt-9 flex flex-wrap justify-center gap-3">
          <ButonContact legatura={whatsapp(MESAJ.intrare)} size="lg">Scrie-ne</ButonContact>
          <Buton href="/lucrari" size="lg" variant="sticla">Vezi lucrări</Buton>
        </div>
      </div>
      <div className="intrare-exemple pagina hidden pb-14 md:block">
        <p className="text-center text-base text-muted-foreground">Printăm, de exemplu</p>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-2 font-titlu text-2xl lg:justify-between lg:gap-x-14 lg:px-10">
          {["Piese de schimb", "Prototipuri", "Decorațiuni", "Machete", "Cadouri"].map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <div className="h-24 md:hidden" />
    </section>
  )
}
