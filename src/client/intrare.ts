/* Fundalul viu din prima secțiune: muntele crește strat cu strat, iar duza merge pe
   marginea ultimului strat și îl luminează.

   Cum e ieftin pe telefon:
   - pornește abia după ce pagina s-a încărcat și procesorul e liber
   - nu pornește cu „reduce motion”, cu economie de date sau fără WebGL
   - WebGL desenează doar zona mică în care se schimbă ceva și doar când urcă pragul
   - duza se mișcă numai prin transform (placa video o mută, fără redesenare)
   - se oprește când secțiunea iese de pe ecran
   Datele vin din unelte/animatie.py (public/poze/anim). */

type Punct = [number, number, number] // u, v (0..1 pe imagine), k (mărimea duzei, raportată la înălțime)
type Date = {
  latime: number; inaltime: number; decupaj: [number, number, number, number]
  straturi: number; repaus: Punct; trasee: Punct[][]
  duza: { k: number; ancora: [number, number]; latime: number; inaltime: number }
  c0: number; c1: number; cerc: [number, number, number]; teren: number
  camera: { poz: [number, number, number]; inclinare: number; foc: number }
}

const MEDIA_TELEFON = "(max-width: 1023px) and (orientation: portrait)"
const STRAT_MS = 7000 // cât durează un strat
const PARCARE_MS = 2600 // duza merge la locul ei, la final
const ODIHNA_MS = 9000 // cât stă muntele terminat, înainte de o nouă printare
const RELUARE_MS = 3000 // trecerea lină de la muntele gata la primul strat
const CAPAT = 9 // cât din duză rămâne vizibil când ascundem radiatorul, în unități k
const AUR = [1, 0.773, 0.478] // #FFC57A

// uv: (0,0) în colțul de sus-stânga, ca rândurile din imagine
const VS = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`
/* A = începutul, B = sfârșitul, H = înălțimea fiecărui pixel din B (între c0 și c1).
   Sub prag arătăm B. Deasupra pragului, raza camerei trece prin locul în care ar fi fost B;
   unde lovește planul stratului curent în interiorul piesei, desenăm suprafața plată a stratului
   (grila de umplere, ca în relief.py), altfel arătăm A. Culorile, ceața și umbrirea marginilor
   sunt cele din relief.py. */
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;uniform sampler2D ta,tb,th,tt;uniform float prag,aur,prag0,aur0,amestec,strat,foc,raport,c0,c1,scara;
uniform vec4 marg,dec;uniform vec3 cam,cerc,cLin,cPer,cGol;uniform vec2 inc;
const vec3 AUR=vec3(${AUR.join(",")});const vec3 CEATA=vec3(.247,.341,.294);
float teren(vec2 p){return texture2D(tt,(p-(cerc.xy-cerc.z))/(2.*cerc.z)).r*scara;}
vec3 stare(float prag,float aur){
vec3 A=texture2D(ta,uv).rgb,B=texture2D(tb,uv).rgb;float h=texture2D(th,uv).r*255.;
float v=(h-1.)/254.;bool p=h>.5;vec3 c;
if(!p||v<=prag){c=B;if(p&&v>prag-strat)c=mix(c,AUR,aur*(.55+.45*smoothstep(prag-strat,prag,v)));}
else{
 vec2 I=vec2(dec.x+uv.x*dec.z,dec.y+uv.y*dec.w);
 float dx=(I.x-.5)*raport/foc,dy=-(I.y-.5)/foc;
 vec3 r=vec3(dx,dy*inc.x-inc.y,inc.x+dy*inc.y);
 float L=c0+prag*(c1-c0);float t=(L-cam.y)/r.y;vec3 P=cam+r*t;
 vec2 q=P.xz-cerc.xy;float hT=teren(P.xz);
 if(r.y<0.&&dot(q,q)<cerc.z*cerc.z&&hT>=L){
  float e=.0117;float g=length(vec2(teren(P.xz+vec2(e,0.))-hT,teren(P.xz+vec2(0.,e))-hT))/e+.15;
  float dist=(hT-L)/g;float a=.11;
  float rr=min(min(abs(fract((P.x*.866+P.z*.5)/a)-.5),abs(fract((P.x*.866-P.z*.5)/a)-.5)),abs(fract(P.z/a)-.5));
  bool per=dist<.022;c=(per||rr<.085)?cLin:cGol;if(per&&fract(dist/.0075)<.2)c=cPer;
  float d=t*length(r);float ce=1.-exp(-max(d-2.2,0.)*.155);
  float jos=exp(-max(L-.1,0.)*5.5)*clamp((d-2.4)/3.,0.,1.)*.62;float f=clamp(ce+jos*(1.-ce),0.,1.);
  c=c*(1.-f)+CEATA*f;
  c*=(1.-.5*clamp((I.y-.62)/.38,0.,1.)*clamp(1.25-I.x*1.1,0.,1.))*(1.-.42*clamp((.34-I.x)/.34,0.,1.));
  if(per)c=mix(c,AUR,aur*.95);
 }else c=A;
}
return c;}
void main(){
vec3 c=stare(prag,aur);if(amestec<1.)c=mix(stare(prag0,aur0),c,amestec);
float m=1.;if(marg.x>0.)m*=smoothstep(0.,marg.x,uv.x);if(marg.y>0.)m*=smoothstep(0.,marg.y,uv.y);
if(marg.z>0.)m*=smoothstep(0.,marg.z,1.-uv.x);if(marg.w>0.)m*=smoothstep(0.,marg.w,1.-uv.y);
gl_FragColor=vec4(c*m,m);}`

