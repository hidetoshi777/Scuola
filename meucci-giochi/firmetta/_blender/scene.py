"""
Personaggi e scene di «La Firmetta», resi in Blender Cycles (stesse teste di Meucci Slug e Di ruolo).

    blender -b --python-exit-code 1 -P scene.py -- --out <cartella> [--solo ritratti|scene|mano|<nome scena>] [--bozza]
poi: python impacchetta.py <cartella>
"""
import bpy, math, os, sys
from mathutils import Matrix, Vector

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, "..", "..", "meucci-slug", "_blender"))
import personaggi as P  # noqa: E402

S = P.S
col, box, cil, sfera, tubo, pezzo, radice = P.col, P.box, P.cil, P.sfera, P.tubo, P.pezzo, P.radice
argv = sys.argv[sys.argv.index("--") + 1:]
SOLO = argv[argv.index("--solo") + 1] if "--solo" in argv else "tutto"
BOZZA = "--bozza" in argv
TZ, R0 = 0.92, 0.22
FR = math.radians(-90)  # muso verso la camera


# ------------------------------------------------------------------ teste

def corpo(n, abito, pelle="#f1c4a0", largo=0.21):
    R = radice(n)
    A = col(f"Abito {n}", abito, rough=0.75)
    K = col(f"Pelle {pelle}", pelle, rough=0.55)
    pezzo(box(-0.13, 0.13, -largo, largo, 0.28, 0.68, A, bev=0.07), R)
    for s in (-1, 1):
        pezzo(sfera((0, s * (largo - 0.01), 0.58), 0.085, A), R)
        pezzo(sfera((0, s * R0 * 0.98, TZ), 0.045, K, scala=(0.7, 0.6, 1)), R)
    pezzo(cil((0, 0, 0.64), 0.06, 0.1, "z", K), R)
    pezzo(sfera((0, 0, TZ), R0, K, seg=40), R)
    R["abito"], R["pelle"], R["largo"] = abito, pelle, largo
    return R


def occhi(R, palpebra=0.0, ciglia=0.0, sguardo=0.0, colore_ciglia="#2a1a12", alto=0.46):
    """palpebra 0-1 abbassa le palpebre; ciglia in gradi: positivo = triste, negativo = arrabbiato."""
    B, N = col("Occhio", "#ffffff", rough=0.2), col("Pupilla", "#111111", rough=0.2)
    K = col(f"Palpebra {R['pelle']}", R["pelle"], rough=0.6)
    r = R0
    for s in (-1, 1):
        pezzo(sfera((r * 0.83, s * r * 0.36, TZ + r * 0.12), r * 0.25, B, scala=(0.55, 1, 1.15)), R)
        pezzo(sfera((r * 0.97, s * r * 0.34 + sguardo * r * 0.1, TZ + r * 0.1), r * 0.11, N), R)
        if palpebra:
            pezzo(sfera((r * 0.845, s * r * 0.36, TZ + r * (0.42 - 0.24 * palpebra)), r * 0.27, K, scala=(0.62, 1.02, 0.62)), R)
        c = box(-r * 0.07, r * 0.07, -r * 0.21, r * 0.21, -r * 0.04, r * 0.04, col(f"Ciglio {colore_ciglia}", colore_ciglia))
        pezzo(c, R, (r * 0.88, s * r * 0.36, TZ + r * alto))
        c.rotation_euler = (-s * math.radians(ciglia), 0, 0)


def naso(R, g=0.17, hexa="#e8a888"):
    pezzo(sfera((R0, 0, TZ - R0 * 0.12), R0 * g, col(f"Naso {hexa}", hexa, rough=0.5)), R)


def bocca(R, tipo="dritta", z=-0.5, colore="#5a1a1a", largo=0.3):
    r, C = R0, col(f"Bocca {colore}", colore, rough=0.4)
    def su_pelle(y, zz, fuori=1.0):
        q = max(0.0, 1 - y * y - zz * zz)
        return (r * math.sqrt(q) * fuori, r * y, TZ + r * zz)
    if tipo in ("sorriso", "triste"):
        v = 1 if tipo == "sorriso" else -1
        pezzo(tubo([su_pelle(largo * t, z + v * 0.13 * (t * t - 0.4), 1.0) for t in [k / 6 - 1 for k in range(13)]], r * 0.045, C), R)
    elif tipo == "risata":
        pezzo(sfera(su_pelle(0, z, 0.95), r * 0.26, C, scala=(0.45, 1.25, 0.7)), R)
        pezzo(sfera(su_pelle(0, z + 0.1, 1.02), r * 0.2, col("Denti", "#ffffff"), scala=(0.35, 1.35, 0.35)), R)
    elif tipo == "urlo":
        pezzo(sfera(su_pelle(0, z, 0.95), r * 0.25, C, scala=(0.45, 0.95, 1.0)), R)
        pezzo(sfera(su_pelle(0, z + 0.13, 0.985), r * 0.15, col("Denti", "#ffffff"), scala=(0.35, 1.05, 0.3)), R)
    elif tipo == "labbra":
        pezzo(sfera(su_pelle(0, z + 0.04, 0.98), r * 0.15, C, scala=(0.5, 1.25, 0.42)), R)
        pezzo(sfera(su_pelle(0, z - 0.05, 0.98), r * 0.13, C, scala=(0.55, 1.1, 0.5)), R)
    else:
        pezzo(tubo([su_pelle(largo * 0.8 * t, z) for t in [k / 4 - 1 for k in range(9)]], r * 0.04, C), R)


def occhiali(R, tondi=True, scuri=False, hexa="#1a1a1a", g=0.3):
    r, M = R0, col(f"Montatura {hexa}", hexa, metal=0.4, rough=0.3)
    for s in (-1, 1):
        cy, cz, x = s * r * 0.37, TZ + r * 0.12, r * 1.0
        if scuri:
            pezzo(sfera((x - 0.01, cy, cz), r * 0.31, col("Lente scura", "#0b0d14", rough=0.08, coat=1.0), scala=(0.3, 1.1, 0.85)), R)
        else:
            pezzo(tubo([(x, cy + r * g * math.cos(a), cz + r * g * math.sin(a)) for a in [k * math.pi / 12 for k in range(25)]], 0.011, M), R)
        pezzo(tubo([(x - 0.01, s * r * 0.67, cz), (r * 0.3, s * r * 1.02, cz)], 0.009, M), R)
    pezzo(tubo([(r * 1.02, -r * 0.08, TZ + r * 0.15), (r * 1.02, r * 0.08, TZ + r * 0.15)], 0.011, M), R)


def calotta(R, nome, hexa, dx=-0.055, dz=0.05, scala=(1, 1.06, 1)):
    m = col(f"Capelli {nome}", hexa, rough=0.75)
    pezzo(sfera((dx, 0, TZ + dz), R0, m, seg=40, scala=scala), R)
    return m


