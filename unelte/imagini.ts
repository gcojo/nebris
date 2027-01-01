/* Imaginile site-ului în mai multe mărimi, AVIF și WebP.
   Sursele stau în public/poze; variantele se fac în public/poze/gen (nu intră în git)
   și se refac doar când sursa se schimbă. Lista cu mărimi ajunge în imagini.json,
   pe care componentele îl citesc la randare. */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

export type { InfoImagine, Manifest } from "../src/lib/date.ts"
import type { InfoImagine, Manifest } from "../src/lib/date.ts"

const LATIMI = [400, 640, 828, 1080, 1440, 1920, 2560]
// Imaginile folosite de componente, pe lângă cele din piese.js
export const IMAGINI_SITE = [
  "relief.webp", "relief-telefon.webp", "relief-contact.webp",
  "cerb-imprimanta.webp", "trofeu-baza.webp", "trofeu-piesa.webp", "trofeu-fata.webp",
]

export const numeVarianta = (fisier: string, latime: number, tip: "avif" | "webp") => `${fisier.replace(/\.[^.]+$/, "")}-${latime}.${tip}`

async function faVariante(poze: string, gen: string, fisier: string): Promise<InfoImagine> {
  const sursa = path.join(poze, fisier)
  const meta = await sharp(sursa).metadata()
  // Dimensiunea după întoarcerea corectă (pozele de telefon au orientarea în EXIF)
  const intoarsa = (meta.orientation ?? 1) >= 5
  const latime = (intoarsa ? meta.height : meta.width) ?? 0
  const inaltime = (intoarsa ? meta.width : meta.height) ?? 0
  const latimi = LATIMI.filter((l) => l < latime)
  if (!latimi.length || latime - latimi[latimi.length - 1] > 120) latimi.push(latime)
  const timpSursa = fs.statSync(sursa).mtimeMs
  for (const l of latimi) {
    for (const tip of ["avif", "webp"] as const) {
      const iesire = path.join(gen, numeVarianta(fisier, l, tip))
      if (fs.existsSync(iesire) && fs.statSync(iesire).mtimeMs >= timpSursa) continue
      fs.mkdirSync(path.dirname(iesire), { recursive: true })
      const img = sharp(sursa).rotate().resize({ width: l, withoutEnlargement: true })
      // Fără metadate: sharp nu le copiază decât dacă i se cere (withMetadata)
      await (tip === "avif" ? img.avif({ quality: 52, effort: 5 }) : img.webp({ quality: 78, effort: 5 })).toFile(iesire)
    }
  }
  return { latime, inaltime, latimi, alfa: !!meta.hasAlpha }
}

// Pregătește toate imaginile și scrie manifestul. Întoarce manifestul.
export async function pregatesteImagini(radacina: string, piese: string[]): Promise<Manifest> {
  const poze = path.join(radacina, "public/poze")
  const gen = path.join(poze, "gen")
  const manifest: Manifest = {}
  const lipsa: string[] = []
  for (const f of [...new Set([...IMAGINI_SITE, ...piese])]) {
    if (!fs.existsSync(path.join(poze, f))) { lipsa.push(f); continue }
    manifest[f] = await faVariante(poze, gen, f)
  }
  fs.mkdirSync(gen, { recursive: true })
  fs.writeFileSync(path.join(gen, "imagini.json"), JSON.stringify(manifest, null, 1))
  if (lipsa.length) console.warn(`\x1b[33mNebris: nu găsesc în public/poze: ${lipsa.join(", ")}\x1b[0m`)
  return manifest
}
