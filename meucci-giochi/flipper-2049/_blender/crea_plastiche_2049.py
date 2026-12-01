"""Genera l'atlante texture 1024x1024 ad alto contrasto per le plastiche serigrafate retroilluminate di NEON 2049."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_DIR = Path(__file__).resolve().parent


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (r"C:\Windows\Fonts\bahnschrift.ttf", r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"):
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def draw_centered_text(draw: ImageDraw.ImageDraw, cx: float, cy: float, text: str, font, fill) -> None:
    bb = draw.textbbox((0, 0), text, font=font)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    draw.text((cx - w / 2 - bb[0], cy - h / 2 - bb[1]), text, font=font, fill=fill)


def draw_vertical_strip(alb: Image.Image, emi: Image.Image, x0: int, y0: int, w: int, h: int, label: str, main_rgb: tuple[int, int, int], acc_rgb: tuple[int, int, int]) -> None:
    """Disegna una plastica inlane verticale compensando il rapporto fisico 0.034m x 0.136m (1:4) della mesh 3D."""
    ad = ImageDraw.Draw(alb)
    ed = ImageDraw.Draw(emi)
    phys_w, phys_h = 0.034, 0.136

    def ux(m: float) -> int:
        return max(1, int(round((m / phys_w) * w)))

    def uy(m: float) -> int:
        return max(1, int(round((m / phys_h) * h)))

    ad.rectangle([x0, y0, x0 + w - 1, y0 + h - 1], fill=(10, 14, 22, 255))

    # Cornice esterna ed interna con spessori fisici uniformi in millimetri (mai schiacciate su X!)
    px1, py1, bw1, bh1 = ux(0.0030), uy(0.0035), ux(0.0020), uy(0.0020)
    for d, col in ((ad, main_rgb + (255,)), (ed, main_rgb + (235,))):
        d.rectangle([x0 + px1, y0 + py1, x0 + w - px1, y0 + py1 + bh1], fill=col)
        d.rectangle([x0 + px1, y0 + h - py1 - bh1, x0 + w - px1, y0 + h - py1], fill=col)
        d.rectangle([x0 + px1, y0 + py1, x0 + px1 + bw1, y0 + h - py1], fill=col)
        d.rectangle([x0 + w - px1 - bw1, y0 + py1, x0 + w - px1, y0 + h - py1], fill=col)

    px2, py2, bw2, bh2 = ux(0.0062), uy(0.0070), ux(0.0010), uy(0.0010)
    for d, col in ((ad, acc_rgb + (215,)), (ed, acc_rgb + (175,))):
        d.rectangle([x0 + px2, y0 + py2, x0 + w - px2, y0 + py2 + bh2], fill=col)
        d.rectangle([x0 + px2, y0 + h - py2 - bh2, x0 + w - px2, y0 + h - py2], fill=col)
        d.rectangle([x0 + px2, y0 + py2, x0 + px2 + bw2, y0 + h - py2], fill=col)
        d.rectangle([x0 + w - px2 - bw2, y0 + py2, x0 + w - px2, y0 + h - py2], fill=col)

    # Frecce luminose in alto e in basso calibrate in millimetri reali
    cx = x0 + w // 2
    chev_dx, chev_dy = ux(0.0082), uy(0.0042)
    for cy_chev in (y0 + uy(0.0175), y0 + h - uy(0.0175)):
        pts = [(cx - chev_dx, cy_chev + chev_dy), (cx, cy_chev - chev_dy), (cx + chev_dx, cy_chev + chev_dy)]
        ad.line(pts, fill=main_rgb + (255,), width=max(5, uy(0.0018)))
        ed.line(pts, fill=main_rgb + (220,), width=max(5, uy(0.0018)))

    # Testo ad altissima definizione riscalato alle proporzioni fisiche 1:1 sulla lastra 0.034 x 0.136 m
    f_hi = load_font(160)
    probe = ImageDraw.Draw(Image.new("RGBA", (16, 16)))
    bb = probe.textbbox((0, 0), label, font=f_hi)
    tw_raw, th_raw = bb[2] - bb[0], bb[3] - bb[1]
    pad_raw = 14
    hi_a = Image.new("RGBA", (tw_raw + pad_raw * 2, th_raw + pad_raw * 2), (0, 0, 0, 0))
    hi_e = Image.new("RGBA", (tw_raw + pad_raw * 2, th_raw + pad_raw * 2), (0, 0, 0, 0))
    ImageDraw.Draw(hi_a).text((pad_raw - bb[0], pad_raw - bb[1]), label, font=f_hi, fill=(255, 248, 236, 255))
    emi_txt = (int(main_rgb[0] * 0.68), int(main_rgb[1] * 0.68), int(main_rgb[2] * 0.68), 255)
    ImageDraw.Draw(hi_e).text((pad_raw - bb[0], pad_raw - bb[1]), label, font=f_hi, fill=emi_txt)

    rot_a = hi_a.rotate(90, expand=True)
    rot_e = hi_e.rotate(90, expand=True)
    word_ar = tw_raw / max(1.0, float(th_raw))
    max_phys_len = 0.082
    max_phys_thick = 0.0155
    phys_thick = min(max_phys_thick, max_phys_len / word_ar)
    phys_len = phys_thick * word_ar
    target_w = ux(phys_thick)
    target_h = uy(phys_len)
    rot_a = rot_a.resize((target_w, target_h), Image.Resampling.LANCZOS)
    rot_e = rot_e.resize((target_w, target_h), Image.Resampling.LANCZOS)

    px = x0 + (w - target_w) // 2
    py = y0 + (h - target_h) // 2
    alb.alpha_composite(rot_a, (px, py))
    emi.alpha_composite(rot_e, (px, py))


def main() -> None:
    S = 1024
    alb = Image.new("RGBA", (S, S), (12, 15, 22, 255))
    emi = Image.new("RGBA", (S, S), (0, 0, 0, 255))
    ad = ImageDraw.Draw(alb)
    ed = ImageDraw.Draw(emi)

    f_sling = load_font(58)
    f_sub = load_font(28)
    f_plaque = load_font(44)

    # NOTA UV: in Blender V=1 è y_png=0 (alto), V=0 è y_png=1024 (basso).
    # Per lo Slingshot SX i 3 vertici in UV normalizzati cadono a:
    #   top-left (tx=0.14, ty=0.88), bottom-left (tx=0.14, ty=0.26), bottom-right (tx=0.86, ty=0.12)
    #   -> Baricentro ottico interno del triangolo SX: tx = 0.36, ty = 0.38 (cioè x_png = 184, y_png = 512*(1-0.38) = 317!)
    # Per lo Slingshot DX (specchiato su X):
    #   top-right (tx=0.86, ty=0.88), bottom-right (tx=0.86, ty=0.26), bottom-left (tx=0.14, ty=0.12)
    #   -> Baricentro ottico interno del triangolo DX: tx = 0.64, ty = 0.38 (cioè x_png = 512 + 328 = 840, y_png = 317!)

    # --- Quadrante 0 (0..512, 0..512): Slingshot SX ("2049" Ambra/Oro Las Vegas) ---
    ad.rectangle([0, 0, 511, 511], fill=(24, 15, 12, 255))
    tri_l = [(72, 56), (72, 392), (446, 456)]
    ad.polygon(tri_l, fill=(38, 22, 14, 255), outline=(255, 186, 82, 255))
    ad.line(tri_l + [tri_l[0]], fill=(255, 196, 98, 255), width=11)
    ed.line(tri_l + [tri_l[0]], fill=(255, 156, 52, 245), width=12)
    tri_l_in = [(102, 128), (102, 368), (382, 420)]
    ad.line(tri_l_in + [tri_l_in[0]], fill=(255, 142, 48, 220), width=6)
    ed.line(tri_l_in + [tri_l_in[0]], fill=(255, 132, 40, 210), width=6)
    # Raggi Art-Deco dal baricentro (186, 322)
    cx_l, cy_l = 192, 326
    for ang_d in range(0, 360, 30):
        ar = math.radians(ang_d)
        ad.line([(cx_l + 54 * math.cos(ar), cy_l + 54 * math.sin(ar)), (cx_l + 92 * math.cos(ar), cy_l + 92 * math.sin(ar))], fill=(255, 182, 78, 210), width=5)
        ed.line([(cx_l + 54 * math.cos(ar), cy_l + 54 * math.sin(ar)), (cx_l + 92 * math.cos(ar), cy_l + 92 * math.sin(ar))], fill=(255, 150, 48, 195), width=5)
    ad.ellipse([cx_l - 66, cy_l - 44, cx_l + 66, cy_l + 44], fill=(18, 12, 10, 250), outline=(255, 204, 112, 255), width=6)
    ed.ellipse([cx_l - 66, cy_l - 44, cx_l + 66, cy_l + 44], outline=(255, 162, 58, 245), width=7)
    draw_centered_text(ad, cx_l, cy_l, "2049", f_sling, (255, 242, 206, 255))
    draw_centered_text(ed, cx_l, cy_l, "2049", f_sling, (255, 184, 78, 255))
    draw_centered_text(ad, 148, 228, "VEGAS", f_sub, (255, 206, 128, 245))
    draw_centered_text(ed, 148, 228, "VEGAS", f_sub, (255, 152, 52, 230))

    # --- Quadrante 1 (512..1024, 0..512): Slingshot DX ("JOI" Ciano/Magenta Rain) ---
    ad.rectangle([512, 0, 1023, 511], fill=(12, 18, 28, 255))
    tri_r = [(952, 56), (952, 392), (578, 456)]
    ad.polygon(tri_r, fill=(16, 26, 42, 255), outline=(64, 232, 255, 255))
    ad.line(tri_r + [tri_r[0]], fill=(82, 238, 255, 255), width=11)
    ed.line(tri_r + [tri_r[0]], fill=(48, 222, 255, 245), width=12)
    tri_r_in = [(922, 128), (922, 368), (642, 420)]
    ad.line(tri_r_in + [tri_r_in[0]], fill=(255, 74, 178, 230), width=6)
    ed.line(tri_r_in + [tri_r_in[0]], fill=(255, 64, 172, 220), width=6)
    cx_r, cy_r = 832, 326
    for ang_d in range(0, 360, 30):
        ar = math.radians(ang_d)
        ad.line([(cx_r + 54 * math.cos(ar), cy_r + 54 * math.sin(ar)), (cx_r + 92 * math.cos(ar), cy_r + 92 * math.sin(ar))], fill=(72, 232, 255, 210), width=5)
        ed.line([(cx_r + 54 * math.cos(ar), cy_r + 54 * math.sin(ar)), (cx_r + 92 * math.cos(ar), cy_r + 92 * math.sin(ar))], fill=(255, 78, 182, 195), width=5)
    ad.ellipse([cx_r - 66, cy_r - 44, cx_r + 66, cy_r + 44], fill=(12, 16, 26, 250), outline=(92, 240, 255, 255), width=6)
    ed.ellipse([cx_r - 66, cy_r - 44, cx_r + 66, cy_r + 44], outline=(255, 82, 186, 245), width=7)
    draw_centered_text(ad, cx_r, cy_r, "JOI", f_sling, (255, 234, 248, 255))
    draw_centered_text(ed, cx_r, cy_r, "JOI", f_sling, (255, 110, 204, 255))
    draw_centered_text(ad, 876, 228, "RAIN", f_sub, (172, 244, 255, 245))
    draw_centered_text(ed, 876, 228, "RAIN", f_sub, (56, 226, 255, 230))

    # --- Quadrante 2 (0..512, 512..1024): Plastica Inlane SX verticale ("SECTOR 7") ---
    draw_vertical_strip(alb, emi, 0, 512, 512, 512, "SECTOR 7", (255, 164, 62), (255, 212, 124))

    # --- Quadrante 3 alto (512..1024, 512..860): Plastica Inlane DX verticale ("WALLACE") ---
    draw_vertical_strip(alb, emi, 512, 512, 512, 348, "WALLACE", (52, 226, 255), (255, 78, 182))

    # --- Targhetta 6 · 10 · 21 (512..1024, 864..1024) ---
    ad = ImageDraw.Draw(alb)
    ed = ImageDraw.Draw(emi)
    ad.rectangle([512, 864, 1023, 1023], fill=(42, 28, 14, 255))
    ad.rectangle([524, 876, 1011, 1011], outline=(242, 192, 96, 255), width=7)
    ed.rectangle([524, 876, 1011, 1011], outline=(255, 174, 68, 220), width=5)
    draw_centered_text(ad, 768, 944, "6 · 10 · 21", f_plaque, (255, 238, 186, 255))
    draw_centered_text(ed, 768, 944, "6 · 10 · 21", f_plaque, (255, 192, 88, 245))

    emi_soft = emi.filter(ImageFilter.GaussianBlur(2.2))
    emi = Image.blend(emi, emi_soft, 0.35)

    alb.convert("RGB").save(OUT_DIR / "plastics_2049_albedo.png", "PNG")
    emi.convert("RGB").save(OUT_DIR / "plastics_2049_emissive.png", "PNG")
    print("OK plastics_2049_albedo.png & plastics_2049_emissive.png (v2 high-contrast)")


if __name__ == "__main__":
    main()
