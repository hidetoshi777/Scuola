"""
Grafica del piano del Flipper di Patty generata dal layout di gioco (fase A, 30/11/2026).

Tutto si disegna in coordinate di gioco (x in [-5, 5], z in [-9, 9], 120 px per unità), quindi corsie, inserti,
scritte e medaglioni cadono esattamente sotto gli oggetti della fisica. Il vecchio piano (immagine generata)
non era allineato: qui da quello si riprendono solo le illustrazioni (ritratto, P-A-T, osso, elefantino, cartiglio).

Uso (dalla cartella patty-flipper):
    node _blender/esporta_layout.mjs
    python _blender/genera_piano.py
Scrive assets/playfield_dark_albedo.webp, playfield_emissive.webp, playfield_roughness.webp.
Base: texture CC0 Poly Haven «Dark Wood» (_blender/texture). Font: Georgia Bold di Windows (solo per disegnare).
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

QUI = Path(__file__).resolve().parent
GIOCO = QUI.parent
ASSETS = GIOCO / "assets"
L = json.loads((QUI / "layout.json").read_text(encoding="utf-8"))
VECCHIO = QUI / "piano_vecchio_albedo.webp"   # copia del piano v3, fonte delle illustrazioni

S = 120
W, H = int(L["TABLE"]["width"] * S), int(L["TABLE"]["height"] * S)
CX = L["TABLE"]["playCenterX"]
ORO = (232, 182, 90)
ORO_SCURO = (120, 82, 34)
FONT = "C:/Windows/Fonts/georgiab.ttf"


def P(x, z):
    return ((x + 5) * S, (z + 9) * S)


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---------------------------------------------------------------- base di legno

def legno():
    src = Image.open(QUI / "texture" / "dark_wood_diff_2k.jpg").convert("RGB").rotate(90, expand=True)
    tile = src.resize((W, W), Image.LANCZOS)
    base = Image.new("RGB", (W, H))
    y, flip = 0, False
    while y < H:
        base.paste(tile.transpose(Image.FLIP_TOP_BOTTOM) if flip else tile, (0, y))
        y += W
        flip = not flip
    a = np.asarray(base, dtype=np.float32) / 255.0
    a = a * np.array([0.62, 0.56, 0.52])            # noce scuro, caldo
    yy, xx = np.mgrid[0:H, 0:W]
    vign = 1.0 - 0.32 * (((xx - W / 2) / (W / 2)) ** 2) - 0.18 * (((yy - H / 2) / (H / 2)) ** 4)
    a *= vign[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def contorno_campo():
    """Poligono dell'area giocabile (arco + pareti): fuori si scurisce."""
    pts = []
    for i in range(61):
        a = math.pi + i / 60 * math.pi
        pts.append(P(0.04 + math.cos(a) * 4.88, -4.6 + math.sin(a) * 4.08))
    pts += [P(4.92, 8.6), P(-4.84, 8.6)]
    return pts


# ---------------------------------------------------------------- strumenti di disegno

def linea_oro(d, pts, w=4, ombra=True):
    if ombra:
        d.line([(x + 2, y + 3) for x, y in pts], fill=(20, 10, 4), width=w + 2, joint="curve")
    d.line(pts, fill=ORO, width=w, joint="curve")


