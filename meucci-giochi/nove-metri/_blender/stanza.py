"""
«Nove metri quadri»: stanze, oggetti, volti e finali resi in Blender Cycles (stessi personaggi della Firmetta).

    blender -b --python-exit-code 1 -P stanza.py -- --out <cartella> [--fai oggetti|stanze|volti|finali|<nome>] [--bozza]
poi: python impacchetta.py <cartella>

1 unità = 1 casella (65 cm). Camera ortografica a 45° da (+x, +y): sullo schermo
    sx = (y - x) * A,  sy = (x + y) * B - z * C     con A = PPU*0.7071, B = A*sin(el), C = PPU*cos(el)
Ogni oggetto sta in [0,w] x [0,d]; esce in due passate, figura e ombra, più un JSON con l'origine in pixel.
"""
import bpy, json, math, os, random, sys
from mathutils import Matrix, Vector

QUI = os.path.dirname(os.path.abspath(__file__))
mio = sys.argv[sys.argv.index("--") + 1:]
OUT = mio[mio.index("--out") + 1]
FAI = set((mio[mio.index("--fai") + 1] if "--fai" in mio else "tutto").split(","))
BOZZA = "--bozza" in mio
sys.argv = sys.argv[:sys.argv.index("--") + 1] + ["--out", OUT, "--solo", "niente"] + (["--bozza"] if BOZZA else [])
sys.path.insert(0, os.path.join(QUI, "..", "..", "firmetta", "_blender"))
import scene as F  # noqa: E402

S, P = F.S, F.P
col, box, cil, sfera, tubo, pezzo, radice = S.col, S.box, S.cil, S.sfera, S.tubo, P.pezzo, P.radice
PPU, EL = 160, math.radians(45)
A, B, C = PPU * math.sqrt(0.5), PPU * math.sqrt(0.5) * math.sin(EL), PPU * math.cos(EL)
FUORI = {}
rnd = random.Random(7)


def scr(testo, x, y, z, g, m, ruota, **kw):
    kw.setdefault("estrudi", 0.002)
    return S.scritta(testo, x, y, z, g, m, ruota=ruota, **kw)


# scritte leggibili dalla camera: su una faccia verso +y, verso +x, o stese a terra
SU_Y, SU_X, SOPRA = (90, 0, 180), (90, 0, 90), (0, 0, 135)


# ------------------------------------------------------------------ oggetti (nome: w, d, alto, verso della seconda rotazione, funzione)

def cuscino(x, y, z, sx, sy, m):
    sfera((x, y, z), 0.5, m, seg=24, scala=(sx, sy, 0.24))


def letto(dorme=False):
    L, M, C1 = col("Legno letto", "#8a5a34", rough=0.5), col("Materasso", "#efeae0", rough=0.9), col("Coperta", "#3f6f9f", rough=0.95)
    for x in (0.12, 2.8):
        for y in (0.12, 1.88):
            box(x - 0.06, x + 0.06, y - 0.06, y + 0.06, 0, 0.35, L)
    box(0.03, 2.9, 0.05, 1.95, 0.24, 0.36, L, bev=0.02)
    box(0.02, 0.12, 0.05, 1.95, 0.2, 1.15, L, bev=0.04)
    box(0.12, 2.88, 0.09, 1.91, 0.36, 0.62, M, bev=0.08)
    cuscino(0.5, 1.0, 0.68, 0.62, 1.25, col("Cuscino", "#ffffff", rough=0.9))
    box(1.0, 2.92, 0.04, 1.96, 0.36, 0.69, C1, bev=0.09)
    box(0.96, 1.22, 0.03, 1.97, 0.5, 0.72, col("Risvolto", "#e9e4d6", rough=0.95), bev=0.07)
    for k in range(5):  # righe della coperta della nonna
        box(1.4 + k * 0.32, 1.47 + k * 0.32, 0.035, 1.965, 0.4, 0.697, col("Righe coperta", "#e8b04a", rough=0.95), bev=0.02)
    if dorme:
        R = F.supplente(1, "Dorme")
        R.scale = (1.45,) * 3
        R.rotation_euler = (0, math.radians(-90), 0)
        R.location = (1.98, 1.0, 0.86)
        for (x, sx, g) in ((1.55, 1.0, 0.44), (2.15, 1.3, 0.36), (2.62, 0.7, 0.3)):
            sfera((x, 1.0, 0.68), g, C1, seg=32, scala=(sx, 1.25, 0.8))


def scrivania():
    L, G = col("Truciolato", "#d9b382", rough=0.6), col("Gambe", "#4b5157", metal=0.5, rough=0.4)
    box(0.04, 1.96, 0.05, 0.95, 1.05, 1.14, L, bev=0.015)
    for x in (0.12, 1.88):
        for y in (0.13, 0.87):
            box(x - 0.04, x + 0.04, y - 0.04, y + 0.04, 0, 1.05, G)
    box(1.15, 1.9, 0.1, 0.9, 0.55, 1.05, L, bev=0.01)
    for z in (0.6, 0.83):
        box(1.2, 1.85, 0.9, 0.92, z, z + 0.19, col("Cassetto", "#c79a63", rough=0.6), bev=0.01)
        box(1.45, 1.6, 0.92, 0.95, z + 0.08, z + 0.11, G)
    box(0.02, 0.2, 0.2, 0.4, 0.0, 0.07, col("Zeppa", "#f1efe6"))  # la zeppa sotto la gamba


