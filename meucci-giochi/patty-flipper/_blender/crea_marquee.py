"""Genera la grafica del marquee «FLIPPER DI PATTY» (1024x256) in stile ottone/ambra caldo."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

QUI = Path(__file__).resolve().parent
MARQUEE_PNG = QUI / "marquee_v4.png"


def main() -> None:
    # Rapporto ~6.4:1 allineato esattamente al piano Backbox_Marquee_Face (9.68 x 1.50) senza stiramenti
    w, h = 1536, 240
    img = Image.new("RGB", (w, h), (16, 8, 4))
    draw = ImageDraw.Draw(img)

    # Gradiente caldo scurissimo al centro verso i bordi
    for y in range(h):
        dy = abs(y - h / 2) / (h / 2)
        glow_y = max(0.0, 1.0 - dy * 0.85) ** 1.4
        r = int(16 + 26 * glow_y)
        g = int(8 + 13 * glow_y)
        b = int(4 + 5 * glow_y)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Cornice interna sottile dorata
    draw.rectangle([10, 10, w - 11, h - 11], outline=(195, 142, 56), width=3)
    draw.rectangle([18, 18, w - 19, h - 19], outline=(98, 68, 24), width=1)

    font_path = "C:/Windows/Fonts/georgiab.ttf"
    try:
        font = ImageFont.truetype(font_path, 112)
    except Exception:
        font = ImageFont.load_default()

    title = "FLIPPER DI PATTY"
    glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    gd.text((w / 2, h / 2 - 2), title, font=font, fill=(255, 168, 48, 235), anchor="mm", stroke_width=4, stroke_fill=(255, 130, 25, 180))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(11))

    fg_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg_layer)
    fd.text((w / 2, h / 2 - 2), title, font=font, fill=(255, 224, 145, 255), anchor="mm", stroke_width=1, stroke_fill=(255, 244, 200, 255))

    comp = Image.alpha_composite(img.convert("RGBA"), glow_layer)
    comp = Image.alpha_composite(comp, fg_layer).convert("RGB")
    comp.save(MARQUEE_PNG, "PNG")
    print("MARQUEE_V4_OK:", MARQUEE_PNG)


if __name__ == "__main__":
    main()
