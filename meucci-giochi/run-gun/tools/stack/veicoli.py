# I veicoli e gli oggetti dell'intermezzo LA FUGA, fatti con la skill sprite-stacking (danielwh2/sprite-stacking):
#   1. disegno le quattro viste (sopra, lato, davanti, dietro) pixel per pixel, con il contorno di 1 px;
#   2. la skill le intaglia in una pila di fette (views_to_slices);
#   3. pre-calcolo ogni oggetto a N angolazioni col suo renderer (render_stack_image) e scrivo i pixel in
#      assets/stack_data.js, in tratti orizzontali (x, y, lunghezza, colore), più quali pixel sono luminosi (fari, luci).
# Il gioco li disegna nel G-buffer di pixelcore: prendono la luce della scena (lampioni, fari, esplosioni).
#
#   python tools/stack/veicoli.py          (scrive anche tools/stack/out/<nome>_sheet.png e _check.png da guardare)
import sys, json, math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SKILL = Path(r"G:\Progetti_Giochi\_vendor\sprite-stacking\skills\sprite-stacking\scripts")
sys.path.insert(0, str(SKILL))
import views_to_slices as VS  # noqa: E402

OUT = ROOT / "tools" / "stack" / "out"; OUT.mkdir(parents=True, exist_ok=True)
INK = (20, 22, 30)
TIRE, HUB = (14, 15, 20), (110, 120, 140)
GLASS, GLINT = (29, 34, 48), (128, 240, 255)
HEAD, TAIL = (255, 246, 232), (255, 72, 48)


def canvas(w, h):
    return np.zeros((h, w, 4), np.uint8)


def R(a, x, y, w, h, c):
    """rettangolo pieno (x, y, larghezza, altezza) nel colore c, opaco"""
    a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (*c, 255)


def outline(a):
    """il contorno di 1 px intorno alla sagoma (la skill lo toglie e lo usa per riconoscere le viste)"""
    h, w = a.shape[:2]
    b = canvas(w + 2, h + 2); b[1:-1, 1:-1] = a
    m = b[..., 3] > 0; p = np.pad(m, 1)
    ring = ~m & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:])
    b[ring] = (*INK, 255)
    return b


def sheet(views, name):
    """le quattro viste in fila su bianco, ingrandite 8x, con 40 px fra l'una e l'altra"""
    big = [np.array(Image.fromarray(outline(v)).resize((v.shape[1] * 8 + 16, v.shape[0] * 8 + 16), Image.NEAREST)) for v in views]
    H = max(v.shape[0] for v in big) + 80; W = sum(v.shape[1] for v in big) + 40 * 5
    s = np.full((H, W, 4), 255, np.uint8); x = 40
    for v in big:
        y = (H - v.shape[0]) // 2
        alpha = v[..., 3:4] / 255.0
        s[y:y + v.shape[0], x:x + v.shape[1], :3] = (v[..., :3] * alpha + s[y:y + v.shape[0], x:x + v.shape[1], :3] * (1 - alpha)).astype(np.uint8)
        x += v.shape[1] + 40
    Image.fromarray(s).save(OUT / f"{name}_sheet.png")
    return s