def cravatta(R, hexa, storta=0):
    pezzo(box(0.12, 0.137, -0.07, 0.07, 0.5, 0.67, col("Camicia", "#f4f4f0"), bev=0.004), R)
    pezzo(sfera((0.145, 0, 0.645), 0.026, col(f"Cravatta {hexa}", hexa, rough=0.4)), R)
    c = box(-0.01, 0.01, -0.026, 0.026, -0.24, 0, col(f"Cravatta {hexa}", hexa, rough=0.4))
    pezzo(c, R, (0.147, 0, 0.64))
    c.rotation_euler = (math.radians(storta), 0, 0)


def borse(R):
    for s in (-1, 1):
        pezzo(sfera((R0 * 0.88, s * R0 * 0.37, TZ - R0 * 0.2), R0 * 0.18, col("Occhiaie", "#b17c80", rough=0.6), scala=(0.4, 1, 0.35)), R)


def braccia_posate(R):
    """Braccia avanti sul tavolo, forchetta e coltello dritti: si mangia."""
    A = col(f"Abito {R.name}", R["abito"], rough=0.75)
    K = col(f"Pelle {R['pelle']}", R["pelle"], rough=0.55)
    F = col("Posate", "#d6dbe2", rough=0.2, metal=1.0)
    l = R["largo"]
    for s in (-1, 1):
        pezzo(tubo([(0.02, s * (l + 0.0), 0.57), (0.16, s * (l + 0.13), 0.42), (0.3, s * (l + 0.12), 0.39)], 0.05, A), R)
        pezzo(sfera((0.33, s * (l + 0.12), 0.4), 0.062, K), R)
        y = s * (l + 0.12)
        pezzo(cil((0.35, y, 0.36), 0.011, 0.26, "z", F), R)
        if s > 0:
            pezzo(box(0.343, 0.357, y - 0.034, y + 0.034, 0.61, 0.635, F, bev=0.004), R)
            for k in (-1, 0, 1):
                pezzo(cil((0.35, y + k * 0.027, 0.625), 0.007, 0.1, "z", F), R)
        else:
            pezzo(box(0.345, 0.355, y - 0.02, y + 0.024, 0.58, 0.78, F, bev=0.009), R)


# ------------------------------------------------------------------ i personaggi

def supplente(stato=0, nome="Supplente"):
    R = corpo(nome, "#4f86b8")
    m = calotta(R, "supplente", "#5a3419")
    ciuffi = [(0.09, 0.05, 0.2, 0.08), (0.05, -0.08, 0.21, 0.07), (0.0, 0.02, 0.24, 0.08)]
    if stato:
        ciuffi += [(-0.05, 0.16, 0.2, 0.06), (0.0, -0.17, 0.17, 0.06), (-0.04, -0.05, 0.29, 0.06), (0.03, 0.1, 0.26, 0.05)]
    for x, y, z, g in ciuffi:
        pezzo(sfera((x, y, TZ + z), g, m, seg=16, scala=(1, 1, 0.7 if not stato else 1.2)), R)
    occhi(R, palpebra=[0, 0.75, 0][stato], ciglia=[4, 14, 26][stato], colore_ciglia="#3a2010")
    naso(R)
    bocca(R, ["sorriso", "dritta", "urlo"][stato])
    cravatta(R, "#e0a030", storta=[0, 10, 24][stato])
    if stato:
        borse(R)
    if stato == 2:
        for y, z in ((-0.13, 0.15), (0.15, 0.1), (0.05, 0.2)):
            pezzo(sfera((0.185, y, TZ + z), 0.022, col("Sudore", "#7dd3fc", rough=0.05), scala=(0.7, 0.7, 1.5)), R)
    return R


def zerbino():
    R = radice("Zerbino")
    C, B = col("Cocco", "#a87437", rough=1.0), col("Bordo zerbino", "#5d3a1a", rough=1.0)
    pezzo(box(-0.03, 0.0, -0.33, 0.33, 0.5, 1.2, B, bev=0.02), R)
    pezzo(box(-0.02, 0.012, -0.295, 0.295, 0.535, 1.165, C, bev=0.01), R)
    for k in range(17):
        for z in (0.475, 1.225):
            pezzo(box(-0.02, 0.0, -0.32 + k * 0.04 - 0.008, -0.32 + k * 0.04 + 0.008, z - 0.03, z + 0.03, C), R)
    T = corpo("Faccia zerbino", "#a87437", pelle="#e2ad84")
    for o in list(T.children)[:1] + [o for o in T.children if o.name.startswith("cil")]:
        o.hide_render = True
        o["via"] = 1
    for o in T.children[1:]:
        if abs(o.location.x) < 1e-6 and o.dimensions.z and o.dimensions.z < 0.18:
            o.hide_render = True
            o["via"] = 1
    m = calotta(T, "supplente", "#5a3419", scala=(0.8, 1.06, 1))
    pezzo(sfera((0.05, 0.05, TZ + 0.21), 0.07, m), T)
    occhi(T, palpebra=0.5, ciglia=24, colore_ciglia="#3a2010")
    naso(T)
    bocca(T, "triste")
    borse(T)
    T.parent = R
    T.scale = (0.32, 1, 1)
    T.location = (0.0, 0, 0.0)
    s = S.scritta("SALVE", 0, 0, 0, 0.15, col("Scritta zerbino", "#2c1a0c", rough=1), estrudi=0.006)
    s.parent = R
    s.location = (0.016, 0, 0.62)
    s.rotation_euler = (math.radians(90), 0, math.radians(90))
    return R


def signora(umore=0, nome="Signora"):
    R = corpo(nome, "#b3205a", pelle="#e9b48c")
    m = calotta(R, "signora", "#e3b04b", scala=(1.05, 1.2, 1.05))
    for x, y, z, g in ((-0.05, 0, 0.27, 0.19), (0.03, 0.1, 0.2, 0.12), (0.03, -0.1, 0.2, 0.12), (-0.03, 0, 0.42, 0.13),
                       (-0.06, 0.22, 0.0, 0.11), (-0.06, -0.22, 0.0, 0.11), (-0.07, 0.24, -0.14, 0.1), (-0.07, -0.24, -0.14, 0.1)):
        pezzo(sfera((x, y, TZ + z), g, m, seg=28), R)
    occhi(R, palpebra=[0.85, 0.35][umore], ciglia=[-4, -24][umore], colore_ciglia="#7a4a12", alto=0.52)
    for s in (-1, 1):  # ombretto
        pezzo(sfera((R0 * 0.83, s * R0 * 0.36, TZ + R0 * 0.3), R0 * 0.26, col("Ombretto", "#2f9fb3", rough=0.4), scala=(0.55, 1.05, 0.5)), R)
        pezzo(tubo([(0.03, s * 0.235 + 0.045 * math.cos(a), TZ - 0.1 + 0.055 * math.sin(a)) for a in [k * math.pi / 10 for k in range(21)]], 0.011, col("Oro", "#e8b733", rough=0.2, metal=1.0)), R)
    naso(R, 0.14, "#dc9a78")
    bocca(R, "labbra" if not umore else "urlo", colore="#c3122f")
    for k in range(9):
        a = (k - 4) * 0.3
        pezzo(sfera((0.135 * math.cos(a * 0.6), 0.14 * math.sin(a), 0.6 + 0.045 * abs(a)), 0.024, col("Perla", "#fff6e6", rough=0.15, coat=0.8), seg=16), R)
    return R


