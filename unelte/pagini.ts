/* Plugin Vite: face paginile HTML din componentele din src/.
   - npm run dev: fiecare pagină se face la cerere, cu datele proaspete din config.js și piese.js
   - npm run build: paginile se scriu în dist, gata făcute, cu CSS-ul pus direct în ele,
     plus sitemap.xml, robots.txt, 404.html și _headers (pentru Cloudflare Pages) */
import fs from "node:fs"
import path from "node:path"
import { type Plugin, type ViteDevServer, runnerImport } from "vite"
import type { Pagina } from "../src/lib/context"
import { incarcaPiese } from "../src/lib/date.ts"
import { pregatesteImagini } from "./imagini.ts"

type Modul = typeof import("../src/randare")

// Adresa din browser → pagina. Merg și cu .html la final, ca la găzduire.
const ADRESE: Record<string, Pagina> = {
  "/": "acasa", "/index.html": "acasa",
  "/lucrari": "lucrari", "/lucrari.html": "lucrari",
  "/confidentialitate": "confidentialitate", "/confidentialitate.html": "confidentialitate",
  "/404": "negasit", "/404.html": "negasit",
}

const galben = (s: string) => `\x1b[33m${s}\x1b[0m`

function afiseazaAvertizari(lista: Iterable<string>) {
  const unice = [...new Set(lista)]
  if (!unice.length) return
  console.log("\n" + galben(`Nebris: ${unice.length} lucruri de completat înainte de publicare`))
  for (const a of unice) console.log(galben("  • ") + a)
  console.log("")
}

export function pagini(): Plugin {
  let radacina = process.cwd()
  let iesire = "dist"
  let avertizatDev = false

  async function serveste(server: ViteDevServer, url: string): Promise<string | null> {
    const pagina = ADRESE[url]
    if (!pagina) return null
    // Variantele imaginilor: făcute o dată, apoi doar verificate
    await pregatesteImagini(radacina, incarcaPiese().map((p) => p.fisier))
    const m = (await server.ssrLoadModule("/src/randare.tsx")) as Modul
    const { html, avertizari } = m.randeaza(pagina, { css: "", js: "/src/client/main.ts", fonturi: [] }, true)
    if (!avertizatDev) { afiseazaAvertizari(avertizari); avertizatDev = true }
    return server.transformIndexHtml(url, html)
  }

  return {
    name: "nebris-pagini",
    configResolved(c) { radacina = c.root; iesire = path.resolve(c.root, c.build.outDir) },

    // La build: imaginile se fac la început, înainte ca folderul public să fie copiat în dist
    async buildStart() {
      if (this.environment && this.environment.name !== "client") return
      await pregatesteImagini(radacina, incarcaPiese().map((p) => p.fisier))
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const url = decodeURI((req.url ?? "/").split("?")[0])
          let html = await serveste(server, url)
          let cod = 200
          // O adresă fără extensie care nu există: pagina 404, ca la găzduire
          if (!html && !path.extname(url) && !url.startsWith("/@") && !url.startsWith("/src/") && !url.startsWith("/node_modules/")) {
            html = await serveste(server, "/404")
            cod = 404
          }
          if (!html) return next()
          res.statusCode = cod
          res.setHeader("Content-Type", "text/html; charset=utf-8")
          res.end(html)
        } catch (e) {
          server.ssrFixStacktrace(e as Error)
          next(e)
        }
      })
    },

    // npm run preview: aceleași adrese fără .html și pagina 404, ca pe Cloudflare Pages
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURI((req.url ?? "/").split("?")[0])
        if (url === "/") req.url = "/index.html"
        if (path.extname(url) || url === "/") return next()
        const fisier = path.join(iesire, url + ".html")
        res.setHeader("Content-Type", "text/html; charset=utf-8")
        if (fs.existsSync(fisier)) return res.end(fs.readFileSync(fisier))
        res.statusCode = 404
        res.end(fs.readFileSync(path.join(iesire, "404.html")))
      })
    },

    async closeBundle() {
      if (this.environment && this.environment.name !== "client") return
      const active = path.join(iesire, "assets")
      const fisiere = fs.readdirSync(active)
      const js = fisiere.find((f) => f.endsWith(".js"))
      const cssFisier = fisiere.find((f) => f.endsWith(".css"))
      if (!js || !cssFisier) throw new Error("Lipsește scriptul sau CSS-ul din build")
      // CSS-ul intră direct în pagini (e mic și scutește o cerere); căile fonturilor devin absolute
      const css = fs.readFileSync(path.join(active, cssFisier), "utf8").replace(/url\(\.\//g, "url(/assets/")
      fs.rmSync(path.join(active, cssFisier))
      // Fonturile din primul ecran: titlul (drept și italic) și textul
      const fonturi = ["CormorantGaramond-latin-", "CormorantGaramond-latin-italic-", "Jost-latin-"]
        .map((p) => fisiere.find((f) => f.startsWith(p) && /^[\w-]+-[\w]{8}\.woff2$/.test(f) && (p.includes("italic") || !f.includes("italic"))))
        .filter((f): f is string => !!f)
        .map((f) => `/assets/${f}`)

      const { module: m } = await runnerImport<Modul>(path.join(radacina, "src/randare.tsx"), {
        root: radacina, configFile: false, logLevel: "error",
        resolve: { alias: { "@": path.join(radacina, "src") } },
      })
      const toate: string[] = []
      for (const pagina of Object.keys(m.PAGINI) as Pagina[]) {
        const { html, avertizari } = m.randeaza(pagina, { css, js: `/assets/${js}`, fonturi }, false)
        fs.writeFileSync(path.join(iesire, m.PAGINI[pagina].fisier), html)
        toate.push(...avertizari)
      }

      // sitemap.xml și robots.txt au nevoie de domeniu (config.js)
      const config = m.incarcaConfig()
      const robots = ["User-agent: *", "Allow: /"]
      if (config.domeniu) {
        const adrese = (["acasa", "lucrari", "confidentialitate"] as const).map((p) => config.domeniu + m.PAGINI[p].meta.cale)
        fs.writeFileSync(path.join(iesire, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adrese.map((a) => `  <url><loc>${a}</loc></url>`).join("\n")}\n</urlset>\n`)
        robots.push("", `Sitemap: ${config.domeniu}/sitemap.xml`)
      }
      fs.writeFileSync(path.join(iesire, "robots.txt"), robots.join("\n") + "\n")
      fs.writeFileSync(path.join(iesire, "_headers"), ANTETE)

      // Fișierele de lucru nu se publică: datele sunt deja în pagini
      for (const f of ["config.js", "piese.js", "poze/CITESTE.txt"]) fs.rmSync(path.join(iesire, f), { force: true })
      afiseazaAvertizari(toate)
    },
  }
}

// Antete HTTP pentru Cloudflare Pages: cache lung pentru fișierele cu amprentă,
// și reguli stricte: site-ul nu încarcă nimic de pe alte domenii.
const ANTETE = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
  X-Frame-Options: DENY

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/poze/*
  Cache-Control: public, max-age=604800

/logo/*
  Cache-Control: public, max-age=604800
`