// Culorile din relief.py, după luminozitate (aceleași trepte)
const TREPTE: [number, string][] = [[0, "#07100C"], [0.14, "#13231D"], [0.36, "#3B5247"], [0.62, "#8E9C90"], [0.85, "#E9E3D5"], [1.15, "#FBF6EA"]]
function culoare(l: number): [number, number, number] {
  const i = Math.max(0, TREPTE.findIndex(([x]) => x > l) - 1)
  const [x0, a] = TREPTE[i], [x1, b] = TREPTE[i + 1]
  const f = (l - x0) / (x1 - x0), c = (h: string, k: number) => parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16) / 255
  return [0, 1, 2].map((k) => c(a, k) + (c(b, k) - c(a, k)) * f) as [number, number, number]
}

// decode() desface imaginea în afara firului principal; altfel ar face-o texImage2D, blocând pagina
const incarcaImagine = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i }
// O pauză scurtă între pașii grei, ca pagina să rămână receptivă
const pauza = () => new Promise<void>((ok) => setTimeout(ok, 30))

function textura(gl: WebGLRenderingContext, img: HTMLImageElement, unitate: number, neted: boolean) {
  const t = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unitate)
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  const f = neted ? gl.LINEAR : gl.NEAREST
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
}

function program(gl: WebGLRenderingContext) {
  const sh = (tip: number, cod: string) => { const s = gl.createShader(tip)!; gl.shaderSource(s, cod); gl.compileShader(s); return s }
  const p = gl.createProgram()!
  const f = sh(gl.FRAGMENT_SHADER, FS)
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, f); gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(f))
  gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  return p
}

// Punctul de pe traseu la momentul t (0..1): duza merge până la capăt și se întoarce, încetinind la capete
function peTraseu(tr: Punct[], t: number): Punct {
  const x = ((1 - Math.cos(t * Math.PI * 2)) / 2) * (tr.length - 1)
  const i = Math.min(tr.length - 2, Math.floor(x)), f = x - i
  const a = tr[i], b = tr[i + 1] ?? a
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}
// Cea mai lungă bucată continuă de traseu în care toate punctele respectă condiția
function celMaiLungSir(tr: Punct[], bun: (p: Punct) => boolean) {
  let best: Punct[] = [], cur: Punct[] = []
  for (const p of tr) { if (bun(p)) { cur.push(p); if (cur.length > best.length) best = cur } else cur = [] }
  return best
}
const lerp = (a: Punct, b: Punct, t: number): Punct => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const neted = (t: number) => t * t * (3 - 2 * t)