def car(L, W, H, body, stripe=None, cabin=(0.28, 0.62), roof_h=4, taxi=False, van=False):
    """un'auto: body = (scuro, medio, chiaro). Viste: TOP (W x L, muso in basso), SIDE (L x H, muso a sinistra), FRONT, BACK"""
    d, m, l = body
    c0, c1 = round(L * cabin[0]), round(L * cabin[1])            # tetto, in righe della vista dall'alto contate dal retro
    wr, wf = (round(L * 0.16), round(L * 0.30)), (round(L * 0.70), round(L * 0.84))   # ruote dietro e davanti
    # --- dall'alto: riga 0 = retro, riga L-1 = muso
    top = canvas(W, L)
    for (r0, r1) in (wr, wf): R(top, 0, r0, 1, r1 - r0, TIRE); R(top, W - 1, r0, 1, r1 - r0, TIRE)
    R(top, 1, 0, W - 2, L, m); R(top, 1, 0, 1, L, d); R(top, W - 2, 0, 1, L, d)
    R(top, 1, 0, W - 2, 1, d); R(top, 1, L - 1, W - 2, 1, d)
    if van:
        R(top, 2, c0 - 2, W - 4, 2, l); R(top, 2, c0, W - 4, L - c0 - 1, l)   # tetto lungo e chiaro
        R(top, 2, c1 + 1, W - 4, 3, GLASS); R(top, 3, c1 + 1, 2, 1, GLINT)    # parabrezza
    else:
        R(top, 2, c0 - 4, W - 4, 4, GLASS)                                    # lunotto
        R(top, 2, c0, W - 4, c1 - c0, l)                                      # tetto
        R(top, 2, c1, W - 4, 5, GLASS); R(top, 3, c1 + 1, 2, 1, GLINT)        # parabrezza
    if stripe: sx = W // 2 - 2; R(top, sx, 1, 4, L - 2, stripe)
    if taxi: R(top, W // 2 - 3, c0 + 2, 6, 3, (255, 242, 184))
    R(top, 2, L - 2, 3, 2, HEAD); R(top, W - 5, L - 2, 3, 2, HEAD)
    R(top, 2, 0, 3, 2, TAIL); R(top, W - 5, 0, 3, 2, TAIL)
    # --- di lato: colonna 0 = muso (riga L-1 dall'alto), colonna L-1 = retro
    side = canvas(L, H)
    rh = roof_h + (2 if taxi else 0)
    R(side, 0, rh, L, H - rh - 2, m); R(side, 0, H - 4, L, 1, d); R(side, 0, rh, L, 1, l)
    if van:
        R(side, 0, 0, L - (c0 - 2), rh, m); R(side, 0, 0, L - (c0 - 2), 1, l)
        R(side, 1, 1, 4, rh - 1, GLASS); R(side, 2, 1, 1, 1, GLINT)
        for k in range(7, L - c0 - 2, 6): R(side, k, 1, 4, 2, GLASS)
    else:
        a0, a1 = L - 1 - (c1 + 4), L - 1 - (c0 - 4)                           # il tetto con i vetri, visto di lato
        R(side, a0 + 1, 2 if taxi else 0, a1 - a0 - 1, rh - (2 if taxi else 0), m)
        R(side, a0 + 1, 2 if taxi else 0, a1 - a0 - 1, 1, l)
        R(side, a0 + 2, (3 if taxi else 1), (a1 - a0) // 2 - 2, rh - (3 if taxi else 1), GLASS)
        R(side, a0 + (a1 - a0) // 2 + 1, (3 if taxi else 1), (a1 - a0) // 2 - 2, rh - (3 if taxi else 1), GLASS)
        R(side, a0 + 3, (3 if taxi else 1), 2, 1, GLINT)
        if taxi: R(side, a0 + (a1 - a0) // 2 - 3, 0, 6, 2, (255, 242, 184))
    if stripe: R(side, 0, rh + 2, L, 2, stripe)
    if taxi:
        for k in range(0, L, 4): R(side, k, rh + 2, 2, 1, INK); R(side, k + 2, rh + 3, 2, 1, INK)
    R(side, 0, rh + 1, 1, 2, HEAD); R(side, L - 1, rh + 1, 1, 2, TAIL)
    for (r0, r1) in (wf, wr):                                                 # le ruote (muso a sinistra)
        x0 = L - r1
        R(side, x0, H - 4, r1 - r0, 4, TIRE); R(side, x0 + (r1 - r0) // 2 - 1, H - 3, 2, 2, HUB)
    # --- davanti e dietro (larghezza W, altezza H)
    def end(lights, glass_rows):
        e = canvas(W, H)
        R(e, 0, H - 4, 2, 4, TIRE); R(e, W - 2, H - 4, 2, 4, TIRE)
        R(e, 1, rh, W - 2, H - rh - 2, m); R(e, 1, rh, W - 2, 1, l); R(e, 1, H - 3, W - 2, 1, d)
        if van: R(e, 1, 0, W - 2, rh, m); R(e, 1, 0, W - 2, 1, l)
        else: R(e, 2, 2 if taxi else 0, W - 4, rh - (2 if taxi else 0), m); R(e, 2, 2 if taxi else 0, W - 4, 1, l)
        if glass_rows: R(e, 3, glass_rows[0], W - 6, glass_rows[1], GLASS); R(e, 4, glass_rows[0], 2, 1, GLINT)
        if taxi: R(e, W // 2 - 3, 0, 6, 2, (255, 242, 184))
        if stripe: R(e, W // 2 - 2, rh, 4, H - rh - 3, stripe)
        R(e, 2, rh + 1, 3, 2, lights); R(e, W - 5, rh + 1, 3, 2, lights)
        return e
    front = end(HEAD, (1 if not taxi else 3, rh - (1 if not taxi else 3)))
    back = end(TAIL, (1 if not taxi else 3, rh - (1 if not taxi else 3)))
    if not van: R(front, W // 2 - 3, rh + 2, 6, 2, d)                         # la griglia
    return [top, side, front, back]


def drone():
    """il drone a quattro rotori: dall'alto una X con i quattro dischi, il corpo al centro con l'occhio rosso davanti"""
    S, H = 20, 7
    top = canvas(S, S)
    yy, xx = np.mgrid[0:S, 0:S]
    for cx, cy in ((4, 4), (15, 4), (4, 15), (15, 15)):
        disc = (xx - cx) ** 2 + (yy - cy) ** 2 <= 14
        top[disc] = (125, 136, 156, 255)
        top[(xx - cx) ** 2 + (yy - cy) ** 2 <= 2] = (64, 73, 92, 255)
    for k in range(4, 16): R(top, k, k, 2, 2, (64, 73, 92)); R(top, k, 19 - k, 2, 2, (64, 73, 92))
    R(top, 7, 6, 6, 8, (125, 136, 156)); R(top, 8, 7, 4, 6, (199, 208, 220)); R(top, 9, 13, 2, 2, (255, 72, 48))
    side = canvas(S, H)
    R(side, 1, 0, 7, 2, (125, 136, 156)); R(side, 12, 0, 7, 2, (125, 136, 156))       # i rotori, 2 px (non sfarfallano)
    R(side, 3, 2, 2, 2, (64, 73, 92)); R(side, 15, 2, 2, 2, (64, 73, 92))
    R(side, 6, 2, 8, 4, (125, 136, 156)); R(side, 6, 2, 8, 1, (199, 208, 220)); R(side, 6, 4, 2, 2, (255, 72, 48))
    R(side, 9, 6, 2, 1, (64, 73, 92))
    front = canvas(S, H)
    R(front, 1, 0, 7, 2, (125, 136, 156)); R(front, 12, 0, 7, 2, (125, 136, 156))
    R(front, 3, 2, 2, 2, (64, 73, 92)); R(front, 15, 2, 2, 2, (64, 73, 92))
    R(front, 6, 2, 8, 4, (125, 136, 156)); R(front, 6, 2, 8, 1, (199, 208, 220)); R(front, 9, 3, 2, 2, (255, 72, 48))
    R(front, 9, 6, 2, 1, (64, 73, 92))
    back = front.copy(); R(back, 9, 3, 2, 2, (64, 73, 92))
    return [top, side, front, back]


def transenna():
    """la transenna dei lavori: tavole a strisce rosse e bianche su due gambe, la lampada gialla in cima"""
    L, W, H = 22, 4, 9
    top = canvas(W, L); R(top, 0, 0, W, L, (200, 60, 40))
    for k in range(0, L, 6): R(top, 0, k, W, 3, (230, 226, 220))
    R(top, 1, L // 2 - 1, 2, 2, (255, 208, 64))
    side = canvas(L, H)
    R(side, L // 2 - 1, 0, 2, 2, (255, 208, 64))
    for k in range(0, L, 6): R(side, k, 2, 3, 3, (230, 226, 220)); R(side, k + 3, 2, 3, 3, (200, 60, 40))
    R(side, 0, 5, L, 1, (64, 73, 92))
    R(side, 2, 6, 2, 3, (64, 73, 92)); R(side, L - 4, 6, 2, 3, (64, 73, 92))
    end = canvas(W, H); R(end, 1, 0, 2, 2, (255, 208, 64)); R(end, 0, 2, W, 3, (200, 60, 40)); R(end, 0, 5, W, 1, (64, 73, 92)); R(end, 1, 6, 2, 3, (64, 73, 92))
    return [top, side, end, end.copy()]


OGGETTI = {
    # nome: (viste, angolazioni, opzioni della skill)
    "auto": (car(32, 16, 10, ((138, 60, 34), (192, 104, 58), (232, 160, 112)), stripe=(32, 160, 192)), 32, {"top_nose": "down"}),
    "taxi": (car(32, 16, 12, ((176, 128, 16), (230, 180, 40), (255, 222, 120)), taxi=True), 16, {"top_nose": "down"}),
    "furgone": (car(36, 17, 14, ((20, 64, 63), (42, 116, 112), (90, 176, 164)), cabin=(0.30, 0.66), roof_h=6, van=True), 16, {"top_nose": "down"}),
    "drone": (drone(), 16, {"top_nose": "down"}),
    "transenna": (transenna(), 16, {"top_nose": "down"}),
}

SQUASH = 0.75


def bake(vol, n_ang):
    """le N angolazioni: tratti orizzontali [x, y, lunghezza, colore (+256 se luminoso)] rispetto al piede"""
    emis = VS.detect_emissive(vol)[..., 3] > 0
    v2 = vol.copy(); v2[..., 3] = np.where(vol[..., 3] > 0, np.where(emis, 254, 255), 0)
    n, h, w = vol.shape[:3]
    diag = int(math.ceil(math.hypot(w, h))) + 8
    lift_max = int(math.ceil((n - 1) * 1.0)); cw = diag + 12
    ch = int(math.ceil(diag * SQUASH)) + lift_max + 16
    ax, ay = cw // 2, ch - int(math.ceil(diag * SQUASH / 2)) - 6
    pal, frames = {}, []
    for k in range(n_ang):
        img = np.array(VS.render_stack_image(v2, 360.0 * k / n_ang, squash=SQUASH, shadow=False, outline=True))
        runs = []
        for y in range(img.shape[0]):
            row = img[y]; x = 0
            while x < img.shape[1]:
                if row[x, 3] == 0: x += 1; continue
                key = (int(row[x, 0]) << 16) | (int(row[x, 1]) << 8) | int(row[x, 2])
                e = row[x, 3] == 254
                x1 = x + 1
                while x1 < img.shape[1] and row[x1, 3] == row[x, 3] and tuple(row[x1, :3]) == tuple(row[x, :3]): x1 += 1
                ci = pal.setdefault(key, len(pal))
                runs += [x - ax, y - ay, x1 - x, ci + (256 if e else 0)]
                x = x1
        frames.append(runs)
    return {"angoli": n_ang, "pal": list(pal.keys()), "frames": frames}


def main():
    data = {}
    for name, (views, n_ang, opts) in OGGETTI.items():
        sh = sheet(views, name)
        # fette = altezza nativa della vista di lato col contorno: le fette ricadono sui pixel disegnati
        vol, dviews = VS.views_to_slices(sh, slices=views[1].shape[0] + 2, colours=0, shade=0.15, **opts)
        VS.build_preview(vol, dviews, OUT / f"{name}_check.png")
        for z0, z1 in VS.thin_runs(vol): print(f"  attenzione {name}: fette {z0}-{z1} con parti di 1 px")
        data[name] = bake(vol, n_ang)
        nr = sum(len(f) // 4 for f in data[name]["frames"])
        print(f"{name}: {vol.shape[0]} fette {vol.shape[2]}x{vol.shape[1]}, {n_ang} angolazioni, {nr} tratti, {len(data[name]['pal'])} colori")
    js = "// generato da tools/stack/veicoli.py (skill sprite-stacking): NON modificare a mano\nexport default " + json.dumps(data, separators=(",", ":")) + ";\n"
    (ROOT / "assets" / "stack_data.js").write_text(js, encoding="utf-8")
    print("assets/stack_data.js", len(js) // 1024, "KB")


if __name__ == "__main__":
    main()
