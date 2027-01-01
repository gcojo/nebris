import { Button } from "@/components/ui/button"
import { linkWhatsApp, poza } from "@/lib/date"

const Cuvinte = ({ text, de = 0 }: { text: string; de?: number }) => (
  <>{text.split(" ").map((c, i) => <span key={i}><span className="cuvant" style={{ "--i": i + de } as React.CSSProperties}>{c}</span>{" "}</span>)}</>
)

export function Intrare() {
  return (
    <section id="sus" className="inchis relative isolate flex min-h-[max(100svh,640px)] flex-col overflow-hidden bg-background">
      <div aria-hidden className="peisaj absolute inset-0 -z-10">
        <picture>
          <source media="(max-width: 1023px) and (orientation: portrait)" srcSet={poza("relief-telefon.webp")} />
          <img src={poza("relief.webp")} alt="" width={2560} height={1440} fetchPriority="high" />
        </picture>
      </div>
      <div className="pagina flex flex-1 flex-col items-center justify-center pt-28 pb-10 text-center">
        <h1 className="text-[clamp(40px,17px+6.4vw,112px)] leading-[0.98] font-light tracking-[-0.02em]">
          <Cuvinte text="Tu ai ideea," /><br /><em><Cuvinte text="noi o printăm" de={3} /></em>
        </h1>
        <p className="text-intro mt-7 max-w-[24em]">Atelier de printare 3D la comandă. Ne scrii ce îți trebuie, stabilim dimensiunea, apoi facem piesa.</p>
        <div id="intrare-actiuni" className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><a href={linkWhatsApp()} target="_blank" rel="noopener">Scrie-ne</a></Button>
          <Button asChild size="lg" variant="sticla"><a href="./lucrari.html">Vezi lucrări</a></Button>
        </div>
      </div>
      <div className="pagina hidden pb-14 md:block">
        <p className="text-center text-base text-muted-foreground">Printăm, de exemplu</p>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-14 gap-y-2 font-titlu text-2xl lg:justify-between lg:px-10">
          {["Piese de schimb", "Prototipuri", "Decorațiuni", "Machete", "Cadouri"].map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <div className="h-24 md:hidden" />
    </section>
  )
}
