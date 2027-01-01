/* Contactul după config.js: fără număr sau email, butoanele dispar în varianta publicată
   și apar punctate în npm run dev. (config.js e gol cât timp nu e completat.) */
import fs from "node:fs"
import vm from "node:vm"
import { expect, test } from "@playwright/test"

const fereastra: { CONFIG?: Record<string, string> } = {}
vm.runInNewContext(fs.readFileSync("public/config.js", "utf8"), { window: fereastra })
const config = fereastra.CONFIG ?? {}

test("fără telefon: niciun buton „Sună” publicat; cu telefon: legătură tel:", async ({ page }, info) => {
  await page.goto("/")
  const tel = page.locator('a[href^="tel:"]')
  if (config.telefon) await expect(tel.first()).toBeAttached()
  else if (info.project.name === "publicat") {
    await expect(tel).toHaveCount(0)
    await expect(page.getByRole("link", { name: "Sună" })).toHaveCount(0)
  }
})

test("fără WhatsApp: niciun buton publicat; în dev apar punctate", async ({ page }, info) => {
  await page.goto("/")
  const wa = page.locator('a[href^="https://wa.me/"]')
  if (config.whatsapp || config.telefon) { await expect(wa.first()).toBeAttached(); return }
  if (info.project.name === "publicat") {
    await expect(wa).toHaveCount(0)
    await expect(page.locator("[data-lipsa]")).toHaveCount(0)
  } else {
    await expect(page.locator("[data-lipsa]").first()).toBeAttached()
  }
})

test("[DE COMPLETAT] nu apare pe paginile publicate principale", async ({ page }, info) => {
  test.skip(info.project.name !== "publicat", "în dev lipsurile se văd intenționat")
  for (const cale of ["/", "/lucrari"]) {
    await page.goto(cale)
    expect(await page.locator("body").innerText()).not.toContain("[DE COMPLETAT]")
  }
})
