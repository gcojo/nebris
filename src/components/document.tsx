/* Scheletul fiecărei pagini: <head> cu titlu, descriere, adrese și fonturi,
   apoi bara de sus, conținutul, subsolul și scriptul mic de la final. */
import type { ReactNode } from "react"
import { Antet, BaraTelefon } from "@/components/antet"
import { Subsol } from "@/components/restul"
import { ctx } from "@/lib/context"
import { adresaCompleta, dateStructurate } from "@/lib/seo"

export type Resurse = {
  css: string // în build: tot CSS-ul, pus direct în pagină; în dev: gol
  js: string // adresa scriptului
  fonturi: string[] // fonturile de preîncărcat (cele din primul ecran)
  preincarcari?: ReactNode // imaginile din primul ecran, dacă pagina are
}

export type Meta = { titlu: string; descriere: string; cale: string; indexabil?: boolean }

export function Document({ meta, resurse, children, faraContact }: { meta: Meta; resurse: Resurse; children: ReactNode; faraContact?: boolean }) {
  const { dev, pagina, config } = ctx()
  const canonica = meta.indexabil === false ? null : adresaCompleta(meta.cale)
  const imagine = adresaCompleta("/poze/distribuire.jpg")
  const date = pagina === "acasa" ? dateStructurate() : null
  return (
    <html lang="ro">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>{meta.titlu}</title>
        <meta name="description" content={meta.descriere} />
        {meta.indexabil === false && <meta name="robots" content="noindex" />}
        {canonica && <link rel="canonical" href={canonica} />}
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="ro_RO" />
        <meta property="og:site_name" content={config.nume} />
        <meta property="og:title" content={meta.titlu} />
        <meta property="og:description" content={meta.descriere} />
        {canonica && <meta property="og:url" content={canonica} />}
        {imagine && <meta property="og:image" content={imagine} />}
        {imagine && <meta property="og:image:width" content="1200" />}
        {imagine && <meta property="og:image:height" content="630" />}
        {imagine && <meta property="og:image:alt" content="Nebris, printare 3D la comandă" />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#0B1511" />
        <meta name="format-detection" content="telephone=no" />
        <link rel="icon" href="/logo/nebris-profil.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/logo/nebris-profil.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo/nebris-profil.png" />
        {resurse.fonturi.map((f) => <link key={f} rel="preload" href={f} as="font" type="font/woff2" crossOrigin="" />)}
        {resurse.preincarcari}
        {dev ? <link rel="stylesheet" href="/src/index.css" /> : <style dangerouslySetInnerHTML={{ __html: resurse.css }} />}
        {date && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(date).replace(/</g, "\\u003c") }} />}
      </head>
      <body data-pagina={pagina}>
        <a href="#continut" className="deschis fixed -top-24 left-4 z-60 rounded-full bg-background px-5 py-3 outline-none focus:top-4 focus-visible:ring-2 focus-visible:ring-ring">Sari la conținut</a>
        <Antet />
        <main id="continut" tabIndex={-1} className="outline-none">{children}</main>
        <Subsol />
        {!faraContact && <BaraTelefon />}
        {dev ? <script type="module" src={resurse.js} /> : <script defer src={resurse.js} />}
      </body>
    </html>
  )
}