def sedia(dorme=False):
    L = col("Plastica sedia", "#c9502f", rough=0.45)
    G = col("Gambe", "#4b5157", metal=0.5, rough=0.4)
    for x in (0.2, 0.8):
        for y in (0.2, 0.8):
            cil((x, y, 0), 0.03, 0.62, "z", G)
    box(0.12, 0.88, 0.12, 0.9, 0.6, 0.68, L, bev=0.035)
    box(0.12, 0.88, 0.1, 0.18, 0.78, 1.45, L, bev=0.04)
    for x in (0.2, 0.8):
        cil((x, 0.14, 0.62), 0.03, 0.3, "z", G)
    if dorme:
        R = F.supplente(1, "Seduto")
        R.scale = (1.35,) * 3
        R.location = (0.5, 0.45, 0.33)
        R.rotation_euler = (math.radians(-4), math.radians(10), math.radians(80))
        PT, SC = col("Pantaloni", "#39404f", rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
        for x in (0.36, 0.64):
            tubo([(x, 0.45, 0.76), (x, 0.92, 0.76), (x, 0.96, 0.12)], 0.1, PT, lati=16)
            box(x - 0.1, x + 0.1, 0.86, 1.18, 0, 0.13, SC, bev=0.05)


def armadio():
    L, D = col("Armadio", "#e6ddcc", rough=0.55), col("Armadio bordo", "#b59f7c", rough=0.6)
    box(0.04, 1.96, 0.05, 0.92, 0.08, 2.55, L, bev=0.015)
    box(0.02, 1.98, 0.03, 0.95, 2.5, 2.6, D, bev=0.015)
    box(0.02, 1.98, 0.03, 0.95, 0.0, 0.1, D)
    for x0, x1 in ((0.1, 0.98), (1.02, 1.9)):
        box(x0, x1, 0.92, 0.95, 0.16, 2.44, col("Anta", "#f1eadc", rough=0.5), bev=0.01)
        box(x0 + 0.1, x1 - 0.1, 0.945, 0.96, 0.3, 2.3, L, bev=0.01)
    for x in (0.9, 1.1):
        sfera((x, 1.0, 1.25), 0.04, col("Pomello", "#6b4a25", metal=0.3))
    t = box(-0.3, 0.3, 0.0, 0.012, -0.1, 0.1, col("Scotch", "#caa56a", rough=0.4))
    t.location = (0.55, 0.96, 0.75)
    t.rotation_euler = (0, math.radians(38), 0)


def valigia(targa="CTA"):
    M, N = col("Valigia", "#e4572e", rough=0.35, coat=0.4), col("Nero valigia", "#23272c", rough=0.5)
    box(0.08, 1.85, 0.08, 0.92, 0.07, 0.56, M, bev=0.1)
    for k in range(5):
        box(0.35 + k * 0.28, 0.41 + k * 0.28, 0.06, 0.94, 0.1, 0.58, M, bev=0.02)
    box(0.07, 1.86, 0.07, 0.93, 0.3, 0.33, N)
    tubo([(1.84, 0.35, 0.3), (1.95, 0.35, 0.3), (1.95, 0.65, 0.3), (1.84, 0.65, 0.3)], 0.03, N)
    for x in (0.2, 1.7):
        for y in (0.2, 0.8):
            cil((x, y - 0.04, 0.05), 0.06, 0.08, "y", N)
    box(0.7, 1.25, 0.28, 0.72, 0.585, 0.592, col("Etichetta", "#fff8e6", rough=0.8))
    scr(targa, 0.975, 0.5, 0.6, 0.27, col("Scritta CTA", "#15356e"), (0, 0, 180))


def pacco():
    K, T = col("Cartone", "#c08a4e", rough=0.95), col("Nastro pacchi", "#8f5a22", rough=0.3, coat=0.4)
    box(0.12, 1.88, 0.12, 1.88, 0, 0.98, K, bev=0.02)
    box(0.9, 1.1, 0.11, 1.89, -0.0, 0.99, T, bev=0.01)
    box(0.11, 1.89, 0.9, 1.1, -0.0, 0.992, T, bev=0.01)
    N = col("Pennarello", "#1b1b1b", rough=0.7)
    scr("OLIO", 0.52, 1.885, 0.62, 0.27, N, SU_Y)
    scr("MAMMÀ", 1.5, 1.885, 0.4, 0.2, N, SU_Y)
    scr("NON", 1.885, 0.5, 0.7, 0.24, N, SU_X)
    scr("PIEGARE", 1.885, 0.5, 0.42, 0.17, N, SU_X)
    # quello che non c'entrava dentro
    O = col("Arancia", "#f28c1b", rough=0.4, coat=0.3)
    for x, y in ((0.4, 0.45), (0.68, 0.36), (0.5, 0.7)):
        sfera((x, y, 1.12), 0.14, O)
    c = col("Caciocavallo", "#e3b75c", rough=0.4, coat=0.4)
    sfera((1.45, 0.5, 1.14), 0.2, c, scala=(1.35, 0.9, 0.85)); sfera((1.16, 0.5, 1.12), 0.09, c)
    cil((1.45, 1.42, 0.98), 0.12, 0.42, "z", col("Bottiglia olio", "#5f7a1c", rough=0.1, coat=0.8), r2=0.11)
    cil((1.45, 1.42, 1.4), 0.045, 0.16, "z", col("Tappo", "#b3202a"))


def stendino():
    M = col("Ferro stendino", "#e9edf0", metal=0.3, rough=0.3)
    for y in (0.12, 0.88):
        for a, b in ((0.35, 2.65), (2.65, 0.35)):
            tubo([(a, y, 0.02), (b, y, 1.3)], 0.025, M)
        tubo([(0.1, y, 1.3), (2.9, y, 1.3)], 0.025, M)
    for x in (0.1, 0.8, 1.5, 2.2, 2.9):
        tubo([(x, 0.12, 1.3), (x, 0.88, 1.3)], 0.018, M)
    for i, (x, c, h) in enumerate(((0.3, "#4f86b8", 0.75), (0.65, "#f4f4f0", 0.55), (1.02, "#c9502f", 0.8), (1.4, "#6d8f5a", 0.6), (1.85, "#f0c14b", 0.72), (2.25, "#39404f", 0.95), (2.62, "#b9a7d8", 0.5))):
        m = col(f"Panno {i}", c, rough=0.95)
        box(x - 0.02, x + 0.05, 0.16, 0.84, 1.32 - h, 1.34, m, bev=0.02)
        box(x - 0.03, x + 0.1, 0.16, 0.84, 1.3, 1.36, m, bev=0.03)
    for x, y in ((0.4, 0.7), (1.1, 0.5), (1.9, 0.72), (2.3, 0.4)):
        sfera((x, y, 0.0), 0.13, col("Goccia a terra", "#8fb7cf", rough=0.02, coat=1), scala=(1.3, 1, 0.08))
        sfera((x, y, 0.22), 0.03, col("Goccia a terra", "#8fb7cf"), scala=(1, 1, 1.6))


def compiti():
    for k in range(9):
        a = rnd.uniform(-9, 9)
        o = box(-0.3, 0.3, -0.38, 0.38, 0, 0.055, col(f"Foglio {k % 3}", ["#fbfaf4", "#eef3fb", "#fff6df"][k % 3], rough=0.9), bev=0.006)
        o.location = (0.5 + rnd.uniform(-0.03, 0.03), 0.5 + rnd.uniform(-0.03, 0.03), k * 0.058)
        o.rotation_euler = (0, 0, math.radians(a))
    scr("4", 0.5, 0.5, 0.525, 0.5, col("Penna rossa", "#d11f2c"), SOPRA, estrudi=0.002)
    p = cil((0, 0, 0), 0.025, 0.5, "x", col("Penna rossa", "#d11f2c", rough=0.3))
    p.location = (0.25, 0.75, 0.56); p.rotation_euler = (0, 0, math.radians(20))


def franco(festa=False):
    """Il deumidificatore. Ha una faccia, ma è solo il pannello."""
    W, G = col("Plastica Franco", "#f2f4f3", rough=0.35, coat=0.4), col("Griglia", "#5d6a73", rough=0.5)
    box(0.12, 0.88, 0.2, 0.82, 0.08, 1.2, W, bev=0.1)
    for x in (0.22, 0.78):
        for y in (0.3, 0.72):
            sfera((x, y, 0.06), 0.06, G)
    box(0.22, 0.78, 0.81, 0.835, 0.72, 1.06, col("Pannello", "#1c2a33", rough=0.15, coat=1), bev=0.03)
    V = col("Led Franco", "#7dffb0", emis=5.0)
    for x in (0.37, 0.63):
        sfera((x, 0.845, 0.94), 0.05, V, scala=(1, 0.4, 1.3))
    tubo([(0.5 + 0.12 * t, 0.845, 0.8 + 0.05 * t * t) for t in [k / 5 - 1 for k in range(11)]], 0.014, V)
    for k in range(5):
        box(0.24, 0.76, 0.815, 0.83, 0.2 + k * 0.09, 0.24 + k * 0.09, G)
    box(0.25, 0.75, 0.3, 0.7, 1.195, 1.21, G)
    if festa:
        cil((0.5, 0.5, 1.2), 0.2, 0.42, "z", col("Cappellino", "#e4572e", rough=0.6), r2=0.01)
        sfera((0.5, 0.5, 1.63), 0.06, col("Pon pon", "#ffd34d"))


def stufa():
    W, G = col("Stufa", "#d8d4c8", rough=0.4), col("Griglia", "#5d6a73", rough=0.5)
    box(0.1, 0.9, 0.35, 0.7, 0.08, 0.85, W, bev=0.06)
    for x in (0.2, 0.8):
        box(x - 0.05, x + 0.05, 0.22, 0.83, 0, 0.09, G, bev=0.02)
    box(0.17, 0.83, 0.69, 0.715, 0.18, 0.74, col("Vano stufa", "#3a2016", rough=0.4))
    for z in (0.3, 0.46, 0.62):
        cil((0.2, 0.725, z), 0.03, 0.6, "x", col("Resistenza", "#ff7a2a", emis=9.0))
    for k in range(7):
        box(0.2 + k * 0.1, 0.21 + k * 0.1, 0.745, 0.76, 0.18, 0.74, col("Ferro stendino", "#e9edf0", metal=0.3, rough=0.3))


def albero():
    V = col("Abete finto", "#2f6b45", rough=0.9)
    cil((0.5, 0.5, 0), 0.2, 0.2, "z", col("Vaso", "#b3202a", rough=0.5), r2=0.25)
    for z, r, h in ((0.2, 0.42, 0.45), (0.48, 0.34, 0.42), (0.75, 0.24, 0.42)):
        cil((0.5, 0.5, z), r, h, "z", V, lati=14, r2=0.04, liscio=False)
    for i, (a, z, r) in enumerate(((0.3, 0.3, 0.38), (1.4, 0.34, 0.36), (0.8, 0.6, 0.3), (2.1, 0.62, 0.28), (0.1, 0.85, 0.2), (1.2, 0.9, 0.19))):
        sfera((0.5 + r * math.cos(a), 0.5 + r * math.sin(a), z), 0.055, col(f"Palla {i % 2}", ["#ffd34d", "#e4572e"][i % 2], rough=0.15, coat=0.8, emis=0.5))
    sfera((0.56, 0.52, 1.2), 0.07, col("Stella", "#ffd34d", emis=2.0))


def gennaro():
    """Il coinquilino, su un materassino gonfiabile. Dorme sempre."""
    box(0.06, 2.94, 0.06, 0.94, 0, 0.26, col("Materassino", "#3aa0a8", rough=0.35, coat=0.3), bev=0.12)
    R = F.corpo("Gennaro", "#6d8f5a", pelle="#dca37c")
    m = F.calotta(R, "gennaro", "#17110d")
    for s in (-1, 1):
        pezzo(sfera((0.1, s * 0.1, F.TZ - 0.14), 0.1, m), R)
    pezzo(sfera((0.12, 0, F.TZ - 0.17), 0.1, m), R)
    for s in (-1, 1):  # occhi chiusi: due archetti
        pts = []
        for k in range(9):
            y, z = s * 0.36 + 0.2 * (k / 4 - 1), 0.12 - 0.09 * (1 - (k / 4 - 1) ** 2)
            pts.append((F.R0 * 1.0 * math.sqrt(1 - y * y - z * z), F.R0 * y, F.TZ + F.R0 * z))
        pezzo(tubo(pts, 0.012, col("Ciglia chiuse", "#17110d")), R)
    F.naso(R, 0.22, "#c98a62")
    F.bocca(R, "urlo", z=-0.42)
    R.scale = (1.35,) * 3
    R.rotation_euler = (0, math.radians(-90), 0)
    R.location = (1.78, 0.5, 0.44)
    C1 = col("Sacco a pelo", "#b8452f", rough=0.8)
    for x, sx, g in ((1.35, 1.0, 0.36), (1.9, 1.5, 0.33), (2.45, 1.2, 0.28)):
        sfera((x, 0.5, 0.36), g, C1, seg=32, scala=(sx, 1.1, 0.9))


def scope():
    L = col("Manico", "#c79a63", rough=0.6)
    cil((0.62, 0.6, 0), 0.24, 0.42, "z", col("Secchio", "#2f7fc1", rough=0.35), r2=0.3)
    cil((0.62, 0.6, 0.36), 0.27, 0.02, "z", col("Acqua secchio", "#6f7f77", rough=0.05))
    tubo([(0.55, 0.55, 0.3), (0.14, 0.16, 2.1)], 0.03, L)
    tubo([(0.22, 0.75, 0.3), (0.1, 0.4, 2.2)], 0.03, L)
    box(0.06, 0.4, 0.65, 0.88, 0.0, 0.32, col("Saggina", "#d8a93e", rough=1), bev=0.04)
    cil((0.8, 0.22, 0), 0.1, 0.5, "z", col("Candeggina", "#f0e13a", rough=0.3))
    cil((0.8, 0.22, 0.5), 0.05, 0.1, "z", col("Tappo blu", "#1d3fbb"))


def caldaia():
    W = col("Caldaia", "#f4f4f1", rough=0.25, coat=0.5)
    box(0.12, 0.88, 0.08, 0.78, 0.9, 2.3, W, bev=0.05)
    R = col("Rame", "#c26a3a", metal=0.9, rough=0.3)
    for x in (0.28, 0.44, 0.6, 0.74):
        tubo([(x, 0.4, 0.92), (x, 0.4, 0.0)], 0.03, R)
    box(0.24, 0.76, 0.775, 0.79, 1.05, 1.3, col("Pannello", "#1c2a33", rough=0.15))
    sfera((0.34, 0.8, 1.17), 0.035, col("Spia", "#ff2a1a", emis=9.0))
    cil((0.62, 0.78, 1.17), 0.07, 0.04, "y", col("Griglia", "#5d6a73"))
    tubo([(0.5, 0.4, 2.28), (0.5, 0.4, 2.62), (0.5, -0.0, 2.62)], 0.12, col("Tubo fumi", "#dfe3e6", metal=0.4, rough=0.3), lati=18)
    scr("NON", 0.5, 0.785, 1.95, 0.2, col("Penna rossa", "#d11f2c"), SU_Y)
    scr("TOCCARE", 0.5, 0.785, 1.74, 0.14, col("Penna rossa", "#d11f2c"), SU_Y)


def bici():
    N, T = col("Gomma", "#22262a", rough=0.7), col("Telaio", "#2a9d6f", rough=0.3, coat=0.5)
    G = col("Ferro stendino", "#e9edf0", metal=0.3, rough=0.3)
    for x in (0.55, 2.4):
        tubo([(x + 0.5 * math.cos(a), 0.5, 0.54 + 0.5 * math.sin(a)) for a in [k * math.pi / 18 for k in range(37)]], 0.045, N)
        for k in range(6):
            a = k * math.pi / 6
            tubo([(x - 0.47 * math.cos(a), 0.5, 0.54 - 0.47 * math.sin(a)), (x + 0.47 * math.cos(a), 0.5, 0.54 + 0.47 * math.sin(a))], 0.007, G)
    for p in ([(0.55, 0.5, 0.54), (1.3, 0.5, 0.5), (2.15, 0.5, 1.2), (1.1, 0.5, 1.15), (1.3, 0.5, 0.5)], [(0.55, 0.5, 0.54), (1.1, 0.5, 1.15), (1.05, 0.5, 1.3)], [(2.4, 0.5, 0.54), (2.1, 0.5, 1.45)]):
        tubo(p, 0.045, T)
    box(0.86, 1.28, 0.38, 0.62, 1.3, 1.38, N, bev=0.04)
    tubo([(2.2, 0.15, 1.5), (2.1, 0.3, 1.5), (2.1, 0.7, 1.5), (2.2, 0.85, 1.5)], 0.03, N)
    box(2.3, 2.75, 0.28, 0.72, 1.05, 1.4, col("Cestino", "#b98a4e", rough=0.9), bev=0.03)
    sfera((1.3, 0.62, 0.5), 0.1, G, scala=(1, 0.3, 1))
    U = col("Lucchetto inutile", "#e0b030", rough=0.35, metal=0.4)
    box(1.35, 1.6, 0.78, 0.88, 0.0, 0.2, U, bev=0.02)
    tubo([(1.475 + 0.08 * math.cos(a), 0.83, 0.2 + 0.11 * math.sin(a)) for a in [k * math.pi / 10 for k in range(11)]], 0.02, G)


def moka():
    box(0.08, 0.92, 0.1, 0.9, 0, 0.14, col("Fornelletto", "#e9edf0", metal=0.2, rough=0.3), bev=0.03)
    cil((0.42, 0.5, 0.14), 0.24, 0.03, "z", col("Piastra", "#ff6a2a", emis=2.0))
    M = col("Alluminio", "#cfd5da", metal=1.0, rough=0.25)
    cil((0.42, 0.5, 0.17), 0.2, 0.26, "z", M, lati=8, r2=0.14, liscio=False)
    cil((0.42, 0.5, 0.43), 0.14, 0.3, "z", M, lati=8, r2=0.21, liscio=False)
    cil((0.42, 0.5, 0.73), 0.21, 0.07, "z", M, lati=8, r2=0.05, liscio=False)
    N = col("Gomma", "#22262a", rough=0.7)
    sfera((0.42, 0.5, 0.83), 0.045, N)
    tubo([(0.42, 0.68, 0.68), (0.42, 0.88, 0.66), (0.42, 0.84, 0.42)], 0.035, N)
    cil((0.8, 0.24, 0.0), 0.08, 0.2, "z", col("Tazzina", "#ffffff", rough=0.2, coat=0.6), r2=0.11)


def basilico():
    cil((0.5, 0.5, 0), 0.23, 0.38, "z", col("Coccio", "#b8623a", rough=0.8), r2=0.31)
    cil((0.5, 0.5, 0.33), 0.33, 0.09, "z", col("Coccio", "#b8623a", rough=0.8))
    r = random.Random(3)
    for k in range(34):
        a, q, z = r.uniform(0, 6.28), r.uniform(0, 0.33), r.uniform(0.48, 0.95)
        f = sfera((0, 0, 0), 0.12, col(f"Foglia {k % 3}", ["#4f9a3a", "#6cb54a", "#8f9a3a"][k % 3], rough=0.6), seg=10, scala=(1, 0.65, 0.22))
        f.location = (0.5 + q * math.cos(a), 0.5 + q * math.sin(a), z)
        f.rotation_euler = (r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), a)


