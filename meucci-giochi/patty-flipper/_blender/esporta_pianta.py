"""Esporta una pianta ortografica di guida (1000x1800) da _blender/layout.json per allineare le illustrazioni."""

import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

QUI = Path(__file__).resolve().parent
L = json.loads((QUI / "layout.json").read_text(encoding="utf-8"))
OUT = QUI / "pianta_guida.png"

S = 100
W, H = int(L["TABLE"]["width"] * S), int(L["TABLE"]["height"] * S)
CX = L["TABLE"]["playCenterX"]


def P(x: float, z: float) -> tuple[float, float]:
    return ((x + 5.0) * S, (z + 9.0) * S)


def main() -> None:
    img = Image.new("RGB", (W, H), (22, 13, 8))
    d = ImageDraw.Draw(img)

    # Sfondo campo di gioco attivo e shooter lane
    d.rectangle((*P(4.12, -4.85), *P(4.92, 8.35)), fill=(16, 10, 8), outline=(140, 105, 52), width=2)

    # Pareti dal layout
    for seg in L["WALL_SEGMENTS"]:
        col = (200, 155, 78) if seg["kind"] in ("arch", "wall", "divider") else (120, 165, 170)
        d.line([P(seg["x1"], seg["z1"]), P(seg["x2"], seg["z2"])], fill=col, width=4)

    # Rampe (tracce 3D dall'alto)
    for rp in L["RAMPS"]:
        pts = [P(p[0], p[2]) for p in rp["path"]]
        col = (210, 62, 145) if rp["id"] == "left" else (58, 185, 175)
        d.line(pts, fill=col, width=48, joint="curve")
        d.line(pts, fill=(255, 220, 180), width=3, joint="curve")

    # P-A-T
    for ro in L["ROLLOVERS"]:
        x, y = P(ro["x"], ro["z"])
        r = ro["r"] * S
        d.ellipse((x - r, y - r, x + r, y + r), fill=(85, 56, 22), outline=(235, 188, 92), width=3)

    # 3 Bumper
    for b in L["BUMPERS"]:
        x, y = P(b["x"], b["z"])
        r = (b["r"] + 0.22) * S
        col = tuple(int(b["color"].lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
        d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(c // 3 for c in col), outline=col, width=4)

    # Cuccia
    sc = L["SCOOP"]
    d.rectangle((*P(sc["x"] - sc["halfW"], sc["zBack"]), *P(sc["x"] + sc["halfW"], sc["zFront"])),
                fill=(120, 58, 28), outline=(255, 210, 100), width=4)

    # Biscotti Drop Target
    for t in L["DROP_TARGETS"]:
        d.line([P(t["x1"], t["z1"]), P(t["x2"], t["z2"])], fill=(255, 198, 72), width=12)

    # Inserti frecce
    forma = [(0, 0.34), (0.24, 0.02), (0.1, 0.02), (0.1, -0.3), (-0.1, -0.3), (-0.1, 0.02), (-0.24, 0.02)]
    for ins in L["SHOT_INSERTS"]:
        dx, dz = math.cos(ins["ang"]), math.sin(ins["ang"])
        pts = [P(ins["x"] + (sy * dx - sx * dz) * 1.4, ins["z"] + (sy * dz + sx * dx) * 1.4) for sx, sy in forma]
        col = tuple(int(ins["color"].lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
        d.polygon(pts, fill=tuple(c // 2 for c in col), outline=col)

    # Medaglione Patty centrale
    mx, my = P(CX, 3.05)
    mr = 1.08 * S
    d.ellipse((mx - mr, my - mr, mx + mr, my + mr), fill=(48, 28, 16), outline=(240, 192, 95), width=5)

    # Slingshot e flipper
    for sl in L["SLINGSHOTS"]:
        d.polygon([P(v["x"], v["z"]) for v in sl["vertices"]], fill=(135, 45, 78), outline=(255, 120, 175))
    for fl in L["FLIPPERS"]:
        p0 = P(fl["pivotX"], fl["pivotZ"])
        p1 = P(fl["pivotX"] + math.cos(fl["restAngle"]) * fl["length"], fl["pivotZ"] + math.sin(fl["restAngle"]) * fl["length"])
        d.line([p0, p1], fill=(245, 228, 190), width=22)

    # Zampa salva + area cartiglio + zone morte grembiule
    zx, zy = P(CX, 5.95)
    d.ellipse((zx - 26, zy - 26, zx + 26, zy + 26), fill=(150, 110, 42), outline=(255, 215, 115), width=3)
    d.rectangle((*P(CX - 1.8, 7.2), *P(CX + 1.8, 8.35)), outline=(180, 140, 75), width=2)

    try:
        font = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 22)
    except Exception:
        font = ImageFont.load_default()

    labels = [
        ("P A T", -0.35, -5.85),
        ("BUMPER", CX, -3.55),
        ("CUCCIA", sc["x"], -1.2),
        ("MEDAGLIONE PATTY", CX, 3.05),
        ("SCALA CASA", -2.55, -2.5),
        ("SCALA GIARDINO", 2 * CX + 2.55, -2.5),
        ("CARTIGLIO", CX, 7.75),
    ]
    for txt, lx, lz in labels:
        d.text(P(lx, lz), txt, font=font, fill=(240, 218, 170), anchor="mm")

    img.save(OUT, "PNG")
    print("PIANTA_GUIDA_OK:", OUT, img.size)


if __name__ == "__main__":
    main()
