// Scorurile Lighthouse pe mobil pentru ambele pagini.
// Folosire: node unelte/lighthouse.mjs <eticheta> [adresa]
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { chromium } from "@playwright/test"

const eticheta = process.argv[2] ?? "acum"
const baza = process.argv[3] ?? "http://localhost:4173"
fs.mkdirSync("capturi/lh", { recursive: true })
const rezultat = {}
for (const [nume, cale] of [["index", "/"], ["lucrari", "/lucrari"]]) {
  const iesire = `capturi/lh/${eticheta}-${nume}.json`
  execFileSync(process.execPath, ["node_modules/lighthouse/cli/index.js", baza + cale, "--quiet", "--chrome-flags=--headless=new", "--output=json", `--output-path=${iesire}`],
    { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: "ignore" })
  const r = JSON.parse(fs.readFileSync(iesire, "utf8"))
  const s = Object.fromEntries(["performance", "accessibility", "best-practices", "seo"].map((c) => [c, Math.round(r.categories[c].score * 100)]))
  const a = r.audits
  console.log(nume, JSON.stringify(s), "LCP", a["largest-contentful-paint"].displayValue, "TBT", a["total-blocking-time"].displayValue, "CLS", a["cumulative-layout-shift"].displayValue, "FCP", a["first-contentful-paint"].displayValue, "SI", a["speed-index"].displayValue)
  for (const x of Object.values(a)) if (x.score !== null && x.score < 0.9 && !["informative", "notApplicable", "manual"].includes(x.scoreDisplayMode)) console.log("   -", x.id, x.displayValue ?? "")
  rezultat[nume] = s
}