def pc():
    N = col("Portatile", "#9aa3ab", metal=0.4, rough=0.35)
    box(0.1, 0.9, 0.3, 0.88, 0, 0.06, N, bev=0.02)
    box(0.16, 0.84, 0.38, 0.68, 0.06, 0.066, col("Tasti", "#23272c", rough=0.7))
    s = radice("Schermo")
    pezzo(box(-0.4, 0.4, -0.02, 0.02, 0, 0.56, N, bev=0.02), s)
    pezzo(box(-0.36, 0.36, 0.02, 0.026, 0.05, 0.52, col("Schermo pc", "#dbe9ff", emis=1.6)), s)
    pezzo(box(-0.36, 0.36, 0.026, 0.028, 0.42, 0.52, col("Barra registro", "#1d3fbb", emis=1.0)), s)
    for k in range(4):
        pezzo(box(-0.28, 0.1 + 0.05 * k, 0.026, 0.028, 0.1 + k * 0.075, 0.13 + k * 0.075, col("Righe registro", "#d11f2c" if k == 1 else "#7f93b8", emis=0.5)), s)
    s.location = (0.5, 0.3, 0.05)
    s.rotation_euler = (math.radians(16), 0, 0)


def vestiti():
    for k, c in enumerate(("#4f86b8", "#c9502f", "#f4f4f0", "#6d8f5a")):
        m = col(f"Maglia {k}", c, rough=0.95)
        box(0.1 + 0.02 * k, 0.95, 0.12, 0.88 - 0.02 * k, k * 0.15, 0.14 + k * 0.15, m, bev=0.06)
        box(1.05, 1.9 - 0.02 * k, 0.12 + 0.02 * k, 0.88, k * 0.13, 0.12 + k * 0.13, col(f"Maglia b{k}", ["#39404f", "#b9a7d8", "#e8b04a", "#7f93b8"][k], rough=0.95), bev=0.05)


