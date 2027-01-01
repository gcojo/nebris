/* Datele site-ului, citite la build (și la fiecare pagină în npm run dev)
   din public/config.js și public/piese.js. Rulează doar în Node, nu în browser. */
import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"

export type Config = {
  nume: string
  domeniu: string
  telefon: string
  whatsapp: string
  email: string
  oras: string
  firma: string
  video: string
}
export type Poza = { fisier: string; alt: string; decupata?: boolean }

const RADACINA = path.resolve(import.meta.dirname, "../..")
export const PUBLIC = path.join(RADACINA, "public")

// Fișierele sunt scrise ca „window.CONFIG = {...}”. Le rulăm separat, într-un obiect gol.
function citeste<T>(fisier: string, cheie: string): T | undefined {
  const cale = path.join(PUBLIC, fisier)
  if (!fs.existsSync(cale)) return undefined
  const fereastra: Record<string, unknown> = {}
  vm.runInNewContext(fs.readFileSync(cale, "utf8"), { window: fereastra }, { filename: cale })
  return fereastra[cheie] as T | undefined
}

export function incarcaConfig(): Config {
  const c = { nume: "Nebris", domeniu: "", telefon: "", whatsapp: "", email: "", oras: "", firma: "", video: "", ...citeste<Partial<Config>>("config.js", "CONFIG") }
  for (const k of Object.keys(c) as (keyof Config)[]) c[k] = String(c[k] ?? "").trim()
  // Domeniul fără „/” la final, ca să putem lipi căile direct
  c.domeniu = c.domeniu.replace(/\/+$/, "")
  // Variabilă doar pentru teste: verificăm sitemap-ul fără să atingem config.js
  if (process.env.NEBRIS_DOMENIU) c.domeniu = process.env.NEBRIS_DOMENIU.replace(/\/+$/, "")
  return c
}

export const incarcaPiese = (): Poza[] => (citeste<Poza[]>("piese.js", "PIESE") ?? []).filter((p) => p && p.fisier)

/* Mărimile fiecărei imagini, scrise de unelte/imagini.ts în public/poze/gen/imagini.json */
export type InfoImagine = { latime: number; inaltime: number; latimi: number[]; alfa: boolean }
export type Manifest = Record<string, InfoImagine>
export function incarcaManifest(): Manifest {
  const cale = path.join(PUBLIC, "poze/gen/imagini.json")
  return fs.existsSync(cale) ? JSON.parse(fs.readFileSync(cale, "utf8")) : {}
}