def preside():
    R = corpo("Preside", "#3c4152", pelle="#efc0a2")
    G = col("Capelli preside", "#8b8d94", rough=0.8)
    for s in (-1, 1):
        pezzo(sfera((-0.05, s * 0.18, TZ + 0.03), 0.1, G, scala=(1.2, 0.6, 1)), R)
    pezzo(tubo([(-0.02, -0.17, TZ + 0.14), (0.03, 0, TZ + 0.225), (-0.02, 0.17, TZ + 0.14)], 0.018, G), R)
    occhi(R, palpebra=0.9, ciglia=6, colore_ciglia="#6b6d74")
    naso(R, 0.19)
    pezzo(sfera((R0 * 0.93, 0, TZ - 0.07), 0.05, G, scala=(0.5, 1.6, 0.4)), R)
    bocca(R, "sorriso", z=-0.55)
    cravatta(R, "#7a1f2b")
    return R


def ragazzo():
    R = corpo("Ragazzo", "#e8743b", largo=0.19)
    m = calotta(R, "ragazzo", "#20140e")
    for x, y, z in ((0.11, 0.08, 0.19), (0.13, 0.0, 0.19), (0.1, -0.08, 0.2), (0.04, 0.03, 0.25)):
        pezzo(sfera((x, y, TZ + z), 0.065, m, seg=16), R)
    occhi(R, ciglia=2, colore_ciglia="#20140e")
    naso(R, 0.13)
    bocca(R, "sorriso", largo=0.38)
    N = col("Cuffie", "#22d3c5", rough=0.35)
    pezzo(tubo([(-0.03, 0.25 * math.cos(a), TZ + 0.02 + 0.275 * math.sin(a)) for a in [k * math.pi / 14 for k in range(15)]], 0.02, col("Archetto", "#1f2937", rough=0.4)), R)
    for s in (-1, 1):
        pezzo(cil((-0.03, s * 0.245 - 0.03, TZ), 0.075, 0.06, "y", N, lati=28), R)
        pezzo(tubo([(0.13, s * 0.04, 0.63), (0.155, s * 0.045, 0.5)], 0.008, col("Laccio", "#fff1e0")), R)
    pezzo(tubo([(0.02, 0.13 * math.cos(a) * 1.1, 0.665 + 0.02 * math.sin(a)) for a in [k * math.pi / 8 for k in range(17)]], 0.045, col("Abito Ragazzo", "#e8743b")), R)
    return R


def prof(nome="Prof", mangiato=False):
    """Il Prof di ruolo: capelli bianchi al vento, barba, occhialini tondi, maglione marrone (come in Meucci Slug)."""
    R = corpo(nome, "#7a3418", pelle="#dca37c")
    W = col("Capelli Prof", "#eef0f2", rough=0.8)
    for k in range(8):
        a = k * 0.4
        for s in (-1, 1):
            pezzo(sfera((-0.07 - 0.01 * k, s * (0.2 + 0.02 * (k % 3)), TZ + 0.17 - k * 0.045), 0.075, W, seg=14, scala=(1, 1.35 if k % 2 else 1.0, 0.8)), R)
    for s in (-1, 1):
        pezzo(sfera((0.05, s * 0.06, TZ + 0.235), 0.05, W, seg=14, scala=(1, 1.3, 0.8)), R)
    for y, z, g in ((0, -0.19, 0.12), (0.09, -0.15, 0.095), (-0.09, -0.15, 0.095), (0.155, -0.08, 0.07), (-0.155, -0.08, 0.07)):
        pezzo(sfera((0.1 - abs(y) * 0.3, y, TZ + z), g, W, seg=20), R)
    for s in (-1, 1):
        b = sfera((0, 0, 0), 0.062, W, scala=(0.6, 1.35, 0.6))
        pezzo(b, R, (R0 * 0.97, s * 0.055, TZ - 0.075))
        b.rotation_euler = (s * math.radians(-14), 0, 0)
    occhi(R, palpebra=0.65, ciglia=2, colore_ciglia="#eef0f2", alto=0.56)
    naso(R, 0.24, "#cf8a68")
    bocca(R, "sorriso", z=-0.58, largo=0.24)
    occhiali(R, g=0.33)
    return R


def tazzina(R):
    C = col("Ceramica", "#fbfaf5", rough=0.15, coat=0.8)
    A, K = col(f"Abito {R.name}", R["abito"], rough=0.75), col(f"Pelle {R['pelle']}", R["pelle"], rough=0.55)
    pezzo(tubo([(0.02, 0.21, 0.57), (0.12, 0.33, 0.48), (0.25, 0.27, 0.6)], 0.05, A), R)
    pezzo(sfera((0.27, 0.26, 0.63), 0.06, K), R)
    pezzo(cil((0.3, 0.2, 0.64), 0.045, 0.085, "z", C, r2=0.062), R)
    pezzo(cil((0.3, 0.2, 0.722), 0.052, 0.006, "z", col("Caffè", "#2a1408", rough=0.2)), R)


def assegnato(nome="Assegnato"):
    """Collega di ruolo in assegnazione provvisoria: abbronzato, paglietta, camicia a fiori."""
    R = corpo(nome, "#1693a5", pelle="#c47a4a", largo=0.23)
    calotta(R, "assegnato", "#1c120c", dz=0.03)
    occhi(R)
    naso(R, 0.17, "#b5653a")
    bocca(R, "risata", z=-0.46)
    occhiali(R, scuri=True)
    P_ = col("Paglia", "#ecca78", rough=0.95)
    pezzo(cil((-0.02, 0, TZ + 0.125), 0.36, 0.022, "z", P_, lati=48), R)
    pezzo(cil((-0.02, 0, TZ + 0.14), 0.205, 0.13, "z", P_, lati=40, r2=0.18), R)
    pezzo(cil((-0.02, 0, TZ + 0.145), 0.209, 0.04, "z", col("Nastro cappello", "#d63b3b"), lati=40), R)
    for i, (y, z) in enumerate(((-0.13, 0.6), (0.1, 0.62), (0.02, 0.5), (-0.1, 0.44), (0.15, 0.47), (-0.02, 0.37), (0.1, 0.36))):
        for k in range(5):
            a = k * 2 * math.pi / 5
            pezzo(sfera((0.128, y + 0.022 * math.cos(a), z + 0.022 * math.sin(a)), 0.016, col("Fiore " + "ab"[i % 2], ["#fff3d6", "#ffb02e"][i % 2]), seg=10, scala=(0.5, 1, 1)), R)
    return R


