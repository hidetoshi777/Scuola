from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_ALBEDO = Path(__file__).resolve().parent / "marquee_2049_albedo.png"
OUT_EMISSIVE = Path(__file__).resolve().parent / "marquee_2049_emissive.png"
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
    albedo = Image.new("RGBA", (W, H), (10, 11, 14, 255))
    adraw = ImageDraw.Draw(albedo)

    # Gradiente caldo/freddo neo-noir sullo sfondo della testata
    for y in range(H):
        t = y / H
        r = int(12 + 26 * max(0.0, 1.0 - abs(t - 0.52) * 2.2))
        g = int(13 + 14 * max(0.0, 1.0 - abs(t - 0.52) * 2.2))
        b = int(18 + 12 * (1.0 - t))
        adraw.line([(0, y), (W, y)], fill=(r, g, b, 255))

    # Skyline brutalista minimale in silhouette
    sky = [
        (40, 320, 130, 235), (138, 320, 195, 265), (205, 320, 290, 190),
        (300, 320, 355, 255), (1180, 320, 1245, 240), (1255, 320, 1340, 185),
        (1352, 320, 1420, 250), (1430, 320, 1498, 220),
    ]
    for x0, y0, x1, y1 in sky:
        adraw.rectangle([x0, y1, x1, y0], fill=(16, 18, 24, 255), outline=(58, 44, 24, 255), width=1)

    # Cornici geometriche ottone/ambra e accenti ciano ai bordi
    adraw.rectangle([16, 16, W - 17, H - 17], outline=(185, 138, 62, 255), width=3)
    adraw.rectangle([28, 28, W - 29, H - 29], outline=(78, 58, 30, 255), width=1)
    adraw.line([(36, 48), (150, 48)], fill=(40, 216, 255, 200), width=3)
    adraw.line([(W - 150, 48), (W - 36, 48)], fill=(255, 147, 56, 200), width=3)
    adraw.line([(36, H - 48), (150, H - 48)], fill=(255, 147, 56, 200), width=3)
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

    emissive = Image.new("RGBA", (W, H), (4, 4, 6, 255))
    emissive = Image.alpha_composite(emissive, glow_blur)
    emissive = Image.alpha_composite(emissive, crisp)
    emissive.convert("RGB").save(OUT_EMISSIVE)
    print(f"Marquee salvato: {OUT_ALBEDO} / {OUT_EMISSIVE}")


if __name__ == "__main__":
    main()
