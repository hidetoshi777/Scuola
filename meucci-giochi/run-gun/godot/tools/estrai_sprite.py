"""Dalle viste catturate da shot.mjs (sprites_src/out/foglio_*.png) all'atlante per Godot.

- albedo: colore con trasparenza (maschera = profondita' > 0: lo sfondo del foglio non ha profondita')
- normal: convertita alla convenzione di Godot (verde = in alto): pixelcore la scrive col verde verso il basso,
  e la z si ricostruisce da x e y
- emissive: le parti che brillano da sole (occhio del drone, visiera), da sommare sopra senza luce
- sprites.json: per ogni posa l'indice nell'atlante e, per l'eroina, la bocca dell'arma rispetto ai piedi

Uso: python tools/estrai_sprite.py
"""
import json
import math
from pathlib import Path

from PIL import Image

QUI = Path(__file__).resolve().parent.parent
SRC = QUI / "sprites_src"
OUT = QUI / "godot" / "assets" / "sprites"

AIMS = {"F": (1, 0), "UF": (1, -1), "U": (0, -1), "DF": (1, 1), "D": (0, 1)}


def _ciano(c):
    r, g, b = c
    return g - r > 40 and b - r > 40


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    defs = json.loads((SRC / "frames.json").read_text(encoding="utf-8"))
    cw, ch = defs["cell"]
    rx, ry = defs["root"]
    cols = defs["cols"]
    alb = Image.open(SRC / "out" / "foglio_albedo.png").convert("RGB")
    nor = Image.open(SRC / "out" / "foglio_normal.png").convert("RGB")
    emi = Image.open(SRC / "out" / "foglio_emissive.png").convert("RGB")
    dep = Image.open(SRC / "out" / "foglio_depth.png").convert("RGB")
    W, H = alb.size

    a_out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    n_out = Image.new("RGBA", (W, H), (128, 128, 255, 0))
    e_out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    A, N, E, D = alb.load(), nor.load(), emi.load(), dep.load()
    AO, NO, EO = a_out.load(), n_out.load(), e_out.load()
    mask = [[False] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if D[x, y][0] == 0:
                continue
            mask[y][x] = True
            r, g, b = A[x, y]
            AO[x, y] = (r, g, b, 255)
            nx = N[x, y][0] / 255 * 2 - 1
            ny_down = N[x, y][1] / 255 * 2 - 1
            ny = -ny_down
            nz = math.sqrt(max(0.0, 1 - nx * nx - ny * ny))
            NO[x, y] = (round((nx * 0.5 + 0.5) * 255), round((ny * 0.5 + 0.5) * 255), round((nz * 0.5 + 0.5) * 255), 255)
            er, eg, eb = E[x, y]
            if max(er, eg, eb) > 12:
                EO[x, y] = (er, eg, eb, 255)
    a_out.save(OUT / "atlas_albedo.png")
    n_out.save(OUT / "atlas_normal.png")
    e_out.save(OUT / "atlas_emissive.png")

    frames = {}
    scarf_cols = set()
    for i, f in enumerate(defs["frames"]):
        col, row = i % cols, i // cols
        x0, y0 = col * cw, row * ch
        info = {"i": i}
        aim = f.get("aim")
        if f["fig"] in ("hero", "troop") and aim in AIMS:
            # la bocca: il pixel pieno piu' lontano lungo la mira, partendo dalla spalla, vicino alla retta di mira
            ax, ay = AIMS[aim]
            l = math.hypot(ax, ay)
            ax, ay = ax / l, ay / l
            crouch = 9 if f.get("extra") in ("kneel", "slide") else 0
            sx, sy = rx + 1, ry - 24 + crouch
            best, bp = -1e9, None
            for y in range(ch):
                for x in range(cw):
                    if not mask[y0 + y][x0 + x]:
                        continue
                    dx, dy = x - sx, y - sy
                    along = dx * ax + dy * ay
                    across = abs(-dx * ay + dy * ax)
                    if across <= 4 and along > best:
                        best, bp = along, (x, y)
            if bp:
                info["muzzle"] = [bp[0] - rx + round(ax), bp[1] - ry + round(ay)]
        if f["fig"] == "hero":
            # il nodo della sciarpa (unico ciano della figura: la coda la disegna Godot): suo centro = aggancio
            pts = [(x, y) for y in range(ch) for x in range(cw)
                   if mask[y0 + y][x0 + x] and _ciano(A[x0 + x, y0 + y])]
            if pts:
                info["neck"] = [round(sum(p[0] for p in pts) / len(pts) - rx, 1), round(sum(p[1] for p in pts) / len(pts) - ry, 1)]
                for p in pts:
                    scarf_cols.add(A[x0 + p[0], y0 + p[1]])
        frames[f["n"]] = info
    scarf = sorted(scarf_cols, key=lambda c: sum(c))
    meta = {"scarf": ["#%02x%02x%02x" % c for c in scarf], "cell": [cw, ch], "root": [rx, ry], "cols": cols, "rows": math.ceil(len(defs["frames"]) / cols), "frames": frames}
    (OUT / "sprites.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print(f"atlante {W}x{H}, {len(frames)} pose -> {OUT}")
    for k in ("hero_idle_F_0", "hero_idle_U_0", "hero_apex_D_0", "hero_run_UF_3", "hero_kneel_F_0", "troop_stand_F_0"):
        print(k, frames[k].get("muzzle"), frames[k].get("neck"))
    senza = [k for k in frames if k.startswith("hero") and "neck" not in frames[k]]
    print("colori sciarpa", meta["scarf"], "pose senza nodo:", senza)


if __name__ == "__main__":
    main()
