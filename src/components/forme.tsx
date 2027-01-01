import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/* Un desen făcut din straturi, ca într-o imprimantă 3D. Când derulezi,
   o roată dințată se reface ca vază, apoi ca munte. */
const STRATURI = 76, PUNCTE = 260
const neted = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
const intre = (a: number, b: number, t: number) => a + (b - a) * t
const PROFIL = [0.5, 0.66, 0.79, 0.84, 0.8, 0.68, 0.52, 0.4, 0.36, 0.42, 0.54]
const profil = (t: number) => {
  const x = t * (PROFIL.length - 1), i = Math.min(PROFIL.length - 2, Math.floor(x))
  return intre(PROFIL[i], PROFIL[i + 1], neted(x - i) * 0.35 + (x - i) * 0.65)
}
const cocoasa = (u: number, u0: number, lat: number) => { const d = Math.atan2(Math.sin(u - u0), Math.cos(u - u0)) / lat; return Math.exp(-d * d) }
const munte = (u: number, t: number) =>
  1.22 * Math.pow(1 - t, 1.08) * (1 + 0.16 * Math.sin(3 * u + 1) - 0.2 * Math.abs(Math.sin(4 * u + 0.6 + t * 1.3)) + 0.07 * Math.sin(13 * u + t * 9) + 0.04 * Math.sin(23 * u - t * 14))
  + 0.5 * cocoasa(u, 0.5, 0.42) * Math.pow(Math.max(0, 0.66 - t), 0.5) * (1 - t) + 0.42 * cocoasa(u, 3.3, 0.5) * Math.pow(Math.max(0, 0.42 - t), 0.5) + 0.004
const FORME = [
  { inalt: 0.52, raza: (u: number, t: number) => 0.98 + 0.11 * Math.tanh(3.2 * Math.sin(16 * u + t * 1.5)), gol: () => 0.34 },
  { inalt: 1.72, raza: (u: number, t: number) => profil(t) * (1 + 0.055 * Math.cos(11 * u + 4.4 * t)), gol: (r: number) => r * 0.88 },
  { inalt: 1.1, raza: (u: number, t: number) => munte(u, t), gol: () => 0 },
]
const RAZE = FORME.map((f) => Array.from({ length: STRATURI }, (_, i) => Float32Array.from({ length: PUNCTE }, (_, j) => f.raza((j / PUNCTE) * Math.PI * 2, i / (STRATURI - 1)))))
const NUME = ["Piese tehnice", "Obiecte pentru casă", "Machete"] as const

function deseneaza(c: CanvasRenderingContext2D, L: number, H: number, p: number, rot: number, timp: number) {
  c.clearRect(0, 0, L, H)
  // Cât s-a printat din prima formă, apoi cât s-a refăcut din a doua și a treia
  const a = Math.min(1, p / 0.24), b = Math.min(1, Math.max(0, (p - 0.36) / 0.22)), d = Math.min(1, Math.max(0, (p - 0.7) / 0.22))
  const S = Math.min(L * 0.4, H * 0.36), K = 0.33, cx = L / 2
  const pondere = (i: number) => {
    const t = i / (STRATURI - 1), w1 = neted((b * 1.2 - t) / 0.2), w2 = neted((d * 1.2 - t) / 0.2)
    return [1 - w1, w1 * (1 - w2), w1 * w2]
  }
  const W = Array.from({ length: STRATURI }, (_, i) => pondere(i))
  const pas = W.map((w) => (w[0] * FORME[0].inalt + w[1] * FORME[1].inalt + w[2] * FORME[2].inalt) / STRATURI)
  let y = H * 0.53 + (pas.reduce((s, x) => s + x, 0) * S) / 2
  const sus = Math.max(1, Math.round(a * STRATURI))
  const activ = a < 1 ? sus - 1 : b > 0 && b < 1 ? Math.min(STRATURI - 1, Math.floor(b * STRATURI)) : d > 0 && d < 1 ? Math.min(STRATURI - 1, Math.floor(d * STRATURI)) : -1
  const gri = c.createLinearGradient(cx - S, 0, cx + S, 0)
  gri.addColorStop(0, "rgba(233,227,213,.20)"); gri.addColorStop(0.38, "rgba(233,227,213,.95)"); gri.addColorStop(1, "rgba(233,227,213,.16)")
  const plin = c.createLinearGradient(cx - S, 0, cx + S, 0)
  plin.addColorStop(0, "#0E1A15"); plin.addColorStop(0.36, "#2A4238"); plin.addColorStop(1, "#0C1612")
  const contur = (raza: (j: number) => number, y0: number) => {
    c.beginPath()
    for (let j = 0; j <= PUNCTE; j++) {
      const u = ((j % PUNCTE) / PUNCTE) * Math.PI * 2 + rot, r = raza(j % PUNCTE) * S
      const X = cx + r * Math.cos(u), Y = y0 + r * Math.sin(u) * K
      if (j) c.lineTo(X, Y); else c.moveTo(X, Y)
    }
    c.closePath()
  }
  // Umbra de pe masă
  c.save(); c.translate(cx, y + S * 0.04); c.scale(1, K)
  const um = c.createRadialGradient(0, 0, S * 0.2, 0, 0, S * 1.6)
  um.addColorStop(0, "rgba(255,197,122,.13)"); um.addColorStop(1, "rgba(255,197,122,0)")
  c.fillStyle = um; c.beginPath(); c.arc(0, 0, S * 1.6, 0, 7); c.fill(); c.restore()
  let duza: [number, number] | null = null
  for (let i = 0; i < sus; i++) {
    y -= pas[i] * S
    const w = W[i], r = (j: number) => w[0] * RAZE[0][i][j] + w[1] * RAZE[1][i][j] + w[2] * RAZE[2][i][j]
    contur(r, y)
    c.fillStyle = plin; c.fill()
    c.strokeStyle = gri; c.lineWidth = 1.15; c.stroke()
    if (i === activ) {
      c.strokeStyle = "#FFC57A"; c.lineWidth = 2; c.shadowColor = "#FFC57A"; c.shadowBlur = 16; c.stroke(); c.shadowBlur = 0
      const j = Math.floor(((timp * 0.35) % 1) * PUNCTE), u = (j / PUNCTE) * Math.PI * 2 + rot
      duza = [cx + r(j) * S * Math.cos(u), y + r(j) * S * Math.sin(u) * K]
    }
    if (i === sus - 1) {
      const g = (j: number) => w[0] * FORME[0].gol(0) + w[1] * FORME[1].gol(RAZE[1][i][j])
      if (g(0) > 0.03) { contur(g, y); c.fillStyle = "#0B1511"; c.fill(); c.strokeStyle = gri; c.lineWidth = 1.1; c.stroke() }
    }
  }
  if (duza) {
    const [X, Y] = duza, n = Math.max(7, S * 0.045)
    c.fillStyle = "#FFC57A"; c.beginPath(); c.moveTo(X, Y - 3); c.lineTo(X - n, Y - n * 1.7); c.lineTo(X - n, Y - n * 3); c.lineTo(X + n, Y - n * 3); c.lineTo(X + n, Y - n * 1.7); c.closePath(); c.fill()
  }
}

