"""Sprite piccoli per Godot che il foglio di pixelcore non ha: la cassa (con normali a smusso) e il cuore.
Uso: python tools/crea_oggetti.py"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "godot" / "assets" / "sprites"
WOOD = [(0x14, 0x0c, 0x08), (0x3a, 0x24, 0x14), (0x6a, 0x46, 0x26), (0x9c, 0x70, 0x46), (0xcc, 0xa4, 0x78)]


def cassa():
    n = 14
    a = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    nm = Image.new("RGBA", (n, n), (128, 128, 255, 0))
    A, N = a.load(), nm.load()
    for y in range(n):
        for x in range(n):
            edge = x in (0, n - 1) or y in (0, n - 1)
            frame = x in (1, n - 2) or y in (1, n - 2)
            diag = abs(x - y) <= 0 or abs(x - (n - 1 - y)) <= 0
            board = (y - 2) % 4 == 0
            if edge:
                c = WOOD[0]
            elif frame:
                c = WOOD[3]
            elif diag:
                c = WOOD[3]
            elif board:
                c = WOOD[1]
            else:
                c = WOOD[2]
            A[x, y] = c + (255,)
            nx = -0.7 if x <= 1 else 0.7 if x >= n - 2 else 0.0
            ny = 0.7 if y <= 1 else -0.7 if y >= n - 2 else 0.0   # verde = su (convenzione Godot)
            if not (edge or frame) and diag:
                nx, ny = nx * 0.5, 0.25
            nz = max(0.0, 1 - nx * nx - ny * ny) ** 0.5
            N[x, y] = (round((nx * .5 + .5) * 255), round((ny * .5 + .5) * 255), round((nz * .5 + .5) * 255), 255)
    a.save(OUT / "cassa_albedo.png")
    nm.save(OUT / "cassa_normal.png")


def cuore():
    rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."]
    im = Image.new("RGBA", (7, 6), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == "#":
                im.putpixel((x, y), (255, 120, 110, 255) if (x, y) in ((1, 1), (2, 1)) else (255, 60, 48, 255))
    im.save(OUT / "cuore.png")


if __name__ == "__main__":
    cassa()
    cuore()
    print("cassa e cuore ->", OUT)
