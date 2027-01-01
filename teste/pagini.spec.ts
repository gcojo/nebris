/* Ambele pagini: se încarcă fără erori, fără derulare pe orizontală, cu text și fără JavaScript. */
import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"

const PAGINI = [["principală", "/"], ["Lucrări", "/lucrari"]] as const
const LATIMI = [[320, 640], [375, 812], [768, 1024], [844, 390], [1440, 900], [1920, 1080], [2560, 1440]] as const

// Strânge erorile din consolă, din pagină și cererile eșuate
function pandaErori(page: Page) {
  const erori: string[] = []
  page.on("pageerror", (e) => erori.push("pagină: " + e.message))
  page.on("console", (m) => { if (m.type() === "error") erori.push("consolă: " + m.text()) })
  page.on("requestfailed", (r) => erori.push("cerere eșuată: " + r.url()))
  page.on("response", (r) => { if (r.status() >= 400 && !r.url().endsWith("/favicon.ico")) erori.push(`${r.status()}: ${r.url()}`) })
  return erori
}

// Derulează încet până jos, ca să se încarce tot (poze leneșe, desene)
async function deruleazaTot(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
  })
}

for (const [nume, cale] of PAGINI) {
  test.describe(`Pagina ${nume}`, () => {
    for (const [w, h] of LATIMI) {
      test(`${w}×${h}: fără erori și fără derulare pe orizontală`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h })
        const erori = pandaErori(page)
        const r = await page.goto(cale)
        expect(r?.status()).toBe(200)
        await deruleazaTot(page)
        await page.waitForLoadState("networkidle")
        const lat = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, fer: document.documentElement.clientWidth }))
        expect(lat.doc, "derulare pe orizontală").toBeLessThanOrEqual(lat.fer)
        expect(erori).toEqual([])
      })
    }

    // Textul mărit de două ori din setările browserului (fără zoom pe pagină)
    for (const [w, h] of [[375, 812], [1280, 800]] as const) {
      test(`${w}×${h}, text mărit la 200%: nimic nu iese din pagină`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h })
        await page.goto(cale)
        await page.addStyleTag({ content: "html{font-size:200%!important}" })
        const r = await page.evaluate(() => ({
          doc: document.documentElement.scrollWidth, fer: document.documentElement.clientWidth,
          titlu: parseFloat(getComputedStyle(document.querySelector("h1")!).fontSize),
        }))
        expect(r.doc, "derulare pe orizontală").toBeLessThanOrEqual(r.fer)
        expect(r.titlu, "titlul crește odată cu textul").toBeGreaterThanOrEqual(w < 600 ? 70 : 60)
      })
    }

    test("are titlu, descriere, limba română și un singur h1", async ({ page }) => {
      await page.goto(cale)
      await expect(page.locator("html")).toHaveAttribute("lang", "ro")
      await expect(page).toHaveTitle(/Nebris/)
      await expect(page).not.toHaveTitle(/Nebris 3D/)
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy()
      await expect(page.locator("h1")).toHaveCount(1)
    })

    test("textul există și fără JavaScript", async ({ browser, baseURL }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL })
      const page = await ctx.newPage()
      await page.goto(cale)
      await expect(page.locator("h1")).toBeVisible()
      expect((await page.locator("main").innerText()).length).toBeGreaterThan(200)
      await ctx.close()
    })

    test("accesibilitate (axe): fără probleme", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.goto(cale)
      await deruleazaTot(page)
      const rez = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze()
      expect(rez.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([])
    })

    test("numele e „Nebris”, niciodată „Nebris 3D”", async ({ page }) => {
      await page.goto(cale)
      expect(await page.content()).not.toMatch(/Nebris 3D/i)
    })
  })
}

test("o adresă care nu există primește pagina 404", async ({ page }) => {
  const r = await page.goto("/nu-exista-pagina")
  expect(r?.status()).toBe(404)
  await expect(page.locator("h1")).toContainText("nu există")
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex")
})

test("pagina de confidențialitate se deschide", async ({ page }) => {
  const r = await page.goto("/confidentialitate")
  expect(r?.status()).toBe(200)
  await expect(page.locator("h1")).toHaveText("Confidențialitate")
})