def neoimmesso(nome="Neoimmesso"):
    R = corpo(nome, "#26407a", pelle="#f0c29c", largo=0.2)
    calotta(R, "neo", "#b5562a")
    occhi(R, ciglia=2, colore_ciglia="#8a3e1c")
    naso(R, 0.14)
    bocca(R, "risata")
    cravatta(R, "#1f9d63")
    V = col("Alloro", "#3f8f3a", rough=0.6)
    for s in (-1, 1):
        for k in range(8):
            a = math.radians(15 + k * 20)
            f = sfera((0, 0, 0), 0.05, V, seg=12, scala=(0.35, 1, 0.45))
            pezzo(f, R, (0.225 * math.cos(a) - 0.01, s * 0.235 * math.sin(a), TZ + 0.13 + 0.02 * (k % 2)))
            f.rotation_euler = (s * math.radians(35), 0, s * a)
    return R


def mamme():
    G = radice("Mamme")
    for i, (abito, capelli, y, x, z) in enumerate((("#6a4c93", "#3b1f12", -0.21, -0.12, 0.05), ("#2a9d8f", "#8a2f1b", 0.21, -0.12, 0.05), ("#e9a23b", "#15100d", 0.0, 0.12, -0.12))):
        R = corpo(f"Mamma {i}", abito, pelle=["#f1c4a0", "#e9b48c", "#d99c74"][i], largo=0.17)
        m = calotta(R, f"mamma {i}", capelli, scala=(1.02, 1.12, 1.02))
        if i == 2:
            pezzo(sfera((-0.05, 0, TZ + 0.28), 0.1, m), R)
        for s in (-1, 1):
            pezzo(sfera((-0.05, s * 0.2, TZ - 0.1), 0.085, m, scala=(1.1, 0.8, 1.7)), R)
        occhi(R, palpebra=0.55, ciglia=-16, sguardo=[1, -1, 0][i])
        naso(R, 0.13)
        bocca(R, ["labbra", "dritta", "labbra"][i], colore="#b3203a")
        R.parent = G
        R.location = (x, y, z)
        R.scale = (0.74, 0.74, 0.74)
        R.location.z += 0.24
    return G


def segreteria():
    R = corpo("Segreteria", "#5f7a4a")
    m = calotta(R, "segreteria", "#8f8f96")
    pezzo(sfera((-0.06, 0, TZ + 0.28), 0.1, m), R)
    occhi(R, palpebra=0.8, ciglia=0, colore_ciglia="#5b5b62")
    naso(R, 0.15)
    bocca(R, "dritta")
    occhiali(R, hexa="#8c1c3a")
    return R


# ------------------------------------------------------------------ oggetti di scena

def cattedra_nel_piatto(stadio=0, x=0.0, y=-0.44, z=0.3, scala=1.0, bandiera=True):
    """Il posto, servito. stadio 0 intero, 1 morsicato, 2 briciole, 3 un avanzo con la bandierina."""
    G = radice(f"Piatto {x:.2f}")
    G.location = (x, y, z)
    G.scale = (scala,) * 3
    C = col("Ceramica", "#fbfaf5", rough=0.15, coat=0.8)
    nuovi = [cil((0, 0, 0.0), 0.2, 0.012, "z", C, lati=56), cil((0, 0, 0.01), 0.22, 0.03, "z", C, lati=56, r2=0.335),
             cil((0, 0, 0.0385), 0.325, 0.003, "z", C, lati=56),
             tubo([(0.3 * math.cos(a), 0.3 * math.sin(a), 0.043) for a in [k * math.pi / 24 for k in range(49)]], 0.004, col("Filo blu", "#2949a8", rough=0.3))]
    L = col("Legno cattedra", "#c98a45", rough=0.4, coat=0.4)
    D = col("Legno scuro", "#9c6229", rough=0.5)
    F = col("Lattuga", "#7cb342", rough=0.6)
    mobili = []
    if stadio < 2:
        for k in range(9):
            a = k * 0.7 + 0.2
            f = sfera((0, 0, 0), 0.085, F, seg=14, scala=(1, 0.7, 0.16))
            f.location = (0.215 * math.cos(a), 0.17 * math.sin(a), 0.055)
            f.rotation_euler = (math.radians(18 * math.sin(k * 3)), math.radians(14), a)
            nuovi.append(f)
        for tx, ty in ((-0.2, -0.13), (0.2, -0.14), (0.0, -0.19)):
            nuovi.append(sfera((tx, ty, 0.075), 0.034, col("Pomodorino", "#d62f22", rough=0.2, coat=0.7)))
        mobili = [box(-0.2, 0.2, -0.1, 0.1, 0.215, 0.24, L, bev=0.005), box(-0.185, 0.185, -0.088, -0.074, 0.06, 0.215, L, bev=0.003),
                  box(-0.185, -0.165, -0.08, 0.085, 0.06, 0.215, D), box(0.165, 0.185, -0.08, 0.085, 0.06, 0.215, D),
                  box(0.05, 0.165, -0.094, -0.088, 0.15, 0.2, D, bev=0.002), box(0.05, 0.165, -0.094, -0.088, 0.09, 0.14, D, bev=0.002)]
        if stadio == 0:
            nuovi += [box(-0.13, -0.03, -0.05, 0.03, 0.24, 0.256, col("Registro", "#b3141c", rough=0.6), bev=0.003),
                      sfera((0.13, 0.03, 0.268), 0.028, col("Mela", "#cf2b1e", rough=0.2, coat=0.8), scala=(1, 1, 0.9))]
        else:
            morsi = [sfera((0.2, -0.05, 0.23), 0.1, L), sfera((0.23, -0.06, 0.1), 0.075, L), sfera((0.1, -0.12, 0.27), 0.06, L), sfera((-0.21, -0.1, 0.2), 0.05, L)]
            for m in morsi:
                m.hide_render = True
                m["via"] = 1
                m.parent = G
                for o in mobili:
                    b = o.modifiers.new("morso", "BOOLEAN")
                    b.operation, b.object, b.solver = "DIFFERENCE", m, "EXACT"
    elif stadio == 3:
        mobili = [box(-0.06, 0.06, -0.07, 0.06, 0.09, 0.115, L, bev=0.004), box(-0.05, 0.05, -0.06, -0.046, 0.045, 0.09, L), box(-0.05, -0.034, -0.05, 0.05, 0.045, 0.09, D)]
    if stadio in (1, 2, 3):
        for k in range(26 if stadio > 1 else 12):
            a, q = k * 2.4, 0.06 + 0.2 * ((k * 37 % 100) / 100)
            g = 0.007 + 0.008 * ((k * 53 % 10) / 10)
            b = box(-g, g, -g, g, 0, g * 1.4, L if k % 3 else D, bev=0.002)
            b.location = (q * math.cos(a), q * math.sin(a) - 0.02, 0.043)
            b.rotation_euler = (0, 0, a)
            nuovi.append(b)
        nuovi.append(sfera((-0.12, -0.12, 0.05), 0.07, F, seg=14, scala=(1, 0.6, 0.12)))
    if bandiera and stadio != 2:
        q = 0.115 if stadio == 3 else 0.24
        bx = 0.0 if stadio == 3 else (-0.02 if stadio else 0.05)
        nuovi.append(cil((bx, 0.0, q - 0.03), 0.005, 0.2, "z", col("Stecchino", "#e8cf9c", rough=0.8)))
        nuovi.append(box(bx, bx + 0.15, -0.002, 0.002, q + 0.065, q + 0.165, col("Bandierina", "#fffdf4", rough=0.8)))
        s = tubo([(bx + 0.015 + 0.12 * t / 40, -0.005, q + 0.112 + 0.024 * math.sin(t * 0.95) * (1 - t / 70)) for t in range(41)], 0.0028, col("Inchiostro", "#1d3fbb", rough=0.4))
        nuovi.append(s)
    if stadio == 2:  # la bandierina caduta sulla tovaglia
        f = box(-0.07, 0.07, -0.045, 0.045, 0, 0.003, col("Bandierina", "#fffdf4", rough=0.8))
        s = tubo([(-0.055 + 0.11 * t / 40, 0.022 * math.sin(t * 0.95) * (1 - t / 70), 0.005) for t in range(41)], 0.0028, col("Inchiostro", "#1d3fbb", rough=0.4))
        s.parent = f
        f.location = (0.05, -0.09, 0.045)
        f.rotation_euler = (math.radians(4), 0, math.radians(17))
        nuovi.append(f)
    for o in nuovi + mobili:
        o.parent = G
    return G


