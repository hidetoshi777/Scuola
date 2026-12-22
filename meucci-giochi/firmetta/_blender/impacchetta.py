"""Impacchetta i render di scene.py in ../img:  python impacchetta.py <cartella dei render>

volti.webp   4x3 celle da 192 px: supplente dritto, stanco, disperato, zerbino, Signora, Signora offesa,
             preside, ragazzo, Prof di ruolo, collega in assegnazione provvisoria, gruppo mamme, segreteria
"""
import glob
import os
import sys
from PIL import Image

src = sys.argv[1]
dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")
os.makedirs(dest, exist_ok=True)


def salva(im, nome, q):
    p = os.path.join(dest, nome + ".webp")
    im.save(p, quality=q, method=6)
    print(nome, im.size, os.path.getsize(p) // 1024, "KB")


f = Image.new("RGBA", (192 * 4, 192 * 3))
for i in range(12):
    im = Image.open(os.path.join(src, f"ritratto_{i:02d}.png")).convert("RGBA").resize((192, 192), Image.LANCZOS)
    f.alpha_composite(im, ((i % 4) * 192, (i // 4) * 192))
salva(f, "volti", 88)
salva(Image.open(os.path.join(src, "ritratto_04.png")).convert("RGBA"), "signora", 88)
salva(Image.open(os.path.join(src, "mano.png")).convert("RGBA").resize((480, 480), Image.LANCZOS), "mano", 88)
for p in sorted(glob.glob(os.path.join(src, "tavola_*.png")) + glob.glob(os.path.join(src, "fine_*.png"))):
    salva(Image.open(p).convert("RGB"), os.path.basename(p)[:-4], 82)