def testo(img, glow, s, x, z, size, colore=ORO, ang=0.0, luce=0.0):
    f = ImageFont.truetype(FONT, int(size * S))
    tmp = Image.new("RGBA", (int(len(s) * size * S * 0.9) + 40, int(size * S * 1.6) + 20), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    td.text((tmp.width / 2, tmp.height / 2), s, font=f, fill=colore + (255,), anchor="mm",
            stroke_width=max(2, int(size * S * 0.09)), stroke_fill=(24, 12, 5, 255))
    if ang:
        tmp = tmp.rotate(ang, expand=True, resample=Image.BICUBIC)
    px, py = P(x, z)
    pos = (int(px - tmp.width / 2), int(py - tmp.height / 2))
    img.paste(tmp, pos, tmp)
    if luce:
        g = Image.new("RGB", tmp.size, (0, 0, 0))
        g.paste(Image.new("RGB", tmp.size, tuple(int(c * luce) for c in colore)), (0, 0), tmp.split()[3])
        glow.paste(g, pos, tmp.split()[3])


def freccia(cx, cz, ang, scala):
    """Contorno della freccia degli inserti (stessa forma di scene3d.js), ingrandita di «scala»."""
    forma = [(0, 0.34), (0.24, 0.02), (0.1, 0.02), (0.1, -0.3), (-0.1, -0.3), (-0.1, 0.02), (-0.24, 0.02)]
    # in scene3d la forma punta verso -Z e si gira di «ang»: direzione (cos ang, sin ang)
    dx, dz = math.cos(ang), math.sin(ang)
    out = []
    for sx, sy in forma:
        # sy lungo la direzione, sx di lato
        x = cx + (sy * dx - sx * dz) * scala
        z = cz + (sy * dz + sx * dx) * scala
        out.append(P(x, z))
    return out


def ritaglio_cerchio(img, c, r):
    x, y = c
    pezzo = img.crop((x - r, y - r, x + r, y + r)).convert("RGBA")
    m = Image.new("L", pezzo.size, 0)
    ImageDraw.Draw(m).ellipse((1, 1, 2 * r - 1, 2 * r - 1), fill=255)
    pezzo.putalpha(m.filter(ImageFilter.GaussianBlur(1.2)))
    return pezzo


def ritaglio_chiaro(img, box, soglia=70, chiudi=7):
    """Illustrazione su legno scuro: tiene ciò che è più chiaro dello sfondo (con i buchi chiusi)."""
    pezzo = img.crop(box).convert("RGBA")
    g = np.asarray(pezzo.convert("L"), dtype=np.float32)
    m = Image.fromarray(((g > soglia) * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(chiudi)).filter(ImageFilter.MinFilter(chiudi)).filter(ImageFilter.GaussianBlur(1.0))
    pezzo.putalpha(m)
    return pezzo


def incolla(img, pezzo, x, z, larghezza):
    k = larghezza * S / pezzo.width
    p = pezzo.resize((max(1, int(pezzo.width * k)), max(1, int(pezzo.height * k))), Image.LANCZOS)
    cx, cy = P(x, z)
    img.paste(p, (int(cx - p.width / 2), int(cy - p.height / 2)), p)
    return p, (int(cx - p.width / 2), int(cy - p.height / 2))


def zampa(d, x, z, r, colore):
    cx, cy = P(x, z)
    R = r * S
    d.ellipse((cx - R * 0.55, cy - R * 0.1, cx + R * 0.55, cy + R * 0.75), fill=colore)
    for dx, dy in ((-0.62, -0.38), (-0.22, -0.72), (0.22, -0.72), (0.62, -0.38)):
        d.ellipse((cx + dx * R - R * 0.22, cy + dy * R - R * 0.27, cx + dx * R + R * 0.22, cy + dy * R + R * 0.27), fill=colore)


# ---------------------------------------------------------------- piano

def main():
    vecchio = Image.open(VECCHIO).convert("RGB")
    alb = legno()
    glow = Image.new("RGB", (W, H), (0, 0, 0))       # mappa emissiva (colorata)
    lucido = Image.new("L", (W, H), 0)               # 255 = lacca lucida
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    dl = ImageDraw.Draw(lucido)

    # fuori dal campo: più scuro
    m = Image.new("L", (W, H), 255)
    ImageDraw.Draw(m).polygon(contorno_campo(), fill=0)
    scuro = alb.point(lambda v: int(v * 0.45))
    alb.paste(scuro, (0, 0), m.filter(ImageFilter.GaussianBlur(6)))
    d = ImageDraw.Draw(alb)

    # filetto dorato lungo l'arco e le pareti, all'interno
    arco = [P(0.04 + math.cos(a) * 4.5, -4.6 + math.sin(a) * 3.72) for a in np.linspace(math.pi, 2 * math.pi, 80)]
    linea_oro(d, [P(-4.46, 0.7)] + arco + [P(3.84, 0.7)], 4)
    linea_oro(dg, [P(-4.46, 0.7)] + arco + [P(3.84, 0.7)], 4, ombra=False)

    # corsie delle orbite: fascia più scura con le impronte che salgono
    for xc in (-4.36, 2 * CX + 4.36):
        x0, x1 = xc - 0.38, xc + 0.38
        band = Image.new("L", (W, H), 0)
        ImageDraw.Draw(band).rounded_rectangle((*P(x0, -5.2), *P(x1, 0.4)), radius=40, fill=110)
        alb.paste(Image.new("RGB", (W, H), (18, 9, 4)), (0, 0), band.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(alb)
    for xc in (-4.36, 2 * CX + 4.36):
        for k, z in enumerate(np.arange(0.0, -4.9, -0.62)):
            zampa(d, xc + (0.12 if k % 2 else -0.12), z, 0.17, (196, 150, 82))

    # corsie P-A-T: fondo chiaro e medaglioni sopra le corsie vere
    for ro in L["ROLLOVERS"]:
        dl.rectangle((*P(ro["x"] - 0.42, -6.55), *P(ro["x"] + 0.42, -5.25)), fill=120)
    centri_pat = [(210, 164), (296, 164), (386, 164)]
    for ro, c in zip(L["ROLLOVERS"], centri_pat):
        med = ritaglio_cerchio(vecchio, c, 37)
        p, pos = incolla(alb, med, ro["x"], -7.05, 0.8)
        g = Image.new("RGB", p.size, (255, 190, 80))
        glow.paste(g.point(lambda v: int(v * 0.55)), pos, p.split()[3])
        dl.ellipse((*P(ro["x"] - 0.4, -7.45), *P(ro["x"] + 0.4, -6.65)), fill=255)

    # aloni dorati sotto i bumper
    for b in L["BUMPERS"]:
        r = b["r"] + 0.2
        col = rgb(b["color"])
        dg.ellipse((*P(b["x"] - r, b["z"] - r), *P(b["x"] + r, b["z"] + r)), outline=tuple(int(c * 0.7) for c in col), width=10)
        d.ellipse((*P(b["x"] - r, b["z"] - r), *P(b["x"] + r, b["z"] + r)), outline=ORO, width=4)

    # piste colorate verso gli imbocchi delle rampe
    for rp in L["RAMPS"]:
        m_ = rp["mouth"]
        col = rgb(rp["color"])
        pista = Image.new("L", (W, H), 0)
        ImageDraw.Draw(pista).rounded_rectangle((*P(m_["xa"] + 0.05, m_["zLine"] - 0.1), *P(m_["xb"] - 0.05, 0.2)), radius=30, fill=150)
        pista = pista.filter(ImageFilter.GaussianBlur(14))
        alb.paste(Image.new("RGB", (W, H), tuple(int(c * 0.55) for c in col)), (0, 0), pista)
        glow.paste(Image.new("RGB", (W, H), tuple(int(c * 0.35) for c in col)), (0, 0), pista)
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)

    # letti degli inserti: contorno dorato della freccia, fondo laccato, alone colorato
    for ins in L["SHOT_INSERTS"]:
        col = rgb(ins["color"])
        sotto = freccia(ins["x"], ins["z"], ins["ang"], 1.45)
        d.polygon(sotto, fill=(30, 14, 6), outline=ORO)
        d.line(sotto + [sotto[0]], fill=ORO, width=4)
        dl.polygon(sotto, fill=255)
        alone = Image.new("L", (W, H), 0)
        ImageDraw.Draw(alone).polygon(freccia(ins["x"], ins["z"], ins["ang"], 1.7), fill=255)
        glow.paste(Image.new("RGB", (W, H), tuple(int(c * 0.45) for c in col)), (0, 0), alone.filter(ImageFilter.GaussianBlur(12)))

    # scritte dei tiri
    testo(alb, glow, "SCALA", -2.48, 0.22, 0.2, luce=0.25)
    testo(alb, glow, "DI CASA", -2.48, 0.47, 0.2, luce=0.25)
    testo(alb, glow, "SCALA DEL", 2 * CX + 2.48, 0.22, 0.2, luce=0.25)
    testo(alb, glow, "GIARDINO", 2 * CX + 2.48, 0.47, 0.2, luce=0.25)
    testo(alb, glow, "CUCCIA", CX, 0.62, 0.26, colore=(255, 224, 102), luce=0.35)
    testo(alb, glow, "GIRO", -3.72, -0.05, 0.2, luce=0.2)
    testo(alb, glow, "GIRO", 2 * CX + 3.72, -0.05, 0.2, luce=0.2)
    testo(alb, glow, "BISCOTTI", -2.3, 2.05, 0.19, luce=0.2)

    # luci di stato (fase B): zampe delle palline in cuccia, anelli delle quattro missioni coi nomi
    SL = L["STATUS_LIGHTS"]
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    for lk in SL["locks"]:
        zampa(d, lk["x"], lk["z"] + 0.04, 0.2, (90, 62, 26))
        r = 0.17
        d.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), outline=ORO, width=3)
        dl.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), fill=255)
    for ms in SL["missions"]:
        col = rgb(ms["color"])
        r = 0.23
        d.ellipse((*P(ms["x"] - r, ms["z"] - r), *P(ms["x"] + r, ms["z"] + r)), fill=(26, 12, 6), outline=ORO, width=4)
        dg.ellipse((*P(ms["x"] - r - 0.05, ms["z"] - r - 0.05), *P(ms["x"] + r + 0.05, ms["z"] + r + 0.05)), outline=tuple(int(c * 0.45) for c in col), width=8)
        dl.ellipse((*P(ms["x"] - r, ms["z"] - r), *P(ms["x"] + r, ms["z"] + r)), fill=255)
        testo(alb, glow, ms["label"], ms["x"], ms["z"] + 0.36, 0.12, colore=col, luce=0.25)

    # ritratto di Patty fra gli slingshot, più piccolo del vecchio (che occupava tutto il centro)
    ritr = ritaglio_cerchio(vecchio, (384, 936), 155)
    p, pos = incolla(alb, ritr, CX, 3.05, 2.05)
    anello = Image.new("L", p.size, 0)
    ImageDraw.Draw(anello).ellipse((2, 2, p.width - 2, p.height - 2), outline=255, width=9)
    glow.paste(Image.new("RGB", p.size, (150, 105, 40)), pos, anello)
    dl.ellipse((*P(CX - 1.02, 2.03), *P(CX + 1.02, 4.07)), fill=230)

    # corsie esterne (chiuse: le orbite riportano al flipper): biscotti a sinistra, elefantino a destra
    osso = ritaglio_chiaro(vecchio, (50, 205, 135, 280), soglia=95, chiudi=5)
    for z in (3.85, 4.55, 5.25):
        q, pos = incolla(alb, osso, -4.46, z, 0.56)
        glow.paste(Image.new("RGB", q.size, (255, 170, 60)), pos, q.split()[3].point(lambda v: int(v * 0.5)))
    ele = ritaglio_chiaro(vecchio, (30, 670, 140, 790), soglia=60, chiudi=9)
    q, pos = incolla(alb, ele, 3.74, 4.4, 0.7)
    glow.paste(Image.new("RGB", q.size, (255, 62, 165)), pos, q.split()[3].point(lambda v: int(v * 0.35)))

    # «Zampa salva» fra i flipper e cartiglio in fondo
    d = ImageDraw.Draw(alb)
    zampa(d, CX, 5.95, 0.24, (255, 214, 120))
    zampa(dg, CX, 5.95, 0.24, (150, 110, 40))
    testo(alb, glow, "ZAMPA SALVA", CX, 6.45, 0.17, luce=0.2)
    cart = ritaglio_chiaro(vecchio, (200, 1225, 610, 1355), soglia=55, chiudi=11)
    incolla(alb, cart, CX, 7.75, 3.3)

    # uscita
    ASSETS.mkdir(exist_ok=True)
    alb.save(ASSETS / "playfield_dark_albedo.webp", "WEBP", quality=90, method=6)
    glow.filter(ImageFilter.GaussianBlur(1.2)).save(ASSETS / "playfield_emissive.webp", "WEBP", quality=88, method=6)
    rough = lucido.point(lambda v: int(107 - v * (107 - 34) / 255)).filter(ImageFilter.GaussianBlur(1.0))
    rough.convert("RGB").save(ASSETS / "playfield_roughness.webp", "WEBP", quality=88, method=6)
    anteprima = Image.new("RGB", (W // 2 * 2 + 20, H // 2))
    anteprima.paste(alb.resize((W // 2, H // 2)), (0, 0))
    anteprima.paste(glow.resize((W // 2, H // 2)), (W // 2 + 20, 0))
    anteprima.save(QUI / "anteprima_piano.png")
    print("piano scritto", (W, H))


if __name__ == "__main__":
    main()