def tovagliolo(x, y, z=0.3):
    T = col("Tovagliolo", "#f7f3ea", rough=0.9)
    for k, (dx, dy, g) in enumerate(((0, 0, 0.07), (0.05, 0.03, 0.05), (-0.04, 0.03, 0.055), (0.01, -0.04, 0.045))):
        sfera((x + dx, y + dy, z + 0.03), g, T, seg=10, scala=(1, 0.8, 0.55))


def cielo(alto, basso, forza=1.0):
    w = bpy.data.worlds.new("Cielo")
    w.use_nodes = True
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    tc, sep, ramp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = (*S.srgb(basso), 1)
    ramp.color_ramp.elements[1].color = (*S.srgb(alto), 1)
    ramp.color_ramp.elements[1].position = 0.45
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = forza
    bpy.context.scene.world = w


def camera(da, verso, lente, px=(760, 760)):
    sc = bpy.context.scene
    c = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    sc.collection.objects.link(c)
    c.location = da
    c.rotation_euler = (Vector(verso) - Vector(da)).to_track_quat("-Z", "Y").to_euler()
    c.data.lens = lente
    sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = px
    sc.render.resolution_percentage = 50 if BOZZA else 100
    sc.render.film_transparent = False
    sc.cycles.samples = 24 if BOZZA else 128
    return sc


def nuovo():
    S._mat_cache.clear()
    S.pulisci()


def metti(R, x=0.0, y=0.12, z=0.0, giro=0):
    R.location = (x, y, z)
    R.rotation_euler = (0, 0, FR + math.radians(giro))
    return R


def terrazza():
    """Tavolo apparecchiato in riva al mare: agosto."""
    cielo("#2f8fe0", "#a5dcff", 1.0)
    S.sole(48, 38, 4.4, "#ffeccb", angolo=3)
    M = col("Mare", "#0a78b8", rough=0.45)
    box(-60, 60, 6, 120, -0.62, -0.6, M)
    box(-60, 60, 3.2, 6.2, -0.62, -0.58, col("Riva", "#7fdcd6", rough=0.5))
    box(-60, 60, 1.2, 4.6, -0.66, -0.56, col("Sabbia", "#f3cf86", rough=1))
    for x, y, g in ((-7, 40, 2.2), (-11, 42, 3.0), (-4, 44, 1.4)):
        sfera((x, y, -0.7), g, col("Capo", "#6d8a6a", rough=1), scala=(1.6, 0.5, 0.5))
    # barca a vela lontana
    sfera((5.2, 30, -0.45), 0.5, col("Scafo", "#ffffff"), scala=(1.6, 0.4, 0.3))
    cil((5.2, 30, -0.4), 0.55, 2.0, "z", col("Vela", "#ffffff", rough=0.8), lati=3, r2=0.02)
    # ombrellone
    for i, (x, y, c) in enumerate(((-1.9, 3.4, "#e4572e"), (1.75, 3.9, "#f2b632"))):
        cil((x, y, -0.6), 0.025, 1.75, "z", col("Palo", "#f4f1e8"))
        cil((x, y, 1.0), 0.85, 0.35, "z", col(f"Telo {i}", c, rough=0.8), lati=10, r2=0.03, liscio=False)
    T = col("Tovaglia", "#fdfbf4", rough=0.95)
    Q = col("Quadri tovaglia", "#d9482f", rough=0.95)
    box(-1.0, 1.0, -0.98, 0.0, 0.26, 0.3, T, bev=0.012)
    box(-1.0, 1.0, -1.0, -0.98, -0.2, 0.29, T)
    for k in range(-6, 7):
        box(k * 0.155 - 0.035, k * 0.155 + 0.035, -0.98, 0.0, 0.3, 0.3012, Q)
    for k in range(6):
        box(-1.0, 1.0, -0.94 + k * 0.165, -0.87 + k * 0.165, 0.3, 0.3014, col("Quadri tovaglia chiari", "#e98672", rough=0.95))
    V = col("Vetro", "#eaf6ff", rough=0.02, trasm=1.0)
    cil((0.52, -0.32, 0.3), 0.05, 0.14, "z", V, r2=0.062)
    cil((0.52, -0.32, 0.305), 0.045, 0.08, "z", col("Granita", "#f7e27a", rough=0.6), r2=0.053)
    camera((0, -3.3, 1.42), (0, -0.12, 0.735), 68)


def vuota(R):
    """Un avatar portato a tavola con le posate in mano."""
    braccia_posate(R)
    return metti(R)


# ------------------------------------------------------------------ scene

