// Capturi ale ambelor pagini, la mai multe lățimi, ca să comparăm înainte și după.
// Folosire: node unelte/capturi.mjs <folder> [adresa]   (adresa implicită: http://localhost:4173)
import { chromium } from "@playwright/test"
import fs from "node:fs"

const folder = process.argv[2] ?? "capturi/acum"
const baza = process.argv[3] ?? "http://localhost:4173"
const LATIMI = [[375, 812], [768, 1024], [1440, 900], [1920, 1080], [844, 390]]
const PAGINI = [["index", "/"], ["lucrari", "/lucrari"]]
fs.mkdirSync(folder, { recursive: true })

const b = await chromium.launch()
const raport = []
for (const [w, h] of LATIMI) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "no-preference" })
  for (const [numeP, p] of PAGINI) {
    const pg = await ctx.newPage()
    const erori = []
    pg.on("pageerror", (e) => erori.push(e.message))
    pg.on("console", (m) => m.type() === "error" && erori.push(m.text()))
    pg.on("requestfailed", (r) => erori.push("cerere eșuată: " + r.url()))
    await pg.goto(`${baza}${p}`, { waitUntil: "networkidle" })
    await pg.waitForTimeout(1500)
    const nume = `${numeP}-${w}x${h}`
    await pg.screenshot({ path: `${folder}/${nume}-sus.png` })
    // Derulăm încet până jos, ca animațiile legate de derulare să ajungă la capăt
    const inalt = await pg.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < inalt; y += h * 0.8) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(120) }
    await pg.waitForTimeout(600)
    const lat = await pg.evaluate(() => ({ doc: document.documentElement.scrollWidth, fer: innerWidth }))
    await pg.screenshot({ path: `${folder}/${nume}-tot.png`, fullPage: true })
    raport.push({ pagina: nume, inaltime: inalt, derulareOrizontala: lat.doc > lat.fer ? `${lat.doc} > ${lat.fer}` : "nu", erori })
    await pg.close()
  }
  await ctx.close()
}
await b.close()
fs.writeFileSync(`${folder}/raport.json`, JSON.stringify(raport, null, 2))
console.log(JSON.stringify(raport, null, 2))
