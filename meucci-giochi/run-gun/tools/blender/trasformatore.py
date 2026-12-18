# Il Trasformatore, Boss del Livello 3 (La Centrale).
# Modellato in Blender 5.2 e consegnato a pixelcore come PASSAGGI (normale + materiale + profondita')
# nello stesso formato di assets/cisterna_blender.js (paintBlender).
#
#   $env:PYTHONUTF8=1; & "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/blender/trasformatore.py
#
# Coordinate (1 unita' Blender = 1 px di gioco):
#   Origine (0, 0, 0) = (b.x, mechBB(b)): centro basso del busto (BT = +46, BB = 0).
#   Orientamento di base: rivolto a SINISTRA (-X, f = -1); in gioco per f = +1 si specchia x e si inverte nx!
#   I pezzi articolati / punti deboli restano dinamici in mechDraw:
#     - Gambe idrauliche e pistoni: perni anca in (+-14, z +4) -> qui cuociamo tamburi anca corazzati
#     - Isolatori di spalla (Fase 2, distruttibili): in (+-38, z +42) -> qui cuociamo spallacci di attacco (+-30..+-35)
#     - Faro mascella (Fase 1): lente emissiva e cono in (-31, z -6) -> qui cuociamo la mascella/palpebra corazzata
#     - Nucleo (Fase 3): piastra bullonata / cuore acceso in (-24, z +5, 14x14) -> qui cuociamo il collare incassato
#     - Archi elettrici in cima: fra gli isolatori (-14, 0, +14, z +61..+64).
import bpy, bmesh, math, os, json, random, sys
import numpy as np
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools', 'blender', 'out')
os.makedirs(OUT, exist_ok=True)

QA_DIR = OUT
if '--' in sys.argv:
    extra = sys.argv[sys.argv.index('--') + 1:]
    if '--qa-dir' in extra:
        QA_DIR = extra[extra.index('--qa-dir') + 1]
        os.makedirs(QA_DIR, exist_ok=True)

W, H, SS = 84, 88, 4
TILT = 7.0
random.seed(301)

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

# ---------------------------------------------------------------- materiali a 3 passaggi
# Mappa Material ID -> rampe esistenti della palette 'porto' (usata in Centrale, 0 nuovi colori!):
#   1 = Acciaio industriale pesante (telaio principale)          -> STONE (body 4)
#   2 = Piastre corazzate / coperchio / alette / spallacci       -> STONE (body 6)
#   3 = Acciaio scuro incassato / prese d'aria / cavita'         -> STONE (body 1)
#   4 = Isolatori di porcellana / rame ossidato / ruggine        -> RUST (body 5)
#   5 = Pannelli cassa trasformatore (verde petrolio)            -> TEAL (body 3)
#   6 = Segnaletica alta tensione gialla                         -> YEL (body 2)
#   7 = Acciaio cromato / cappucci isolatori / bulloni / perni   -> STONE (body 10)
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
    bs.inputs['Roughness'].default_value = 0.45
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

BODY = lambda t=0: mat('body', 1, t, (0.24, 0.27, 0.34))
ARMOR = lambda t=0: mat('armor', 2, t, (0.38, 0.42, 0.50))
DARK = lambda t=0: mat('dark', 3, t, (0.08, 0.10, 0.14))
PORC = lambda t=0: mat('porc', 4, t, (0.64, 0.32, 0.18))
TEAL = lambda t=0: mat('teal', 5, t, (0.14, 0.44, 0.42))
HAZ = lambda t=0: mat('haz', 6, t, (0.94, 0.78, 0.18))
CHROME = lambda t=0: mat('chrome', 7, t, (0.66, 0.72, 0.80))

# ---------------------------------------------------------------- 1. CASSA PRINCIPALE DEL TRASFORMATORE (x -30..+30, z 0..+46)
# Scafo centrale smussato con fianchi inclinati e telaio corazzato
box(0.0, 0.0, 23.0, 58.0, 32.0, 44.0, BODY(0), bevel=2.2)