def sc_tavola_0():
    terrazza(); cattedra_nel_piatto(0)
    L = col("Legno sedia", "#7b4a24", rough=0.6)
    for x in (-0.2, 0.2):
        box(x - 0.02, x + 0.02, 0.2, 0.24, -0.5, 0.95, L, bev=0.008)
    for z in (0.5, 0.68, 0.86):
        box(-0.2, 0.2, 0.205, 0.235, z - 0.03, z + 0.03, L, bev=0.01)


def sc_tavola_1():
    terrazza(); cattedra_nel_piatto(0); vuota(neoimmesso())


def sc_tavola_2():
    terrazza(); cattedra_nel_piatto(1); vuota(assegnato())


def sc_tavola_3():
    terrazza(); cattedra_nel_piatto(1); R = prof(); tazzina(R); metti(R)


def sc_fine_mangiato():
    terrazza(); cattedra_nel_piatto(2); tovagliolo(-0.5, -0.42); vuota(supplente(2))


def sc_fine_confermato():
    terrazza(); cattedra_nel_piatto(3); vuota(supplente(1))


def sc_fine_raro():
    terrazza(); cattedra_nel_piatto(0); R = supplente(0)
    O = col("Corona", "#f0bf3a", rough=0.2, metal=1.0)
    pezzo(cil((-0.02, 0, TZ + 0.23), 0.13, 0.05, "z", O, lati=36), R)
    for k in range(7):
        a = k * 2 * math.pi / 7
        pezzo(cil((-0.02 + 0.115 * math.cos(a), 0.115 * math.sin(a), TZ + 0.27), 0.03, 0.08, "z", O, lati=12, r2=0.003), R)
        pezzo(sfera((-0.02 + 0.115 * math.cos(a), 0.115 * math.sin(a), TZ + 0.355), 0.012, col("Gemma", "#e02f55", rough=0.1)), R)
    vuota(R)


def sc_fine_bollettino():
    terrazza()
    A = col("Argento", "#cfd6de", rough=0.13, metal=1.0)
    C = col("Ceramica", "#fbfaf5", rough=0.15, coat=0.8)
    cil((0, -0.44, 0.3), 0.36, 0.02, "z", C, lati=56)
    sfera((0, -0.44, 0.315), 0.29, A, seg=56, scala=(1, 1, 0.82))
    cil((0, -0.44, 0.545), 0.03, 0.03, "z", A)
    sfera((0, -0.44, 0.59), 0.035, A)
    F = col("Catena", "#4b5563", rough=0.35, metal=0.9)
    for k in range(25):
        a = math.radians(-120 + k * 10)
        p = Vector((0.0 + 0.3 * math.sin(a), -0.44 - 0.3 * math.cos(a), 0.4 + 0.0 * k))
        tubo([(p.x + 0.022 * math.cos(b) * math.cos(a), p.y + 0.022 * math.cos(b) * math.sin(a), p.z + (0.014 if k % 2 else 0.02) * math.sin(b)) for b in [j * math.pi / 5 for j in range(11)]], 0.006, F)
    box(-0.055, 0.055, -0.79, -0.745, 0.33, 0.425, col("Lucchetto", "#d9a520", rough=0.3, metal=0.8), bev=0.01)
    tubo([(0.034 * math.cos(b), -0.767, 0.425 + 0.05 * math.sin(b)) for b in [j * math.pi / 8 for j in range(9)]], 0.009, A)
    t = box(-0.17, 0.17, -0.003, 0.003, -0.05, 0.05, col("Cartello", "#c62828", rough=0.6), bev=0.002)
    t.location = (0.0, -0.8, 0.5); t.rotation_euler = (math.radians(-14), math.radians(-5), 0)
    s = S.scritta("NON NOMINABILE", 0, 0, 0, 0.036, col("Bianco cartello", "#ffffff"), estrudi=0.001)
    s.parent = t; s.location = (0, -0.005, 0)
    vuota(supplente(2))


def sc_fine_sazio():
    terrazza()
    cattedra_nel_piatto(0, x=0.0); cattedra_nel_piatto(0, x=-0.56, y=-0.34, scala=0.72, bandiera=False); cattedra_nel_piatto(0, x=0.56, y=-0.42, scala=0.72, bandiera=False)
    for o in [o for o in bpy.data.objects if o.name.startswith(("Vetro",))]:
        o.hide_render = True
    R = prof(); pezzo(box(0.12, 0.145, -0.1, 0.1, 0.45, 0.67, col("Tovagliolo", "#f7f3ea", rough=0.9), bev=0.01), R); vuota(R)


def sc_fine_treno():
    cielo("#3b4a86", "#ff9a55", 0.8)
    S.sole(14, -52, 3.2, "#ffb27a", angolo=3)
    S.luce_area((2.5, -4, 3), 3, 3, 120, "#ffd9b8", rot=(math.radians(50), 0, math.radians(30)))
    box(-14, 14, -3, 1.0, -0.4, 0.0, col("Marciapiede", "#a7a29a", rough=0.9))
    box(-14, 14, 0.7, 0.82, 0.0, 0.004, col("Riga gialla", "#f3c21b", rough=0.7))
    box(-14, 14, 1.0, 4.5, -0.6, -0.45, col("Massicciata", "#6e655c", rough=1))
    for y in (1.6, 2.6):
        box(-14, 14, y - 0.03, y + 0.03, -0.45, -0.36, col("Rotaia", "#8b8f96", metal=0.9, rough=0.3))
    B, V = col("Treno", "#eef1f4", rough=0.25, coat=0.6), col("Treno verde", "#1d8a63", rough=0.3, coat=0.5)
    N = col("Vetro treno", "#17202c", rough=0.05, coat=1.0)
    box(-9, 0.1, 1.2, 2.9, -0.2, 1.75, B, bev=0.12)
    box(-9, 0.09, 1.19, 2.91, 0.05, 0.3, V)
    for k in range(7):
        x = -0.75 - k * 0.8
        box(x - 0.27, x + 0.27, 1.17, 1.2, 0.72, 1.3, N, bev=0.02)
        if k in (1, 3):
            sfera((x + 0.05, 1.2, 0.86), 0.12, col("Sagoma", "#e8b48c"))
    box(0.09, 0.12, 1.45, 2.65, 0.75, 1.4, N, bev=0.02)
    for y in (1.42, 2.68):
        cil((0.09, y, 0.42), 0.075, 0.05, "x", col("Fanale", "#ff2a1a", emis=9.0))
    # cartello della stazione
    for x in (0.62, 1.98):
        cil((x, 0.95, 0.0), 0.025, 2.05, "z", col("Palo stazione", "#5b6470", metal=0.6, rough=0.4))
    box(0.5, 2.1, 0.9, 0.95, 1.72, 2.06, col("Cartello stazione", "#123f8c", rough=0.4), bev=0.01)
    S.scritta("CONTINUITÀ", 1.3, 0.895, 1.885, 0.215, col("Bianco cartello", "#ffffff", emis=0.4), estrudi=0.002)
    R = supplente(1)
    PANT, SC = col("Pantaloni", "#39404f", rough=0.8), col("Scarpe", "#1b1512", rough=0.4)
    for s in (-1, 1):
        P.gamba(R, s, 0.34, 0.31, PANT, SC)
    b = P.braccio(R, 1, (0, 0.23, 0.6), 0.25, col("Abito Supplente", "#4f86b8"))
    b.rotation_euler = (math.radians(6), 0, 0)
    b = P.braccio(R, -1, (0, -0.23, 0.6), 0.25, col("Abito Supplente", "#4f86b8"))
    b.rotation_euler = (math.radians(-10), 0, 0)
    metti(R, 1.0, -0.35, 0.0, giro=-42)
    R.scale = (1.15,) * 3
    box(1.42, 1.86, -0.5, -0.3, 0.03, 0.4, col("Valigia", "#8a4b22", rough=0.5, coat=0.3), bev=0.03)
    for x in (1.52, 1.74):
        box(x - 0.02, x + 0.02, -0.51, -0.29, 0.03, 0.405, col("Cinghie", "#4a2814"))
    tubo([(1.56, -0.4, 0.4), (1.57, -0.4, 0.46), (1.71, -0.4, 0.46), (1.72, -0.4, 0.4)], 0.014, col("Cinghie", "#4a2814"))
    camera((1.05, -5.9, 1.3), (0.62, 0.4, 0.98), 62)


