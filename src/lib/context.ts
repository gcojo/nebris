/* Ce știe fiecare componentă în timpul randării: ce pagină desenăm, datele din
   config.js și piese.js și dacă suntem în npm run dev. Randarea e sincronă,
   deci un singur obiect, setat înainte de fiecare pagină, ajunge. */
import type { Config, Manifest, Poza } from "./date"

export type Pagina = "acasa" | "lucrari" | "confidentialitate" | "negasit"
export const LIPSA = "[DE COMPLETAT]"

export type Context = {
  pagina: Pagina
  dev: boolean
  config: Config
  piese: Poza[]
  imagini: Manifest
  // Ce lipsește; se afișează la sfârșitul build-ului
  avertizari: Set<string>
}

let curent: Context | null = null
export const seteazaContext = (c: Context) => { curent = c }
export function ctx(): Context {
  if (!curent) throw new Error("Contextul de randare nu a fost setat")
  return curent
}
export const avertizeaza = (mesaj: string) => ctx().avertizari.add(mesaj)
