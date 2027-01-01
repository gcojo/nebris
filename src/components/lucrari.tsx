/* Pagina Lucrări: doar poze, din public/piese.js.
   Pozele stau pe rânduri de aceeași înălțime, fiecare cu proporțiile ei,
   așa că arată la fel de bine cu 3 poze sau cu 50, orizontale sau verticale. */
import type { CSSProperties } from "react"
import { Imagine } from "@/components/ui/imagine"
import { avertizeaza, ctx } from "@/lib/context"
import { cn } from "@/lib/utils"

export function Lucrari() {
  const { piese, imagini } = ctx()
  if (!piese.length) avertizeaza("Pagina Lucrări nu are nicio poză (public/piese.js).")
  return (
    <section id="sus" aria-labelledby="titlu-lucrari" className="inchis bg-background">
      <div className="mx-auto max-w-[1600px] px-4 pt-36 pb-20 md:px-10 md:pt-48 md:pb-28">
        <div className="flex flex-col items-center text-center">
          <h1 id="titlu-lucrari" className="text-[clamp(3.75rem,8.4vw,8.5rem)] leading-[0.92] font-light tracking-[-0.02em]">Lucrări</h1>
          <p className="text-intro mt-6 max-w-[30em] text-muted-foreground">Lucruri din atelier, ca să vezi cum arată. Nu e un catalog. Dacă vrei altceva, ne scrii.</p>
        </div>
        <ul className={cn("galerie mt-14 md:mt-20", piese.length > 3 && "galerie-multe")}>
          {piese.map((p, i) => {
            const info = imagini[p.fisier]
            // Pozele decupate stau pe un cartonaș 4:5; celelalte își păstrează proporțiile
            const r = p.decupata || !info ? 0.8 : info.latime / info.inaltime
            return (
              <li key={p.fisier} style={{ "--r": r.toFixed(4) } as CSSProperties} className="apare relative overflow-hidden rounded-[24px] bg-card">
                {p.decupata && <div aria-hidden className="lumina absolute -inset-[10%]" />}
                <Imagine fisier={p.fisier} alt={p.alt} prioritar={i < 2}
                  sizes="(max-width: 639px) 100vw, (max-width: 1100px) 50vw, 34vw"
                  className={p.decupata ? "obiect absolute inset-[9%] size-[82%] object-contain" : "absolute inset-0 size-full object-cover"} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