def in_piedi():
    R = F.supplente(2, "In piedi")
    PT, SC = col("Pantaloni", "#39404f", rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
    for s in (-1, 1):
        P.gamba(R, s, 0.34, 0.31, PT, SC)
    b = P.braccio(R, 1, (0, 0.23, 0.6), 0.25, col("Abito In piedi", "#4f86b8")); b.rotation_euler = (math.radians(6), 0, 0)
    b = P.braccio(R, -1, (0, -0.23, 0.6), 0.25, col("Abito In piedi", "#4f86b8")); b.rotation_euler = (math.radians(-6), 0, 0)
    R.scale = (1.5,) * 3
    R.location = (0.5, 0.5, 0.02)
    R.rotation_euler = (0, 0, math.radians(50))


def valigia_pmo():
    valigia("PMO")


def secchio():
    """La perdita dal soffitto. Ernesto la chiama acqua corrente."""
    A_ = col("Acqua", "#7fb4d6", rough=0.02, coat=1)
    sfera((0.5, 0.5, 0.0), 0.44, A_, scala=(1.05, 0.95, 0.03))
    cil((0.5, 0.5, 0.01), 0.24, 0.5, "z", col("Secchio rosso", "#d43a2a", rough=0.3, coat=0.4), r2=0.33)
    cil((0.5, 0.5, 0.49), 0.31, 0.03, "z", A_)
    for g in (0.1, 0.2):
        tubo([(0.5 + g * math.cos(a), 0.5 + g * math.sin(a), 0.525) for a in [k * math.pi / 12 for k in range(25)]], 0.008, col("Cerchi", "#e9f5fb", rough=0.1))
    tubo([(0.5 - 0.33, 0.5, 0.5), (0.3, 0.5, 0.78), (0.5, 0.5, 0.86), (0.7, 0.5, 0.78), (0.83, 0.5, 0.5)], 0.014, col("Ferro stendino", "#e9edf0", metal=0.3, rough=0.3))


def mamma_letto():
    """È salita per tre giorni. Il letto è suo. Gli occhi restano aperti."""
    F1 = col("Copriletto", "#f0d9c4", rough=0.95)
    box(0.95, 2.9, 0.08, 1.92, 0, 0.26, F1, bev=0.11)
    r = random.Random(4)
    for k in range(26):
        x, y = r.uniform(1.1, 2.8), r.uniform(0.2, 1.8)
        sfera((x, y, 0.262), 0.075, col(f"Fiore {k % 3}", ["#c9502f", "#e8a03a", "#3f7f5a"][k % 3], rough=0.9), seg=10, scala=(1, 1, 0.12))
    cuscino(0.5, 1.0, 0.1, 0.7, 1.35, col("Cuscino mamma", "#fff6ea", rough=0.9))
    R = mamma()
    R.scale = (1.4,) * 3
    R.rotation_euler = (0, math.radians(-82), 0)
    R.location = (1.98, 1.0, 0.18)
    for x, sx, g in ((1.55, 1.0, 0.38), (2.1, 1.3, 0.32), (2.5, 0.7, 0.24)):
        sfera((x, 1.0, 0.16), g, F1, seg=32, scala=(sx, 1.2, 0.8))


def collegio():
    """Collegio docenti in videochiamata: camicia sopra, pigiama sotto, libreria stampata dietro."""
    box(0.04, 0.09, 0.04, 0.96, 0, 1.75, col("Pannello libreria", "#5b3a22", rough=0.7), bev=0.01)
    r = random.Random(2)
    for z in (0.12, 0.66, 1.2):
        y = 0.09
        while y < 0.88:
            l, h = r.uniform(0.05, 0.1), r.uniform(0.32, 0.44)
            box(0.09, 0.1, y, min(0.92, y + l), z, z + h, col(f"Libro {r.randrange(5)}", ["#b3202a", "#1f6f54", "#e8b04a", "#3f6f9f", "#efe6d2"][r.randrange(5)], rough=0.8))
            y += l + 0.012
    R = F.supplente(1, "Collegio")
    R.scale = (1.4,) * 3
    R.location = (0.55, 0.5, -0.2)
    R.rotation_euler = (0, 0, math.radians(24))
    PJ, PA = col("Pigiama", "#e79aa8", rough=0.9), col("Pantofole", "#7a4fa0", rough=0.9)
    for y in (0.3, 0.7):
        tubo([(0.55, y, 0.2), (0.95, y + (0.12 if y < 0.5 else -0.12), 0.24), (1.2, y, 0.14)], 0.11, PJ, lati=16)
        for k in range(3):
            sfera((0.8 + k * 0.13, y + 0.02, 0.33), 0.035, col("Pois", "#ffffff", rough=0.9), scala=(1, 1, 0.4))
        sfera((1.27, y, 0.13), 0.12, PA, scala=(1.35, 0.85, 0.85))
    box(1.4, 1.9, 0.18, 0.86, 0, 0.5, col("Cartone", "#c08a4e", rough=0.95), bev=0.02)
    N = col("Portatile", "#9aa3ab", metal=0.4, rough=0.35)
    box(1.44, 1.86, 0.22, 0.82, 0.5, 0.54, N, bev=0.015)
    s = radice("Schermo c")
    pezzo(box(-0.015, 0.015, -0.3, 0.3, 0, 0.42, N, bev=0.012), s)
    pezzo(box(-0.02, -0.015, -0.27, 0.27, 0.04, 0.39, col("Schermo pc", "#dbe9ff", emis=1.6)), s)
    pezzo(sfera((0.018, 0, 0.22), 0.05, col("Mela", "#ffffff", emis=1.0), scala=(0.1, 1, 1)), s)
    s.location = (1.84, 0.52, 0.54); s.rotation_euler = (0, math.radians(14), 0)


def ritto(R, x, y, giro, scala, pant="#39404f", telefono=False):
    PT, SC = col("Pantaloni " + pant, pant, rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
    for s in (-1, 1):
        P.gamba(R, s, 0.34, 0.31, PT, SC)
    m = col(f"Abito {R.name}", R["abito"])
    b = P.braccio(R, 1, (0, R["largo"] + 0.02, 0.6), 0.25, m); b.rotation_euler = (math.radians(6), 0, 0)
    b = P.braccio(R, -1, (0, -R["largo"] - 0.02, 0.6), 0.25, m); b.rotation_euler = (math.radians(-6), math.radians(-95) if telefono else 0, 0)
    R.scale = (scala,) * 3
    R.location = (x, y, 0.02)
    R.rotation_euler = (0, 0, math.radians(giro))


def visitatore(nome, abito, capelli, pelle="#f1c4a0", lunghi=False):
    R = F.corpo(nome, abito, pelle=pelle, largo=0.19)
    m = F.calotta(R, nome, capelli)
    if lunghi:
        for s in (-1, 1):
            pezzo(sfera((-0.06, s * 0.2, F.TZ - 0.12), 0.11, m, scala=(0.9, 0.7, 1.7)), R)
    F.occhi(R, colore_ciglia=capelli); F.naso(R, 0.15); F.bocca(R, "sorriso")
    return R


def comitiva():
    """Ernesto fa vedere la stanza. Con te dentro: vale come arredo."""
    ritto(proprietario(), 0.42, 0.5, 30, 1.45, "#4a4238")
    ritto(visitatore("Visita 1", "#8a5ab0", "#c98a3a", lunghi=True), 1.12, 0.4, 62, 1.3, telefono=True)
    ritto(visitatore("Visita 2", "#2f8f8a", "#2a1a12", "#c98f6a"), 1.62, 0.62, 40, 1.34)


OGGETTI = {  # w, d, alto, seconda rotazione (+1 porta x=0 su y=0, -1 porta y=0 su x=0, 0 nessuna)
    "letto": (3, 2, 1.3, 1, letto), "letto_dorme": (3, 2, 1.7, 1, lambda: letto(True)),
    "scrivania": (2, 1, 1.3, -1, scrivania), "sedia": (1, 1, 1.6, 4, sedia), "sedia_dorme": (1, 1, 2.4, 4, lambda: sedia(True)),
    "armadio": (2, 1, 2.8, -1, armadio), "valigia": (2, 1, 0.8, -1, valigia), "pacco": (2, 2, 1.8, 0, pacco),
    "stendino": (3, 1, 1.6, -1, stendino), "compiti": (1, 1, 0.8, 0, compiti), "franco": (1, 1, 1.4, -1, franco),
    "stufa": (1, 1, 1.0, -1, stufa), "albero": (1, 1, 1.5, 0, albero), "gennaro": (3, 1, 1.2, 1, gennaro),
    "scope": (1, 1, 2.4, 0, scope), "caldaia": (1, 1, 2.9, 0, caldaia), "bici": (3, 1, 1.7, -1, bici),
    "moka": (1, 1, 1.0, 0, moka), "basilico": (1, 1, 1.2, 0, basilico), "pc": (1, 1, 0.8, -1, pc),
    "vestiti": (2, 1, 0.8, -1, vestiti), "in_piedi": (1, 1, 2.2, 0, in_piedi),
    "valigia_pmo": (2, 1, 0.8, -1, valigia_pmo), "secchio": (1, 1, 1.0, 0, secchio), "mamma": (3, 2, 1.1, 1, mamma_letto),
    "collegio": (2, 1, 2.3, 1, collegio), "comitiva": (2, 1, 2.3, -1, comitiva),
}


# ------------------------------------------------------------------ luce e camera comuni

def mondo(hexa="#c9d3dc", forza=0.75):
    w = bpy.data.worlds.new("Mondo")
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (*S.srgb(hexa), 1)
    bg.inputs["Strength"].default_value = forza
    bpy.context.scene.world = w


def sole(energia=2.6, hexa="#fff0da"):
    l = bpy.data.lights.new("Sole", "SUN")
    l.energy, l.color, l.angle = energia, S.srgb(hexa), math.radians(16)
    o = bpy.data.objects.new("Sole", l)
    o.rotation_euler = Vector((1.0, 0.45, 1.7)).to_track_quat("Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def occhio(x0, x1, y0, y1, h, margine=24):
    """Camera che inquadra la scatola: restituisce l'origine (0,0,0) in pixel dell'immagine."""
    P2 = [((y - x) * A, (x + y) * B - z * C) for x in (x0, x1) for y in (y0, y1) for z in (0, h)]
    l, r = min(p[0] for p in P2) - margine, max(p[0] for p in P2) + margine
    t, b = min(p[1] for p in P2) - margine, max(p[1] for p in P2) + margine
    px, py = math.ceil(r - l), math.ceil(b - t)
    sc = bpy.context.scene
    f = -Vector((math.cos(EL) * math.sqrt(0.5), math.cos(EL) * math.sqrt(0.5), math.sin(EL)))
    destra = Vector((-1, 1, 0)).normalized()
    su = destra.cross(f)
    centro = destra * ((l + px / 2) / PPU) - su * ((t + py / 2) / PPU)
    c = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    sc.collection.objects.link(c)
    c.data.type = "ORTHO"
    c.data.ortho_scale = max(px, py) / PPU
    c.data.clip_end = 100
    m = Matrix((destra, su, -f)).transposed().to_4x4()
    m.translation = centro - f * 30
    c.matrix_world = m
    sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = px, py, 100
    sc.render.film_transparent = True
    sc.cycles.samples = 24 if BOZZA else 96
    return -l, -t


def fai_oggetto(nome):
    w, d, h, verso, fn = OGGETTI[nome]
    for giro in range(4) if verso == 4 else ((0, 1) if verso else (0,)):   # 4 = sedia: 0 guarda +y, 1 +x, 2 -y, 3 -x
        F.nuovo(); mondo(); sole()
        fn()
        W, D = (d, w) if giro % 2 else (w, d)
        cose = [o for o in bpy.data.objects if o.type != "LIGHT"]
        if giro and nome == "comitiva":  # le persone cambiano fila, ma guardano sempre verso di noi
            for o in cose:
                if o.parent is None:
                    o.rotation_euler.z += math.pi / 2
        if giro:
            T = radice("Giro")
            gradi = -90 * giro if verso == 4 else 90 * verso
            T.rotation_euler = (0, 0, math.radians(gradi))
            T.location = {90: (d, 0, 0), -270: (d, 0, 0), -90: (0, w, 0), -180: (w, d, 0)}[gradi]
            for o in cose:
                if o.parent is None:
                    o.parent = T
        ox, oy = occhio(-0.6, W + 0.3, -0.6, D + 0.3, h)
        sc = bpy.context.scene
        # figura: il pavimento rimbalza luce ma non si vede
        pav = box(-9, 9, -9, 9, -0.02, 0, col("Rimbalzo", "#b9a78c", rough=0.9))
        pav.visible_camera = False
        k = f"{nome}_{giro}"
        P.rendi("o_" + k)
        # ombra: si vede solo quella
        bpy.data.objects.remove(pav)
        pav = box(-9, 9, -9, 9, -0.02, 0, col("Ombra", "#ffffff"))
        pav.is_shadow_catcher = True
        for o in cose:
            o.visible_camera = False
        sc.cycles.samples = 24 if BOZZA else 48
        P.rendi("s_" + k)
        FUORI[k] = [round(ox, 2), round(oy, 2), W, D]
        json.dump(FUORI[k], open(os.path.join(OUT, k + ".json"), "w"))  # subito: se il processo si ferma il lavoro resta


# ------------------------------------------------------------------ stanze

def finestra(D, ym):
    B_ = col("Infisso", "#f3f1ea", rough=0.4)
    box(-0.12, 0.05, ym - 0.95, ym + 0.95, 1.2, 1.28, B_); box(-0.12, 0.05, ym - 0.95, ym + 0.95, 2.62, 2.7, B_)
    for y in (ym - 0.95, ym - 0.04, ym + 0.87):
        box(-0.12, 0.05, y, y + 0.08, 1.2, 2.7, B_)
    box(-0.02, 0.2, ym - 1.05, ym + 1.05, 1.12, 1.2, B_, bev=0.02)
    box(0.0, 0.01, ym - 0.9, ym + 0.9, 1.25, 2.65, col("Cielo di piombo", "#9aa9b5", emis=0.9))
    # condominio di fronte
    for k in range(7):
        y = ym - 0.82 + k * 0.24
        h = 1.7 + 0.25 * ((k * 5) % 3)
        box(0.01, 0.014, y, y + 0.2, 1.28, h, col("Condominio", "#74828e", emis=0.35))
        for j in range(3):
            if (k * 3 + j) % 4 == 0 and 1.38 + j * 0.16 < h - 0.1:
                box(0.014, 0.018, y + 0.05, y + 0.11, 1.36 + j * 0.16, 1.44 + j * 0.16, col("Finestrella", "#ffd68a", emis=2.0))


def porta(x):
    L = col("Porta", "#a9794a", rough=0.5)
    box(x + 0.06, x + 0.94, -0.05, 0.03, 0, 2.72, col("Stipite", "#f3f1ea", rough=0.5))
    box(x + 0.12, x + 0.88, 0.0, 0.05, 0, 2.62, L, bev=0.01)
    for z in (0.3, 1.45):
        box(x + 0.24, x + 0.76, 0.045, 0.06, z, z + 0.95, col("Specchiatura", "#96683c", rough=0.5), bev=0.01)
    sfera((x + 0.78, 0.1, 1.3), 0.05, col("Ottone", "#d6a93f", metal=1, rough=0.25))
    box(x + 0.12, x + 0.88, 0.16, 0.66, 0.0, 0.03, col("Zerbino stanza", "#6b5a45", rough=1), bev=0.01)


def fai_stanza(nome):
    F.nuovo(); mondo(); sole()
    W, D = {"s55": (5, 5), "s54": (5, 4), "s44": (4, 4), "s43": (4, 3), "trolley": (3, 2)}[nome]
    H = 3.05
    r = random.Random(11)
    if nome == "trolley":
        V, Fd = col("Valigia", "#e4572e", rough=0.35, coat=0.4), col("Fodera", "#cbb9a0", rough=0.95)
        box(-0.12, W + 0.12, -0.12, D + 0.12, -0.5, -0.03, V, bev=0.12)
        box(-0.02, W + 0.02, -0.02, D + 0.02, -0.06, 0.0, Fd)
        for a, b, c, d in ((-0.12, 0, -0.12, D + 0.12), (W, W + 0.12, -0.12, D + 0.12), (-0.12, W + 0.12, -0.12, 0), (-0.12, W + 0.12, D, D + 0.12)):
            box(a, b, c, d, -0.2, 0.16, V, bev=0.04)
        # coperchio aperto, appoggiato indietro
        G = radice("Coperchio")
        pezzo(box(-0.12, W + 0.12, -0.3, 0, 0, 2.1, V, bev=0.12), G)
        pezzo(box(0, W, -0.02, 0.01, 0.1, 1.98, Fd), G)
        for a, b in ((0.2, 2.8), (2.8, 0.2)):
            pezzo(tubo([(a, 0.03, 0.3), (b, 0.03, 1.8)], 0.035, col("Cinghie", "#4a2814")), G)
        G.location = (0, -0.14, 0.1)
        G.rotation_euler = (math.radians(12), 0, 0)
        for x in range(1, W):
            box(x - 0.008, x + 0.008, 0, D, 0, 0.004, col("Cucitura", "#a8957a"))
        for y in range(1, D):
            box(0, W, y - 0.008, y + 0.008, 0, 0.004, col("Cucitura", "#a8957a"))
        ox, oy = occhio(-0.5, W + 0.4, -0.7, D + 0.4, 2.4)
    else:
        muro = {"s55": ("Parete panna", "#efe3c8"), "s54": ("Parete panna", "#efe3c8"), "s44": ("Parete verdina", "#b9c4ad"), "s43": ("Parete grigia", "#aeb3b3")}[nome]
        M = col(*muro, rough=0.9)
        sotto = col("Bordo muro", "#6f6a62", rough=0.9)
        # pavimento a caselle leggibili
        if nome in ("s55", "s54"):
            tinte = ["#c99a63", "#c08f58", "#d0a36d", "#b98852"]
            for i in range(W * 4):
                k = r.random()
                y = -k
                while y < D:
                    a, b = max(0, y), min(D, y + 1.0)
                    if b > a:
                        box(i / 4 + 0.004, (i + 1) / 4 - 0.004, a + 0.004, b - 0.004, -0.05, 0, col(f"Parquet {(i * 7 + int(y * 3)) % 4}", tinte[(i * 7 + int(y * 3)) % 4], rough=0.45, coat=0.15))
                    y += 1.0
        else:
            t = ("#d8d2c4", "#b9b3a6") if nome == "s44" else ("#a5a8a8", "#8f9393")
            for i in range(W):
                for j in range(D):
                    box(i + 0.012, i + 0.988, j + 0.012, j + 0.988, -0.05, 0, col(f"Mattonella {(i + j) % 2}", t[(i + j) % 2], rough=0.4, coat=0.2), bev=0.01)
        box(-0.16, W, -0.16, D, -0.3, -0.045, sotto)
        box(-0.16, 0, -0.16, D, -0.3, H, M)
        box(0, W, -0.16, 0, -0.3, H, M)
        box(-0.17, 0.0, -0.17, D, H, H + 0.03, sotto); box(0, W, -0.17, 0.0, H, H + 0.03, sotto)
        Z = col("Battiscopa", "#f3f1ea" if nome[1] == "5" else "#7c8076", rough=0.5)
        box(0, 0.03, 0, D, 0, 0.16, Z); box(0, W, 0, 0.03, 0, 0.16, Z)
        porta(W - 1)
        U = col("Umidità", "#8d8a6d", rough=1)
        if nome in ("s55", "s54"):
            finestra(D, D / 2)
            # quadretto del Duomo e chiazza di umido
            box(1.1, 2.1, 0.0, 0.04, 1.7, 2.5, col("Cornice", "#7a4a26"), bev=0.01)
            box(1.17, 2.03, 0.035, 0.045, 1.77, 2.43, col("Nebbia incorniciata", "#cdd3d6", rough=0.8))
            scr("NEBBIA", 1.6, 0.048, 1.9, 0.18, col("Didascalia", "#6b757b"), SU_Y, estrudi=0.001)
            for x, z, g in ((2.75, 2.85, 0.42), (3.1, 2.95, 0.3), (2.45, 2.98, 0.26)):
                sfera((x, -0.005, min(z, H - g * 0.6)), g, U, scala=(1.2, 0.02, 0.55))
            if nome == "s54":  # il cartongesso nuovo, tagliato davanti
                K = col("Cartongesso", "#e4e6e3", rough=0.95)
                box(-0.16, W, D, D + 0.14, -0.3, 0.3, K, bev=0.01)
                for k in range(5):
                    box(0.45 + k, 0.5 + k, D + 0.02, D + 0.12, 0.3, 0.42, col("Montante", "#9aa1a6", metal=0.7, rough=0.4))
        if nome == "s44":  # ex sgabuzzino: mensola coi detersivi e la finestra stampata su un A4
            box(0, 0.42, 0.3, 2.0, 2.2, 2.27, col("Mensola", "#8a6a45", rough=0.7))
            for k, c in enumerate(("#f0e13a", "#2f7fc1", "#e4572e", "#7fb069", "#ffffff", "#b3205a")):
                cil((0.2, 0.48 + k * 0.26, 2.27), 0.09, 0.36 + 0.08 * (k % 2), "z", col(f"Flacone {k}", c, rough=0.35))
            carta = col("Foglio A4", "#fbfbf7", rough=0.9)
            box(0.0, 0.012, 2.45, 3.55, 1.25, 2.15, carta)
            box(0.012, 0.014, 2.55, 3.45, 1.38, 2.05, col("Cielo stampato", "#5fb3e8", emis=0.15))
            box(0.014, 0.016, 2.55, 3.45, 1.38, 1.58, col("Mare stampato", "#1d6fa8"))
            sfera((0.012, 3.2, 1.88), 0.09, col("Sole stampato", "#ffd34d", emis=0.4), scala=(0.05, 1, 1))
            for y in (2.99,):
                box(0.016, 0.018, y - 0.015, y + 0.015, 1.36, 2.07, carta)
            box(0.016, 0.018, 2.53, 3.47, 1.7, 1.73, carta)
            for y in (2.45, 3.55):
                box(0.012, 0.02, y - 0.09, y + 0.09, 2.08, 2.16, col("Scotch", "#caa56a", rough=0.4))
            for z, g in ((0.5, 0.5), (0.85, 0.35)):
                sfera((1.4, -0.005, z), g, U, scala=(1.3, 0.02, 0.6))
        if nome == "s43":  # locale contatori
            for k in range(3):
                box(0, 0.22, 0.35 + k * 0.62, 0.85 + k * 0.62, 1.5, 2.2, col("Contatore", "#5f6a72", rough=0.4), bev=0.03)
                cil((0.22, 0.6 + k * 0.62, 1.95), 0.16, 0.03, "x", col("Quadrante", "#f6f6f2", rough=0.2, coat=0.8))
                box(0.25, 0.26, 0.59 + k * 0.62, 0.61 + k * 0.62, 1.95, 2.08, col("Penna rossa", "#d11f2c"))
                tubo([(0.1, 0.6 + k * 0.62, 1.5), (0.1, 0.6 + k * 0.62, 0.7), (0.1, 2.9, 0.7)], 0.05, col("Tubo gas", "#e0b030", rough=0.4))
            tubo([(0.3, 0.12, 2.75), (2.7, 0.12, 2.75)], 0.09, col("Tubo fumi", "#dfe3e6", metal=0.4, rough=0.3), lati=18)
            scr("LOCALE", 1.45, 0.01, 2.25, 0.36, col("Vernice", "#d11f2c", rough=0.9), SU_Y, estrudi=0.002)
            scr("CONTATORI", 1.45, 0.01, 1.88, 0.36, col("Vernice", "#d11f2c", rough=0.9), SU_Y, estrudi=0.002)
        ox, oy = occhio(-0.3, W + 0.2, -0.3, D + 0.3, H + 0.1)
    P.rendi("r_" + nome)
    FUORI["r_" + nome] = [round(ox, 2), round(oy, 2), W, D]


# ------------------------------------------------------------------ volti

def proprietario():
    """Il signor Ernesto: riporto, baffo, cardigan con dentro la ricevuta che non farà."""
    R = F.corpo("Ernesto", "#6b4a2b", pelle="#f0b79a", largo=0.24)
    G = col("Capelli Ernesto", "#8d8577", rough=0.8)
    for s in (-1, 1):
        pezzo(sfera((-0.04, s * 0.19, F.TZ), 0.1, G, scala=(1.2, 0.6, 1)), R)
    for k in range(5):
        pezzo(tubo([(-0.06 + k * 0.035, -0.18, F.TZ + 0.12), (-0.04 + k * 0.035, 0, F.TZ + 0.232 - k * 0.006), (-0.06 + k * 0.035, 0.18, F.TZ + 0.12)], 0.011, G), R)
    F.occhi(R, palpebra=0.55, ciglia=-14, colore_ciglia="#6b6355")
    F.naso(R, 0.26, "#e08a72")
    pezzo(sfera((F.R0 * 0.95, 0, F.TZ - 0.075), 0.05, G, scala=(0.5, 1.9, 0.5)), R)
    F.bocca(R, "sorriso", z=-0.55, largo=0.38)
    F.cravatta(R, "#1f6f54")
    pezzo(tubo([(0.1, 0.17 * math.cos(a), 0.56 - 0.13 * math.sin(a)) for a in [k * math.pi / 12 for k in range(13)]], 0.012, col("Oro", "#e8b733", rough=0.2, metal=1.0)), R)
    return R


def mamma():
    R = F.corpo("Mamma", "#c9502f", pelle="#dca37c", largo=0.22)
    m = F.calotta(R, "mamma", "#3a2a24", scala=(1.05, 1.15, 1.05))
    for x, y, z, g in ((0.05, 0.12, 0.17, 0.1), (0.05, -0.12, 0.17, 0.1), (0, 0, 0.23, 0.13), (-0.05, 0.2, 0.02, 0.12), (-0.05, -0.2, 0.02, 0.12), (-0.05, 0.2, -0.1, 0.09), (-0.05, -0.2, -0.1, 0.09)):
        pezzo(sfera((x, y, F.TZ + z), g, m, seg=20), R)
    F.occhi(R, ciglia=20, colore_ciglia="#3a2a24")
    F.naso(R, 0.17, "#c98a62")
    F.bocca(R, "triste", colore="#a3203a")
    pezzo(box(0.11, 0.14, -0.14, 0.14, 0.28, 0.6, col("Grembiule", "#fbf6e8", rough=0.95), bev=0.02), R)
    return R


def gennaro_volto():
    R = F.corpo("Gennaro v", "#6d8f5a", pelle="#dca37c")
    m = F.calotta(R, "gennaro", "#17110d")
    for x, y, z, g in ((0.1, 0.1, -0.14, 0.1), (0.1, -0.1, -0.14, 0.1), (0.12, 0, -0.17, 0.1), (0.05, 0.08, 0.2, 0.09), (0.05, -0.08, 0.2, 0.09)):
        pezzo(sfera((x, y, F.TZ + z), g, m), R)
    F.occhi(R, palpebra=0.6, ciglia=10, colore_ciglia="#17110d")
    F.naso(R, 0.22, "#c98a62")
    F.bocca(R, "sorriso", z=-0.42)
    return R


def fai_volti():
    chi = [lambda: F.supplente(0), lambda: F.supplente(1), lambda: F.supplente(2), proprietario, mamma, gennaro_volto, F.preside, None, "franco"]
    for i, f in enumerate(chi):
        F.nuovo()
        sc = P.studio(1.0, 1.0, 0.86, 384, 384, elev=3.0)
        sc.cycles.samples = 24 if BOZZA else 96
        if f == "franco":
            G = radice("Franco")
            prima = set(bpy.data.objects)
            franco()
            for o in set(bpy.data.objects) - prima:
                o.parent = G
            G.scale = (0.78,) * 3
            G.rotation_euler = (0, 0, math.radians(180 - 14))
            G.location = (0.44, 0.45, 0.4)
        else:
            R = f() if f else F.prof()
            if f is None:
                F.tazzina(R)
            R.rotation_euler = (0, 0, F.FR + math.radians([16, -10, 0, 14, -14, 12, 10, 14, 0][i]))
            R.scale = (0.96,) * 3
        for o in bpy.data.objects:
            if o.get("via"):
                o.hide_render = True
        P.rendi(f"volto_{i}")


# ------------------------------------------------------------------ finali

def tieni(x, y, z, fn, scala=1.0, giro=0):
    """Mette un oggetto del gioco in una scena prospettica (muso verso la camera, che sta a -y)."""
    G = radice("T")
    prima = set(bpy.data.objects)
    fn()
    for o in set(bpy.data.objects) - prima:
        if o.parent is None:
            o.parent = G
    G.scale = (scala,) * 3
    G.rotation_euler = (0, 0, math.radians(180 + giro))
    G.location = (x, y, z)
    return G


def in_carne(R, x, y, z=0, giro=0, scala=1.15):
    PT, SC = col("Pantaloni", "#39404f", rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
    for s in (-1, 1):
        P.gamba(R, s, 0.34, 0.31, PT, SC)
        b = P.braccio(R, s, (0, s * (R["largo"] + 0.02), 0.6), 0.25, col(f"Abito {R.name}", R["abito"]))
        b.rotation_euler = (math.radians(7 * s), 0, 0)
    F.metti(R, x, y, z, giro=giro)
    R.scale = (scala,) * 3
    return R


def f_punti():
    """Dodici punti: ritorno a casa ad agosto, il Prof di ruolo è già in spiaggia. Da sempre."""
    F.terrazza()
    p = F.prof(); F.tazzina(p)
    F.metti(p, 0.42, 0.18, giro=-14); p.scale = (0.95,) * 3
    s = F.supplente(1)
    F.metti(s, -0.5, 0.2, -0.05, giro=20); s.scale = (0.9,) * 3
    F.camera((0, -3.5, 1.42), (0, -0.1, 0.72), 62)
    S.scritta("12", 0.0, -0.45, 0.47, 0.44, col("Dodici", "#15356e", rough=0.3, coat=0.5), estrudi=0.035)


def f_franco():
    F.cielo("#26323f", "#4b5a69", 0.35)
    box(-6, 6, 1.6, 1.8, -1, 5, col("Parete sera", "#6f7f86", rough=0.95))
    box(-6, 6, -4, 2, -0.02, 0, col("Pavimento sera", "#7a5a3c", rough=0.7))
    box(-0.95, 0.95, -0.75, 0.05, 0.62, 0.68, col("Tavolo", "#a9794a", rough=0.5), bev=0.01)
    for x in (-0.85, 0.85):
        box(x - 0.04, x + 0.04, -0.7, -0.62, 0, 0.62, col("Tavolo", "#a9794a"))
    R = F.supplente(0); F.metti(R, -0.55, 0.32, 0.22, giro=38); R.scale = (1.15,) * 3
    tieni(1.02, 0.78, 0.55, lambda: franco(True), 0.86, 22)
    cil((0.0, -0.35, 0.68), 0.16, 0.13, "z", col("Panettone", "#a5622c", rough=0.8), r2=0.17)
    sfera((0, -0.35, 0.81), 0.175, col("Panettone sopra", "#c98544", rough=0.8), scala=(1, 1, 0.5))
    cil((0, -0.35, 0.88), 0.013, 0.13, "z", col("Candela", "#fff6e6"))
    sfera((0, -0.35, 1.04), 0.022, col("Fiamma", "#ffb347", emis=40), scala=(1, 1, 1.8))
    S.luce_punto((0, -0.5, 1.15), 14, "#ffb060", 0.08)
    S.luce_area((-2.2, -2.4, 2.6), 1.5, 1.5, 55, "#ffd9a8", rot=(math.radians(48), 0, math.radians(-42)))
    S.luce_area((2.4, -1.8, 2.2), 1, 1, 30, "#8fb4ff", rot=(math.radians(50), 0, math.radians(50)))
    F.camera((0, -4.2, 1.75), (0.03, 0, 1.0), 62)


def pioggia(n=260, seme=5, y0=-2.2, y1=1.6):
    g, r = col("Pioggia", "#dfe9f2", rough=0.2, emis=0.25), random.Random(seme)
    for _ in range(n):
        x, y, z, l = r.uniform(-3, 3), r.uniform(y0, y1), r.uniform(0, 3.4), r.uniform(0.1, 0.26)
        tubo([(x, y, z), (x + l * 0.22, y, z + l)], 0.0035, g, lati=4)


def strada():
    F.cielo("#55636f", "#8d9aa3", 0.7)
    box(-12, 12, -5, 1.2, -0.05, 0, col("Asfalto bagnato", "#3a434b", rough=0.12, coat=0.6))
    box(-12, 12, 1.2, 1.5, 0, 0.1, col("Cordolo", "#8c939a", rough=0.8))
    for k in range(6):
        x = -4.6 + k * 1.8
        box(x, x + 1.6, 4, 5, 0, 2.6 + (k * 7 % 3) * 0.7, col("Palazzo nebbia", "#7b8893", rough=1))
        for i in range(3):
            for j in range(4):
                if (k + i * 2 + j) % 5 == 0:
                    box(x + 0.25 + i * 0.45, x + 0.45 + i * 0.45, 3.97, 4, 0.5 + j * 0.55, 0.8 + j * 0.55, col("Finestra accesa", "#ffd68a", emis=2.5))
    S.sole(50, -30, 1.4, "#dfe8f0", angolo=30)


def f_mamma():
    """Conto a zero: seduto sullo scatolone vuoto, sotto la pioggia, al telefono con la mamma."""
    strada(); pioggia()
    box(-0.42, 0.42, -0.2, 0.45, 0, 0.44, col("Cartone", "#c08a4e", rough=0.95), bev=0.02)
    S.scritta("VUOTO", 0, -0.205, 0.22, 0.17, col("Pennarello", "#1b1b1b"), estrudi=0.002)
    R = F.supplente(2)
    F.metti(R, 0, 0.12, 0.13, giro=8); R.scale = (1.15,) * 3
    PT, SC = col("Pantaloni", "#39404f", rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
    for x in (-0.12, 0.12):
        tubo([(x, 0.05, 0.5), (x, -0.3, 0.5), (x, -0.33, 0.08)], 0.08, PT, lati=14)
        box(x - 0.08, x + 0.08, -0.5, -0.27, 0, 0.1, SC, bev=0.04)
    A_, K = col("Abito Supplente", "#4f86b8", rough=0.75), col("Pelle #f1c4a0", "#f1c4a0", rough=0.55)
    tubo([(0.24, 0.1, 0.8), (0.42, -0.02, 0.86), (0.33, -0.06, 1.1)], 0.06, A_); sfera((0.33, -0.07, 1.14), 0.07, K)
    box(0.28, 0.34, -0.12, -0.08, 1.06, 1.34, col("Telefono", "#14181c", rough=0.2), bev=0.01)
    F.camera((0.5, -4.6, 1.7), (0.02, 0, 0.75), 62)
    S.luce_area((-2, -3, 3), 2, 2, 90, "#dfe8ff", rot=(math.radians(45), 0, math.radians(-30)))


def f_tetris():
    """Ci hai fatto stare tutto: il proprietario fotografa e rilancia l'annuncio."""
    F.cielo("#c9d3dc", "#eef1f2", 0.7)
    box(-8, 8, 1.5, 1.7, -1, 6, col("Parete annuncio", "#ff6a2a", rough=0.9))
    box(-8, 8, -5, 1.6, -0.02, 0, col("Pavimento annuncio", "#c99a63", rough=0.6))
    S.sole(50, -35, 3.2, "#fff0da", angolo=8)
    E_ = in_carne(proprietario(), -0.85, -0.25, 0, giro=20, scala=1.25)
    tieni(1.65, 1.2, 0, armadio, 0.5, 0); tieni(1.62, 1.12, 1.3, valigia, 0.5, 6)
    tieni(1.75, 0.55, 0, letto, 0.5, 0); tieni(1.5, 0.45, 0.36, pacco, 0.42, 10)
    tieni(0.72, 0.2, 0.36, compiti, 0.42, 0); tieni(1.5, 0.42, 0.86, franco, 0.42, 20)
    tieni(1.75, 0.42, 0.9, basilico, 0.36, 0); tieni(1.1, -0.42, 0, sedia, 0.5, 14)
    S.scritta("AFFITTASI", 0.4, 1.49, 2.2, 0.42, col("Nero cartello", "#14181c"), estrudi=0.005)
    F.camera((0.4, -6.0, 1.8), (0.4, 0, 1.1), 62)


def f_treno():
    F.sc_fine_treno()
    for o in list(bpy.data.objects):
        if o.type == "FONT":
            o.data.body = "DOMODOSSOLA"
            o.data.size = 0.17
        elif o.type == "LIGHT" and o.data.type == "SUN":
            o.data.energy, o.data.color, o.data.angle = 1.2, (0.85, 0.92, 1.0), 0.5
    F.cielo("#56626d", "#9ba7b0", 0.75)
    pioggia(300, 8, -3.5, 1.0)


FINALI = {"punti": f_punti, "franco": f_franco, "mamma": f_mamma, "tetris": f_tetris, "treno": f_treno}


def fai_finale(n):
    F.nuovo()
    FINALI[n]()
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 900, 720
    for o in bpy.data.objects:
        if o.get("via"):
            o.hide_render = True
    P.rendi("fine_" + n)


# ------------------------------------------------------------------ da dove parti e dove ti mandano

def riso(punta):
    """Arancino (a punta, Catania) o arancina (tonda, Palermo). La forma non è un'opinione: ne sono due."""
    F.cielo("#dfe4e8", "#fff1dc", 0.5)
    box(-0.8, 0.8, -0.75, 0.75, 0, 0.012, col("Carta pane", "#f0dfc0", rough=1)).rotation_euler = (0, 0, 0.35)
    cr = col("Panatura", "#b07a34", rough=0.62, coat=0.2)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=100, radius=0.52, location=(0, 0, 0.5))
    o = bpy.context.object
    if punta:
        for v in o.data.vertices:
            h = (v.co.z + 0.52) / 1.04
            k = (1 - h ** 1.7) ** 0.75 if h < 1 else 0
            q = math.hypot(v.co.x, v.co.y) or 1
            r = 0.52 * k * min(1, (h / 0.1) ** 0.5)
            v.co.x, v.co.y, v.co.z = v.co.x / q * r, v.co.y / q * r, h * 1.24 - 0.5
    for i, (g, f) in enumerate(((0.035, 0.05), (0.03, 0.16))):
        tx = bpy.data.textures.new(f"Briciole {i}", "CLOUDS"); tx.noise_scale = g if i == 0 else 0.2
        m = o.modifiers.new(f"B{i}", "DISPLACE"); m.texture = tx; m.strength = 0.085 if i == 0 else 0.05; m.mid_level = 0.5
    o.data.materials.append(cr)
    for p in o.data.polygons:
        p.use_smooth = True
    S.sole(48, -38, 3.4, "#fff0da", angolo=10)
    S.luce_area((1.8, -2, 1.6), 1.4, 1.4, 45, "#ffe0b8", rot=(math.radians(60), 0, math.radians(42)))
    F.camera((0, -3.2, 1.75), (0, 0, 0.48), 58, px=(520, 520)).render.film_transparent = True


def casa(x, y, l, p, h, muro, tetto=None, acc=0, nome=""):
    box(x, x + l, y, y + p, 0, h, col("Muro " + muro, muro, rough=0.95))
    k = 0
    for j in range(int(h / 0.34)):
        for i in range(max(1, int(l / 0.26))):
            k += 1
            on = acc and (k * 7 + int(x * 10)) % acc == 0
            a = x + 0.09 + i * 0.26
            if a + 0.12 < x + l:
                box(a, a + 0.12, y - 0.01, y, 0.16 + j * 0.34, 0.36 + j * 0.34, col("Fin accesa" if on else "Fin spenta", "#ffd68a" if on else "#4a5866", emis=2.4 if on else 0, rough=0.2))
    if tetto:
        t = cil((x + l / 2, y + p / 2, h), max(l, p) * 0.78, 0.42, "z", col("Tetto " + tetto, tetto, rough=0.9), lati=4, r2=0.02, liscio=False)
        t.rotation_euler = (0, 0, math.radians(45))


def sede(n):
    if n == "milano":
        F.cielo("#6f7f8b", "#b9c0c2", 0.8)
        box(-9, 9, -5, 9, -0.03, 0, col("Asfalto bagnato", "#3a434b", rough=0.15, coat=0.5))
        for i, (x, y, l, h, c) in enumerate(((-2.6, 1.6, 1.0, 2.6, "#8c98a0"), (-1.5, 2.2, 0.8, 3.7, "#a7b0b5"), (-0.6, 1.8, 0.9, 2.2, "#c9b48c"), (0.4, 2.4, 0.7, 4.2, "#7c8a94"), (1.2, 1.7, 1.1, 2.7, "#b8a088"), (2.3, 2.0, 1.0, 3.3, "#93a0a8"))):
            casa(x, y, l, 0.9, h, c, acc=3)
        T = col("Tram", "#e9a51f", rough=0.3, coat=0.6)
        box(-1.25, 0.95, 0.15, 0.7, 0.14, 0.98, T, bev=0.08); box(-1.15, 0.85, 0.2, 0.65, 0.96, 1.06, col("Tetto tram", "#efe9da", rough=0.5), bev=0.04)
        for k in range(6):
            box(-1.12 + k * 0.34, -0.85 + k * 0.34, 0.13, 0.15, 0.5, 0.84, col("Vetro tram", "#ffe2a0", emis=0.8, rough=0.1))
        box(-1.26, 0.96, 0.14, 0.7, 0.3, 0.38, col("Tetto tram", "#efe9da", rough=0.5))
        for x in (-0.82, 0.2):
            box(x, x + 0.3, 0.135, 0.15, 0.2, 0.88, col("Porta tram", "#4a2f1a", rough=0.4)); box(x + 0.03, x + 0.27, 0.125, 0.14, 0.45, 0.84, col("Vetro tram", "#ffe2a0", emis=0.8, rough=0.1))
        box(-0.42, 0.12, 0.12, 0.2, 0.98, 1.14, col("Nero", "#111111")); S.scritta("14 PIENO", -0.15, 0.115, 1.06, 0.12, col("Led tram", "#ffb02e", emis=3), estrudi=0.001)
        for y in (0.2, 0.62):
            box(-9, 9, y, y + 0.03, 0, 0.012, col("Rotaia", "#c0c6ca", metal=0.9, rough=0.2))
        tubo([(-9, 0.42, 1.5), (9, 0.42, 1.5)], 0.008, col("Nero", "#111111"))
        tubo([(-0.2, 0.42, 1.05), (0.05, 0.42, 1.28), (-0.15, 0.42, 1.5)], 0.015, col("Nero", "#111111"))
        S.sole(50, -30, 1.7, "#e6eef4", angolo=30); pioggia(150, 3, -1.6, 1.4)
        F.camera((0.3, -5.2, 1.5), (0.0, 0.6, 1.05), 50, px=(720, 480))
    elif n == "pianura":
        F.cielo("#aeb8bd", "#d5dadb", 1.0)
        box(-14, 14, -5, 14, -0.03, 0, col("Campo", "#6f7a5c", rough=1))
        box(-14, 14, -0.3, 0.5, -0.02, 0.005, col("Asfalto bagnato", "#3a434b", rough=0.2, coat=0.4))
        casa(1.9, 4.2, 0.55, 0.55, 2.0, "#9c8f82"); cil((2.17, 4.47, 2.0), 0.42, 0.75, "z", col("Tetto camp", "#7a5a4c", rough=0.9), lati=4, r2=0.02, liscio=False)
        casa(0.6, 4.4, 1.1, 0.8, 0.8, "#a89c8c", "#7f6458"); casa(2.7, 4.8, 1.0, 0.8, 0.7, "#a29a90", "#7f6458")
        for k in range(7):
            cil((-3.6 + k * 0.62, 3.2 + (k % 2) * 0.4, 0), 0.13, 1.7, "z", col("Pioppo", "#7f8a78", rough=1), r2=0.05)
        cil((-0.75, 0.75, 0), 0.03, 1.5, "z", col("Palo", "#7c868d", metal=0.6, rough=0.4))
        box(-1.0, -0.5, 0.72, 0.76, 1.1, 1.62, col("Cartello bus", "#f2b21c", rough=0.4), bev=0.02)
        S.scritta("BUS", -0.75, 0.715, 1.4, 0.2, col("Nero cartello", "#14181c"), estrudi=0.002)
        S.scritta("FORSE", -0.75, 0.715, 1.2, 0.11, col("Nero cartello", "#14181c"), estrudi=0.002)
        in_carne(F.supplente(1), 0.1, 0.65, 0, giro=-16, scala=1.0)
        tieni(0.95, 1.0, 0, valigia, 0.36, 8)
        S.sole(50, -30, 0.9, "#eef2f4", angolo=60)
        F.camera((0.2, -4.4, 1.25), (0.15, 0.6, 0.85), 50, px=(720, 480))
        for i in range(5):  # la nebbia: veli bianchi, più fitti in fondo
            v = box(-20, 20, 1.6 + i * 0.75, 1.61 + i * 0.75, -0.02, 9, S.col(f"Velo {i}", "#d3d9da", emis=0.55, rough=1))
            m = v.active_material; b = next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"); b.inputs["Alpha"].default_value = 0.13
    else:
        F.cielo("#8fa3b8", "#dfe7ee", 0.9)
        N = col("Neve", "#f4f8fc", rough=0.85)
        box(-14, 14, -5, 14, -0.1, 0, N)
        for x, y, r, h in ((-3.4, 8, 3.0, 4.2), (0.3, 9.5, 3.4, 5.6), (3.8, 8.4, 2.9, 4.0)):
            cil((x, y, 0), r, h, "z", col("Roccia", "#76828f", rough=1), lati=7, r2=0.03, liscio=False)
            cil((x, y, h * 0.55), r * 0.47, h * 0.47, "z", N, lati=7, r2=0.02, liscio=False)
        casa(-0.95, 1.5, 1.9, 0.9, 0.95, "#c98f5a", acc=2)
        for s in (-1, 1):  # il tetto della scuola, carico
            t = box(-1.25, 1.25, -0.06, 0.06, -0.42, 0.42, N, bev=0.05); t.location = (0, 1.95 + s * 0.3, 1.2); t.rotation_euler = (math.radians(s * 52), 0, 0)
        box(-0.62, 0.62, 1.12, 1.16, 1.0, 1.28, col("Insegna", "#f2b21c", rough=0.5), bev=0.01)
        S.scritta("SCUOLA", 0, 1.115, 1.14, 0.2, col("Nero cartello", "#14181c"), estrudi=0.003)
        for x, y, s in ((-2.0, 1.9, 1.0), (-2.6, 1.3, 0.8), (1.9, 2.2, 1.1), (2.5, 1.5, 0.85), (1.6, 3.4, 1.0)):
            for z, r, h in ((0.15, 0.42, 0.6), (0.5, 0.33, 0.55), (0.85, 0.22, 0.5)):
                cil((x, y, z * s), r * s, h * s, "z", col("Abete", "#3f6b55", rough=1), lati=9, r2=0.03, liscio=False)
                cil((x, y, (z + h * 0.45) * s), r * 0.6 * s, h * 0.55 * s, "z", N, lati=9, r2=0.02, liscio=False)
        R = F.supplente(2); F.metti(R, 0.62, 0.2, -0.42, giro=-14)  # sepolto fino alla cravatta
        sfera((0.62, 0.2, -0.05), 0.42, N, scala=(1.3, 1.1, 0.7))
        tieni(-0.45, 0.25, -0.06, valigia, 0.4, -12)
        g, r = col("Fiocco", "#ffffff", emis=0.6), random.Random(9)
        for _ in range(170):
            sfera((r.uniform(-2.6, 2.6), r.uniform(-1.8, 2.4), r.uniform(0, 2.8)), r.uniform(0.010, 0.022), g, seg=6)
        S.sole(42, -36, 2.2, "#eef4ff", angolo=14)
        F.camera((0.1, -4.6, 1.35), (0.05, 0.6, 0.95), 50, px=(720, 480))


def fai_sede(n):
    F.nuovo()
    if n.startswith("riso"):
        riso(n == "riso_punta")
    else:
        sede(n)
    P.rendi("sede_" + n)


os.makedirs(OUT, exist_ok=True)
for n in ("riso_punta", "riso_tonda", "milano", "pianura", "monte"):
    if FAI & {"tutto", "sedi", n}:
        fai_sede(n)
for n in OGGETTI:
    if FAI & {"tutto", "oggetti", n}:
        fai_oggetto(n)
for n in ("s55", "s54", "s44", "s43", "trolley"):
    if FAI & {"tutto", "stanze", n}:
        fai_stanza(n)
if FAI & {"tutto", "volti"}:
    fai_volti()
for n in FINALI:
    if FAI & {"tutto", "finali", "fine_" + n}:
        fai_finale(n)
for k, v in FUORI.items():  # un file per sagoma: così più Blender possono lavorare insieme
    json.dump(v, open(os.path.join(OUT, k + ".json"), "w"))
print("FATTO", len(FUORI))