# Pannelli laterali verde petrolio incassati (richiamano i trasformatori del livello 3!)
box(-6.0, -15.6, 25.0, 30.0, 2.2, 34.0, TEAL(0), bevel=1.0)
box(16.0, -15.6, 25.0, 22.0, 2.2, 34.0, TEAL(-1), bevel=1.0)

# Telaio / costole strutturali di acciaio pesante (rompono il blocco e catturano la luce!)
box(0.0, -16.2, 43.0, 60.0, 3.0, 4.0, ARMOR(0), bevel=0.8)   # fascia superiore
box(0.0, -16.2, 2.5, 58.0, 3.0, 4.5, ARMOR(-1), bevel=0.8)   # basamento inferiore
box(-28.0, -16.0, 23.0, 4.5, 4.0, 42.0, ARMOR(0), bevel=0.9) # montante anteriore corazzato
box(28.0, -16.0, 23.0, 4.5, 4.0, 42.0, ARMOR(0), bevel=0.9)  # montante posteriore
box(4.5, -16.4, 24.0, 3.8, 3.2, 38.0, ARMOR(1), bevel=0.7)   # montante divisorio centrale

# Piastre corazzate anteriori inclinate (petto del mech, lato sinistro -X)
box(-14.0, -17.2, 32.0, 22.0, 3.0, 14.0, ARMOR(0), bevel=1.0)
# Pannello triangolare giallo "ALTA TENSIONE" (x -18..-8, z +27..+36)
bm_tri = bmesh.new()
v0 = bm_tri.verts.new((-12.0, -19.0, 36.5))
v1 = bm_tri.verts.new((-17.5, -19.0, 27.5))
v2 = bm_tri.verts.new((-6.5, -19.0, 27.5))
f_tri = bm_tri.faces.new((v0, v1, v2))
bmesh.ops.extrude_face_region(bm_tri, geom=[f_tri])
# Estrudi indietro verso la piastra
for v in bm_tri.verts:
    if v not in (v0, v1, v2):
        v.co.y += 1.4
bmesh.ops.recalc_face_normals(bm_tri, faces=bm_tri.faces)
link_mesh('haz_tri', bm_tri, HAZ(1), smooth=False)
# Simbolo fulmine scuro nitido a 1x sul triangolo
box(-11.4, -19.4, 33.4, 1.4, 0.8, 2.4, DARK(0), rot=(0, math.radians(-20), 0))
box(-12.0, -19.4, 31.6, 2.8, 0.8, 1.3, DARK(0))
box(-12.6, -19.4, 29.8, 1.4, 0.8, 2.4, DARK(0), rot=(0, math.radians(-20), 0))

# Striscia gialla/nera di pericolo sul bordo inferiore (a destra del collare nucleo: zero sovrapposizioni!)
for idx, k in enumerate(range(-10, 25, 5)):
    box(k, -17.8, 2.5, 3.6, 1.0, 2.4, HAZ(0) if (idx % 2 == 0) else DARK(0))

# ---------------------------------------------------------------- 2. ALETTE DI RAFFREDDAMENTO POSTERIORI (x +8..+26, z +6..+40)
# Vero radiatore industriale 3D con alette profonde che prendono la luce di taglio
box(17.0, -15.8, 23.0, 18.0, 2.5, 34.0, DARK(0))
for fx in range(8, 27, 3):
    box(fx, -17.8, 23.0, 1.4, 5.2, 33.0, ARMOR(1 if (fx % 6 == 0) else -1), bevel=0.35)
# Due tubi collettori orizzontali del radiatore + gomiti sul retro (+X)
cyl(17.0, -18.5, 38.0, 1.6, 20.0, CHROME(-1), v=14, rot=(0, math.radians(90), 0))
cyl(17.0, -18.5, 8.0, 1.6, 20.0, CHROME(-1), v=14, rot=(0, math.radians(90), 0))
cyl(31.5, -4.0, 22.0, 2.6, 28.0, PORC(-1), v=16)  # tubo di scarico/raffreddamento posteriore
cyl(31.5, -4.0, 36.0, 3.2, 2.2, CHROME(0), v=16)  # flangia superiore
cyl(31.5, -4.0, 8.0, 3.2, 2.2, CHROME(0), v=16)   # flangia inferiore

