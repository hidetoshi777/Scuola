"""Impacchetta i render di stanza.py:  python impacchetta.py <cartella dei render>
img/atlante.webp + sagome.js   figure e ombre degli oggetti, ritagliate, con l'origine in pixel
img/st_*.webp, img/volti.webp, img/fine_*.webp"""
import glob, json, os, sys
from PIL import Image

src = sys.argv[1]
qui = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
dest = os.path.join(qui, "img")
os.makedirs(dest, exist_ok=True)


def apri(n):
    return Image.open(os.path.join(src, n + ".png")).convert("RGBA")


def salva(im, nome, q=86):
    p = os.path.join(dest, nome + ".webp")
    im.save(p, quality=q, method=6)
    print(nome, im.size, os.path.getsize(p) // 1024, "KB")


pezzi, S = [], {}
for f in glob.glob(os.path.join(src, "o_*.png")):
    k = os.path.basename(f)[2:-4]
    ox, oy, W, D = json.load(open(os.path.join(src, k + ".json")))
    S[k] = {"w": W, "d": D}
    for tipo, scala in (("o", 1), ("s", 0.5)):  # le ombre sono sfumate: basta metà misura
        im = apri(f"{tipo}_{k}")
        a = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox()
        if not a:
            continue
        im = im.crop(a)
        if scala != 1:
            im = im.resize((max(1, round(im.width * scala)), max(1, round(im.height * scala))), Image.LANCZOS)
        pezzi.append((im, k, tipo, ox - a[0], oy - a[1]))
pezzi.sort(key=lambda p: -p[0].height)
L, x, y, h, posti = 2048, 2, 2, 0, []
for im, k, t, ox, oy in pezzi:
    if x + im.width + 2 > L:
        x, y, h = 2, y + h + 2, 0
    posti.append((im, x, y))
    S[k][t] = [x, y, im.width, im.height, round(ox, 1), round(oy, 1)]
    x, h = x + im.width + 2, max(h, im.height)
A = Image.new("RGBA", (L, y + h + 2))
for im, x, y in posti:
    A.paste(im, (x, y))
salva(A, "atlante", 88)
St = {}
for f in glob.glob(os.path.join(src, "r_*.png")):
    k = os.path.basename(f)[2:-4]
    ox, oy, W, D = json.load(open(os.path.join(src, "r_" + k + ".json")))
    im = apri("r_" + k)
    a = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox()
    im = im.crop(a)
    St[k] = {"l": im.width, "h": im.height, "ox": round(ox - a[0], 1), "oy": round(oy - a[1], 1)}
    salva(im, "st_" + k, 84)
with open(os.path.join(qui, "sagome.js"), "w", encoding="utf-8", newline="\n") as g:
    g.write("/* Scritto da _blender/impacchetta.py: non modificare a mano. o/s = [x, y, largo, alto, origine x, origine y] nell'atlante */\n")
    g.write("window.SAGOME = " + json.dumps(S, separators=(",", ":")) + ";\nwindow.STANZE_IMG = " + json.dumps(St, separators=(",", ":")) + ";\n")
V = Image.new("RGBA", (256 * 3, 256 * 3))
for i in range(9):
    V.paste(apri(f"volto_{i}").resize((256, 256), Image.LANCZOS), ((i % 3) * 256, (i // 3) * 256))
salva(V, "volti", 88)
for f in glob.glob(os.path.join(src, "fine_*.png")):
    salva(Image.open(f).convert("RGB"), os.path.basename(f)[:-4], 82)
for f in glob.glob(os.path.join(src, "sede_*.png")):
    im, k = Image.open(f), os.path.basename(f)[5:-4]
    salva(im.convert("RGBA") if k.startswith("riso") else im.convert("RGB"), k, 84)
