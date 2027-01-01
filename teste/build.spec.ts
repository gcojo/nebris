/* Build-ul cu date de probă: sitemap, adrese canonice, imagine de distribuire
   cu adresă completă și date structurate doar din config.js. config.js nu e atins. */
import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

const DOMENIU = "https://exemplu-nebris.ro"
// Date de probă, doar pentru acest build (config.js rămâne cum e)
const PROBA = { domeniu: DOMENIU + "/", telefon: "0712 345 678", email: "atelier@exemplu-nebris.ro", oras: "Brașov" }
const IESIRE = "dist-test"
const citeste = (f: string) => fs.readFileSync(path.join(IESIRE, f), "utf8")

test.describe.configure({ mode: "serial" })

test.beforeAll(() => {
  execSync(`npx vite build --outDir ${IESIRE} --emptyOutDir --logLevel error`, { env: { ...process.env, NEBRIS_TEST_CONFIG: JSON.stringify(PROBA) }, stdio: "pipe" })
})
test.afterAll(() => fs.rmSync(IESIRE, { recursive: true, force: true }))

test("sitemap.xml și robots.txt folosesc domeniul", () => {
  const sitemap = citeste("sitemap.xml")
  expect(sitemap).toContain(`<loc>${DOMENIU}/</loc>`)
  expect(sitemap).toContain(`<loc>${DOMENIU}/lucrari</loc>`)
  expect(sitemap).not.toContain("404")
  expect(citeste("robots.txt")).toContain(`Sitemap: ${DOMENIU}/sitemap.xml`)
})

test("adrese canonice și imagine de distribuire cu adresă completă", () => {
  expect(citeste("index.html")).toContain(`<link rel="canonical" href="${DOMENIU}/"/>`)
  expect(citeste("lucrari.html")).toContain(`<link rel="canonical" href="${DOMENIU}/lucrari"/>`)
  expect(citeste("index.html")).toContain(`<meta property="og:image" content="${DOMENIU}/poze/distribuire.jpg"/>`)
  expect(citeste("404.html")).not.toContain('rel="canonical"')
})

test("datele structurate conțin doar ce e în config.js", () => {
  const html = citeste("index.html")
  const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1]
  expect(json).toBeTruthy()
  const date = JSON.parse(json!)
  const permise = ["@context", "@type", "name", "url", "logo", "telephone", "email", "address"]
  expect(Object.keys(date).filter((k) => !permise.includes(k))).toEqual([])
  expect(date.name).toBe("Nebris")
  expect(date.url).toBe(`${DOMENIU}/`)
})

test("nicio resursă de pe alte site-uri, niciun cookie", () => {
  for (const f of ["index.html", "lucrari.html", "confidentialitate.html", "404.html"]) {
    const html = citeste(f)
    const externe = [...html.matchAll(/(?:src|href|srcSet|imageSrcSet)="([^"]+)"/g)].map((m) => m[1]).filter((u) => /^(https?:)?\/\//.test(u))
    // Singurele adrese complete permise: WhatsApp și propriul domeniu (canonical, og)
    expect(externe.filter((u) => !u.startsWith("https://wa.me/") && !u.startsWith(DOMENIU)), f).toEqual([])
    expect(html).not.toMatch(/document\.cookie|localStorage|googletagmanager|analytics/)
  }
})

test("fișierele de lucru nu se publică", () => {
  for (const f of ["config.js", "piese.js", "poze/CITESTE.txt"]) expect(fs.existsSync(path.join(IESIRE, f)), f).toBe(false)
})

test("cu telefon: butoane Sună și WhatsApp, cu mesaje potrivite secțiunii", () => {
  const html = citeste("index.html")
  expect(html).toContain('href="tel:+40712345678"')
  const mesaje = [...html.matchAll(/href="https:\/\/wa\.me\/40712345678\?text=([^"]+)"/g)].map((m) => decodeURIComponent(m[1].replace(/&amp;/g, "&")))
  expect(mesaje.length).toBeGreaterThan(5)
  expect(new Set(mesaje).size).toBeGreaterThan(5)
  expect(mesaje.some((m) => m.includes("piesă de schimb"))).toBe(true)
  expect(citeste("lucrari.html")).toContain(encodeURIComponent("Am văzut lucrările"))
  // Emailul și orașul apar în contact; firma lipsește, deci rândul ei nu apare
  expect(html).toContain("mailto:atelier@exemplu-nebris.ro")
  expect(html).toContain("Brașov")
  expect(html).not.toContain("[DE COMPLETAT]")
})

test("datele structurate iau telefonul, emailul și orașul din config", () => {
  const date = JSON.parse(citeste("index.html").match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1])
  expect(date.telephone).toBe(PROBA.telefon)
  expect(date.email).toBe(PROBA.email)
  expect(date.address.addressLocality).toBe(PROBA.oras)
})