def sc_fine_nulla():
    cielo("#8fb0c4", "#e8e2d4", 0.55)
    S.sole(40, -30, 2.6, "#fff0dc", angolo=6)
    box(-4, 4, -4, 0.9, -0.1, 0.0, col("Gradino", "#c9c0b0", rough=0.9))
    box(-4, 4, 0.9, 1.1, 0, 4, col("Muro", "#d9b98a", rough=1))
    box(-0.85, 0.85, 0.84, 0.95, 0, 2.6, col("Telaio", "#e9e4d8", rough=0.6), bev=0.02)
    for s in (-1, 1):
        box(s * 0.38 - 0.34, s * 0.38 + 0.34, 0.8, 0.86, 0.03, 2.5, col("Porta", "#2d5c4a", rough=0.45, coat=0.3), bev=0.015)
        for z in (0.45, 1.3):
            box(s * 0.38 - 0.23, s * 0.38 + 0.23, 0.785, 0.81, z - 0.27, z + 0.35, col("Porta chiara", "#3a7560", rough=0.45), bev=0.02)
        sfera((s * 0.09, 0.77, 1.0), 0.04, col("Oro", "#e8b733", rough=0.2, metal=1.0))
    R = zerbino()
    R.rotation_euler = (math.radians(-82), 0, FR)
    R.location = (0, 0.55 - 0.85, 0.05)
    R.rotation_euler = (Matrix.Rotation(math.radians(-80), 3, "X") @ Matrix.Rotation(FR, 3, "Z")).to_euler()
    R.location = Vector((0, -0.25, 0.09)) - (R.rotation_euler.to_matrix() @ Vector((0, 0, 0.85))) * 1.6
    R.scale = (1.6,) * 3
    # il tacco della Signora
    H = radice("Tacco")
    Z = col("Vernice rossa", "#c3122f", rough=0.12, coat=1.0)
    K = col("Pelle #e9b48c", "#e9b48c", rough=0.55)
    for o in (sfera((0, -0.17, 0.05), 0.085, Z, scala=(0.8, 1.35, 0.6)), sfera((0, 0.06, 0.15), 0.085, Z, scala=(0.72, 1.0, 0.85)),
              tubo([(0, -0.13, 0.05), (0, -0.03, 0.1), (0, 0.08, 0.15)], 0.045, Z), cil((0, 0.115, 0.0), 0.013, 0.15, "z", Z, r2=0.035),
              tubo([(0, -0.06, 0.13), (0, 0.03, 0.2), (0, 0.07, 0.34), (0.0, 0.08, 2.4)], 0.062, K)):
        o.parent = H
    H.location = (0.2, -0.16, 0.1)
    H.scale = (1.25,) * 3
    H.rotation_euler = (0, 0, math.radians(-78))
    camera((0, -4.3, 2.5), (0, -0.12, 0.42), 72)


def sc_fine_mezzanotte():
    cielo("#141b33", "#2a2f4d", 0.5)
    S.luce_area((-1.0, -0.4, 1.6), 0.5, 0.5, 40, "#ffe2b5", rot=(0, math.radians(-28), 0))
    S.luce_area((2, -2, 2), 2, 2, 60, "#a9b8ff", rot=(math.radians(45), 0, math.radians(45)))
    box(-2, 2, -1.2, 1.2, -0.1, 0.0, col("Scrivania", "#7b4a26", rough=0.45, coat=0.2), bev=0.02)
    box(-3, 3, 1.3, 1.4, -1, 3, col("Parete notte", "#39415f", rough=1))
    f = box(-0.42, 0.42, -0.56, 0.56, 0.0, 0.006, col("Foglio", "#fffaf0", rough=0.9))
    f.location = (0.1, -0.35, 0.002); f.rotation_euler = (0, 0, math.radians(7))
    N = col("Testo", "#30343c", rough=1)
    t = S.scritta("RICHIESTA DI CONFERMA", 0, 0, 0, 0.056, N, estrudi=0.0005, ruota=(0, 0, 0)); t.parent = f; t.location = (0, 0.45, 0.008)
    for k in range(8):
        o = box(-0.34, 0.34 - 0.13 * (k % 3), 0.31 - k * 0.062, 0.322 - k * 0.062, 0.006, 0.0075, col("Righe", "#b9b4a8")); o.parent = f
    o = box(-0.05, 0.36, -0.4, -0.394, 0.006, 0.0078, N); o.parent = f
    t = S.scritta("firma", 0, 0, 0, 0.04, N, estrudi=0.0005, ruota=(0, 0, 0)); t.parent = f; t.location = (-0.12, -0.385, 0.008)
    s = tubo([(-0.04 + 0.13 * k / 24, -0.36 + 0.045 * math.sin(k * 0.9), 0.009) for k in range(25)], 0.0045, col("Inchiostro", "#1d3fbb", rough=0.4)); s.parent = f
    for a, b in (((0.1, -0.375), (0.2, -0.44)), ((0.2, -0.44), (0.3, -0.52))):
        s = tubo([(*a, 0.009), (*b, 0.009)], 0.003, col("Inchiostro", "#1d3fbb", rough=0.4)); s.parent = f
    # la penna, scarica
    G = radice("Penna"); X = col("Penna", "#1d3fbb", rough=0.25, coat=0.6)
    for o in (cil((0, 0, 0), 0.022, 0.42, "x", col("Fusto penna", "#f3f5f7", rough=0.15, coat=0.8), lati=6, liscio=False), cil((0.42, 0, 0), 0.026, 0.12, "x", X), cil((-0.06, 0, 0), 0.004, 0.06, "x", col("Oro", "#e8b733", metal=1.0, rough=0.2), r2=0.02)):
        o.parent = G
    G.location = (0.46, -0.6, 0.024); G.rotation_euler = (0, 0, math.radians(74))
    # sveglia
    box(-0.42, 0.42, 0.5, 0.78, 0.0, 0.42, col("Sveglia", "#20242e", rough=0.35, coat=0.4), bev=0.05)
    box(-0.36, 0.36, 0.488, 0.5, 0.07, 0.35, col("Quadrante", "#0a0c10", rough=0.1))
    S.scritta("00:00", 0, 0.482, 0.205, 0.25, col("LED", "#ff3b28", emis=7.0), font=S.FONT_MONO, estrudi=0.0)
    # fazzoletto e tazza
    C = col("Tazza", "#d6533c", rough=0.3, coat=0.5)
    cil((-0.62, 0.18, 0), 0.11, 0.22, "z", C, lati=36, r2=0.12)
    cil((-0.62, 0.18, 0.205), 0.105, 0.012, "z", col("Caffè", "#2a1408", rough=0.2))
    camera((0.05, -2.9, 2.05), (0.0, -0.02, 0.12), 66)


