import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { linkTelefon, linkWhatsApp, type Pagina } from "@/lib/date"
import { cn } from "@/lib/utils"

export const MENIU = [["Ce printăm", "./index.html#ce-printam"], ["Lucrări", "./lucrari.html"], ["Cum comanzi", "./index.html#cum-comanzi"], ["Contact", "#contact"]] as const
// Pe pagina principală, legăturile rămân în pagină.
export const adresa = (h: string, pagina: Pagina) => (pagina === "acasa" ? h.replace("./index.html", "") : h)
const Scris = () => <img src="./logo/nebris-scris-fundal-inchis.svg" alt="Nebris" width={809} height={155} className="h-5.5 w-auto" />

export function Antet({ pagina }: { pagina: Pagina }) {
  const [jos, setJos] = useState(false)
  const [curent, setCurent] = useState("")
  useEffect(() => {
    const f = () => setJos(scrollY > 80)
    f()
    addEventListener("scroll", f, { passive: true })
    const obs = new IntersectionObserver(
      (l) => l.forEach((x) => setCurent((c) => (x.isIntersecting ? "#" + x.target.id : c === "#" + x.target.id ? "" : c))),
      { rootMargin: "-45% 0px -54% 0px" },
    )
    MENIU.forEach(([, h]) => { const id = adresa(h, pagina); const s = id.startsWith("#") && document.querySelector(id); if (s) obs.observe(s) })
    return () => { removeEventListener("scroll", f); obs.disconnect() }
  }, [pagina])
  return (
    <header className={cn("inchis fixed inset-x-0 top-0 z-40 transition-colors duration-500", jos && "bg-background/95 backdrop-blur-lg")}>
      <div className={cn("mx-auto grid max-w-[1600px] grid-cols-[1fr_auto] items-center px-6 transition-[height] duration-500 md:grid-cols-[1fr_auto_1fr] md:px-10", jos ? "h-18" : "h-18 md:h-25")}>
        <a href={pagina === "acasa" ? "#sus" : "./index.html"} aria-label={pagina === "acasa" ? "Nebris, sus" : "Nebris, pagina principală"} className="flex min-h-11 w-fit items-center rounded-sm"><Scris /></a>
        <nav aria-label="Meniu principal" className="hidden md:block">
          <ul className="flex gap-8 lg:gap-10">
            {MENIU.map(([nume, h]) => (
              <li key={h}><a href={adresa(h, pagina)} aria-current={(pagina === "lucrari" && h === "./lucrari.html") ? "page" : (pagina === "acasa" && curent === adresa(h, pagina)) || undefined} className="relative block rounded-sm py-3 text-base text-foreground/90 transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-400 hover:text-foreground hover:after:scale-x-100 aria-[current]:after:scale-x-100">{nume}</a></li>
            ))}
          </ul>
        </nav>
        <Button asChild variant="fildes" size="sm" className="hidden justify-self-end md:inline-flex"><a href={linkTelefon}>Sună</a></Button>
        <Sheet>
          <SheetTrigger asChild><Button variant="ghost" size="sm" className="-mr-5 hover:bg-transparent md:hidden">Meniu</Button></SheetTrigger>
          <SheetContent className="inchis w-full border-0 sm:max-w-full">
            <SheetHeader className="h-18 justify-center px-6 py-0">
              <SheetTitle><Scris /></SheetTitle>
              <SheetDescription className="sr-only">Meniul site-ului</SheetDescription>
            </SheetHeader>
            <ul className="flex flex-1 flex-col justify-center gap-3 px-6 pb-16">
              {MENIU.map(([nume, h]) => <li key={h}><SheetClose asChild><a href={adresa(h, pagina)} className="block py-1.5 font-titlu text-5xl">{nume}</a></SheetClose></li>)}
            </ul>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export function BaraTelefon() {
  const [ascunsa, setAscunsa] = useState(true)
  useEffect(() => {
    const t = [document.getElementById("intrare-actiuni"), document.getElementById("contact")]
    const vazute = new Set<Element>()
    const o = new IntersectionObserver((l) => { l.forEach((x) => (x.isIntersecting ? vazute.add(x.target) : vazute.delete(x.target))); setAscunsa(vazute.size > 0) })
    t.forEach((e) => e && o.observe(e))
    return () => o.disconnect()
  }, [])
  return (
    <div className="inchis fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-3 bg-background/92 px-6 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
      <Button asChild variant="sticla"><a href={linkTelefon}>Sună</a></Button>
      <Button asChild variant={ascunsa ? "sticla" : "default"}><a href={linkWhatsApp()} target="_blank" rel="noopener">WhatsApp</a></Button>
    </div>
  )
}