export function Forme() {
  const zona = useRef<HTMLDivElement>(null)
  const panza = useRef<HTMLCanvasElement>(null)
  const [pas, setPas] = useState(0)
  useEffect(() => {
    const el = panza.current!, c = el.getContext("2d")!
    const linistit = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (linistit) setPas(1)
    let L = 0, H = 0, cadru = 0, vazut = false, lin = -1
    const masoara = () => {
      const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1)
      L = r.width; H = r.height; el.width = L * d; el.height = H * d; c.setTransform(d, 0, 0, d, 0, 0)
      if (linistit) deseneaza(c, L, H, 0.64, 0.4, 0)
    }
    const bucla = (ms: number) => {
      const r = zona.current!.getBoundingClientRect(), h = innerHeight
      const tinta = Math.min(1, Math.max(0, (h * 0.45 - r.top) / (r.height - h * 0.55)))
      lin = lin < 0 ? tinta : lin + (tinta - lin) * 0.14
      deseneaza(c, L, H, lin, ms * 0.00016, ms / 1000)
      setPas(lin < 0.46 ? 0 : lin < 0.8 ? 1 : 2)
      cadru = vazut ? requestAnimationFrame(bucla) : 0
    }
    const ro = new ResizeObserver(masoara); ro.observe(el); masoara()
    const io = new IntersectionObserver(([x]) => { vazut = x.isIntersecting; if (vazut && !cadru && !linistit) cadru = requestAnimationFrame(bucla) })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(cadru) }
  }, [])
  return (
    <section aria-labelledby="titlu-forme" className="inchis bg-background">
      <div ref={zona} className="motion-safe:h-[300vh]">
        <div className="sticky top-0 flex h-svh min-h-[600px] flex-col items-center overflow-hidden pt-26 text-center">
          <h2 id="titlu-forme" className="titlu-mare relative z-10 px-6">Orice formă, <em>strat cu strat</em></h2>
          <canvas ref={panza} role="img" aria-label="Desen din straturi: o roată dințată, apoi o vază, apoi un munte." className="min-h-0 w-full flex-1" />
          <ol className="pagina relative z-10 flex justify-center gap-x-10 pb-28 font-titlu text-[clamp(24px,2.2vw,32px)] max-md:grid md:pb-14">
            {NUME.map((t, i) => (
              <li key={t} aria-current={pas === i ? "step" : undefined} className={cn("border-t pt-3 transition-[color,border-color,opacity] duration-500 max-md:col-start-1 max-md:row-start-1 md:max-w-72 md:flex-1 motion-reduce:text-foreground max-md:motion-reduce:col-auto max-md:motion-reduce:row-auto max-md:motion-reduce:opacity-100", pas === i ? "border-primary text-foreground" : "text-muted-foreground max-md:opacity-0")}>{t}</li>
            ))}
          </ol>
        </div>
      </div>
      <div aria-hidden className="spre-deschis h-[46vh]" />
    </section>
  )
}
