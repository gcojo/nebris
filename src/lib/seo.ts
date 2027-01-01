/* Adrese complete și date structurate. Tot ce apare aici vine din config.js;
   fără domeniu nu scriem adrese canonice (build-ul te anunță). */
import { avertizeaza, ctx } from "./context"
import { numarWhatsApp } from "./contact"

// Adresa completă a unei căi („/lucrari” devine „https://domeniu/lucrari”), sau null fără domeniu.
export function adresaCompleta(cale: string): string | null {
  const { domeniu } = ctx().config
  if (!domeniu) {
    avertizeaza("Lipsește domeniul în public/config.js: fără el nu există adrese canonice, sitemap.xml și imagine de distribuire cu adresă completă.")
    return null
  }
  return domeniu + cale
}

// Organizația, pentru motoarele de căutare. Doar câmpurile completate în config.js.
export function dateStructurate(): object | null {
  const { config } = ctx()
  const url = adresaCompleta("/")
  if (!url) return null
  const telefon = config.telefon || numarWhatsApp()
  const date: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: config.nume,
    url,
    logo: adresaCompleta("/logo/nebris-logo-fundal-deschis.png"),
  }
  if (telefon) date.telephone = telefon
  if (config.email) date.email = config.email
  if (config.oras) date.address = { "@type": "PostalAddress", addressLocality: config.oras }
  return date
}
