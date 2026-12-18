# Il Peschereccio Corazzato ("LIBECCIO"), Boss del Livello 5 (Porto dei Pescatori).
# Modellato in Blender 5.2 e consegnato a pixelcore come PASSAGGI (normale + materiale + profondita')
# nello stesso formato di assets/cisterna_blender.js (paintBlender).
#
#   $env:PYTHONUTF8=1; & "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/blender/peschereccio.py
#
# Coordinate (1 unita' Blender = 1 px di gioco):
#   Origine (0, 0, 0) = (b.x, deckY(b, 0)): centro nave sul ponte.
#   -X = prua (verso l'eroina a sinistra), +X = poppa (destra), +Z = su, -Y = verso camera.
#   I punti deboli mobili/distruttibili restano dinamici in drawBoss:
#     - Cannone a prua: cupola mobile su (-58, +15) -> qui cuociamo la barbetta corazzata (-71..-45, z 0..9)
#     - Gru centrale: cabina/braccio mobili su (-11, +13) -> qui cuociamo la ralla/basamento (-22..0, z 0..4)
#     - Plancia: persiane/vetri e mitragliatrice in (+18..+56, z +15..+25) -> vani incassati pronti all'overlay
#     - Radar rotante (z +89) e luce d'albero (z +92) -> dinamici sopra l'albero cotto fino a z +85.
import bpy, bmesh, math, os, json, random, sys
import numpy as np
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools', 'blender', 'out')
os.makedirs(OUT, exist_ok=True)

# Cartella opzionale per la scheda QA (passata dopo -- --qa-dir <path>)
QA_DIR = OUT
if '--' in sys.argv:
    extra = sys.argv[sys.argv.index('--') + 1:]
    if '--qa-dir' in extra:
        QA_DIR = extra[extra.index('--qa-dir') + 1]
        os.makedirs(QA_DIR, exist_ok=True)

W, H, SS = 160, 122, 4
TILT = 6.0
random.seed(501)

# ---------------------------------------------------------------- scena vuota, Cycles GPU
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'OPTIX'
    pr.get_devices()
    for d in pr.devices:
        d.use = True
    sc.cycles.device = 'GPU'
except Exception as e:
    print('GPU OPTIX non disponibile, ripiego CPU:', e)

sc.render.resolution_x = W * SS
sc.render.resolution_y = H * SS
sc.render.resolution_percentage = 100
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
world = bpy.data.worlds.new('w')
sc.world = world
world.color = (0, 0, 0)