# ---------------------------------------------------------------- 3. COPERCHIO CORAZZATO & 3 ISOLATORI IN CIMA (z +45..+64)
# Coperchio sporgente smussato (x -32..+32, z +45..+49.5)
box(0.0, -1.0, 47.0, 64.0, 35.0, 4.6, ARMOR(1), bevel=1.2)
# Sovrastruttura / collettore centrale sul tetto
box(0.0, 0.0, 50.2, 42.0, 20.0, 2.8, BODY(1), bevel=0.7)
# Ganci/staffe di sollevamento agli angoli + alloggiamenti luci rosse (+-30, z +50)
for sx in (-30.0, 30.0):
    box(sx, -10.0, 50.2, 3.6, 4.0, 2.6, DARK(0), bevel=0.4)
    cyl(sx, -10.0, 52.0, 1.4, 1.8, ARMOR(1), v=12)

# 3 pile di isolatori ceramici in cima (x = -14, 0, +14, z = +50..+64)
for ix in (-14.0, 0.0, 14.0):
    # Base metallica bullonata
    cyl(ix, -2.0, 51.0, 4.2, 2.4, ARMOR(0), v=16)
    # Anima cilindrica porcellana
    cyl(ix, -2.0, 57.5, 1.9, 12.0, PORC(-1), v=16)
    # 5 dischi alettati di porcellana (normali curve per scintille & lampi!)
    for d in range(5):
        r_disc = 3.9 if (d % 2 == 0) else 2.8
        cyl(ix, -2.0, 53.0 + d * 2.4, r_disc, 1.5, PORC(1 if d % 2 == 0 else 0), v=18, r2=r_disc * 0.88)
    # Cappuccio cromato di testa (dove saltano gli archi elettrici a z +64)
    cyl(ix, -2.0, 64.0, 1.9, 2.4, CHROME(1), v=16)
    sphere(ix, -2.0, 65.2, 1.8, CHROME(1), sx=1.0, sy=1.0, sz=0.7)

# ---------------------------------------------------------------- 4. SPALLACCI DI ATTACCO ISOLATORI LATERALI (x +-30..+-36, z +37..+45)
# Lascia libero (+-38, z +42) per gli isolatori distruttibili di Fase 2 in mechDraw!
for sx in (-1, 1):
    box(sx * 32.5, -2.0, 41.0, 6.5, 14.0, 9.0, ARMOR(0), bevel=1.0)
    cyl(sx * 35.5, -2.0, 41.0, 3.6, 3.0, CHROME(-1), v=16, rot=(0, math.radians(90), 0))
    # Rivetti sullo spallaccio
    for rz in (38.0, 44.0):
        sphere(sx * 32.0, -9.2, rz, 0.85, CHROME(1))

# ---------------------------------------------------------------- 5. ALLOGGIAMENTO NUCLEO INCASSATO (core a x -24, z +5, hatch 14x14 centrato a x -24, z +6)
# Cornice ottagonale corazzata smussata (incornicia esattamente la piastra 14x14 e il nucleo di Fase 3, zero clash con la mascella!)
box(-24.0, -17.1, 6.0, 16.6, 2.4, 16.6, ARMOR(1), bevel=1.8)
box(-24.0, -17.8, 6.0, 13.0, 2.2, 13.0, DARK(0), bevel=0.6)
# 4 bulloni pesanti agli angoli della cornice del nucleo
for bx in (-30.6, -17.4):
    for bz in (-0.6, 12.6):
        sphere(bx, -18.5, bz, 0.9, CHROME(1))

# ---------------------------------------------------------------- 6. MASCELLA CORAZZATA COL FARO (eye a x -31, z -6, box -36..-22, z -12..+2)
# Blocco mascella sporgente in avanti-basso con visiera inclinata e palpebra protettiva
box(-29.0, -4.0, -5.2, 14.2, 18.0, 13.6, ARMOR(0), bevel=1.1)
# Visiera/sopracciglio corazzato inclinato sopra il faro (sotto il bordo della cornice nucleo)
box(-31.0, -5.0, 1.6, 14.5, 19.0, 2.8, ARMOR(1), rot=(0, math.radians(12), 0), bevel=0.5)
# Palpebra inferiore / paraurti della mascella
box(-29.0, -5.0, -11.6, 13.0, 16.5, 2.6, BODY(-1), rot=(0, math.radians(-10), 0), bevel=0.5)
# Alloggiamento circolare incassato per la lente del faro (-31, z -6)
cyl(-34.8, -5.0, -5.8, 4.2, 3.0, DARK(0), v=16, rot=(0, math.radians(90), 0))
torus_y(-31.0, -13.2, -5.8, 4.0, 1.2, CHROME(0))
cyl(-31.0, -12.6, -5.8, 3.4, 1.5, DARK(0), v=16, rot=(math.radians(90), 0, 0))

