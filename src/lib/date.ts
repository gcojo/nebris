export type Poza = { fisier: string; alt: string; decupata?: boolean }
type Config = { telefon: string; whatsapp: string; email: string; oras: string; firma: string }

declare global {
  interface Window { PREVIZUALIZARE?: boolean; CONFIG?: Config; PIESE?: Poza[]; POZE?: Record<string, string> }
}

export const CONFIG: Config = { telefon: "", whatsapp: "", email: "", oras: "", firma: "", ...window.CONFIG }
export const PIESE: Poza[] = window.PIESE ?? []
/* Ce pagină desenăm: cea principală sau „Lucrări” (lucrari.html) */
export type Pagina = "acasa" | "lucrari"
export const PAGINA: Pagina = document.body.dataset.pagina === "lucrari" ? "lucrari" : "acasa"
export const LIPSA = "[DE COMPLETAT]"

// 07xx xxx xxx devine 407xxxxxxxx, forma cerută de WhatsApp
const cifre = (nr: string) => {
  const c = nr.replace(/\D/g, "").replace(/^00/, "")
  return c.startsWith("0") ? "4" + c : c
}
export const linkTelefon = CONFIG.telefon ? `tel:+${cifre(CONFIG.telefon)}` : "#contact"
// Fără număr, WhatsApp se deschide cu mesajul scris și te lasă să alegi destinatarul.
export const linkWhatsApp = (mesaj = "Bună ziua. Aș vrea o piesă la comandă.") =>
  `https://wa.me/${cifre(CONFIG.whatsapp || CONFIG.telefon)}?text=${encodeURIComponent(mesaj)}`
export const poza = (fisier: string) => window.POZE?.[fisier] ?? `./poze/${fisier}`
