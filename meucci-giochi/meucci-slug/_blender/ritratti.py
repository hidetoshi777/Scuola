"""
Fototessere dei precari per la bacheca di «Di ruolo»: otto supplenti, nessuna divisa e nessuna arma.

    blender -b --python-exit-code 1 -P ritratti.py -- --out <cartella>
poi: python ritratti.py <cartella>   (foglio 4×2 in ../../di-ruolo/ritratti.webp)
"""
import math, os, sys

QUI = os.path.dirname(os.path.abspath(__file__))
LATO = 172


def impacchetta(src):
    from PIL import Image
    f = Image.new("RGBA", (LATO * 4, LATO * 2))
    for i in range(8):
        im = Image.open(os.path.join(src, f"ritratto_{i}.png")).convert("RGBA").resize((LATO, LATO), Image.LANCZOS)
        f.alpha_composite(im, ((i % 4) * LATO, (i // 4) * LATO))
    p = os.path.join(QUI, "..", "..", "di-ruolo", "ritratti.webp")
    f.save(p, quality=88, method=6)
    print(f.size, os.path.getsize(p) // 1024, "KB")


def rendi_tutti():
    import bpy
    sys.path.insert(0, QUI)
    import personaggi as P
    S = P.S
    col, box, cil, sfera, tubo, pezzo = P.col, P.box, P.cil, P.sfera, P.tubo, P.pezzo
    TZ, R0 = 0.92, 0.22

    def base(n, abito, pelle="#f1c4a0", disperato=True, occhiali=False, cravatta=None):
        R = P.radice(f"Ritratto {n}")
        PELLE = col(f"Pelle {pelle}", pelle, rough=0.55)
        AB = col(f"Abito {n}", abito, rough=0.75)
        pezzo(box(-0.13, 0.13, -0.21, 0.21, 0.3, 0.68, AB, bev=0.07), R)
        for s in (-1, 1):
            pezzo(sfera((0, s * 0.2, 0.58), 0.085, AB), R)
        pezzo(cil((0, 0, 0.64), 0.06, 0.1, "z", PELLE), R)
        pezzo(sfera((0, 0, TZ), R0, PELLE, seg=40), R)
        for s in (-1, 1):
            pezzo(sfera((0, s * R0 * 0.98, TZ), 0.045, PELLE, scala=(0.7, 0.6, 1)), R)
        P.faccia(R, TZ, R0, disperato=disperato, occhiali=occhiali)
        if disperato:  # viste di fronte le sopracciglia vanno alzate al centro, sennò sembrano arrabbiati
            for o in R.children:
                if abs(abs(o.rotation_euler.x) - math.radians(18)) < 1e-4:
                    o.rotation_euler.x *= -1
        if cravatta:
            pezzo(box(0.12, 0.14, -0.06, 0.06, 0.5, 0.67, col("Camicia", "#f4f4f0")), R)
            c = box(-0.01, 0.01, -0.022, 0.022, -0.2, 0, col(f"Cravatta {n}", cravatta, rough=0.4))
            pezzo(c, R, (0.15, 0.01, 0.64))
            c.rotation_euler = (math.radians(9), 0, 0)
        return R

    def calotta(R, n, hexa, dx=-0.055, dz=0.05, scala=(1, 1.06, 1)):
        m = col(f"Capelli {n}", hexa, rough=0.75)
        pezzo(sfera((dx, 0, TZ + dz), R0 * 1.0, m, seg=40, scala=scala), R)
        return m

    def borse(R):
        m = col("Occhiaie", "#c08a78", rough=0.6)
        for s in (-1, 1):
            pezzo(sfera((R0 * 0.88, s * R0 * 0.37, TZ - R0 * 0.2), R0 * 0.17, m, scala=(0.4, 1, 0.35)), R)

    def sudore(R):
        pezzo(sfera((0.17, -0.13, TZ + 0.15), 0.024, col("Sudore", "#7dd3fc", rough=0.05), scala=(0.7, 0.7, 1.4)), R)

    def neolaureato():
        R = base(0, "#22356b", cravatta="#c1121f")
        calotta(R, 0, "#1b1410")
        T = col("Tocco", "#141418", rough=0.5)
        pezzo(cil((-0.03, 0, TZ + 0.15), 0.17, 0.08, "z", T), R)
        t = box(-0.2, 0.2, -0.2, 0.2, -0.01, 0.01, T, bev=0.005)
        pezzo(t, R, (-0.03, 0, TZ + 0.24))
        t.rotation_euler = (0, math.radians(-6), math.radians(45))
        N = col("Nappa", "#e0a83a", rough=0.5)
        pezzo(tubo([(-0.03, 0, TZ + 0.26), (0.06, -0.2, TZ + 0.25), (0.07, -0.22, TZ + 0.08)], 0.01, N), R)
        pezzo(sfera((0.07, -0.22, TZ + 0.06), 0.03, N), R)
        return R

    def chignon():
        R = base(1, "#8d3b5e", disperato=False, occhiali=True)
        m = calotta(R, 1, "#4a2c1a")
        pezzo(sfera((-0.06, 0, TZ + 0.29), 0.1, m), R)
        pezzo(tubo([(-0.12, -0.12, TZ + 0.34), (0.02, 0.13, TZ + 0.25)], 0.012, col("Matita", "#f2b705")), R)
        borse(R)
        return R

    def veterano():
        R = base(2, "#5b5f4c", disperato=False, occhiali=True, cravatta="#6b2d2d")
        G = col("Capelli grigi", "#c9c9cc", rough=0.8)
        for s in (-1, 1):
            pezzo(sfera((-0.05, s * 0.18, TZ + 0.03), 0.1, G, scala=(1.2, 0.6, 1)), R)
        pezzo(sfera((R0 * 0.97, 0, TZ - 0.055), 0.06, G, scala=(0.5, 1.7, 0.5)), R)
        return R

    def capelli_lunghi():
        R = base(3, "#2f7a72", pelle="#e3ac84")
        m = calotta(R, 3, "#241713")
        for s in (-1, 1):
            pezzo(sfera((-0.05, s * 0.19, TZ - 0.13), 0.09, m, scala=(1.1, 0.75, 2.2)), R)
        borse(R)
        return R

    def riccio():
        R = base(4, "#b5622e", pelle="#d99c74", disperato=False)
        m = col("Capelli 4", "#2a1a10", rough=0.85)
        for k in range(26):
            a = k * 2.399963
            z = 1 - (k + 0.5) / 26 * 0.95
            q = math.sqrt(1 - z * z)
            x = q * math.cos(a)
            if x > 0.35 and z < 0.72:
                continue
            pezzo(sfera((R0 * x - 0.03, R0 * q * math.sin(a), TZ + R0 * z), 0.075, m, seg=16), R)
        pezzo(sfera((0.045, 0, TZ - 0.115), 0.155, m, scala=(1, 1.12, 0.72)), R)
        pezzo(sfera((R0 * 0.93, 0, TZ - 0.105), 0.04, col("Bocca", "#5a1a1a"), scala=(0.45, 1.3, 0.35)), R)
        return R

    def pendolare():
        R = base(5, "#3d5a80")
        m = calotta(R, 5, "#6a4326", dz=0.0)
        L = col("Lana", "#c8553d", rough=0.95)
        pezzo(sfera((-0.02, 0, TZ + 0.1), R0 * 1.03, L, seg=32, scala=(1, 1.03, 0.92)), R)
        pezzo(cil((-0.02, 0, TZ + 0.095), R0 * 1.1, 0.06, "z", col("Risvolto", "#f0e2c8", rough=0.95), lati=40), R)
        pezzo(sfera((-0.03, 0, TZ + 0.33), 0.055, col("Risvolto", "#f0e2c8", rough=0.95)), R)
        pezzo(cil((0, 0, 0.63), 0.15, 0.09, "z", L, lati=32, r2=0.13), R)
        return R

    def caschetto():
        R = base(6, "#e0b13c", disperato=False, occhiali=True)
        m = calotta(R, 6, "#a8431f", scala=(1, 1.12, 1.0))
        for s in (-1, 1):
            pezzo(sfera((-0.01, s * 0.2, TZ - 0.05), 0.085, m, scala=(1.2, 0.6, 1.6)), R)
        pezzo(sfera((0.1, 0, TZ + 0.16), 0.12, m, scala=(0.75, 1.35, 0.42)), R)
        return R

    def stempiato():
        R = base(7, "#6c6f7d", cravatta="#2563eb")
        m = col("Capelli 7", "#3a2a20", rough=0.8)
        for s in (-1, 1):
            pezzo(sfera((-0.06, s * 0.17, TZ + 0.0), 0.1, m, scala=(1.2, 0.6, 1)), R)
        for k in (-1, 0, 1):
            pezzo(tubo([(-0.1, -0.15, TZ + 0.13 + k * 0.01), (0.02 + k * 0.04, 0, TZ + 0.232), (-0.06 + k * 0.03, 0.15, TZ + 0.15)], 0.008, m), R)
        borse(R)
        sudore(R)
        return R

    S.pulisci()
    os.makedirs(P.OUT, exist_ok=True)
    sc = P.studio(0.79, 0.79, 0.94, LATO * 2, LATO * 2, elev=3.0)
    sc.cycles.samples = 64
    tutti = [f() for f in (neolaureato, chignon, veterano, capelli_lunghi, riccio, pendolare, caschetto, stempiato)]
    for i, R in enumerate(tutti):
        R.rotation_euler = (0, 0, math.radians(-68 if i % 2 else -112))
        for altro in tutti:
            P.nascondi([altro], altro is not R)
        P.rendi(f"ritratto_{i}")


if __name__ == "__main__":
    if "--" in sys.argv:
        rendi_tutti()
    else:
        impacchetta(sys.argv[1])