# ---------------------------------------------------------------- 7. BACINO & TAMBURI ANCA IDRAULICI (gambe in x +-14, z +4)
# Blocco pelvico corazzato al centro sotto il busto
box(0.0, 0.0, -1.5, 38.0, 22.0, 7.0, BODY(-1), bevel=1.2)
# Due tamburi cilindrici d'articolazione anca (+-14, z +1) dove si agganciano le gambe dinamiche
for sx in (-14.0, 14.0):
    cyl(sx, -2.0, 1.0, 6.2, 24.0, ARMOR(-1), v=18, rot=(math.radians(90), 0, 0))
    cyl(sx, -14.2, 1.0, 3.6, 2.4, CHROME(0), v=16, rot=(math.radians(90), 0, 0))
    sphere(sx, -15.6, 1.0, 1.6, DARK(0))

# Bulloni strutturali sui montanti frontali (escluso il vano nucleo in basso a sinistra)
for bx in (-28.0, 4.5, 28.0):
    for bz in (8.0, 22.0, 36.0):
        if bx == -28.0 and bz == 8.0:
            continue
        sphere(bx, -18.2, bz, 0.8, CHROME(1))

# ---------------------------------------------------------------- CAMERA ORTOGRAFICA & 3 PASSAGGI
camd = bpy.data.cameras.new('cam')
camd.type = 'ORTHO'
camd.sensor_fit = 'VERTICAL'
camd.ortho_scale = H
cam = bpy.data.objects.new('cam', camd)
sc.collection.objects.link(cam)
sc.camera = cam

# Centro vista: copre z da -16 a +72 (centro z = +28), x da -44 a +40 (centro x = -2)
target = Vector((-2.0, 0.0, 26.0))
t_rad = math.radians(TILT)
cam.location = target - Vector((0.0, math.cos(t_rad), -math.sin(t_rad))) * 300.0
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
    p = os.path.join(OUT, f'trasformatore_{kind}.exr')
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
js_path = os.path.join(ROOT, 'assets', 'trasformatore_blender.js')
js = '// generato da tools/blender/trasformatore.py: NON modificare a mano\nexport default ' + json.dumps(data, separators=(',', ':')) + ';\n'
with open(js_path, 'w', encoding='utf-8') as f:
    f.write(js)

non_flat = sum(1 for s, nx, ny in zip(solid, nxA, nyA) if s and (abs(nx) >= 16 or abs(ny) >= 16))
pct_nrm = 100.0 * non_flat / max(1, int(solid.sum()))
print(f'trasformatore: {W}x{H} px pieni {int(solid.sum())} ancora {anchor} materiali {sorted(set(idA))} normali_attive {pct_nrm:.1f}%')

# ---------------------------------------------------------------- PROVA STUDIO 4x + SCHEDA QA 2x2
set_pass('b')
ld = bpy.data.lights.new('key', 'SUN')
ld.energy = 3.8
ld.color = (1.0, 0.72, 0.42)  # sodio lampione da sinistra
lo = bpy.data.objects.new('key', ld)
sc.collection.objects.link(lo)
lo.rotation_euler = (math.radians(52), 0, math.radians(-38))
ld2 = bpy.data.lights.new('rim', 'SUN')
ld2.energy = 2.6
ld2.color = (0.45, 0.85, 1.0)  # scarica elettrica azzurra dall'alto-destra
lo2 = bpy.data.objects.new('rim', ld2)
sc.collection.objects.link(lo2)
lo2.rotation_euler = (math.radians(38), 0, math.radians(135))

