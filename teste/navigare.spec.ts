/* Meniul, legăturile, tastatura, mișcarea redusă și butoanele de contact. */
import { expect, test } from "@playwright/test"

test.describe("Meniul de pe telefon", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })

  test("se deschide, duce la secțiune și se închide", async ({ page }) => {
    await page.goto("/")
    const meniu = page.locator("#meniu")
    await expect(meniu).toBeHidden()
    await page.getByRole("button", { name: "Meniu" }).click()
    await expect(meniu).toBeVisible()
    await meniu.getByRole("link", { name: "Cum comanzi" }).click()
    await expect(meniu).toBeHidden()
    await expect(page).toHaveURL(/#cum-comanzi$/)
    await expect(page.locator("#cum-comanzi")).toBeInViewport()
  })

  test("se închide cu Escape și cu butonul de închidere", async ({ page }) => {
    await page.goto("/lucrari")
    await page.getByRole("button", { name: "Meniu" }).click()
    await expect(page.locator("#meniu")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.locator("#meniu")).toBeHidden()
    await page.getByRole("button", { name: "Meniu" }).click()
    await page.getByRole("button", { name: "Închide meniul" }).click()
    await expect(page.locator("#meniu")).toBeHidden()
  })

  test("legătura Lucrări din meniu deschide pagina Lucrări", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Meniu" }).click()
    await page.locator("#meniu").getByRole("link", { name: "Lucrări" }).click()
    await expect(page).toHaveURL(/\/lucrari$/)
    await expect(page.locator("h1")).toHaveText("Lucrări")
  })
})

test.describe("Meniul de pe calculator", () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test("are cele patru legături și marchează pagina Lucrări", async ({ page }) => {
    await page.goto("/lucrari")
    const nav = page.getByRole("navigation", { name: "Meniu principal" })
    await expect(nav.getByRole("link")).toHaveText(["Ce printăm", "Lucrări", "Cum comanzi", "Contact"])
    await expect(nav.getByRole("link", { name: "Lucrări" })).toHaveAttribute("aria-current", "page")
    await expect(page.getByRole("button", { name: "Meniu" })).toBeHidden()
  })
})

test("toate legăturile interne duc undeva", async ({ page, request }) => {
  // HTML-ul fiecărei pagini, cerut o singură dată; din el aflăm ce ancore (id) există
  const html = new Map<string, string>()
  const ia = async (cale: string) => {
    if (!html.has(cale)) {
      const r = await request.get(cale)
      expect(r.status(), cale).toBe(cale === "/nu-exista" ? 404 : 200)
      html.set(cale, await r.text())
    }
    return html.get(cale)!
  }
  for (const cale of ["/", "/lucrari", "/confidentialitate", "/nu-exista"]) {
    await page.goto(cale)
    const legaturi = await page.locator("a[href]").evaluateAll((a) => a.map((x) => x.getAttribute("href")!))
    for (const h of legaturi) {
      if (/^(https?:|mailto:|tel:)/.test(h)) { expect(h, "legăturile externe: doar WhatsApp").toMatch(/^(https:\/\/wa\.me\/|mailto:|tel:)/); continue }
      const [drum, ancora] = h.split("#")
      const text = await ia(drum || cale)
      if (ancora) expect(text.includes(`id="${ancora}"`), `#${ancora} pe ${drum || cale} (din ${cale})`).toBe(true)
    }
  }
})

test.describe("Tastatura", () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test("primul Tab arată „Sari la conținut”, cu contur vizibil", async ({ page }) => {
    await page.goto("/")
    await page.keyboard.press("Tab")
    const sari = page.getByRole("link", { name: "Sari la conținut" })
    await expect(sari).toBeFocused()
    await expect(sari).toBeInViewport()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/#continut$/)
  })

  test("fiecare element cu focus are un contur vizibil", async ({ page }) => {
    await page.goto("/")
    const faraContur: string[] = []
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab")
      const info = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null
        if (!e || e === document.body) return null
        const s = getComputedStyle(e)
        const vizibil = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none"
        return { vizibil, text: (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 40) }
      })
      if (info && !info.vizibil) faraContur.push(info.text)
    }
    expect(faraContur).toEqual([])
  })
})

test("cu „reduce motion”, nimic nu se mișcă la nesfârșit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.waitForTimeout(1500)
  const infinite = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length)
  expect(infinite).toBe(0)
  // Fundalul nu are video care pornește singur
  expect(await page.locator("video[autoplay]").count()).toBe(0)
  // Și muntele nu crește: rămâne imaginea
  await page.waitForTimeout(2500)
  expect(await page.locator(".scena canvas, .scena .duze").count()).toBe(0)
})

test("fundalul viu pornește după încărcare, fără erori", async ({ page }) => {
  const erori: string[] = []
  page.on("pageerror", (e) => erori.push(e.message))
  page.on("console", (m) => m.type() === "error" && erori.push(m.text()))
  await page.goto("/")
  const scena = page.locator(".scena")
  await expect(scena.locator("canvas")).toHaveCount(1, { timeout: 10000 })
  await expect(scena).toHaveAttribute("data-vizibil", "", { timeout: 5000 })
  // Duza se mișcă: poziția ei se schimbă în timp
  const poz = () => page.locator(".duza").getAttribute("style")
  const a = await poz()
  await page.waitForTimeout(800)
  expect(await poz()).not.toBe(a)
  expect(erori).toEqual([])
})

test("mesajele de WhatsApp sunt diferite după secțiune", async ({ page }) => {
  await page.goto("/")
  const mesaje = await page.locator('a[href^="https://wa.me/"]').evaluateAll((a) => a.map((x) => new URL(x.getAttribute("href")!).searchParams.get("text")))
  // Fără număr în config.js, varianta publicată nu are deloc butoane de WhatsApp
  test.skip(mesaje.length === 0, "config.js nu are încă număr de WhatsApp")
  expect(new Set(mesaje).size).toBeGreaterThan(3)
})
