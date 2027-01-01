import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { Antet, BaraTelefon } from "@/components/antet"
import { CePrintam, LegaturaLucrari } from "@/components/ce-printam"
import { Forme } from "@/components/forme"
import { Intrare } from "@/components/intrare"
import { Lucrari } from "@/components/lucrari"
import { Contact, CumComanzi, Intrebari, Subsol } from "@/components/restul"
import { Trofeu } from "@/components/trofeu"
import { PAGINA, type Pagina } from "@/lib/date"

function Site() {
  const [pagina, setPagina] = useState<Pagina>(PAGINA)
  // Când vii de pe altă pagină, direct la o secțiune (index.html#cum-comanzi)
  useEffect(() => {
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" })
  }, [])
  // Doar în fișierul de previzualizare: ambele pagini stau în același fișier.
  useEffect(() => {
    if (!window.PREVIZUALIZARE) return
    const f = (e: MouseEvent) => {
      const h = (e.target as Element).closest?.("a")?.getAttribute("href") ?? ""
      const m = h.match(/^\.\/(index|lucrari)\.html(#.+)?$/)
      if (!m) return
      e.preventDefault()
      setPagina(m[1] === "lucrari" ? "lucrari" : "acasa")
      setTimeout(() => (m[2] ? document.querySelector(m[2])?.scrollIntoView({ behavior: "instant" }) : scrollTo({ top: 0, behavior: "instant" })), 60)
    }
    document.addEventListener("click", f)
    return () => document.removeEventListener("click", f)
  }, [])
  return (
    <div key={pagina}>
      <a href="#continut" className="deschis fixed -top-24 left-4 z-60 rounded-full bg-background px-5 py-3 focus:top-4">Sari la conținut</a>
      <Antet pagina={pagina} />
      <main id="continut">
        {pagina === "lucrari" ? (
          <>
            <Lucrari />
            <Trofeu />
          </>
        ) : (
          <>
            <Intrare />
            <Forme />
            <CePrintam />
            <LegaturaLucrari />
            <CumComanzi />
            <Intrebari />
          </>
        )}
        <Contact />
      </main>
      <Subsol pagina={pagina} />
      <BaraTelefon />
    </div>
  )
}

createRoot(document.getElementById("root")!).render(<Site />)