def fai_ritratti():
    nuovo()
    sc = P.studio(0.8, 0.8, 0.93, 384, 384, elev=3.0)
    sc.cycles.samples = 24 if BOZZA else 96
    def con_tazza():
        R = prof(); tazzina(R); return R
    tutti = [supplente(0, "S0"), supplente(1, "S1"), supplente(2, "S2"), zerbino(), signora(0, "Signora A"), signora(1, "Signora B"),
             preside(), ragazzo(), con_tazza(), assegnato(), mamme(), segreteria()]
    giri = [16, -10, 0, 0, -16, 12, 18, -18, 10, -14, 0, -14]
    for R, g in zip(tutti, giri):
        R.rotation_euler = (0, 0, FR + math.radians(g))
    tutti[4].location.z = tutti[5].location.z = -0.07
    tutti[4].scale = tutti[5].scale = (0.92,) * 3
    tutti[9].scale = (0.9,) * 3
    tutti[8].scale = tutti[10].scale = (0.92,) * 3
    tutti[10].location.z = 0.06
    tutti[3].location.z = 0.08
    for i, R in enumerate(tutti):
        for altro in tutti:
            for o in altro.children_recursive:
                o.hide_render = altro is not R or bool(o.get("via"))
        P.rendi(f"ritratto_{i:02d}")


def fai_mano():
    """La mano della Signora con la penna; la punta della penna sta al centro in basso a sinistra (12%, 90%)."""
    nuovo()
    sc = P.studio(1.0, 1.0, 0.5, 640, 640, elev=0.0, centro_x=0.5)
    sc.cycles.samples = 24 if BOZZA else 96
    sc.cycles.samples = 96
    G = radice("Mano")
    d = Vector((0.62, 0, 0.78)).normalized()
    punta = Vector((0.12, -0.1, 0.1))
    def lungo(t, dy=0.0):
        return tuple(punta + d * t + Vector((0, dy, 0)))
    tubo([lungo(0.05), lungo(0.62)], 0.022, col("Fusto penna", "#f3f5f7", rough=0.15, coat=0.8), lati=8)
    tubo([lungo(0.56), lungo(0.7)], 0.026, col("Penna", "#1d3fbb", rough=0.25, coat=0.6))
    cil((0, 0, 0), 0.003, 0.07, "z", col("Oro", "#e8b733", metal=1.0, rough=0.2), r2=0.021)
    o = bpy.context.scene.collection.objects[-1]
    o.location = punta; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    K, U = col("Pelle mano", "#e9b48c", rough=0.55), col("Smalto", "#c3122f", rough=0.1, coat=1.0)
    sfera((0.5, 0.02, 0.42), 0.13, K, scala=(1.15, 0.7, 0.95))
    dita = [[(0.5, -0.08, 0.5), (0.36, -0.13, 0.47), lungo(0.24, -0.05)], [(0.52, -0.08, 0.44), (0.4, -0.15, 0.38), lungo(0.2, -0.045)],
            [(0.52, -0.07, 0.36), (0.42, -0.14, 0.29), (0.33, -0.12, 0.25)], [(0.55, -0.06, 0.32), (0.48, -0.12, 0.23), (0.41, -0.11, 0.2)]]
    for p in dita:
        tubo(p, 0.04, K, lati=16)
        for q in p:
            sfera(q, 0.04, K, seg=16)
        a, b = Vector(p[1]), Vector(p[2])
        v = (b - a).normalized()
        n = sfera((0, 0, 0), 0.032, U, seg=16, scala=(0.75, 0.45, 1.5))
        n.location = b + v * 0.03 + Vector((0, -0.022, 0))
        n.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    tubo([(0.6, 0.02, 0.44), (0.76, 0.05, 0.6), (0.98, 0.08, 0.86)], 0.075, K, lati=20)
    O = col("Oro", "#e8b733", metal=1.0, rough=0.2)
    asse = Vector((0.16, 0.03, 0.17)).normalized()
    u = asse.cross(Vector((0, 1, 0))).normalized(); w = asse.cross(u)
    for t in (0.0, 0.045, 0.09):
        c = Vector((0.67, 0.035, 0.51)) + asse * t
        tubo([tuple(c + (u * math.cos(a) + w * math.sin(a)) * 0.088) for a in [k * math.pi / 14 for k in range(29)]], 0.013, O)
    A = col("Manica", "#b3205a", rough=0.8)
    tubo([(0.83, 0.05, 0.69), (1.2, 0.1, 1.1)], 0.115, A, lati=24)
    tubo([(0.815, 0.05, 0.672), (0.85, 0.05, 0.71)], 0.128, col("Polsino", "#d98a2b", rough=0.9), lati=24)
    P.rendi("mano")


def main():
    os.makedirs(P.OUT, exist_ok=True)
    if SOLO in ("tutto", "ritratti"):
        fai_ritratti()
    if SOLO in ("tutto", "mano"):
        fai_mano()
    for nome, f in [(k[3:], v) for k, v in globals().items() if k.startswith("sc_")]:
        if SOLO in ("tutto", "scene") or SOLO in (nome, "sc_" + nome):
            nuovo()
            f()
            for o in bpy.data.objects:
                if o.get("via"):
                    o.hide_render = True
            P.rendi(nome)


main()
