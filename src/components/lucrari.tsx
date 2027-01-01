/* Pagina Lucrări: doar poze, din public/piese.js */
import { ctx } from "@/lib/context"
import { cn } from "@/lib/utils"

export function Lucrari() {
  const { piese } = ctx()
  return (
    <section id="sus" aria-labelledby="titlu-lucrari" className="inchis bg-background">
      <div className="mx-auto max-w-[1600px] px-4 pt-36 pb-20 md:px-10 md:pt-48 md:pb-28">
        <div className="flex flex-col items-center text-center">
          <h1 id="titlu-lucrari" className="text-[clamp(60px,8.4vw,136px)] leading-[0.92] font-light tracking-[-0.02em]">Lucrări</h1>
          <p className="text-intro mt-6 max-w-[30em] text-muted-foreground">Lucruri din atelier, ca să vezi cum arată. Nu e un catalog. Dacă vrei altceva, ne scrii.</p>
        </div>
        <ul className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3 lg:gap-6">
          {piese.map((p) => (
            <li key={p.fisier} className="apare relative aspect-square overflow-hidden rounded-[24px] bg-card lg:aspect-4/5">
              <div aria-hidden className="lumina absolute -inset-[10%]" />
              <img src={`/poze/${p.fisier}`} alt={p.alt} loading="lazy" decoding="async" className={cn(p.decupata ? "obiect absolute inset-[9%] size-[82%] object-contain" : "absolute inset-0 size-full object-cover")} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
