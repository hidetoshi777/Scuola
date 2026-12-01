import json
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
LAYOUT = json.loads((ROOT / "src" / "layout.json").read_text(encoding="utf-8"))
ART_PATH = Path(__file__).resolve().parent / "arte_piano_2049.png"
ASSETS = ROOT / "assets"

W, H = 1600, 3200
TW = LAYOUT["table"]["width"]
TL = LAYOUT["table"]["length"]


def p2px(x: float, z: float) -> tuple[float, float]:
    return ((x + TW * 0.5) / TW * W, (z + TL * 0.5) / TL * H)


def m2px(m: float) -> float:
    return m / TW * W


def hex_rgb(s: str) -> tuple[int, int, int]:
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (r"C:\Windows\Fonts\bahnschrift.ttf", r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"):
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def draw_poly_rot(draw: ImageDraw.ImageDraw, pts: list[tuple[float, float]], cx: float, cy: float, angle: float, fill, outline=None, width: int = 2) -> None:
    ca, sa = math.cos(angle), math.sin(angle)
    rpts = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]
    draw.polygon(rpts, fill=fill, outline=outline)
    if outline and width > 1:
        draw.line(rpts + [rpts[0]], fill=outline, width=width)


def build_height_to_normal(height: np.ndarray, strength: float = 2.6) -> Image.Image:
    gy, gx = np.gradient(height.astype(np.float32))
    nx = -gx * strength
    ny = gy * strength  # OpenGL +Y su verso l'alto (immagine y va giù -> segno invertito rispetto a gy)
    nz = np.ones_like(height, dtype=np.float32)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    r = np.clip((nx * inv * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((ny * inv * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((nz * inv * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([r, g, b], axis=-1), mode="RGB")


def main() -> None:
    if ART_PATH.exists():
        art = Image.open(ART_PATH).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
        # Mantiene il piano scuro e ricco così i neon e gli inserti emergono con contrasto netto
        art = ImageEnhance.Brightness(art).enhance(0.76)
        art = ImageEnhance.Contrast(art).enhance(1.14)
    else:
        art = Image.new("RGB", (W, H), (14, 17, 22))

    albedo = art.convert("RGBA")
    emissive = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    rough = Image.new("L", (W, H), 26)  # 0.10 lacca lucida di base
    mask = Image.new("L", (W, H), 0)
    height = np.zeros((H, W), dtype=np.float32)

    # Micro-grana leggera per il piano laccato / acciaio spazzolato
    rng = np.random.default_rng(2049)
    grain = rng.normal(0.0, 0.04, (H, W)).astype(np.float32)
    height += grain

    ad = ImageDraw.Draw(albedo)
    ed = ImageDraw.Draw(emissive)
    rd = ImageDraw.Draw(rough)
    md = ImageDraw.Draw(mask)
    h_layer = Image.new("L", (W, H), 128)
    hd = ImageDraw.Draw(h_layer)

    # Corsia lancio destra in acciaio scuro spazzolato
    sx0 = int(p2px(0.228, 0.0)[0])
    ad.rectangle([sx0, int(p2px(0, -0.32)[1]), W, H], fill=(20, 22, 27, 255))
    rd.rectangle([sx0, int(p2px(0, -0.32)[1]), W, H], fill=72)
    ad.line([(sx0, int(p2px(0, -0.26)[1])), (sx0, H)], fill=(120, 96, 54, 255), width=3)

    # Zoccolo inferiore scuro nella zona apron/scolo
    ay0 = int(p2px(0.0, 0.455)[1])
    ad.rectangle([0, ay0, sx0, H], fill=(10, 11, 14, 255))
    rd.rectangle([0, ay0, sx0, H], fill=54)

    # Sottili linee guida geometriche sul piano (architettoniche, color ottone ossidato / ciano tenue)
    cx_p = p2px(LAYOUT["table"]["playCenterX"], 0.0)[0]
    ad.line([(cx_p, int(p2px(0, -0.10)[1])), (cx_p, int(p2px(0, 0.39)[1]))], fill=(78, 62, 34, 150), width=2)
    for ox in (-0.092, 0.050):
        px_l = p2px(ox, 0.0)[0]
        ad.line([(px_l, int(p2px(0, 0.05)[1])), (px_l, int(p2px(0, 0.36)[1]))], fill=(38, 68, 82, 110), width=1)

    # Anelli di sede sotto i 3 bumper Voight-Kampff
    for b in LAYOUT["bumpers"]:
        bx, by = p2px(b["x"], b["z"])
        br = m2px(b["r"]) * 1.18
        rgb = hex_rgb(b["color"])
        ad.ellipse([bx - br, by - br, bx + br, by + br], fill=(12, 13, 18, 255), outline=(145, 115, 62, 230), width=3)
        ed.ellipse([bx - br * 0.92, by - br * 0.92, bx + br * 0.92, by + br * 0.92], outline=rgb + (180,), width=4)
        hd.ellipse([bx - br, by - br, bx + br, by + br], outline=86, width=6)

    # Buca Wallace Scoop
    sc = LAYOUT["scoop"]
    scx, scy = p2px(sc["x"], sc["z"])
    scr = m2px(sc["r"]) * 1.16
    ad.ellipse([scx - scr, scy - scr, scx + scr, scy + scr], fill=(4, 4, 6, 255), outline=(218, 170, 78, 255), width=4)
    ed.ellipse([scx - scr, scy - scr, scx + scr, scy + scr], outline=(245, 180, 68, 210), width=5)
    hd.ellipse([scx - scr, scy - scr, scx + scr, scy + scr], fill=40, outline=170, width=5)

    # Sedi drop target BASELINE
    for dt in LAYOUT["dropTargets"]:
        dx, dy = p2px(dt["x"], dt["z"])
        ad.rectangle([dx - 18, dy - 26, dx + 18, dy + 26], fill=(18, 15, 14, 255), outline=(195, 128, 48, 210), width=2)
        hd.rectangle([dx - 18, dy - 26, dx + 18, dy + 26], fill=92, outline=160, width=3)

    # Inserti acrilici incassati con bordo ottone sottile e tipografia geometrica sobria
    font_sm = load_font(22)
    font_md = load_font(26)
    font_lg = load_font(30)

    for ins in LAYOUT["inserts"]:
        ix, iy = p2px(ins["x"], ins["z"])
        col = hex_rgb(ins["color"])
        dark_core = tuple(max(10, int(c * 0.24)) for c in col) + (255,)
        mid_glow = tuple(max(18, int(c * 0.48)) for c in col) + (230,)
        rim_brass = (182, 144, 78, 240)
        kind = ins["kind"]
        ang = ins.get("angle", 0.0)
        label = ins.get("label", "")

        if kind == "chevron":
            pts_outer = [(0, -68), (44, 28), (0, 8), (-44, 28)]
            pts_inner = [(0, -56), (34, 18), (0, 2), (-34, 18)]
            draw_poly_rot(ad, pts_outer, ix, iy, ang, (12, 14, 18, 255), rim_brass, 3)
            draw_poly_rot(ad, pts_inner, ix, iy, ang, dark_core, col + (220,), 2)
            draw_poly_rot(ed, pts_inner, ix, iy, ang, mid_glow, col + (255,), 3)
            draw_poly_rot(rd, pts_inner, ix, iy, ang, 14, None, 1)
            draw_poly_rot(md, pts_inner, ix, iy, ang, 235, None, 1)
            draw_poly_rot(hd, pts_outer, ix, iy, ang, 110, 175, 4)
            if label:
                f = font_sm
                bb = ad.textbbox((0, 0), label, font=f)
                ad.text((ix - (bb[2] - bb[0]) / 2, iy + 34), label, font=f, fill=(228, 212, 184, 230))
        elif kind == "diamond":
            pts_outer = [(0, -48), (42, 0), (0, 48), (-42, 0)]
            pts_inner = [(0, -39), (34, 0), (0, 39), (-34, 0)]
            draw_poly_rot(ad, pts_outer, ix, iy, ang, (12, 14, 18, 255), rim_brass, 3)
            draw_poly_rot(ad, pts_inner, ix, iy, ang, dark_core, col + (230,), 2)
            draw_poly_rot(ed, pts_inner, ix, iy, ang, mid_glow, col + (255,), 3)
            draw_poly_rot(rd, pts_inner, ix, iy, ang, 14, None, 1)
            draw_poly_rot(md, pts_inner, ix, iy, ang, 240, None, 1)
            draw_poly_rot(hd, pts_outer, ix, iy, ang, 108, 175, 4)
            if label:
                bb = ad.textbbox((0, 0), label, font=font_sm)
                ad.text((ix - (bb[2] - bb[0]) / 2, iy + 52), label, font=font_sm, fill=(235, 206, 148, 235))
        elif kind == "hex":
            pts_o = [(34 * math.cos(k * math.pi / 3), 34 * math.sin(k * math.pi / 3)) for k in range(6)]
            pts_i = [(27 * math.cos(k * math.pi / 3), 27 * math.sin(k * math.pi / 3)) for k in range(6)]
            draw_poly_rot(ad, pts_o, ix, iy, math.pi / 6, (12, 14, 18, 255), rim_brass, 3)
            draw_poly_rot(ad, pts_i, ix, iy, math.pi / 6, dark_core, col + (230,), 2)
            draw_poly_rot(ed, pts_i, ix, iy, math.pi / 6, mid_glow, col + (255,), 2)
            draw_poly_rot(rd, pts_i, ix, iy, math.pi / 6, 14, None, 1)
            draw_poly_rot(md, pts_i, ix, iy, math.pi / 6, 235, None, 1)
            draw_poly_rot(hd, pts_o, ix, iy, math.pi / 6, 112, 172, 4)
            if label:
                bb = ad.textbbox((0, 0), label, font=font_md)
                ad.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy - (bb[3] - bb[1]) / 2 - bb[1]), label, font=font_md, fill=(248, 240, 224, 245))
                ed.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy - (bb[3] - bb[1]) / 2 - bb[1]), label, font=font_md, fill=(255, 235, 200, 220))
        elif kind == "emblem":
            rad_o, rad_i = 132, 114
            ad.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], outline=rim_brass, width=4)
            ad.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], outline=col + (210,), width=3)
            ed.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], outline=col + (245,), width=6)
            rd.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], outline=12, width=18)
            md.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], outline=240, width=18)
            hd.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], outline=168, width=6)
            if label:
                bb = ad.textbbox((0, 0), label, font=font_sm)
                ad.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy + rad_o + 10), label, font=font_sm, fill=(180, 236, 250, 225))
                ed.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy + rad_o + 10), label, font=font_sm, fill=(110, 220, 255, 190))
        else:
            rad_o = 38 if kind == "ring" else 34
            rad_i = rad_o - 7
            ad.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], fill=(12, 14, 18, 255), outline=rim_brass, width=3)
            ad.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], fill=dark_core, outline=col + (230,), width=2)
            ed.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], fill=mid_glow, outline=col + (255,), width=3)
            rd.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], fill=14)
            md.ellipse([ix - rad_i, iy - rad_i, ix + rad_i, iy + rad_i], fill=235)
            hd.ellipse([ix - rad_o, iy - rad_o, ix + rad_o, iy + rad_o], fill=112, outline=172, width=4)
            if label:
                f = font_lg if len(label) <= 2 else font_sm
                bb = ad.textbbox((0, 0), label, font=f)
                if len(label) <= 4:
                    ad.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy - (bb[3] - bb[1]) / 2 - bb[1]), label, font=f, fill=(248, 242, 232, 245))
                    ed.text((ix - (bb[2] - bb[0]) / 2 - bb[0], iy - (bb[3] - bb[1]) / 2 - bb[1]), label, font=f, fill=(248, 242, 232, 220))
                else:
                    ad.text((ix - (bb[2] - bb[0]) / 2, iy + rad_o + 6), label, font=font_sm, fill=(228, 212, 184, 230))

    # Ammorbidisce l'emissiva con un leggero glow interno
    em_soft = emissive.filter(ImageFilter.GaussianBlur(7))
    emissive = Image.blend(emissive, em_soft, 0.38)

    # Normal map dai rilievi
    h_arr = np.asarray(h_layer.filter(ImageFilter.GaussianBlur(1.4)), dtype=np.float32) / 255.0 + height
    # Aggiunge micro-graffi longitudinali sulla corsia di lancio
    lane_x = int(p2px(0.228, 0.0)[0])
    streak = rng.normal(0.0, 0.03, (1, W - lane_x)).astype(np.float32)
    h_arr[:, lane_x:] += streak
    normal_img = build_height_to_normal(h_arr, strength=1.8)

    ASSETS.mkdir(parents=True, exist_ok=True)
    albedo.convert("RGB").save(ASSETS / "playfield_2049_albedo.webp", "WEBP", quality=90)
    normal_img.save(ASSETS / "playfield_2049_normal.webp", "WEBP", quality=92)
    rough.save(ASSETS / "playfield_2049_roughness.webp", "WEBP", quality=90)
    emissive.convert("RGB").save(ASSETS / "playfield_2049_emissive.webp", "WEBP", quality=88)
    mask.save(ASSETS / "playfield_2049_insert_mask.webp", "WEBP", quality=88)

    # Griglia di controllo 2x2
    thumb_w, thumb_h = 500, 1000
    prev = Image.new("RGB", (thumb_w * 2, thumb_h * 2), (8, 8, 10))
    prev.paste(albedo.convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (0, 0))
    prev.paste(emissive.convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (thumb_w, 0))
    prev.paste(normal_img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (0, thumb_h))
    prev.paste(rough.convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (thumb_w, thumb_h))
    prev.save(Path(__file__).resolve().parent / "anteprima_piano_2049.png")
    print("Generate tutte le mappe PBR playfield_2049_*.webp")


if __name__ == "__main__":
    main()
