/* Face HTML-ul fiecărei pagini, la build și în npm run dev.
   Textul există în pagină și fără JavaScript. */
import { renderToStaticMarkup } from "react-dom/server"
import { CePrintam, LegaturaLucrari } from "@/components/ce-printam"
import { Document, type Meta, type Resurse } from "@/components/document"
import { Forme } from "@/components/forme"
import { Intrare } from "@/components/intrare"
import { Lucrari } from "@/components/lucrari"
import { Confidentialitate, Negasit } from "@/components/pagini-simple"
import { Contact, CumComanzi, Intrebari } from "@/components/restul"
import { Trofeu } from "@/components/trofeu"
import { type Pagina, seteazaContext } from "@/lib/context"
import { incarcaConfig, incarcaManifest, incarcaPiese } from "@/lib/date"

// Fișierul scris pentru fiecare pagină și adresa ei publică
export const PAGINI: Record<Pagina, { fisier: string; meta: Meta }> = {
  acasa: {
    fisier: "index.html",
    meta: { titlu: "Nebris | Printare 3D la comandă", descriere: "Nebris este un atelier de printare 3D la comandă. Piese de schimb, prototipuri, decorațiuni, machete sau altceva. Ne scrii ideea, noi o printăm.", cale: "/" },
  },
  lucrari: {
    fisier: "lucrari.html",
    meta: { titlu: "Lucrări | Nebris, printare 3D", descriere: "Poze cu lucruri printate 3D în atelierul Nebris.", cale: "/lucrari" },
  },
  confidentialitate: {
    fisier: "confidentialitate.html",
    meta: { titlu: "Confidențialitate | Nebris", descriere: "Ce date folosește site-ul Nebris. Fără cookie-uri și fără urmărire.", cale: "/confidentialitate" },
  },
  negasit: {
    fisier: "404.html",
    meta: { titlu: "Pagina nu există | Nebris", descriere: "Pagina căutată nu există pe site-ul Nebris.", cale: "/404", indexabil: false },
  },
}

function Continut({ pagina }: { pagina: Pagina }) {
  switch (pagina) {
    case "acasa":
      return <><Intrare /><Forme /><CePrintam /><LegaturaLucrari /><CumComanzi /><Intrebari /><div aria-hidden className="spre-inchis h-[46vh]" /><Contact /></>
    case "lucrari":
      return <><Lucrari /><Trofeu /><Contact /></>
    case "confidentialitate":
      return <Confidentialitate />
    case "negasit":
      return <Negasit />
  }
}

export function randeaza(pagina: Pagina, resurse: Resurse, dev: boolean) {
  const avertizari = new Set<string>()
  seteazaContext({ pagina, dev, config: incarcaConfig(), piese: incarcaPiese(), imagini: incarcaManifest(), avertizari })
  const simpla = pagina === "confidentialitate" || pagina === "negasit"
  const html = "<!doctype html>" + renderToStaticMarkup(
    <Document meta={PAGINI[pagina].meta} resurse={resurse} faraContact={simpla}><Continut pagina={pagina} /></Document>,
  )
  return { html, avertizari: [...avertizari] }
}

export { incarcaConfig, incarcaPiese }
