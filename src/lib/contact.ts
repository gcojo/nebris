/* Legăturile de contact. Fără număr sau email, legătura nu există: în varianta
   publicată butonul dispare, iar în npm run dev apare tras cu linie punctată. */
import { avertizeaza, ctx } from "./context"

// 07xx xxx xxx devine 407xxxxxxxx, forma cerută de WhatsApp și de tel:
const cifre = (nr: string) => {
  const c = nr.replace(/\D/g, "").replace(/^00/, "")
  return c.startsWith("0") ? "4" + c : c
}

export type Legatura = { href: string; lipsa: boolean } | null

// Întoarce null dacă nu avem ce afișa (varianta publicată), altfel legătura.
function legatura(href: string | null, ce: string): Legatura {
  if (href) return { href, lipsa: false }
  avertizeaza(`Lipsește ${ce} în public/config.js: butoanele și rândurile lui sunt ascunse în varianta publicată.`)
  // În dev, butonul punctat duce la secțiunea de contact (pe paginile care o au)
  const { dev, pagina } = ctx()
  return dev ? { href: pagina === "acasa" || pagina === "lucrari" ? "#contact" : "/#contact", lipsa: true } : null
}

export const numarWhatsApp = () => ctx().config.whatsapp || ctx().config.telefon

export const telefon = (): Legatura => legatura(ctx().config.telefon ? `tel:+${cifre(ctx().config.telefon)}` : null, "telefonul")

export const whatsapp = (mesaj: string): Legatura =>
  legatura(numarWhatsApp() ? `https://wa.me/${cifre(numarWhatsApp())}?text=${encodeURIComponent(mesaj)}` : null, "numărul de WhatsApp (sau telefonul)")

export const email = (subiect = "Printare 3D la comandă"): Legatura =>
  legatura(ctx().config.email ? `mailto:${ctx().config.email}?subject=${encodeURIComponent(subiect)}` : null, "emailul")

/* Mesajele de WhatsApp, gata scrise, după locul din care pleacă omul */
export const MESAJ = {
  intrare: "Bună ziua. Aș vrea să printez ceva la comandă.",
  idee: "Bună ziua. Am o idee și aș vrea să știu dacă se poate printa.",
  pasi: "Bună ziua. Aș vrea să comand o piesă. Vă trimit o poză și dimensiunile.",
  contact: "Bună ziua. Vă scriu de pe site. Aș vrea să printez ceva la comandă.",
  lucrari: "Bună ziua. Am văzut lucrările de pe site și aș vrea ceva asemănător.",
} as const
