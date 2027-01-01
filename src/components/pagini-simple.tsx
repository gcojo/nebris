/* Paginile mici: confidențialitate și „pagina nu există”. */
import { Imagine } from "@/components/ui/imagine"
import { Buton } from "@/components/ui/buton"
import { avertizeaza, ctx, LIPSA } from "@/lib/context"

const Sectiune = ({ titlu, children }: { titlu: string; children: React.ReactNode }) => (
  <>
    <h2 className="mt-12 text-[2.125rem] leading-tight">{titlu}</h2>
    <p className="mt-3">{children}</p>
  </>
)

export function Confidentialitate() {
  const { config } = ctx()
  avertizeaza("Pagina de confidențialitate: lipsesc cât timp păstrați datele și numele celui care răspunde de ele (src/components/pagini-simple.tsx).")
  return (
    <div className="deschis min-h-screen bg-background pt-18">
      <div className="mx-auto max-w-[760px] px-6 py-20 md:py-28">
        <h1 className="titlu-mare">Confidențialitate</h1>
        <p className="text-intro mt-8">Pe scurt: site-ul nu folosește cookie-uri, nu te urmărește și nu are formulare.</p>
        <Sectiune titlu="Ce date primim">Doar ce ne spui tu, când ne suni, ne scrii pe WhatsApp sau pe email: numele, numărul, adresa de livrare și pozele trimise. Le folosim ca să îți răspundem și să facem piesa.</Sectiune>
        <Sectiune titlu="Cât le păstrăm">{LIPSA}</Sectiune>
        <Sectiune titlu="Cine mai vede datele">WhatsApp, dacă ne scrii acolo, după regulile lui. Curierul, pentru livrare. Cloudflare, serviciul care găzduiește site-ul, poate păstra pentru scurt timp date tehnice, cum ar fi adresa IP.</Sectiune>
        <Sectiune titlu="Drepturile tale">Poți cere oricând să vezi datele tale, să le corectăm sau să le ștergem. Poți depune și o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal.</Sectiune>
        <h2 className="mt-12 text-[2.125rem] leading-tight">Cine răspunde de date</h2>
        <p className="mt-3">
          {config.firma || `${config.nume}, ${LIPSA}`}
          <br />Email: {config.email ? <a href={`mailto:${config.email}`} className="underline underline-offset-4">{config.email}</a> : LIPSA}
        </p>
      </div>
    </div>
  )
}

export function Negasit() {
  return (
    <section className="inchis relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-6 pt-28 pb-20 text-center">
      <div aria-hidden className="ceata absolute inset-0 -z-10"><Imagine fisier="relief-contact.webp" sizes="100vw" className="size-full object-cover" /></div>
      <h1 className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.96] font-light tracking-[-0.02em]">Pagina asta <em>nu există</em></h1>
      <p className="text-intro mt-6 max-w-[26em]">Poate adresa s-a schimbat sau are o greșeală. Restul site-ului e aici.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Buton href="/" size="lg">Pagina principală</Buton>
        <Buton href="/lucrari" size="lg" variant="sticla">Lucrări</Buton>
      </div>
    </section>
  )
}