sc.cycles.samples = 24
sc.cycles.filter_width = 1.2
sc.cycles.max_bounces = 3
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_depth = '8'
studio_path = os.path.join(OUT, 'trasformatore_prova.png')
sc.render.filepath = studio_path
bpy.ops.render.render(write_still=True)

def save_png(path, arr_u8):
    h, w, _ = arr_u8.shape
    img = bpy.data.images.new('tmp_qa', width=w, height=h, alpha=True)
    flat = (arr_u8[::-1].astype(np.float32) / 255.0).ravel()
    img.pixels.foreach_set(flat)
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)

MAT_RGB = {
    0: (14, 16, 24),
    1: (64, 73, 92),     # STONE[4]
    2: (94, 106, 126),   # STONE[6]
    3: (24, 28, 40),     # STONE[1]
    4: (162, 82, 46),    # RUST[5]
    5: (36, 108, 104),   # TEAL[3]
    6: (255, 208, 64),   # YEL[2]
    7: (158, 168, 184),  # STONE[10]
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

# Simulazione luce Centrale: lampione sodio a sinistra-alto + lampo azzurro da destra-alto
lx1, ly1 = -0.75, -0.66
lx2, ly2 = 0.65, -0.76
for j in range(H):
    for i in range(W):
        m = int(id_g[j, i])
        if m == 0:
            albedo[j, i] = (14, 16, 24, 255)
            nrm_vis[j, i] = (128, 128, 128, 255)
            lit_vis[j, i] = (14, 16, 26, 255)
            depth_vis[j, i] = (14, 14, 20, 255)
            continue
        r0, g0, b0 = MAT_RGB[m]
        k_t = 1.0 + ti_g[j, i] * 0.14
        rgb = np.clip(np.array([r0, g0, b0], dtype=np.float32) * k_t, 0, 255)
        albedo[j, i, :3] = rgb.astype(np.uint8); albedo[j, i, 3] = 255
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
        d1 = max(0.0, 0.55 + 0.85 * (qnx * lx1 + qny * ly1))
        d2 = max(0.0, 0.25 + 0.90 * (qnx * lx2 + qny * ly2))
        l_col = np.array([0.14, 0.16, 0.24]) + np.array([1.0, 0.68, 0.34]) * d1 * 0.95 + np.array([0.38, 0.85, 1.0]) * d2 * 0.55
        lit_vis[j, i, :3] = np.clip(rgb * l_col, 0, 255).astype(np.uint8); lit_vis[j, i, 3] = 255
        dv = int(np.clip(128 - dz_g[j, i] * 22, 20, 245))
        depth_vis[j, i] = (dv, dv, dv, 255)

# Mirini di riferimento dei punti deboli su albedo:
# verde = ancora (0,0)=BB, rosso = eye (-31, +6), giallo = core (-24, -5), ciano = hip (+-14, -4)
ax, ay = anchor
for (dx, dy, col) in [(0, 0, (0, 255, 120)), (-31, 6, (255, 70, 70)), (-24, -5, (255, 220, 40)), (-14, -4, (80, 230, 255)), (14, -4, (80, 230, 255))]:
    px0, py0 = ax + dx, ay + dy
    for q in range(-3, 4):
        if 0 <= px0 + q < W and 0 <= py0 < H: albedo[py0, px0 + q, :3] = col
        if 0 <= px0 < W and 0 <= py0 + q < H: albedo[py0 + q, px0, :3] = col

Z = 4
up = lambda a: np.repeat(np.repeat(a, Z, axis=0), Z, axis=1)
sheet = np.zeros((H * Z * 2 + 8, W * Z * 2 + 8, 4), dtype=np.uint8)
sheet[:, :] = (10, 12, 18, 255)
sheet[0:H*Z, 0:W*Z] = up(lit_vis)
sheet[0:H*Z, W*Z+8:] = up(nrm_vis)
sheet[H*Z+8:, 0:W*Z] = up(albedo)
sheet[H*Z+8:, W*Z+8:] = up(depth_vis)
qa_path = os.path.join(QA_DIR, 'trasformatore_qa.png')
save_png(qa_path, sheet)
print('QA sheet scritta:', qa_path)
