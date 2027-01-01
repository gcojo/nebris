/* „Orice formă, strat cu strat”: desenul din straturi care se reface la derulare.
   Desenul e în src/client/forme.ts. */
const NUME = ["Piese tehnice", "Obiecte pentru casă", "Machete"] as const

export function Forme() {
  return (
    <section id="forme" aria-labelledby="titlu-forme" className="inchis bg-background">
      <div data-forme-zona className="motion-safe:h-[300vh]">
        <div className="sticky top-0 flex h-svh min-h-[560px] flex-col items-center overflow-hidden pt-26 text-center">
          <h2 id="titlu-forme" className="titlu-mare relative z-10 px-6">Orice formă, <em>strat cu strat</em></h2>
          <canvas data-forme-panza role="img" aria-label="Desen din straturi: o roată dințată, apoi o vază, apoi un munte." className="min-h-0 w-full flex-1" />
          <ol className="forme-pasi pagina relative z-10 flex justify-center gap-x-10 pb-28 font-titlu text-[clamp(1.5rem,2.2vw,2rem)] max-md:grid md:pb-14">
            {NUME.map((t, i) => (
              <li key={t} aria-current={i === 0 ? "step" : undefined} className="border-t pt-3 text-muted-foreground transition-[color,border-color,opacity] duration-500 max-md:col-start-1 max-md:row-start-1 max-md:opacity-0 aria-[current]:border-primary aria-[current]:text-foreground max-md:aria-[current]:opacity-100 md:max-w-72 md:flex-1 motion-reduce:text-foreground max-md:motion-reduce:col-auto max-md:motion-reduce:row-auto max-md:motion-reduce:opacity-100">{t}</li>
            ))}
          </ol>
        </div>
      </div>
      <div aria-hidden className="spre-deschis h-[46vh]" />
    </section>
  )
}