async function construieste(scena: HTMLElement, nume: "mare" | "tel") {
  const baza = `/poze/anim/${nume}`
  const [d, ta, tb, th, td, tt] = await Promise.all([
    fetch(`${baza}.json`).then((r) => { if (!r.ok) throw new Error("date"); return r.json() as Promise<Date> }),
    incarcaImagine(`${baza}-a.webp`), incarcaImagine(`${baza}-b.webp`), incarcaImagine(`${baza}-h.png`), incarcaImagine(`${baza}-duza.webp`), incarcaImagine(`${baza}-teren.png`),
  ])
  const [dx, dy, dw, dh] = d.decupaj
  // Pânza stă exact peste decupaj, în procente din scenă
  const panza = document.createElement("canvas")
  Object.assign(panza.style, { left: `${(dx / d.latime) * 100}%`, top: `${(dy / d.inaltime) * 100}%`, width: `${(dw / d.latime) * 100}%`, height: `${(dh / d.inaltime) * 100}%` })
  panza.width = ta.naturalWidth; panza.height = ta.naturalHeight
  const gl = panza.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: "low-power" })
  if (!gl) throw new Error("fără WebGL")
  const p = program(gl)
  await pauza(); textura(gl, ta, 0, true)
  await pauza(); textura(gl, tb, 1, true)
  await pauza(); textura(gl, th, 2, false); textura(gl, tt, 3, true)
  const u = (n: string) => gl.getUniformLocation(p, n)
  gl.uniform1i(u("ta"), 0); gl.uniform1i(u("tb"), 1); gl.uniform1i(u("th"), 2); gl.uniform1i(u("tt"), 3)
  // Camera din relief.py, ca să aflăm unde lovește fiecare pixel planul stratului curent
  const inc = (d.camera.inclinare * Math.PI) / 180
  gl.uniform3f(u("cam"), ...d.camera.poz); gl.uniform2f(u("inc"), Math.cos(inc), Math.sin(inc))
  gl.uniform1f(u("foc"), d.camera.foc); gl.uniform1f(u("raport"), d.latime / d.inaltime)
  gl.uniform1f(u("c0"), d.c0); gl.uniform1f(u("c1"), d.c1); gl.uniform3f(u("cerc"), ...d.cerc); gl.uniform1f(u("scara"), d.teren)
  gl.uniform4f(u("dec"), dx / d.latime, dy / d.inaltime, dw / d.latime, dh / d.inaltime)
  gl.uniform3f(u("cLin"), ...culoare(0.66)); gl.uniform3f(u("cPer"), ...culoare(0.55)); gl.uniform3f(u("cGol"), ...culoare(0.05))
  gl.uniform1f(u("strat"), 1 / d.straturi)
  // Marginile din interiorul imaginii se estompează (cele de la marginea imaginii, nu)
  const m = 40
  gl.uniform4f(u("marg"), dx > 0 ? m / dw : 0, dy > 0 ? m / dh : 0, dx + dw < d.latime ? m / dw : 0, dy + dh < d.inaltime ? m / dh : 0)
  gl.viewport(0, 0, panza.width, panza.height)

  // Duza: imaginea ei și o lumină caldă la vârf
  const duze = document.createElement("div"); duze.className = "duze"
  const duza = document.createElement("div"); duza.className = "duza"
  const img = td; img.alt = ""
  const lumina = document.createElement("i")
  const [ax, ay] = d.duza.ancora
  img.style.transform = `translate(${-ax}px,${-ay}px)`
  img.style.setProperty("--sus", `${ay - CAPAT * d.duza.k}px`); img.style.setProperty("--jos", `${ay - 5 * d.duza.k}px`)
  Object.assign(lumina.style, { width: `${d.duza.k * 2.2}px`, height: `${d.duza.k * 2.2}px`, left: `${-d.duza.k * 1.1}px`, top: `${-d.duza.k * 1.1}px` })
  duza.append(img, lumina); duze.append(duza)
  scena.append(panza, duze)

  /* Duza nu trebuie să treacă peste text.
     1. Pe ecranele late: radiatorul întreg, pe bucata din fiecare traseu unde nu atinge
        textul, dacă din fiecare strat rămâne cel puțin un sfert.
     2. Altfel: ascundem partea de sus a radiatorului și folosim, la fiecare strat, bucata
        unde blocul încălzit și vârful nu ating textul. */
  const text = [...document.querySelectorAll("#sus h1, #sus h1 ~ p, #intrare-actiuni")]
  let trasee = d.trasee, L = 0, H = 0
  const masoara = () => {
    L = scena.clientWidth; H = scena.clientHeight
    // poziția fără transform (animația de apropiere o mărește puțin la început)
    const p = scena.offsetParent?.getBoundingClientRect()
    const x0 = (p?.left ?? 0) + scena.offsetLeft, y0 = (p?.top ?? 0) + scena.offsetTop
    // Range măsoară textul propriu-zis, nu tot rândul blocului; 16 px loc liber în jur
    const cutii = text.map((t) => { const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); return [r.left - x0 - 16, r.top - y0 - 16, r.right - x0 + 16, r.bottom - y0 + 16] })
    // radiatorul are 1,8 k de o parte și de alta a vârfului
    const liber = (inalt: number) => ([u, v, k]: Punct) => {
      const x = u * L, y = v * H, j = 1.8 * k * H, sus = inalt ? y - inalt * k * H : -1e9
      return !cutii.some(([l, t, r, b]) => x + j > l && x - j < r && y + k * H > t && sus < b)
    }
    const incearca = (inalt: number) => {
      const t = d.trasee.map((tr) => celMaiLungSir(tr, liber(inalt)))
      return t.every((x, i) => x.length >= Math.max(4, d.trasee[i].length / 4)) ? t : null
    }
    const intreg = incearca(0)
    // Altfel: doar capătul duzei, pe bucata liberă a fiecărui strat, oricât de scurtă
    trasee = intreg ?? d.trasee.map((tr) => { const t = celMaiLungSir(tr, liber(CAPAT)); return t.length >= 2 ? t : tr })
    duze.toggleAttribute("data-scurta", !intreg)
  }
  const ro = new ResizeObserver(masoara); ro.observe(scena); masoara()

  // Desenăm doar când se schimbă ceva vizibil. `dinainte` = starea din care trecem lin (amestec 0..1)
  let ultim = ""
  const deseneaza = (prag: number, aur: number, dinainte: [number, number] = [prag, aur], amestec = 1) => {
    const cheie = [Math.round(prag * 254), Math.round(aur * 50), Math.round(amestec * 60)].join()
    if (cheie === ultim) return
    ultim = cheie
    gl.uniform1f(u("prag"), prag); gl.uniform1f(u("aur"), aur)
    gl.uniform1f(u("prag0"), dinainte[0]); gl.uniform1f(u("aur0"), dinainte[1]); gl.uniform1f(u("amestec"), amestec)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const puneDuza = ([x, y, k]: Punct, aprinsa: number) => {
    const s = (k * H) / d.duza.k
    duza.style.transform = `translate(${x * L}px,${y * H}px) scale(${s})`
    lumina.style.opacity = String(aprinsa)
  }
  // Fadeul spre sus al radiatorului depinde de unde e vârful
  duze.style.setProperty("--lumina", `${Math.max(12, (d.repaus[1] - d.repaus[2] * 4) * 100)}%`)

  /* Ciclul: straturile de la `start` la capăt, duza merge la locul ei (cel din imaginea
     de bază) și lumina se stinge; muntele stă gata o vreme; apoi trece lin la primul strat
     și printarea începe din nou. */
  const N = d.straturi
  let t0 = 0, start = Math.max(0, N - 4), faza: "print" | "parcare" | "odihna" | "reluare" = "print"
  const ciclu = (acum: number) => {
    if (!t0) t0 = acum
    const t = acum - t0
    if (faza === "print") {
      const x = t / STRAT_MS, i = start + Math.floor(x), f = x - Math.floor(x)
      if (i >= N) { faza = "parcare"; t0 = acum; return }
      deseneaza((i + f) / N, 1)
      puneDuza(peTraseu(trasee[i], f), 1)
    } else if (faza === "parcare") {
      const f = Math.min(1, t / PARCARE_MS)
      const ultim = trasee[N - 1]
      deseneaza(1, 1 - f)
      puneDuza(lerp(peTraseu(ultim, 1), d.repaus, neted(f)), 1)
      if (f >= 1) { faza = "odihna"; t0 = acum }
    } else if (faza === "odihna") {
      if (t > ODIHNA_MS) { faza = "reluare"; t0 = acum }
    } else {
      // Muntele coboară lin la primul strat, iar duza merge la începutul lui
      const f = Math.min(1, t / RELUARE_MS)
      deseneaza(0, neted(f), [1, 0], neted(f))
      puneDuza(lerp(d.repaus, peTraseu(trasee[0], 0), neted(f)), neted(f))
      if (f >= 1) { faza = "print"; start = 0; t0 = acum }
    }
  }

  return {
    ciclu,
    porneste: () => { deseneaza(start / N, 1); puneDuza(peTraseu(trasee[start], 0), 1); scena.setAttribute("data-vizibil", "") },
    opreste: () => { ro.disconnect(); panza.remove(); duze.remove(); scena.removeAttribute("data-vizibil") },
    pierdut: (f: () => void) => panza.addEventListener("webglcontextlost", f),
  }
}

