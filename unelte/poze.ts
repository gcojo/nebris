/* npm run poze
   Ia pozele din folderul „poze-noi” (sau din folderul dat: npm run poze -- D:\Poze\atelier),
   le întoarce corect, le șterge datele ascunse (inclusiv locația GPS), le micșorează,
   le salvează ca WebP în public/poze și le adaugă la sfârșitul listei din public/piese.js.
   Originalele nu sunt atinse: doar citite. */
import fs from "node:fs"
import path from "node:path"
import sharp, { type Sharp } from "sharp"

const RADACINA = path.resolve(import.meta.dirname, "..")
const sursa = path.resolve(process.argv[2] ?? path.join(RADACINA, "poze-noi"))
const POZE = path.join(RADACINA, "public/poze")
const PIESE = path.join(RADACINA, "public/piese.js")
const MAX = 2000 // latura cea mai lungă, în pixeli
const EXTENSII = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]

const verde = (s: string) => `\x1b[32m${s}\x1b[0m`
const galben = (s: string) => `\x1b[33m${s}\x1b[0m`

// „Craniu căprior (2).JPG” devine „craniu-caprior-2”
const slug = (nume: string) => nume.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "poza"
// Textul pentru cei care nu văd poza, pornind de la nume. Bun de început; merită scris de mână.
const altDinNume = (s: string) => { const t = s.replace(/-\d+$/, "").replace(/-/g, " "); return t.charAt(0).toUpperCase() + t.slice(1) }

// Are pixeli transparenți? Atunci e o poză decupată.
async function areTransparenta(img: Sharp) {
  const meta = await img.metadata()
  if (!meta.hasAlpha) return false
  const { channels } = await img.clone().extractChannel(3).stats()
  return channels[0].min < 250
}

async function main() {
  if (!fs.existsSync(sursa)) {
    fs.mkdirSync(sursa, { recursive: true })
    console.log(`Am făcut folderul ${sursa}. Pune pozele acolo și rulează din nou: npm run poze`)
    return
  }
  const fisiere = fs.readdirSync(sursa).filter((f) => EXTENSII.includes(path.extname(f).toLowerCase())).sort()
  const altele = fs.readdirSync(sursa).filter((f) => /\.(heic|heif)$/i.test(f))
  if (altele.length) console.log(galben(`Pozele HEIC de pe iPhone nu pot fi citite direct: ${altele.join(", ")}. Trimite-le ca JPG (pe iPhone: Setări > Cameră > Formate > Cel mai compatibil).`))
  if (!fisiere.length) { console.log(`Nu am găsit poze în ${sursa}.`); return }

  let lista = fs.readFileSync(PIESE, "utf8")
  const adaugate: string[] = []
  for (const f of fisiere) {
    const nume = slug(path.parse(f).name)
    const iesire = `${nume}.webp`
    if (lista.includes(`"${iesire}"`)) { console.log(`Sar peste ${f}: ${iesire} e deja în piese.js.`); continue }
    const intrare = sharp(path.join(sursa, f), { failOn: "none" })
    // rotate() fără unghi întoarce poza după orientarea din EXIF. Fără withMetadata(),
    // sharp nu copiază nimic din datele ascunse: nici EXIF, nici GPS, nici profilul camerei.
    const img = intrare.clone().rotate().resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
    const decupata = await areTransparenta(intrare)
    await img.webp({ quality: 82, effort: 5, alphaQuality: 90 }).toFile(path.join(POZE, iesire))
    // Verificăm că nu a rămas nimic ascuns
    const m = await sharp(path.join(POZE, iesire)).metadata()
    if (m.exif || m.xmp || m.iptc) throw new Error(`${iesire} încă are metadate. Opresc.`)
    const rand = `  { fisier: "${iesire}", decupata: ${decupata}, alt: "${altDinNume(nume)}" },`
    // Rândul nou intră înainte de „];” de la sfârșitul listei
    const sfarsit = lista.lastIndexOf("];")
    if (sfarsit < 0) throw new Error("Nu găsesc sfârșitul listei în public/piese.js")
    const inainte = lista.slice(0, sfarsit).replace(/\s*$/, "")
    lista = `${inainte}${inainte.endsWith("[") || inainte.endsWith(",") ? "" : ","}\n${rand}\n${lista.slice(sfarsit)}`
    adaugate.push(`${f} → public/poze/${iesire} (${m.width}×${m.height}${decupata ? ", decupată" : ""})`)
  }
  fs.writeFileSync(PIESE, lista)
  if (!adaugate.length) return
  console.log(verde(`Am adăugat ${adaugate.length} poze:`))
  adaugate.forEach((a) => console.log("  " + a))
  console.log(galben("\nDeschide public/piese.js și scrie, la fiecare poză nouă, ce se vede în ea (câmpul alt)."))
  console.log("Originalele au rămas neatinse. Apoi: npm run build.")
}

main().catch((e) => { console.error(e); process.exit(1) })
