from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_ALBEDO = Path(__file__).resolve().parent / "marquee_2049_albedo.png"
OUT_EMISSIVE = Path(__file__).resolve().parent / "marquee_2049_emissive.png"
ART_BG = Path(__file__).resolve().parent / "marquee_art_banana.png"
W, H = 1536, 360


def load_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        r"C:\Windows\Fonts\bahnschrift.ttf",
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def draw_tracked(draw: ImageDraw.ImageDraw, cx: int, cy: int, text: str, font, fill, tracking: int) -> None:
    widths = [draw.textbbox((0, 0), ch, font=font)[2] - draw.textbbox((0, 0), ch, font=font)[0] for ch in text]
    total = sum(widths) + tracking * max(0, len(text) - 1)
    x = cx - total // 2
    for ch, w in zip(text, widths):
        bb = draw.textbbox((0, 0), ch, font=font)
        ch_h = bb[3] - bb[1]
        draw.text((x - bb[0], cy - ch_h // 2 - bb[1]), ch, font=font, fill=fill)
        x += w + tracking


def main() -> None:
    if ART_BG.exists():
        raw = Image.open(ART_BG).convert("RGB")
        # Center-crop aspect 1536:360 senza schiacciare
        target_ar = W / H
        rw, rh = raw.size
        if rw / rh > target_ar:
            nw = int(rh * target_ar)
            x0 = (rw - nw) // 2
            raw = raw.crop((x0, 0, x0 + nw, rh))
        else:
            nh = int(rw / target_ar)
            y0 = (rh - nh) // 2
            raw = raw.crop((0, y0, rw, y0 + nh))
        bg_img = raw.resize((W, H), Image.Resampling.LANCZOS)
        arr = np.asarray(bg_img, dtype=np.float32) / 255.0

        yy, xx = np.mgrid[0:H, 0:W]
        xn = xx.astype(np.float32) / W
        yn = yy.astype(np.float32) / H

        # Foschia calda ambra a sinistra e ciano/magenta a destra + scrim scuro centrale per la tipografia
        amber_haze = np.exp(-(((xn - 0.14) / 0.18) ** 2 + ((yn - 0.62) / 0.42) ** 2))
        cyan_haze = np.exp(-(((xn - 0.86) / 0.18) ** 2 + ((yn - 0.58) / 0.42) ** 2))
        arr += amber_haze[..., None] * np.array([0.24, 0.11, 0.03], dtype=np.float32)
        arr += cyan_haze[..., None] * np.array([0.03, 0.16, 0.24], dtype=np.float32)

        center_scrim = np.exp(-(((xn - 0.50) / 0.27) ** 2 + ((yn - 0.52) / 0.48) ** 2))
        arr *= 1.0 - 0.88 * center_scrim[..., None]

        # Estrattore selettivo luci skyline/finestre (solo alte luci luminose ai lati -> retroilluminazione)
        lum = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
        em_mask = np.clip((lum - 0.24) / 0.40, 0.0, 1.0) * (1.0 - 0.92 * center_scrim)
        em_bg = np.clip(arr * em_mask[..., None] * 0.55, 0.0, 1.0)

        albedo = Image.fromarray(np.clip(arr * 255.0, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")
        em_base = Image.fromarray(np.clip(em_bg * 255.0, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")
    else:
        albedo = Image.new("RGBA", (W, H), (10, 11, 14, 255))
        adraw = ImageDraw.Draw(albedo)
        for y in range(H):
            t = y / H
            r = int(12 + 26 * max(0.0, 1.0 - abs(t - 0.52) * 2.2))
            g = int(13 + 14 * max(0.0, 1.0 - abs(t - 0.52) * 2.2))
            b = int(18 + 12 * (1.0 - t))
            adraw.line([(0, y), (W, y)], fill=(r, g, b, 255))
        sky = [
            (40, 320, 130, 235), (138, 320, 195, 265), (205, 320, 290, 190),
            (300, 320, 355, 255), (1180, 320, 1245, 240), (1255, 320, 1340, 185),
            (1352, 320, 1420, 250), (1430, 320, 1498, 220),
        ]
        for x0, y0, x1, y1 in sky:
            adraw.rectangle([x0, y1, x1, y0], fill=(16, 18, 24, 255), outline=(58, 44, 24, 255), width=1)
        em_base = Image.new("RGBA", (W, H), (4, 4, 6, 255))

    adraw = ImageDraw.Draw(albedo)

    # Cornici geometriche ottone/ambra e accenti ciano ai bordi
    adraw.rectangle([16, 16, W - 17, H - 17], outline=(185, 138, 62, 255), width=3)
    adraw.rectangle([28, 28, W - 29, H - 29], outline=(78, 58, 30, 255), width=1)
    adraw.line([(36, 48), (150, 48)], fill=(40, 216, 255, 200), width=3)
    adraw.line([(W - 150, 48), (W - 36, 48)], fill=(255, 147, 56, 200), width=3)
    adraw.line([(36, H - 48), (150, 48 + H - 96)], fill=(255, 147, 56, 200), width=3)
    adraw.line([(W - 150, H - 48), (W - 36, H - 48)], fill=(40, 216, 255, 200), width=3)
    adraw.rectangle([36, H - 52, W - 36, H - 44], fill=(12, 13, 18, 255))
    adraw.line([(36, H - 48), (220, H - 48)], fill=(255, 147, 56, 210), width=2)
    adraw.line([(W - 220, H - 48), (W - 36, H - 48)], fill=(40, 216, 255, 210), width=2)

    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)

    font_big = load_font(128, bold=True)
    font_sub = load_font(34, bold=True)

    # Alone ambra morbido dietro la scritta
    draw_tracked(gdraw, W // 2, 136, "NEON  2049", font_big, (255, 132, 34, 215), 22)
    draw_tracked(gdraw, W // 2, 268, "BASELINE  //  SECTOR 7", font_sub, (40, 216, 255, 175), 14)
    gdraw.rectangle([16, 16, W - 17, H - 17], outline=(255, 165, 65, 160), width=4)
    glow_blur = glow.filter(ImageFilter.GaussianBlur(12))

    # Testo nitido frontale
    crisp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cdraw = ImageDraw.Draw(crisp)
    draw_tracked(cdraw, W // 2, 136, "NEON  2049", font_big, (255, 214, 150, 255), 22)
    draw_tracked(cdraw, W // 2, 268, "BASELINE  //  SECTOR 7", font_sub, (150, 238, 255, 255), 14)

    albedo = Image.alpha_composite(albedo, glow_blur)
    albedo = Image.alpha_composite(albedo, crisp)
    albedo.convert("RGB").save(OUT_ALBEDO)

    emissive = Image.alpha_composite(em_base, glow_blur)
    emissive = Image.alpha_composite(emissive, crisp)
    emissive.convert("RGB").save(OUT_EMISSIVE)
    print(f"Marquee salvato: {OUT_ALBEDO} / {OUT_EMISSIVE}")


if __name__ == "__main__":
    main()