export function pornesteIntrare() {
  const scena = document.querySelector<HTMLElement>(".scena[data-animatie]")
  const sus = document.getElementById("sus")
  const video = document.querySelector<HTMLVideoElement>("[data-video]")
  const linistit = matchMedia("(prefers-reduced-motion: reduce)")
  const conexiune = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (linistit.matches || conexiune?.saveData || !sus) return

  // Video-ul din config.js: pornește doar acum, nu singur, și se oprește în afara ecranului
  if (video) {
    new IntersectionObserver(([x]) => (x.isIntersecting ? video.play().catch(() => {}) : video.pause())).observe(sus)
    linistit.addEventListener("change", () => linistit.matches && video.pause())
    return
  }
  if (!scena) return

  let a: Awaited<ReturnType<typeof construieste>> | null = null
  let cadru = 0, vazut = true, numeCurent = ""
  const bucla = (ms: number) => { a?.ciclu(ms); cadru = vazut && a ? requestAnimationFrame(bucla) : 0 }
  const reia = () => { if (!cadru && vazut && a) cadru = requestAnimationFrame(bucla) }
  const opreste = () => { cancelAnimationFrame(cadru); cadru = 0; a?.opreste(); a = null }

  const alege = async () => {
    const nume = matchMedia(MEDIA_TELEFON).matches ? "tel" : "mare"
    if (nume === numeCurent) return
    opreste(); numeCurent = nume
    try {
      const x = await construieste(scena, nume)
      if (numeCurent !== nume) return x.opreste()
      a = x; a.pierdut(opreste); a.porneste(); reia()
    } catch (e) { opreste(); if (import.meta.env.DEV) console.warn("Fundalul animat nu a pornit:", e) } // rămâne imaginea
  }

  new IntersectionObserver(([x]) => { vazut = x.isIntersecting; reia() }).observe(sus)
  linistit.addEventListener("change", () => linistit.matches && (opreste(), (numeCurent = "")))
  matchMedia(MEDIA_TELEFON).addEventListener("change", () => alege())
  // După încărcare, când procesorul e liber
  const liber = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300))
  const dupaIncarcare = () => liber(() => alege(), { timeout: 4000 })
  if (document.readyState === "complete") dupaIncarcare()
  else addEventListener("load", dupaIncarcare, { once: true })
}
