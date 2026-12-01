import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
LAYOUT = json.loads((ROOT / "src" / "layout.json").read_text(encoding="utf-8"))
OUT = Path(__file__).resolve().parent / "pianta_2049.png"

W, H = 800, 1600
TW = LAYOUT["table"]["width"]
TL = LAYOUT["table"]["length"]


def p2px(x: float, z: float) -> tuple[float, float]:
    return ((x + TW * 0.5) / TW * W, (z + TL * 0.5) / TL * H)


def main() -> None:
    img = Image.new("RGB", (W, H), (14, 16, 20))
    draw = ImageDraw.Draw(img)

    # Griglia tecnica leggera
    for gx in range(0, W, 80):
        draw.line([(gx, 0), (gx, H)], fill=(24, 28, 34), width=1)
    for gz in range(0, H, 80):
        draw.line([(0, gz), (W, gz)], fill=(24, 28, 34), width=1)

    for w in LAYOUT["walls"]:
        x1, y1 = p2px(w["x1"], w["z1"])
        x2, y2 = p2px(w["x2"], w["z2"])
        draw.line([(x1, y1), (x2, y2)], fill=(195, 170, 115), width=6)

    for p in LAYOUT["posts"]:
        cx, cy = p2px(p["x"], p["z"])
        r = max(6, int(p["r"] / TW * W))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(235, 190, 95), width=2)

    for s in LAYOUT["slingshots"]:
        pts = [p2px(px, pz) for px, pz in s["pts"]]
        draw.polygon(pts, outline=(120, 210, 255), width=3)

    for b in LAYOUT["bumpers"]:
        cx, cy = p2px(b["x"], b["z"])
        r = int(b["r"] / TW * W)
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=b["color"], width=4)

    sc = LAYOUT["scoop"]
    sx, sy = p2px(sc["x"], sc["z"])
    sr = int(sc["r"] / TW * W)
    draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(55, 42, 18), outline=(255, 205, 95), width=4)

    for dt in LAYOUT["dropTargets"]:
        cx, cy = p2px(dt["x"], dt["z"])
        draw.rectangle([cx - 12, cy - 12, cx + 12, cy + 12], outline=(255, 147, 56), width=3)

    for rmp in LAYOUT["ramps"]:
        pts = [p2px(pt[0], pt[2]) for pt in rmp["pts"]]
        draw.line(pts, fill=rmp["color"], width=4)

    for ins in LAYOUT["inserts"]:
        cx, cy = p2px(ins["x"], ins["z"])
        draw.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], outline=ins["color"], width=2)

    for fl in LAYOUT["flippers"]:
        px, py = p2px(fl["pivotX"], fl["pivotZ"])
        draw.ellipse([px - 14, py - 14, px + 14, py + 14], fill=(220, 175, 90))

    img.save(OUT)
    print(f"Esportata pianta: {OUT}")


if __name__ == "__main__":
    main()
