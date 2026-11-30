"""
Grafica PBR multi-strato del piano del Flipper di Patty (1600x2880, Tappa 3).

Genera da _blender/layout.json e dalle illustrazioni in _blender/:
  - assets/playfield_dark_albedo.webp
  - assets/playfield_normal.webp      (OpenGL tangent-space normal map)
  - assets/playfield_roughness.webp
  - assets/playfield_emissive.webp
  - assets/playfield_insert_mask.webp (R=frecce, G=PAT/lock/missioni/zampa, B=bumper/filetti)
  - _blender/anteprima_piano.png      (foglio diagnostico 2x2)

Uso (dalla cartella patty-flipper):
    node _blender/esporta_layout.mjs
    python _blender/genera_piano.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

QUI = Path(__file__).resolve().parent
GIOCO = QUI.parent
ASSETS = GIOCO / "assets"
L = json.loads((QUI / "layout.json").read_text(encoding="utf-8"))

S = 160
W, H = int(L["TABLE"]["width"] * S), int(L["TABLE"]["height"] * S)  # 1600 x 2880
CX = L["TABLE"]["playCenterX"]
ORO = (232, 182, 92)
ORO_CHIARO = (255, 224, 150)
ORO_SCURO = (128, 88, 36)
FONT_B = "C:/Windows/Fonts/georgiab.ttf"
FONT_R = "C:/Windows/Fonts/georgia.ttf"


def P(x: float, z: float) -> tuple[float, float]:
    return ((x + 5.0) * S, (z + 9.0) * S)


def rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def fit_cover(img: Image.Image, tw: int, th: int) -> Image.Image:
    sw, sh = img.size
    src_ar = sw / sh
    dst_ar = tw / th
    if src_ar > dst_ar:
        nw = int(sh * dst_ar)
        x0 = (sw - nw) // 2
        cropped = img.crop((x0, 0, x0 + nw, sh))
    else:
        nh = int(sw / dst_ar)
        y0 = (sh - nh) // 2
        cropped = img.crop((0, y0, sw, y0 + nh))
    return cropped.resize((tw, th), Image.LANCZOS)


def carica_legno() -> tuple[Image.Image, np.ndarray]:
    src = Image.open(QUI / "texture" / "dark_wood_diff_2k.jpg").convert("RGB").rotate(90, expand=True)
    tile = src.resize((W, W), Image.LANCZOS)
    base = Image.new("RGB", (W, H))
    y, flip = 0, False
    while y < H:
        base.paste(tile.transpose(Image.FLIP_TOP_BOTTOM) if flip else tile, (0, y))
        y += W
        flip = not flip
    wood_arr = np.asarray(base, dtype=np.float32) / 255.0
    wood_luma = np.mean(wood_arr, axis=2)

    arte_path = QUI / "arte_sfondo_piano.png"
    if arte_path.exists():
        arte = fit_cover(Image.open(arte_path).convert("RGB"), W, H)
        arte_arr = np.asarray(arte, dtype=np.float32) / 255.0
        # Pulisce la fascia inferiore centrale (z in [5.5, 7.3], x intorno a CX) da linee diagonali dell'arte sotto ZAMPA SALVA
        yy_f, xx_f = np.mgrid[0:H, 0:W].astype(np.float32)
        wx = xx_f / S - 5.0
        wz = yy_f / S - 9.0
        clean_mask = np.exp(-(((wx - CX) / 2.2) ** 4 + ((wz - 6.45) / 0.85) ** 4))
        wood_warm = wood_arr * np.array([0.56, 0.48, 0.42], dtype=np.float32)
        blended = 0.62 * arte_arr + 0.38 * wood_warm * (0.72 + 0.56 * np.mean(arte_arr, axis=2, keepdims=True) / 0.25)
        blended = np.where(arte_arr > 0.22, 0.80 * arte_arr + 0.20 * wood_warm, blended)
        blended = blended * (1.0 - clean_mask[..., None]) + wood_warm * clean_mask[..., None]
    else:
        blended = wood_arr * np.array([0.56, 0.48, 0.42], dtype=np.float32)

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vign = 1.0 - 0.26 * (((xx - W / 2) / (W / 2)) ** 2) - 0.14 * (((yy - H / 2) / (H / 2)) ** 4)
    blended *= np.clip(vign, 0.45, 1.0)[..., None]
    return Image.fromarray((np.clip(blended, 0.0, 1.0) * 255.0).astype(np.uint8)), wood_luma


def contorno_campo() -> list[tuple[float, float]]:
    pts = []
    for i in range(61):
        a = math.pi + i / 60 * math.pi
        pts.append(P(0.04 + math.cos(a) * 4.88, -4.6 + math.sin(a) * 4.08))
    pts += [P(4.92, 8.6), P(-4.84, 8.6)]
    return pts


def linea_oro(d: ImageDraw.ImageDraw, pts: list[tuple[float, float]], w: int = 5, ombra: bool = True) -> None:
    if ombra:
        d.line([(x + 3, y + 4) for x, y in pts], fill=(16, 8, 3), width=w + 3, joint="curve")
    d.line(pts, fill=ORO, width=w, joint="curve")


def testo(
    img: Image.Image,
    glow: Image.Image,
    s: str,
    x: float,
    z: float,
    size: float,
    colore: tuple[int, int, int] = ORO_CHIARO,
    ang: float = 0.0,
    luce: float = 0.0,
) -> None:
    try:
        f = ImageFont.truetype(FONT_B, int(size * S))
    except Exception:
        f = ImageFont.load_default()
    tmp = Image.new("RGBA", (int(len(s) * size * S * 0.95) + 60, int(size * S * 1.7) + 30), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    td.text(
        (tmp.width / 2, tmp.height / 2),
        s,
        font=f,
        fill=colore + (255,),
        anchor="mm",
        stroke_width=max(2, int(size * S * 0.09)),
        stroke_fill=(18, 9, 4, 255),
    )
    if ang:
        tmp = tmp.rotate(ang, expand=True, resample=Image.BICUBIC)
    px, py = P(x, z)
    pos = (int(px - tmp.width / 2), int(py - tmp.height / 2))
    img.paste(tmp, pos, tmp)
    if luce > 0:
        g = Image.new("RGB", tmp.size, tuple(int(c * luce) for c in colore))
        glow.paste(g, pos, tmp.split()[3])


def freccia(cx: float, cz: float, ang: float, scala: float) -> list[tuple[float, float]]:
    forma = [(0, 0.34), (0.24, 0.02), (0.1, 0.02), (0.1, -0.3), (-0.1, -0.3), (-0.1, 0.02), (-0.24, 0.02)]
    dx, dz = math.cos(ang), math.sin(ang)
    out = []
    for sx, sy in forma:
        x = cx + (sy * dx - sx * dz) * scala
        z = cz + (sy * dz + sx * dx) * scala
        out.append(P(x, z))
    return out


def zampa(d: ImageDraw.ImageDraw, x: float, z: float, r: float, colore: tuple[int, int, int] | int) -> None:
    cx, cy = P(x, z)
    R = r * S
    d.ellipse((cx - R * 0.55, cy - R * 0.1, cx + R * 0.55, cy + R * 0.75), fill=colore)
    for dx, dy in ((-0.62, -0.38), (-0.22, -0.72), (0.22, -0.72), (0.62, -0.38)):
        d.ellipse((cx + dx * R - R * 0.22, cy + dy * R - R * 0.27, cx + dx * R + R * 0.22, cy + dy * R + R * 0.27), fill=colore)


def disegna_osso(d: ImageDraw.ImageDraw, x: float, z: float, w_u: float, ang_deg: float, fill_col: tuple[int, int, int]) -> None:
    tmp = Image.new("RGBA", (int(w_u * S * 1.4), int(w_u * S * 0.8)), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    cw, ch = tmp.width / 2, tmp.height / 2
    sw, sh = w_u * S * 0.42, w_u * S * 0.12
    kr = w_u * S * 0.14
    outline = (38, 20, 8, 255)
    for kx, ky in ((-sw * 0.72, -sh * 0.85), (-sw * 0.72, sh * 0.85), (sw * 0.72, -sh * 0.85), (sw * 0.72, sh * 0.85)):
        td.ellipse((cw + kx - kr, ch + ky - kr, cw + kx + kr, ch + ky + kr), fill=fill_col + (255,), outline=outline, width=3)
    td.rounded_rectangle((cw - sw * 0.8, ch - sh, cw + sw * 0.8, ch + sh), radius=6, fill=fill_col + (255,), outline=outline, width=2)
    td.rounded_rectangle((cw - sw * 0.72, ch - sh * 0.55, cw + sw * 0.72, ch + sh * 0.55), radius=4, fill=fill_col + (255,))
    if ang_deg:
        tmp = tmp.rotate(ang_deg, expand=True, resample=Image.BICUBIC)
    px, py = P(x, z)
    return tmp, (int(px - tmp.width / 2), int(py - tmp.height / 2))


def incolla_cerchio_arte(dst: Image.Image, src_path: Path, x: float, z: float, width_u: float, feather: float = 2.0) -> tuple[Image.Image, tuple[int, int]]:
    src = Image.open(src_path).convert("RGBA")
    side = min(src.size)
    x0, y0 = (src.width - side) // 2, (src.height - side) // 2
    src = src.crop((x0, y0, x0 + side, y0 + side))
    px_size = max(16, int(width_u * S))
    src = src.resize((px_size, px_size), Image.LANCZOS)
    mask = Image.new("L", (px_size, px_size), 0)
    pad = max(2, int(px_size * 0.03))
    ImageDraw.Draw(mask).ellipse((pad, pad, px_size - pad, px_size - pad), fill=255)
    src.putalpha(mask.filter(ImageFilter.GaussianBlur(feather)))
    cx, cy = P(x, z)
    pos = (int(cx - px_size / 2), int(cy - px_size / 2))
    dst.paste(src, pos, src)
    return src, pos


def build_normal_map(height_f32: np.ndarray, strength: float = 2.4) -> Image.Image:
    # OpenGL tangent-space normal map: +X right (R), +Y up (G), +Z out (B)
    gy, gx = np.gradient(height_f32)
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height_f32, dtype=np.float32)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    r = np.clip((nx / norm) * 0.5 + 0.5, 0.0, 1.0)
    g = np.clip((ny / norm) * 0.5 + 0.5, 0.0, 1.0)
    b = np.clip((nz / norm) * 0.5 + 0.5, 0.0, 1.0)
    arr = np.stack([r, g, b], axis=-1)
    return Image.fromarray((arr * 255.0).astype(np.uint8))


def main() -> None:
    alb, wood_luma = carica_legno()
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    lucido = Image.new("L", (W, H), 80)   # base laccata satinata (~0.31 roughness dopo rimappatura)
    height = Image.new("L", (W, H), 128)  # heightfield per normal map
    mask_r = Image.new("L", (W, H), 0)    # frecce tiro
    mask_g = Image.new("L", (W, H), 0)    # P-A-T, lock, missioni, Zampa Salva
    mask_b = Image.new("L", (W, H), 0)    # bumper ring + filetti

    # Scurimento fuori dal campo attivo + ombra morbida di bordo
    m_out = Image.new("L", (W, H), 255)
    ImageDraw.Draw(m_out).polygon(contorno_campo(), fill=0)
    m_out_blur = m_out.filter(ImageFilter.GaussianBlur(8))
    scuro = alb.point(lambda v: int(v * 0.42))
    alb.paste(scuro, (0, 0), m_out_blur)
    lucido.paste(Image.new("L", (W, H), 20), (0, 0), m_out_blur)

    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    dl = ImageDraw.Draw(lucido)
    dh = ImageDraw.Draw(height)
    dmr = ImageDraw.Draw(mask_r)
    dmg = ImageDraw.Draw(mask_g)
    dmb = ImageDraw.Draw(mask_b)

    # Doppio filetto ottone lungo arco e pareti
    arco_ext = [P(0.04 + math.cos(a) * 4.54, -4.6 + math.sin(a) * 3.76) for a in np.linspace(math.pi, 2 * math.pi, 90)]
    arco_int = [P(0.04 + math.cos(a) * 4.42, -4.6 + math.sin(a) * 3.64) for a in np.linspace(math.pi, 2 * math.pi, 90)]
    pts_ext = [P(-4.50, 0.72)] + arco_ext + [P(3.88, 0.72)]
    pts_int = [P(-4.38, 0.72)] + arco_int + [P(3.76, 0.72)]
    linea_oro(d, pts_ext, 5)
    linea_oro(d, pts_int, 2, ombra=False)
    dg.line(pts_ext, fill=(105, 76, 30), width=4, joint="curve")
    dh.line(pts_ext, fill=185, width=6, joint="curve")
    dmb.line(pts_ext, fill=210, width=6, joint="curve")

    # Tacche calibrate del canale di lancio (x = 4.54)
    for lz in np.arange(4.8, 7.6, 0.35):
        d.line([P(4.24, lz), P(4.40, lz)], fill=ORO_SCURO, width=3)
        d.line([P(4.68, lz), P(4.84, lz)], fill=ORO_SCURO, width=3)
        dh.line([P(4.24, lz), P(4.40, lz)], fill=150, width=3)

    # Corsie orbite: scanalatura laccata lucida + impronte dorate
    for xc in (-4.36, 2 * CX + 4.36):
        band = Image.new("L", (W, H), 0)
        ImageDraw.Draw(band).rounded_rectangle((*P(xc - 0.36, -5.2), *P(xc + 0.36, 0.45)), radius=48, fill=95)
        alb.paste(Image.new("RGB", (W, H), (15, 8, 4)), (0, 0), band.filter(ImageFilter.GaussianBlur(12)))
        dl.rounded_rectangle((*P(xc - 0.34, -5.2), *P(xc + 0.34, 0.45)), radius=46, fill=185)
        dh.rounded_rectangle((*P(xc - 0.32, -5.1), *P(xc + 0.32, 0.35)), radius=44, fill=112)
    d = ImageDraw.Draw(alb)
    for xc in (-4.36, 2 * CX + 4.36):
        for k, z in enumerate(np.arange(0.0, -4.9, -0.62)):
            zampa(d, xc + (0.12 if k % 2 else -0.12), z, 0.16, (198, 152, 82))

    # Medaglioni P-A-T vettoriali ad alta definizione sopra le corsie
    for ro in L["ROLLOVERS"]:
        dl.rectangle((*P(ro["x"] - 0.38, -6.55), *P(ro["x"] + 0.38, -5.25)), fill=195)
        dh.rectangle((*P(ro["x"] - 0.34, -6.50), *P(ro["x"] + 0.34, -5.30)), fill=110)

        cx, cy = P(ro["x"], -7.05)
        r_px = 0.40 * S
        # Ghiera esterna ottone + lente ambrata lucida
        d.ellipse((cx - r_px, cy - r_px, cx + r_px, cy + r_px), fill=(110, 66, 18), outline=ORO, width=6)
        d.ellipse((cx - r_px * 0.84, cy - r_px * 0.84, cx + r_px * 0.84, cy + r_px * 0.84),
                  fill=(182, 118, 36), outline=ORO_CHIARO, width=3)
        dg.ellipse((cx - r_px * 0.82, cy - r_px * 0.82, cx + r_px * 0.82, cy + r_px * 0.82), fill=(115, 78, 22))
        dl.ellipse((cx - r_px * 0.9, cy - r_px * 0.9, cx + r_px * 0.9, cy + r_px * 0.9), fill=255)
        dh.ellipse((cx - r_px, cy - r_px, cx + r_px, cy + r_px), fill=165, outline=210, width=6)
        dh.ellipse((cx - r_px * 0.82, cy - r_px * 0.82, cx + r_px * 0.82, cy + r_px * 0.82), fill=115)
        dmg.ellipse((cx - r_px * 0.85, cy - r_px * 0.85, cx + r_px * 0.85, cy + r_px * 0.85), fill=255)
        testo(alb, glow, ro["id"], ro["x"], -7.05, 0.42, colore=(255, 240, 195), luce=0.45)

    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)

    # Anelli Art-Nouveau sotto i 3 Bumper
    for b in L["BUMPERS"]:
        col = rgb(b["color"])
        for dr, w_line, col_line in ((0.24, 5, ORO), (0.14, 3, ORO_SCURO)):
            r = b["r"] + dr
            d.ellipse((*P(b["x"] - r, b["z"] - r), *P(b["x"] + r, b["z"] + r)), outline=col_line, width=w_line)
        r_glow = b["r"] + 0.19
        dg.ellipse((*P(b["x"] - r_glow, b["z"] - r_glow), *P(b["x"] + r_glow, b["z"] + r_glow)),
                   outline=tuple(int(c * 0.52) for c in col), width=10)
        dh.ellipse((*P(b["x"] - b["r"] - 0.24, b["z"] - b["r"] - 0.24), *P(b["x"] + b["r"] + 0.24, b["z"] + b["r"] + 0.24)),
                   outline=195, width=6)
        dmb.ellipse((*P(b["x"] - r_glow, b["z"] - r_glow), *P(b["x"] + r_glow, b["z"] + r_glow)), outline=255, width=10)

    # Piste morbide verso gli imbocchi delle rampe
    for rp in L["RAMPS"]:
        m_ = rp["mouth"]
        col = rgb(rp["color"])
        pista = Image.new("L", (W, H), 0)
        ImageDraw.Draw(pista).rounded_rectangle((*P(m_["xa"] + 0.05, m_["zLine"] - 0.1), *P(m_["xb"] - 0.05, 0.25)), radius=36, fill=115)
        pista = pista.filter(ImageFilter.GaussianBlur(18))
        alb.paste(Image.new("RGB", (W, H), tuple(int(c * 0.44) for c in col)), (0, 0), pista)
        glow.paste(Image.new("RGB", (W, H), tuple(int(c * 0.24) for c in col)), (0, 0), pista)

    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)

    # Sedi fisiche degli inserti a freccia (SHOT_INSERTS): incavo scuro + ghiera ottone + lente vetro
    for ins in L["SHOT_INSERTS"]:
        col = rgb(ins["color"])
        outer = freccia(ins["x"], ins["z"], ins["ang"], 1.54)
        mid = freccia(ins["x"], ins["z"], ins["ang"], 1.44)
        inner = freccia(ins["x"], ins["z"], ins["ang"], 1.24)
        d.polygon(outer, fill=(14, 7, 4), outline=ORO_SCURO)
        d.polygon(mid, fill=tuple(int(c * 0.22) for c in col), outline=ORO)
        d.line(mid + [mid[0]], fill=ORO, width=4)
        d.polygon(inner, fill=tuple(int(c * 0.42) for c in col))
        dl.polygon(mid, fill=255)
        dh.polygon(outer, fill=175)
        dh.polygon(mid, fill=92)
        dmr.polygon(mid, fill=255)

        alone = Image.new("L", (W, H), 0)
        ImageDraw.Draw(alone).polygon(freccia(ins["x"], ins["z"], ins["ang"], 1.62), fill=255)
        glow.paste(Image.new("RGB", (W, H), tuple(int(c * 0.34) for c in col)), (0, 0), alone.filter(ImageFilter.GaussianBlur(12)))

    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)

    # Scritte dei tiri nitide
    testo(alb, glow, "SCALA", -2.48, 0.22, 0.20, luce=0.22)
    testo(alb, glow, "DI CASA", -2.48, 0.47, 0.20, luce=0.22)
    testo(alb, glow, "SCALA DEL", 2 * CX + 2.48, 0.22, 0.20, luce=0.22)
    testo(alb, glow, "GIARDINO", 2 * CX + 2.48, 0.47, 0.20, luce=0.22)
    testo(alb, glow, "CUCCIA", CX, 0.62, 0.26, colore=(255, 224, 108), luce=0.30)
    testo(alb, glow, "GIRO", -3.72, -0.05, 0.20, luce=0.18)
    testo(alb, glow, "GIRO", 2 * CX + 3.72, -0.05, 0.20, luce=0.18)
    testo(alb, glow, "BISCOTTI", -2.3, 2.05, 0.19, luce=0.18)

    # Luci di stato (locks + 4 missioni)
    SL = L["STATUS_LIGHTS"]
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    for lk in SL["locks"]:
        zampa(d, lk["x"], lk["z"] + 0.04, 0.20, (112, 76, 32))
        r = 0.17
        d.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), outline=ORO, width=4)
        dl.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), fill=255)
        dh.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), fill=95, outline=190, width=4)
        dmg.ellipse((*P(lk["x"] - r, lk["z"] - r), *P(lk["x"] + r, lk["z"] + r)), fill=255)

    for idx_ms, ms in enumerate(SL["missions"]):
        col = rgb(ms["color"])
        r = 0.21
        mz = ms["z"] - 0.10
        d.ellipse((*P(ms["x"] - r, mz - r), *P(ms["x"] + r, mz + r)), fill=(22, 11, 6), outline=ORO, width=5)
        d.ellipse((*P(ms["x"] - r * 0.72, mz - r * 0.72), *P(ms["x"] + r * 0.72, mz + r * 0.72)),
                  fill=tuple(int(c * 0.35) for c in col))
        dg.ellipse((*P(ms["x"] - r - 0.04, mz - r - 0.04), *P(ms["x"] + r + 0.04, mz + r + 0.04)),
                   outline=tuple(int(c * 0.38) for c in col), width=8)
        dl.ellipse((*P(ms["x"] - r, mz - r), *P(ms["x"] + r, mz + r)), fill=255)
        dh.ellipse((*P(ms["x"] - r, mz - r), *P(ms["x"] + r, mz + r)), fill=95, outline=195, width=5)
        dmg.ellipse((*P(ms["x"] - r, mz - r), *P(ms["x"] + r, mz + r)), fill=255)
        lx_off = -0.05 if idx_ms == 1 else (0.05 if idx_ms == 2 else 0.0)
        lbl_col = tuple(min(255, int(c * 0.65 + 90)) for c in col)
        testo(alb, glow, ms["label"], ms["x"] + lx_off, mz + 0.31, 0.11, colore=lbl_col, luce=0.28)

    # Medaglione centrale di Patty ad alta definizione (lascia respiro netto sotto le etichette missioni)
    med_path = QUI / "arte_medaglione_patty.png"
    p_med, pos_med = incolla_cerchio_arte(alb, med_path, CX, 3.08, 2.02, feather=2.5)
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    mr = 1.01
    d.ellipse((*P(CX - mr, 3.08 - mr), *P(CX + mr, 3.08 + mr)), outline=ORO, width=6)
    dg.ellipse((*P(CX - mr, 3.08 - mr), *P(CX + mr, 3.08 + mr)), outline=(120, 84, 30), width=8)
    dl.ellipse((*P(CX - mr, 3.08 - mr), *P(CX + mr, 3.08 + mr)), fill=240)
    dh.ellipse((*P(CX - mr, 3.08 - mr), *P(CX + mr, 3.08 + mr)), outline=215, width=10)
    dmb.ellipse((*P(CX - mr, 3.08 - mr), *P(CX + mr, 3.08 + mr)), outline=200, width=8)

    # Corsia sinistra chiusa: 3 biscotti dorati nitidi
    for z_oss, ang_oss in ((3.85, -18), (4.55, 12), (5.25, -14)):
        osso_img, osso_pos = disegna_osso(d, -4.46, z_oss, 0.62, ang_oss, (226, 174, 88))
        alb.paste(osso_img, osso_pos, osso_img)
        glow.paste(Image.new("RGB", osso_img.size, (110, 74, 24)), osso_pos, osso_img.split()[3].point(lambda v: int(v * 0.45)))

    # Corsia destra chiusa: emblema Elefantino Fucsia ad alta definizione
    ele_path = QUI / "arte_elefantino.png"
    if ele_path.exists():
        e_img, e_pos = incolla_cerchio_arte(alb, ele_path, 3.74, 4.40, 0.86, feather=2.0)
        glow.paste(Image.new("RGB", e_img.size, (145, 38, 95)), e_pos, e_img.split()[3].point(lambda v: int(v * 0.30)))
        dl = ImageDraw.Draw(lucido)
        dl.ellipse((*P(3.74 - 0.42, 4.40 - 0.42), *P(3.74 + 0.42, 4.40 + 0.42)), fill=235)

    # Zampa Salva fra i flipper + Cartiglio vettoriale inferiore ad alta risoluzione
    d = ImageDraw.Draw(alb)
    dg = ImageDraw.Draw(glow)
    zampa(d, CX, 5.95, 0.24, (255, 214, 120))
    zampa(dg, CX, 5.95, 0.24, (130, 92, 34))
    dl.ellipse((*P(CX - 0.28, 5.95 - 0.28), *P(CX + 0.28, 5.95 + 0.28)), fill=255)
    dmg.ellipse((*P(CX - 0.26, 5.95 - 0.26), *P(CX + 0.26, 5.95 + 0.26)), fill=255)
    testo(alb, glow, "ZAMPA SALVA", CX, 6.45, 0.17, luce=0.20)

    # Cartiglio Art-Nouveau vettoriale
    cx_p, cy_p = P(CX, 7.75)
    bw, bh = 1.68 * S, 0.38 * S
    d.rounded_rectangle((cx_p - bw, cy_p - bh, cx_p + bw, cy_p + bh), radius=24, fill=(20, 10, 5), outline=ORO, width=5)
    d.rounded_rectangle((cx_p - bw + 10, cy_p - bh + 10, cx_p + bw - 10, cy_p + bh - 10), radius=18, outline=ORO_SCURO, width=2)
    dh.rounded_rectangle((cx_p - bw, cy_p - bh, cx_p + bw, cy_p + bh), radius=24, outline=205, width=7)
    testo(alb, glow, "CASA DI SILVIA", CX, 7.62, 0.23, colore=ORO_CHIARO, luce=0.22)
    testo(alb, glow, "PATTY PINBALL", CX, 7.94, 0.14, colore=(220, 178, 112), luce=0.15)

    # Composizione heightfield finale (rilievo legno + geometrie incassate/rialzate) -> Normal Map OpenGL
    h_geom = (np.asarray(height, dtype=np.float32) - 128.0) / 128.0
    h_wood = (wood_luma - np.mean(wood_luma)) * 0.22
    h_total = h_geom * 0.78 + h_wood
    normal_img = build_normal_map(h_total, strength=2.6)

    # Mappa roughness fisica più lucida per raccogliere i riflessi sul piano laccato
    luc_arr = np.asarray(lucido, dtype=np.float32) / 255.0
    rough_f = 0.44 - luc_arr * 0.36 + (wood_luma - 0.5) * 0.08
    rough_img = Image.fromarray((np.clip(rough_f, 0.06, 0.56) * 255.0).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))

    # Mappa maschera inserti RGB
    insert_mask = Image.merge("RGB", (mask_r, mask_g, mask_b))

    # Salvataggio asset PBR
    ASSETS.mkdir(exist_ok=True)
    alb.save(ASSETS / "playfield_dark_albedo.webp", "WEBP", quality=92, method=6)
    normal_img.save(ASSETS / "playfield_normal.webp", "WEBP", quality=92, method=6)
    rough_img.convert("RGB").save(ASSETS / "playfield_roughness.webp", "WEBP", quality=90, method=6)
    glow.filter(ImageFilter.GaussianBlur(1.4)).save(ASSETS / "playfield_emissive.webp", "WEBP", quality=88, method=6)
    insert_mask.save(ASSETS / "playfield_insert_mask.webp", "WEBP", quality=90, method=6)

    # Foglio diagnostico 2x2
    tw, th = W // 2, H // 2
    sheet = Image.new("RGB", (tw * 2 + 16, th * 2 + 16), (16, 10, 6))
    sheet.paste(alb.resize((tw, th), Image.LANCZOS), (0, 0))
    sheet.paste(normal_img.resize((tw, th), Image.LANCZOS), (tw + 16, 0))
    sheet.paste(rough_img.convert("RGB").resize((tw, th), Image.LANCZOS), (0, th + 16))
    sheet.paste(glow.resize((tw, th), Image.LANCZOS), (tw + 16, th + 16))
    sheet.save(QUI / "anteprima_piano.png")
    print("PIANO_PBR_OK:", (W, H))


if __name__ == "__main__":
    main()
