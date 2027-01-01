/* Bara de sus, meniul de pe telefon și bara cu butoane de jos, de pe telefon.
   Comportamentul (umbra la derulare, secțiunea curentă, meniul) e în src/client/antet.ts. */
import { XIcon } from "lucide-react"
import { Buton, ButonContact } from "@/components/ui/buton"
import { MESAJ, telefon, whatsapp } from "@/lib/contact"
import { ctx } from "@/lib/context"

export const MENIU = [
  ["Ce printăm", "/#ce-printam"],
  ["Lucrări", "/lucrari"],
  ["Cum comanzi", "/#cum-comanzi"],
  ["Contact", "#contact"],
] as const

// Pe pagina principală legăturile rămân în pagină; pe celelalte, „#contact” există doar unde e secțiunea.
export function adresa(h: string) {
  const { pagina } = ctx()
  if (pagina === "acasa") return h.replace(/^\/#/, "#")
  if (h === "#contact" && pagina !== "lucrari") return "/#contact"
  return h
}

const Scris = () => <img src="/logo/nebris-scris-fundal-inchis.svg" alt="Nebris" width={809} height={155} className="h-5.5 w-auto" />

export function Antet() {
  const { pagina } = ctx()
  const suna = telefon()
  return (
    <header id="antet" className="group/antet inchis fixed inset-x-0 top-0 z-40 transition-[background-color] duration-500 data-jos:bg-background/95 data-jos:backdrop-blur-lg">
      <div className="mx-auto grid h-18 max-w-[1600px] grid-cols-[1fr_auto] items-center px-6 transition-[height] duration-500 md:h-25 md:grid-cols-[1fr_auto_1fr] md:px-10 md:group-data-jos/antet:h-18">
        <a href={pagina === "acasa" ? "#sus" : "/"} aria-label={pagina === "acasa" ? "Nebris, începutul paginii" : "Nebris, pagina principală"} className="flex min-h-11 w-fit items-center rounded-sm"><Scris /></a>
        <nav aria-label="Meniu principal" className="hidden md:block">
          <ul className="flex gap-8 lg:gap-10">
            {MENIU.map(([nume, h]) => (
              <li key={h}>
                <a href={adresa(h)} aria-current={pagina === "lucrari" && h === "/lucrari" ? "page" : undefined} className="relative block rounded-sm py-3 text-base text-foreground/90 transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-400 hover:text-foreground hover:after:scale-x-100 aria-[current]:after:scale-x-100">{nume}</a>
              </li>
            ))}
          </ul>
        </nav>
        {suna ? <Buton href={suna.href} lipsa={suna.lipsa} variant="fildes" size="sm" className="hidden justify-self-end md:inline-flex">Sună</Buton> : <span className="hidden md:block" />}
        <button type="button" commandfor="meniu" command="show-modal" aria-haspopup="dialog" className="-mr-3 flex h-11 items-center rounded-full px-3 text-base font-medium tracking-[0.02em] outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden">Meniu</button>
      </div>
      <dialog id="meniu" aria-label="Meniul site-ului" className="meniu inchis">
        <div className="flex h-18 items-center justify-between px-6">
          <Scris />
          <button type="button" commandfor="meniu" command="close" className="-mr-3 flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <XIcon className="size-5" aria-hidden /><span className="sr-only">Închide meniul</span>
          </button>
        </div>
        <ul className="flex flex-1 flex-col justify-center gap-3 px-6 pb-16">
          {MENIU.map(([nume, h]) => <li key={h}><a href={adresa(h)} className="block rounded-sm py-1.5 font-titlu text-5xl outline-none focus-visible:ring-2 focus-visible:ring-ring">{nume}</a></li>)}
        </ul>
      </dialog>
    </header>
  )
}

/* Pe telefon: Sună și WhatsApp mereu la îndemână. Dispare dacă nu avem niciun număr. */
export function BaraTelefon() {
  const { pagina } = ctx()
  const suna = telefon()
  const scrie = whatsapp(pagina === "lucrari" ? MESAJ.lucrari : MESAJ.intrare)
  if (!suna && !scrie) return null
  return (
    <div id="bara-telefon" className="inchis fixed inset-x-0 bottom-0 z-30 flex gap-3 bg-background/92 px-6 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-lg transition-transform duration-500 data-ascunsa:translate-y-full md:hidden *:flex-1">
      <ButonContact legatura={suna} variant="sticla">Sună</ButonContact>
      <ButonContact legatura={scrie} variant="default">WhatsApp</ButonContact>
    </div>
  )
}
