/* Un desen făcut din straturi, ca într-o imprimantă 3D. Când derulezi,
   o roată dințată se reface ca vază, apoi ca munte.
   Calculele pornesc abia când secțiunea se apropie de ecran și se opresc când iese. */
const STRATURI = 76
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

// Pe ecrane mici, mai puține puncte pe contur: arată la fel și costă mai puțin.
function pregateste(puncte: number) {
  return FORME.map((f) => Array.from({ length: STRATURI }, (_, i) => Float32Array.from({ length: puncte }, (_, j) => f.raza((j / puncte) * Math.PI * 2, i / (STRATURI - 1)))))
}

function deseneaza(c: CanvasRenderingContext2D, RAZE: Float32Array[][], L: number, H: number, p: number, rot: number, timp: number) {
  const PUNCTE = RAZE[0][0].length
  c.clearRect(0, 0, L, H)
  // Cât s-a printat din prima formă, apoi cât s-a refăcut din a doua și a treia
  const a = Math.min(1, p / 0.24), b = Math.min(1, Math.max(0, (p - 0.36) / 0.22)), d = Math.min(1, Math.max(0, (p - 0.7) / 0.22))
  const S = Math.min(L * 0.4, H * 0.36), K = 0.33, cx = L / 2
  const W = Array.from({ length: STRATURI }, (_, i) => {
    const t = i / (STRATURI - 1), w1 = neted((b * 1.2 - t) / 0.2), w2 = neted((d * 1.2 - t) / 0.2)
    return [1 - w1, w1 * (1 - w2), w1 * w2]
  })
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
  // Umbra caldă de pe masă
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
      // Stratul la care lucrează duza, aprins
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

export function pornesteForme() {
  const zona = document.querySelector<HTMLElement>("[data-forme-zona]")
  const el = document.querySelector<HTMLCanvasElement>("[data-forme-panza]")
  if (!zona || !el) return
  // Nimic nu se pregătește la încărcarea paginii: abia când secțiunea ajunge la un ecran distanță
  const aproape = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return
    aproape.disconnect()
    // Când procesorul e liber, ca să nu încurce încărcarea paginii
    const liber = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200))
    liber(() => initializeaza(zona, el))
  }, { rootMargin: "50% 0px" })
  aproape.observe(zona)
}

function initializeaza(zona: HTMLElement, el: HTMLCanvasElement) {
  const c = el.getContext("2d")
  if (!c) return
  const pasi = [...document.querySelectorAll<HTMLElement>(".forme-pasi li")]
  const arataPas = (n: number) => pasi.forEach((li, i) => (i === n ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")))
  const linistit = matchMedia("(prefers-reduced-motion: reduce)")
  let RAZE: Float32Array[][] | null = null
  let L = 0, H = 0, cadru = 0, vazut = false, lin = -1, pasCurent = -1

  const masoara = () => {
    const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1)
    L = r.width; H = r.height; el.width = Math.round(L * d); el.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0)
    RAZE ??= pregateste(L < 700 ? 180 : 260)
    // Fără mișcare: un singur desen, vaza pe jumătate refăcută
    if (linistit.matches) { deseneaza(c, RAZE, L, H, 0.64, 0.4, 0); arataPas(1) }
  }
  const bucla = (ms: number) => {
    const r = zona.getBoundingClientRect(), h = innerHeight
    const tinta = Math.min(1, Math.max(0, (h * 0.45 - r.top) / (r.height - h * 0.55)))
    lin = lin < 0 ? tinta : lin + (tinta - lin) * 0.14
    deseneaza(c, RAZE!, L, H, lin, ms * 0.00016, ms / 1000)
    const p = lin < 0.46 ? 0 : lin < 0.8 ? 1 : 2
    if (p !== pasCurent) { pasCurent = p; arataPas(p) }
    cadru = vazut && !linistit.matches ? requestAnimationFrame(bucla) : 0
  }
  const porneste = () => { if (vazut && !cadru && !linistit.matches && RAZE) cadru = requestAnimationFrame(bucla) }

  new ResizeObserver(masoara).observe(el)
  // Desenăm doar cât timp pânza e pe ecran (altfel consumă procesorul degeaba)
  new IntersectionObserver(([x]) => { vazut = x.isIntersecting; porneste() }, { rootMargin: "0px" }).observe(el)
  linistit.addEventListener("change", () => { masoara(); porneste() })
}