# ---------------------------------------------------------------- materiali a 3 passaggi (compatibili con cisterna.py)
# Mappa Material ID -> rampe esistenti della palette 'pescatori' (0 nuovi colori!):
#   1 = Acciaio corazzato / fascia rivettata / barbetta / albero -> STONE (body 5)
#   2 = Scafo verniciato blu mare                                -> SEA (body 2)
#   3 = Opera viva rossa / fumaiolo / salvagente                 -> ROSSO_LIG (body 3)
#   4 = Plancia bianca/crema / fascia fumaiolo                   -> LIME (body 10)
#   5 = Ponte in legno / reti / casse                            -> WOOD (body 3)
#   6 = Ruggine / catena ancora / ombrinali / scarichi           -> RUST (body 2)
#   7 = Vetri scuri plancia / interni incassati / oblo'          -> STONE (body 1)
#   8 = Accenti ottone / galleggianti / maniglie / bordo         -> OCHRE (body 4)
MATS = {}
def mat(name, mid, tint=0, base=(0.5, 0.5, 0.5)):
    key = (name, tint)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(f'{name}_{tint}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    ma = nt.nodes.new('ShaderNodeVectorMath')
    ma.operation = 'MULTIPLY_ADD'
    ma.inputs[1].default_value = (0.5, 0.5, 0.5)
    ma.inputs[2].default_value = (0.5, 0.5, 0.5)
    nt.links.new(geo.outputs['Normal'], ma.inputs[0])
    eN = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(ma.outputs[0], eN.inputs['Color'])
    eI = nt.nodes.new('ShaderNodeEmission')
    eI.inputs['Color'].default_value = (mid / 10.0, (tint + 2) / 10.0, 0.0, 1.0)
    cam_n = nt.nodes.new('ShaderNodeCameraData')
    dv = nt.nodes.new('ShaderNodeMath')
    dv.operation = 'DIVIDE'
    dv.inputs[1].default_value = 1000.0
    nt.links.new(cam_n.outputs['View Z Depth'], dv.inputs[0])
    eD = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(dv.outputs[0], eD.inputs['Color'])
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = (*base, 1.0)
    bs.inputs['Roughness'].default_value = 0.55
    m['_n'], m['_i'], m['_d'], m['_b'] = eN.name, eI.name, eD.name, bs.name
    MATS[key] = m
    return m

def set_pass(kind):
    for m in MATS.values():
        nt = m.node_tree
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        nt.links.new(nt.nodes[m['_' + kind]].outputs[0], out.inputs['Surface'])

def link_mesh(name, bm, m, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    sc.collection.objects.link(obj)
    obj.data.materials.append(m)
    for p in obj.data.polygons:
        p.use_smooth = smooth
    return obj

def put(obj, m, smooth=False):
    obj.data.materials.clear()
    obj.data.materials.append(m)
    for p in obj.data.polygons:
        p.use_smooth = smooth
    return obj

def box(x, y, z, sx, sy, sz, m, rot=(0, 0, 0), bevel=0.0, smooth=False):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect='EDGES', clamp_overlap=True)
    if any(rot):
        bmesh.ops.rotate(bm, matrix=Euler(rot, 'XYZ').to_matrix(), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    return link_mesh('box', bm, m, smooth=smooth)

def cyl(x, y, z, r1, d, m, v=24, smooth=True, r2=None, rot=(0, 0, 0), sx=1.0, sy=1.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=v, radius1=r1, radius2=(r1 if r2 is None else r2), depth=d)
    if sx != 1.0 or sy != 1.0:
        bmesh.ops.scale(bm, vec=(sx, sy, 1.0), verts=bm.verts)
    if any(rot):
        bmesh.ops.rotate(bm, matrix=Euler(rot, 'XYZ').to_matrix(), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    return link_mesh('cyl', bm, m, smooth=smooth)

def sphere(x, y, z, r, m, sx=1.0, sy=1.0, sz=1.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    return link_mesh('sph', bm, m, smooth=True)

def torus_y(x, y, z, R, r, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=24, minor_segments=10,
                                     location=(x, y, z), rotation=(math.radians(90), 0, 0))
    return put(bpy.context.object, m, True)

# Materiali
STEEL = lambda t=0: mat('steel', 1, t, (0.34, 0.37, 0.43))
HULL_B = lambda t=0: mat('hull_blue', 2, t, (0.10, 0.25, 0.40))
RED_M = lambda t=0: mat('red', 3, t, (0.62, 0.16, 0.14))
CREAM = lambda t=0: mat('cream', 4, t, (0.86, 0.80, 0.68))
WOOD = lambda t=0: mat('wood', 5, t, (0.45, 0.30, 0.16))
RUST = lambda t=0: mat('rust', 6, t, (0.44, 0.18, 0.10))
DARK = lambda t=0: mat('dark', 7, t, (0.08, 0.10, 0.14))
BRASS = lambda t=0: mat('brass', 8, t, (0.82, 0.56, 0.22))

# ---------------------------------------------------------------- 1. SCAFO CORAZZATO (bmesh loft curvo 3D)
# Sezioni trasversali da prua (-78) a poppa (+74): raggio Y (semi-larghezza) e curva chiglia/bulwark.
def build_hull_band(z_top_fn, z_bot_fn, y_out_fn, x_list, m, y_flare=0.0):
    bm = bmesh.new()
    rings = []
    for x in x_list:
        zt = z_top_fn(x)
        zb = z_bot_fn(x)
        if zt <= zb + 0.1:
            continue
        yo = max(1.0, y_out_fn(x))
        # 5 punti sul lato frontale (-Y) per curvatura morbida della fiancata + 2 sul retro (+Y)
        pts = [
            (x, -yo * (0.96 + y_flare), zt),
            (x, -yo * 1.04, zt * 0.65 + zb * 0.35),
            (x, -yo * 1.00, zt * 0.30 + zb * 0.70),
            (x, -yo * 0.84, zb),
            (x,  yo * 0.84, zb),
            (x,  yo * 0.96, zt),
        ]
        rings.append([bm.verts.new(p) for p in pts])
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        n = len(r0)
        for k in range(n):
            k2 = (k + 1) % n
            bm.faces.new((r0[k], r1[k], r1[k2], r0[k2]))
    if rings:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh('hull_band', bm, m, smooth=True)

def sheer_z(x):
    # Falchetta: si alza verso prua (-78..-60) fino a +11
    if x < -56:
        t = (-56.0 - x) / 22.0
        return 4.0 + 7.2 * (t ** 1.25)
    if x > 62:
        t = (x - 62.0) / 12.0
        return 4.0 + 1.5 * t
    return 4.0

def keel_z(x):
    # Profilo chiglia: prua slanciata verso l'indietro, poppa tonda
    if x < -60:
        t = max(0.0, (x + 78.0) / 18.0)
        return -5.0 - 27.0 * (t ** 0.72)
    if x > 60:
        t = max(0.0, (74.0 - x) / 14.0)
        return -10.0 - 22.0 * (t ** 0.65)
    return -32.0

def beam_y(x):
    # Semi-larghezza scafo: appuntita a prua, larga al centro, tonda a poppa
    if x < -42:
        t = max(0.0, (x + 78.0) / 36.0)
        return 2.0 + 17.0 * (t ** 0.65)
    if x > 50:
        t = max(0.0, (74.0 - x) / 24.0)
        return 4.0 + 15.0 * (t ** 0.60)
    return 19.0

XS_HULL = [-78, -74, -70, -66, -62, -56, -46, -32, -16, 0, 16, 32, 48, 58, 66, 71, 74]

# Opera viva rossa (z -32..-22)
build_hull_band(lambda x: min(-22.0, sheer_z(x) - 2.0), keel_z, lambda x: beam_y(x) * 0.90, XS_HULL, RED_M(0))
# Scafo blu mare (z -22..-12)
build_hull_band(lambda x: min(-12.0, sheer_z(x) - 1.5), lambda x: max(-22.2, keel_z(x)), lambda x: beam_y(x) * 0.98, XS_HULL, HULL_B(0))
# Fascia corazzata grigia (z -12..0) leggermente sporgente
build_hull_band(lambda x: 0.4, lambda x: max(-12.4, keel_z(x)), lambda x: beam_y(x) * 1.03, XS_HULL, STEEL(0))
# Falchetta rialzata (z 0..sheer)
build_hull_band(sheer_z, lambda x: 0.0, lambda x: beam_y(x) * 1.00, XS_HULL, STEEL(1), y_flare=0.05)

# Rostro corazzato di prua (coerente con la carica "ram" in Fase 3! Margine pulito a sinistra)
box(-75.8, 0.0, -4.0, 5.4, 5.0, 16.5, STEEL(-1), rot=(0, math.radians(-20), 0), bevel=0.6)
box(-77.4, 0.0, -4.8, 2.4, 2.4, 13.0, STEEL(1), rot=(0, math.radians(-20), 0), bevel=0.4)

# Corrimano / bordo superiore falchetta continuo (niente denti 1px) + bitte d'ormeggio + ponte in legno
build_hull_band(lambda x: sheer_z(x) + 1.4, lambda x: sheer_z(x) - 0.3, lambda x: beam_y(x) * 1.04, XS_HULL, STEEL(2), y_flare=0.04)
for bx in (-45.0, -24.0, 7.0):
    cyl(bx, -beam_y(bx) * 0.90, 5.4, 1.3, 2.8, STEEL(-1), v=12)
    cyl(bx, -beam_y(bx) * 0.90, 6.8, 1.8, 0.8, STEEL(1), v=12)
# Ponte in doghe (z = -0.5..+0.5)
for x in range(-66, 70, 8):
    yo = beam_y(x) * 0.94
    t = random.choice((-1, 0, 0, 1))
    box(x, 0.0, 0.1, 7.6, yo * 1.9, 1.0, WOOD(t))

# Piastre corazzate sporgenti (smusso piatto a 45°: acciaio teso da corazzata, niente effetto cuscino!)
for idx, px in enumerate(range(-64, 68, 16)):
    yo = beam_y(px) * 1.05
    t = -1 if (idx % 3 == 0) else (1 if idx % 3 == 1 else 0)
    # Piastra smussata nitida con fuga verticale scura tra una piastra e l'altra
    box(px, -yo, -6.5, 14.2, 2.4, 10.4, STEEL(t), bevel=0.65)
    # Rivetti agli angoli
    for rx in (-5.2, 0.0, 5.2):
        for rz in (-2.6, -10.4):
            sphere(px + rx, -yo - 1.2, rz, 0.72, STEEL(2))
# Listelli corazzati continui sopra e sotto la fascia piastre
build_hull_band(lambda x: 0.1, lambda x: -1.6, lambda x: beam_y(x) * 1.09, XS_HULL[2:-1], STEEL(1))
build_hull_band(lambda x: -11.4, lambda x: -13.0, lambda x: beam_y(x) * 1.09, XS_HULL[2:-1], STEEL(-1))

# Oblo' sullo scafo blu + ombrinali con colature di ruggine
for ox in (-52, -30, -8, 14, 36, 56):
    yo = beam_y(ox) * 1.01
    if keel_z(ox) < -20:
        torus_y(ox, -yo - 0.5, -16.5, 2.3, 0.75, BRASS(0))
        cyl(ox, -yo - 0.2, -16.5, 1.9, 1.2, DARK(0), v=14, rot=(math.radians(90), 0, 0))
    # Ombrinale + colatura ruggine
    box(ox + 6, -yo - 0.8, -13.0, 2.4, 1.0, 1.4, DARK(0))
    box(ox + 6, -yo - 0.6, -16.5, 1.4, 0.8, 5.5, RUST(0), bevel=0.2)

# Cubia e ancora pesante a prua (-70, z -4..-24)
torus_y(-69.5, -beam_y(-69.5) * 1.08, -4.5, 2.4, 0.8, STEEL(-1))
cyl(-69.5, -beam_y(-69.5) * 1.05, -4.5, 1.8, 1.5, DARK(0), v=12, rot=(math.radians(90), 0, 0))
for k in range(6):
    torus_y(-69.5 + (k % 2) * 0.6, -beam_y(-69.5) * 1.08 - 0.4, -8.0 - k * 2.8, 1.2, 0.5, RUST(0))
# Marre dell'ancora
box(-69.5, -beam_y(-69.5) * 1.12, -23.5, 7.0, 1.8, 2.0, RUST(-1), bevel=0.4)
box(-69.5, -beam_y(-69.5) * 1.12, -21.0, 2.0, 1.8, 6.0, RUST(-1), bevel=0.4)

# ---------------------------------------------------------------- 2. BARBETTA CANNONE A PRUA (-71..-45, z 0..+9)
# Lascia libero (-58, +15) per la cupola e canna mobili di Fase 1!
cyl(-58.0, 0.0, 4.5, 13.5, 9.0, STEEL(0), v=24, r2=11.8)
cyl(-58.0, 0.0, 9.2, 12.2, 1.6, STEEL(1), v=24)  # anello di rotazione
for a_deg in range(-150, -25, 25):
    a = math.radians(a_deg)
    box(-58.0 + math.cos(a) * 12.8, math.sin(a) * 12.8, 4.2, 1.6, 1.8, 7.5, STEEL(-1), rot=(0, 0, a), bevel=0.3)

# ---------------------------------------------------------------- 3. RETI AMMUCCHIATE & BASAMENTO GRU (-44..+12)
# Cumulo di reti con galleggianti arancio (-42..-26, z 0..+9)
for (nx, ny, nz, rx, ry, rz) in [
    (-35, -3, 3.0, 8.0, 6.0, 4.2),
    (-39, -5, 2.2, 5.2, 4.5, 3.2),
    (-30, -4, 2.5, 5.5, 5.0, 3.5),
    (-35, -2, 6.2, 5.2, 4.2, 3.0),
]:
    sphere(nx, ny, nz, 1.0, WOOD(random.choice((-1, 0, 1))), sx=rx, sy=ry, sz=rz)
for (fx, fy, fz) in [(-41, -7, 4.0), (-35, -8, 5.2), (-30, -7, 3.8), (-37, -6, 7.8)]:
    sphere(fx, fy, fz, 1.5, BRASS(1))

# Ralla/basamento della gru (-22..0, z 0..+6) - cabina e braccio restano mobili/distruttibili in drawBoss
cyl(-11.0, 0.0, 2.7, 11.2, 5.4, STEEL(-1), v=24, r2=10.4)
cyl(-11.0, 0.0, 5.8, 10.2, 1.2, BRASS(0), v=24)

# ---------------------------------------------------------------- 4. PLANCIA CORAZZATA (+14..+58, z 0..+48)
# Livello inferiore corazzato (+14..+58, z 0..+14)
box(36.0, 0.0, 7.0, 44.0, 26.0, 14.0, CREAM(-1), bevel=1.0)
# Cornice marcapiano / parapetto (+13..+59, z +11..+13)
box(36.0, -1.0, 12.2, 46.5, 28.0, 2.4, STEEL(1), bevel=0.5)
# Livello superiore plancia (+14..+58, z +13..+44)
box(36.0, 0.0, 28.5, 44.0, 25.0, 31.0, CREAM(0), bevel=1.0)
# Contrafforti laterali corazzati ai fianchi della plancia (rompono il cubo piatto!)
box(14.5, -2.0, 22.0, 3.6, 26.5, 43.0, STEEL(0), bevel=0.7)
box(57.5, -2.0, 22.0, 3.6, 26.5, 43.0, STEEL(0), bevel=0.7)
# Visiera/tetto corazzato sporgente (+11..+61, z +44..+49) con spiovente frontale
box(36.0, -1.5, 46.0, 50.0, 29.0, 4.2, STEEL(0), bevel=0.9)
box(36.0, -15.5, 44.8, 49.0, 3.5, 2.8, STEEL(1), rot=(math.radians(24), 0, 0), bevel=0.5)
# Parapetto sul tetto della plancia + ventilatori a fungo
box(36.0, -13.0, 49.5, 46.0, 1.4, 2.4, STEEL(1), bevel=0.3)
for vx in (20, 50):
    cyl(vx, -5.0, 51.0, 2.2, 4.0, STEEL(0), v=14)
    sphere(vx, -5.0, 53.2, 3.2, STEEL(1), sx=1.0, sy=1.0, sz=0.55)

# 4 vani finestra incassati (+18..+56, z +15..+25) con cornici e davanzali veri
# (in gioco drawBoss sovrappone persiane d'acciaio in Fase 1-2 e mitragliatrice in Fase 3!)
box(36.0, -13.3, 14.5, 40.5, 2.2, 1.5, STEEL(1), bevel=0.3)   # davanzale continuo
box(36.0, -13.9, 26.4, 41.2, 3.2, 2.0, STEEL(-1), rot=(math.radians(18), 0, 0), bevel=0.35)  # palpebra/visiera inclinata sopra le finestre
for k in range(4):
    wx = 22.0 + k * 10.0
    box(wx, -12.6, 20.3, 7.6, 1.6, 9.6, DARK(0))
    # Montanti fra le finestre
    box(wx - 4.8, -13.0, 20.3, 2.0, 2.0, 10.4, CREAM(1), bevel=0.3)
box(56.8, -13.0, 20.3, 2.0, 2.0, 10.4, CREAM(1), bevel=0.3)

# Fascia corazzata sopra le finestre (+18..+54, z +30..+40) con prese d'aria/alette
for k in range(3):
    gx = 24.0 + k * 12.0
    box(gx, -13.0, 35.5, 8.5, 1.6, 7.0, STEEL(-1), bevel=0.4)
    for rz in (-2.0, 0.0, 2.0):
        box(gx, -13.8, 35.5 + rz, 7.0, 1.0, 1.0, STEEL(1), rot=(math.radians(20), 0, 0))

# Porta stagna sul ponte (+18..+26, z 0..+10) + salvagente (+47, z +6)
box(22.0, -13.4, 5.2, 8.6, 1.8, 10.2, STEEL(0), bevel=0.5)
box(22.0, -14.1, 5.2, 6.2, 1.0, 8.0, STEEL(-1), bevel=0.3)
sphere(24.4, -14.8, 5.2, 0.75, BRASS(1))  # maniglia ottone
torus_y(47.5, -13.8, 6.5, 3.0, 1.2, RED_M(1))
for a_deg in (0, 90, 180, 270):
    a = math.radians(a_deg)
    box(47.5 + math.cos(a) * 3.0, -14.1, 6.5 + math.sin(a) * 3.0, 1.4, 1.8, 1.4, CREAM(1))

# ---------------------------------------------------------------- 5. ALBERO CORAZZATO (+38, z +48..+85)
# Lascia z +89 (radar rotante) e z +92 (luce di via) dinamici in drawBoss
cyl(38.0, -2.0, 66.5, 2.1, 37.0, STEEL(0), v=16, r2=1.1)
# Croce / pennoni + coffa radar a z +83
box(38.0, -2.0, 70.0, 14.0, 1.4, 1.4, STEEL(1), bevel=0.2)
box(38.0, -2.0, 78.0, 18.0, 1.6, 1.6, STEEL(1), bevel=0.2)
cyl(38.0, -2.0, 83.5, 3.6, 3.0, STEEL(0), v=16, r2=2.8)
# Strallo obliquo dall'albero al tetto (spessore leggibile a 1x)
box(31.0, -2.0, 58.0, 1.7, 1.6, 23.0, STEEL(-1), rot=(0, math.radians(-26), 0))

# ---------------------------------------------------------------- 6. FUMAIOLO CORAZZATO (+60..+71, z 0..+64)
# Fumo dinamico esce a (+65, z +64)
cyl(65.5, 1.0, 26.0, 6.4, 52.0, RED_M(0), v=24, r2=5.4, sx=0.95, sy=1.15)
# Fascia bianca sul fumaiolo (z +48..+53)
cyl(65.5, 1.0, 50.5, 5.75, 5.2, CREAM(1), v=24, r2=5.65, sx=0.96, sy=1.16)
# Corpo rosso sopra la fascia (z +53..+59)
cyl(65.5, 1.0, 56.0, 5.65, 6.0, RED_M(0), v=24, r2=5.5, sx=0.95, sy=1.15)
# Cappuccio nero/acciaio smussato in cima (z +59..+64)
cyl(65.5, 1.0, 61.5, 5.8, 5.0, DARK(0), v=24, r2=5.2, sx=0.96, sy=1.16)
cyl(65.5, 1.0, 64.2, 5.4, 1.2, STEEL(-1), v=24, sx=0.96, sy=1.16)
# Tubi di scarico laterali sul fumaiolo
cyl(59.6, -2.5, 36.0, 1.1, 46.0, RUST(0), v=12)
cyl(71.4, -1.5, 30.0, 1.0, 38.0, STEEL(-1), v=12)
# Fasce metalliche di rinforzo sul fumaiolo
for fz in (18, 34, 46):
    cyl(65.5, 1.0, fz, 6.2, 1.2, STEEL(-1), v=24, sx=0.97, sy=1.17)

# ---------------------------------------------------------------- CAMERA ORTOGRAFICA & 3 PASSAGGI
camd = bpy.data.cameras.new('cam')
camd.type = 'ORTHO'
camd.sensor_fit = 'VERTICAL'
camd.ortho_scale = H
cam = bpy.data.objects.new('cam', camd)
sc.collection.objects.link(cam)
sc.camera = cam

# Centro vista: copre z da -34 a +88 -> centro z = +27, x = 0 (da -80 a +80)
target = Vector((0.0, 0.0, 27.0))
t_rad = math.radians(TILT)
cam.location = target - Vector((0.0, math.cos(t_rad), -math.sin(t_rad))) * 350.0
cam.rotation_euler = (math.radians(90.0 - TILT), 0.0, 0.0)

sc.cycles.samples = 1
sc.cycles.filter_width = 0.01
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '32'
sc.render.image_settings.color_mode = 'RGBA'

def render_pass(kind):
    set_pass(kind)
    p = os.path.join(OUT, f'peschereccio_{kind}.exr')
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(p)
    img.colorspace_settings.name = 'Non-Color'
    a = np.array(img.pixels[:], dtype=np.float32).reshape(H * SS, W * SS, 4)[::-1]
    bpy.data.images.remove(img)
    return a

Np, Ip, Dp = render_pass('n'), render_pass('i'), render_pass('d')

# ---------------------------------------------------------------- DOWNSAMPLE 4x -> 1x (formato identico a cisterna_blender.js)
ids = np.rint(Ip[..., 0] * 10.0).astype(int)
tint = np.rint(Ip[..., 1] * 10.0).astype(int) - 2
cov = Ip[..., 3] > 0.5
idA, tA, nxA, nyA, dA = [], [], [], [], []
for j in range(H):
    for i in range(W):
        sl = (slice(j * SS, (j + 1) * SS), slice(i * SS, (i + 1) * SS))
        c = cov[sl]
        if c.sum() < SS * SS // 2:
            idA.append(0); tA.append(0); nxA.append(0); nyA.append(0); dA.append(0.0)
            continue
        bid = ids[sl][c]
        m = int(np.bincount(bid).argmax())
        sel = c & (ids[sl] == m)
        n = Np[sl][sel][:, :3].mean(0) * 2.0 - 1.0
        n /= (np.linalg.norm(n) or 1.0)
        idA.append(m)
        tA.append(int(np.bincount(tint[sl][sel] + 2).argmax() - 2))
        nxA.append(int(round(n[0] * 127.0)))
        nyA.append(int(round(-n[2] * 127.0)))
        dA.append(float(Dp[sl][sel][:, 0].mean() * 1000.0))

d = np.array(dA)
solid = np.array(idA) > 0
med = float(np.median(d[solid]))
dz = [int(np.clip(round((v - med) * 0.28), -5, 5)) if s else 0 for v, s in zip(dA, solid)]

u = world_to_camera_view(sc, cam, Vector((0.0, 0.0, 0.0)))
anchor = [round(u.x * W - 0.5), round((1.0 - u.y) * H - 0.5)]
data = {'w': W, 'h': H, 'ax': anchor[0], 'ay': anchor[1], 'id': idA, 'tint': tA, 'nx': nxA, 'ny': nyA, 'dz': dz}
js_path = os.path.join(ROOT, 'assets', 'peschereccio_blender.js')
js = '// generato da tools/blender/peschereccio.py: NON modificare a mano\nexport default ' + json.dumps(data, separators=(',', ':')) + ';\n'
with open(js_path, 'w', encoding='utf-8') as f:
    f.write(js)

non_flat = sum(1 for s, nx, ny in zip(solid, nxA, nyA) if s and (abs(nx) >= 16 or abs(ny) >= 16))
pct_nrm = 100.0 * non_flat / max(1, int(solid.sum()))
print(f'peschereccio: {W}x{H} px pieni {int(solid.sum())} ancora {anchor} materiali {sorted(set(idA))} normali_attive {pct_nrm:.1f}%')

# ---------------------------------------------------------------- PROVA STUDIO 4x + SCHEDA QA (albedo / normali / luce / studio)
set_pass('b')
ld = bpy.data.lights.new('sun', 'SUN')
ld.energy = 4.2
ld.color = (1.0, 0.78, 0.52)
lo = bpy.data.objects.new('sun', ld)
sc.collection.objects.link(lo)
lo.rotation_euler = (math.radians(52), 0, math.radians(38))
ld2 = bpy.data.lights.new('fill', 'SUN')
ld2.energy = 1.2
ld2.color = (0.55, 0.52, 0.85)
lo2 = bpy.data.objects.new('fill', ld2)
sc.collection.objects.link(lo2)
lo2.rotation_euler = (math.radians(65), 0, math.radians(-140))

sc.cycles.samples = 24
sc.cycles.filter_width = 1.2
sc.cycles.max_bounces = 3
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_depth = '8'
studio_path = os.path.join(OUT, 'peschereccio_prova.png')
sc.render.filepath = studio_path
bpy.ops.render.render(write_still=True)

# Genera scheda QA 2x2 in QA_DIR usando i dati esportati (verifica 1:1 del pixel-art finale!)
def save_png(path, arr_u8):
    h, w, _ = arr_u8.shape
    img = bpy.data.images.new('tmp_qa', width=w, height=h, alpha=True)
    flat = (arr_u8[::-1].astype(np.float32) / 255.0).ravel()
    img.pixels.foreach_set(flat)
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)

# Colori rappresentativi delle rampe 'pescatori' per anteprima QA
MAT_RGB = {
    0: (28, 30, 44),
    1: (108, 118, 134),  # STONE[5]
    2: (22, 62, 98),     # SEA[2]
    3: (168, 68, 48),    # ROSSO_LIG[3]
    4: (232, 212, 178),  # LIME[10]
    5: (106, 70, 38),    # WOOD[3]
    6: (74, 32, 24),     # RUST[2]
    7: (29, 34, 48),     # STONE[1]
    8: (200, 138, 64),   # OCHRE[4]
}
id_g = np.array(idA, dtype=np.int32).reshape(H, W)
ti_g = np.array(tA, dtype=np.int32).reshape(H, W)
nx_g = np.array(nxA, dtype=np.float32).reshape(H, W) / 127.0
ny_g = np.array(nyA, dtype=np.float32).reshape(H, W) / 127.0
dz_g = np.array(dz, dtype=np.float32).reshape(H, W)

albedo = np.zeros((H, W, 4), dtype=np.uint8)
nrm_vis = np.zeros((H, W, 4), dtype=np.uint8)
lit_vis = np.zeros((H, W, 4), dtype=np.uint8)
depth_vis = np.zeros((H, W, 4), dtype=np.uint8)

# Luce tramonto di Pescatori (sun.dir = [-0.82, 0.57] -> luce viene da destra-alto: toLight = [0.82, -0.57])
lx_d, ly_d = 0.82, -0.57
for j in range(H):
    for i in range(W):
        m = int(id_g[j, i])
        if m == 0:
            albedo[j, i] = (24, 24, 38, 255)
            nrm_vis[j, i] = (128, 128, 128, 255)
            lit_vis[j, i] = (58, 52, 92, 255)
            depth_vis[j, i] = (20, 20, 28, 255)
            continue
        r0, g0, b0 = MAT_RGB[m]
        k_t = 1.0 + ti_g[j, i] * 0.12
        rgb = np.clip(np.array([r0, g0, b0], dtype=np.float32) * k_t, 0, 255)
        albedo[j, i, :3] = rgb.astype(np.uint8); albedo[j, i, 3] = 255
        # Quantizza normale a 8 direzioni come paintBlender
        nx, ny = float(nx_g[j, i]), float(ny_g[j, i])
        mag = math.hypot(nx, ny)
        if mag < 0.15:
            qnx, qny = 0.0, 0.0
        else:
            ang = round(math.atan2(ny, nx) / (math.pi / 4.0)) * (math.pi / 4.0)
            qm = 0.3 if mag < 0.45 else (0.6 if mag < 0.72 else 0.85)
            qnx, qny = math.cos(ang) * qm, math.sin(ang) * qm
        nz = math.sqrt(max(0.0, 1.0 - qnx * qnx - qny * qny))
        nrm_vis[j, i] = (int((qnx * 0.5 + 0.5) * 255), int((-qny * 0.5 + 0.5) * 255), int((nz * 0.5 + 0.5) * 255), 255)
        ndotl = max(-0.5, qnx * lx_d + qny * ly_d)
        l_col = np.array([0.24, 0.20, 0.30]) + np.array([1.0, 0.74, 0.46]) * max(0.0, 0.65 + 0.75 * ndotl)
        lit_vis[j, i, :3] = np.clip(rgb * l_col, 0, 255).astype(np.uint8); lit_vis[j, i, 3] = 255
        dv = int(np.clip(128 - dz_g[j, i] * 22, 20, 245))
        depth_vis[j, i] = (dv, dv, dv, 255)

# Disegna mirini di riferimento dei punti deboli su albedo (verde = ancora, ciano = cannone/gru/plancia)
ax, ay = anchor
for (dx, dy, col) in [(0, 0, (0, 255, 120)), (-58, -15, (255, 80, 80)), (-11, -13, (255, 220, 40)), (34, -19, (80, 230, 255))]:
    px0, py0 = ax + dx, ay + dy
    for q in range(-3, 4):
        if 0 <= px0 + q < W and 0 <= py0 < H: albedo[py0, px0 + q, :3] = col
        if 0 <= px0 < W and 0 <= py0 + q < H: albedo[py0 + q, px0, :3] = col

# Componi scheda 2x2 con zoom 3x nearest-neighbor
Z = 3
up = lambda a: np.repeat(np.repeat(a, Z, axis=0), Z, axis=1)
sheet = np.zeros((H * Z * 2 + 8, W * Z * 2 + 8, 4), dtype=np.uint8)
sheet[:, :] = (14, 14, 20, 255)
sheet[0:H*Z, 0:W*Z] = up(lit_vis)
sheet[0:H*Z, W*Z+8:] = up(nrm_vis)
sheet[H*Z+8:, 0:W*Z] = up(albedo)
sheet[H*Z+8:, W*Z+8:] = up(depth_vis)
qa_path = os.path.join(QA_DIR, 'peschereccio_qa.png')
save_png(qa_path, sheet)
print('QA sheet scritta:', qa_path)
