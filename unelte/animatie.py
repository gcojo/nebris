"""Datele pentru fundalul viu din prima secțiune: muntele crește strat cu strat.

Folosire, din folderul proiectului:  python unelte/animatie.py mare 31   (apoi: tel 31)
Se rulează doar când se schimbă peisajul (relief.py). Scrie în public/poze/anim/:
  <scena>-a.webp   muntele cu STRATURI straturi mai jos, fără duză (începutul)
  <scena>-b.webp   muntele terminat, fără duză (sfârșitul)
  <scena>-h.png    pentru fiecare pixel, la ce înălțime e (0 = nu face parte din piesa în lucru)
  <scena>-duza.webp  duza, singură, pe fundal transparent
  <scena>.json     unde stau acestea în imagine și pe unde merge duza la fiecare strat
Doar zona în care se schimbă ceva (decupajul), ca fișierele să fie mici.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.argv = sys.argv[:1] + sys.argv[1:]  # relief.py citește SEED din sys.argv[2]
import relief as R

STRATURI = 10      # câte straturi se printează în animație
SCENE = {
    # la fel ca în relief.py: lățime, înălțime, cameră, înclinare, unghi, tăietură, (centru x, z, rază, duză x, z), kd
    "mare": dict(W=2560, H=1440, cam=(0, 1.02, 0), pit=5, fov=62, cut=.60, C=(1.72, 3.75, 1.5, 1.45, 3.42), kd=.135, baza="relief", scara=.625),
    "tel": dict(W=1080, H=1920, cam=(.55, 1.16, -.5), pit=-10, fov=50, cut=.60, C=(1.72, 3.75, 1.5, 1.55, 3.45), kd=.125, baza="relief-telefon", scara=.8),
}
IESIRE = "public/poze/anim"


def randeaza(s, cut, gata):
    d = {}
    img = R.deseneaza(s["W"], s["H"], "", s["cam"], s["pit"], s["fov"], cut, s["C"], kd=s["kd"], gata=gata, date=d)
    return np.asarray(img).astype(np.int16), d


def proiecteaza(d, x, y, z):
    """Un punct din lume -> (u, v) pe imagine (0..1) și mărimea duzei acolo (k, raportat la înălțime)."""
    r = np.array([x, y, z]) - d["cam"]
    cp, sp = np.cos(np.radians(d["pit"])), np.sin(np.radians(d["pit"]))
    zc = r[2] * cp - r[1] * sp; yc = r[1] * cp + r[2] * sp
    U = (d["w"] / 2 + r[0] / zc * d["foc"], d["h"] / 2 - yc / zc * d["foc"])
    return U[0] / d["w"], U[1] / d["h"], (d["foc"] / zc) * d["kd"] / d["h"]


def inaltime(hm, x, z):
    n = hm.shape[0]
    u = int(np.clip((x - R.X0) / (R.X1 - R.X0) * (n - 1), 0, n - 1)); v = int(np.clip((z - R.Z0) / (R.Z1 - R.Z0) * (n - 1), 0, n - 1))
    return hm[v, u]


def traseu(d, nivel):
    """Conturul exterior al stratului de la înălțimea `nivel`, văzut pe imagine.
    Păstrăm cea mai lungă bucată care se vede în cadru; duza merge pe ea dus-întors."""
    cx, cz, cr = d["C"][:3]
    puncte = []
    for t in np.linspace(0, 2 * np.pi, 120, endpoint=False):
        for r in np.arange(cr, 0, -.004):
            x, z = cx + r * np.cos(t), cz + r * np.sin(t)
            if inaltime(d["hm"], x, z) >= nivel:
                u, v, k = proiecteaza(d, x, nivel, z)
                puncte.append((u, v, k) if .04 < u < .93 and .04 < v < .95 else None)
                break
        else:
            puncte.append(None)
    # cea mai lungă bucată continuă (pe cerc)
    n = len(puncte); cea_mai = []; cur = []
    for p in puncte + puncte:
        if p is None: cur = []
        else:
            cur.append(p)
            if len(cur) > len(cea_mai): cea_mai = list(cur)
    return [[round(a, 4) for a in p] for p in cea_mai[:n]]


def sprite_duza(k=80):
    """Duza singură, cu radiatorul lung în sus. Vârful e la (ancora)."""
    L, H = int(k * 3.6), int(k * 30)
    st = Image.new("RGBA", (L, H + int(k * .1)), (0, 0, 0, 0))
    R.corp_duza(ImageDraw.Draw(st), k * 1.8, H, k)
    return st, {"k": k, "ancora": [k * 1.8, H], "latime": st.size[0], "inaltime": st.size[1]}


def main(nume):
    s = SCENE[nume]
    strat = .026
    c1 = s["cut"]; c0 = round(c1 - STRATURI * strat, 4)
    print(nume, "randez: cu duza, sus, jos ...", flush=True)
    copt, _ = randeaza(s, c1, False)      # exact ca imaginea de acum (cu duza)
    b, d = randeaza(s, c1, True)          # sfârșitul, fără duză
    a, _ = randeaza(s, c0, True)          # începutul, fără duză
    W, H, ss = s["W"], s["H"], d["ss"]

    # Harta înălțimilor, din randarea finală: 0 = mereu imaginea finală, 1..255 = înălțimea între c0 și c1
    pos = d["pos"][ss // 2::ss, ss // 2::ss][:H, :W]
    hit = pos[..., 3] > 0
    cx, cz, cr = s["C"][:3]
    cerc = (pos[..., 0] - cx) ** 2 + (pos[..., 2] - cz) ** 2 < (cr * 1.02) ** 2
    h = np.where(hit & cerc & (pos[..., 1] > c0), np.clip((pos[..., 1] - c0) / (c1 - c0), 0, 1), 0)
    harta = np.where(h > 0, 1 + np.round(h * 254), 0).astype(np.uint8)

    trasee = [traseu(d, c0 + (i + 1) * strat) for i in range(STRATURI)]
    repaus = [round(x, 4) for x in proiecteaza(d, s["C"][3], c1, s["C"][4])]

    # Decupajul: unde diferă imaginile, plus coloana duzei pe tot traseul
    masca = (np.abs(copt - b).max(-1) > 6) | (np.abs(a - b).max(-1) > 6) | (harta > 0)
    for tr in trasee + [[repaus]]:
        for u, v, k in tr:
            x0, x1 = int((u - 2.0 * k * H / W) * W), int((u + 1.7 * k * H / W) * W)
            masca[0:int(v * H + .3 * k * H), max(0, x0):max(0, x1)] = True
    ys, xs = np.where(masca)
    pad = 32
    x0, y0 = max(0, xs.min() - pad), max(0, ys.min() - pad)
    x1, y1 = min(W, xs.max() + pad), min(H, ys.max() + pad)
    dec = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    print(nume, "decupaj", dec, f"{dec[2] * dec[3] / (W * H):.0%} din imagine", flush=True)

    # Terenul din jurul piesei (pătrat în jurul cercului), ca shaderul să deseneze suprafața stratului curent
    T = 256
    xs_ = np.linspace(cx - cr, cx + cr, T); zs_ = np.linspace(cz - cr, cz + cr, T)
    teren = np.array([[inaltime(d["hm"], x, z) for x in xs_] for z in zs_])
    scara_teren = float(teren.max()) * 1.001
    os.makedirs(IESIRE, exist_ok=True)
    Image.fromarray(np.round(teren / scara_teren * 255).astype(np.uint8)).save(f"{IESIRE}/{nume}-teren.png", optimize=True)
    f = s["scara"]; marime = (round(dec[2] * f), round(dec[3] * f))
    taie = lambda arr: Image.fromarray(arr[y0:y1, x0:x1].astype(np.uint8)).resize(marime, Image.LANCZOS)
    taie(a).save(f"{IESIRE}/{nume}-a.webp", quality=82, method=6)
    taie(b).save(f"{IESIRE}/{nume}-b.webp", quality=82, method=6)
    Image.fromarray(harta[y0:y1, x0:x1]).resize(marime, Image.NEAREST).save(f"{IESIRE}/{nume}-h.png", optimize=True)
    sp, info = sprite_duza()
    sp.save(f"{IESIRE}/{nume}-duza.webp", quality=88, method=6)
    json.dump({"latime": W, "inaltime": H, "decupaj": dec, "straturi": STRATURI, "repaus": repaus, "trasee": trasee, "duza": info,
               "c0": c0, "c1": c1, "cerc": [cx, cz, cr], "teren": scara_teren,
               "camera": {"poz": list(map(float, d["cam"])), "inclinare": float(s["pit"]), "foc": float(d["foc"] / d["h"])}},
              open(f"{IESIRE}/{nume}.json", "w"), separators=(",", ":"))
    for fis in os.listdir(IESIRE):
        if fis.startswith(nume): print("  ", fis, os.path.getsize(f"{IESIRE}/{fis}") // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1])
