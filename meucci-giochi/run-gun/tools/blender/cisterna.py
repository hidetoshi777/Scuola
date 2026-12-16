# Cisterna d'acqua dei tetti, modellata in Blender e consegnata a pixelcore come PASSAGGI, non come immagine:
# per ogni pixel del gioco il materiale (id + variazione di tinta), la normale e la profondita'. La luce la calcola
# il motore a ogni fotogramma, quindi lampioni, spari ed esplosioni la illuminano davvero.
#
#   "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/blender/cisterna.py
#
# Scrive assets/cisterna_blender.js (dati) e tools/blender/out/ (render grezzi a 4x, piu' una prova illuminata).
# 1 unita' di Blender = 1 pixel del gioco. Camera ortografica inclinata di 8 gradi.
import bpy, math, os, json, random
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools', 'blender', 'out'); os.makedirs(OUT, exist_ok=True)
W, H, SS = 48, 84, 4                 # pixel del gioco, sovracampionamento
TILT = 8.0
random.seed(7)

# ---------------------------------------------------------------- scena vuota, GPU
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e:
    print('GPU non disponibile:', e)
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W * SS, H * SS, 100
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
world = bpy.data.worlds.new('w'); sc.world = world; world.color = (0, 0, 0)

# ---------------------------------------------------------------- materiali a tre uscite (normale / id / profondita')
MATS = {}
def mat(name, mid, tint=0, base=(0.5, 0.5, 0.5)):
    key = (name, tint)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(f'{name}_{tint}'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    ma = nt.nodes.new('ShaderNodeVectorMath'); ma.operation = 'MULTIPLY_ADD'
    ma.inputs[1].default_value = (0.5, 0.5, 0.5); ma.inputs[2].default_value = (0.5, 0.5, 0.5)
    nt.links.new(geo.outputs['Normal'], ma.inputs[0])
    eN = nt.nodes.new('ShaderNodeEmission'); nt.links.new(ma.outputs[0], eN.inputs['Color'])
    eI = nt.nodes.new('ShaderNodeEmission'); eI.inputs['Color'].default_value = (mid / 10, (tint + 2) / 10, 0, 1)
    cam = nt.nodes.new('ShaderNodeCameraData')
    dv = nt.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 1000
    nt.links.new(cam.outputs['View Z Depth'], dv.inputs[0])
    eD = nt.nodes.new('ShaderNodeEmission'); nt.links.new(dv.outputs[0], eD.inputs['Color'])
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (*base, 1)
    m['_n'], m['_i'], m['_d'], m['_b'] = eN.name, eI.name, eD.name, bs.name
    MATS[key] = m
    return m

def set_pass(kind):
    for m in MATS.values():
        nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        src = nt.nodes[m['_' + kind]]
        nt.links.new(src.outputs[0], out.inputs['Surface'])

def put(obj, m, smooth=False):
    obj.data.materials.clear(); obj.data.materials.append(m)
    for p in obj.data.polygons: p.use_smooth = smooth
    return obj

def box(x, y, z, sx, sy, sz, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=rot)
    o = bpy.context.object; o.scale = (sx, sy, sz); return put(o, m)

def cyl(x, y, z, r, d, m, v=32, smooth=True, r2=None, rot=(0, 0, 0)):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=(x, y, z), rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=d, location=(x, y, z), rotation=rot)
    return put(bpy.context.object, m, smooth)

def torus(z, R, r, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=8, location=(0, 0, z))
    return put(bpy.context.object, m, True)

WOOD = lambda t: mat('wood', 1, t, (0.35, 0.2, 0.1))
HOOP, STEEL, ROOF, DECK, FILL = mat('hoop', 2, 0, (0.4, 0.15, 0.08)), mat('steel', 3, 0, (0.2, 0.2, 0.22)), mat('roof', 4, 0, (0.1, 0.1, 0.11)), mat('deck', 5, 0, (0.3, 0.18, 0.1)), mat('fill', 6, 0, (0.1, 0.05, 0.03))

# ---------------------------------------------------------------- la cisterna
LEG_H, DECK_Z, TANK_R, TANK_H = 30.0, 31.6, 18.0, 30.0
for lx in (-12, 12):                                      # quattro gambe d'acciaio
    for ly in (-12, 12): box(lx, ly, LEG_H / 2, 1.6, 1.6, LEG_H, STEEL)
for z0, z1 in ((1.5, 15), (15, 28.5)):                    # crociere sulla faccia davanti
    L = math.hypot(24, z1 - z0); a = math.atan2(z1 - z0, 24)
    for s in (1, -1): box(0, -12.4, (z0 + z1) / 2, L, 0.6, 1.1, STEEL, rot=(0, -a * s, 0))
box(0, -12.4, 15, 24, 0.8, 1.2, STEEL)                     # traverso a meta'
for y in (-9, 9): box(0, y, DECK_Z - 1.8, 40, 2.0, 2.2, STEEL)   # travi sotto il piano
cyl(0, 0, DECK_Z - 0.8, 20.5, 1.6, DECK, v=48)             # il piano di legno
cyl(-5, -7, DECK_Z / 2, 0.7, DECK_Z, STEEL, v=12)          # il tubo di troppo pieno che scende
cyl(0, 0, DECK_Z + TANK_H / 2, TANK_R - 0.8, TANK_H, FILL, v=48)
N = 30
for k in range(N):                                          # le doghe di legno, una tinta a caso ciascuna
    a = (k + 0.5) / N * 2 * math.pi; w = 2 * math.pi * TANK_R / N - 0.25
    t = random.choice((-1, 0, 0, 1))
    box(math.sin(a) * (TANK_R - 0.7), -math.cos(a) * (TANK_R - 0.7), DECK_Z + TANK_H / 2, w, 1.4, TANK_H, WOOD(t), rot=(0, 0, a))
for z in (DECK_Z + 3, DECK_Z + 9.5, DECK_Z + 16, DECK_Z + 22, DECK_Z + 27.5):
    torus(z, TANK_R + 0.25, 0.6, HOOP)                     # i cerchi di ferro
ROOF_Z = DECK_Z + TANK_H
cyl(0, 0, ROOF_Z + 5.5, 19.8, 11, ROOF, v=48, r2=0.6)      # il tetto a cono
torus(ROOF_Z + 0.4, 19.6, 0.55, HOOP)                       # il bordo del tetto
cyl(0, 0, ROOF_Z + 11.6, 0.5, 2.4, STEEL, v=8)              # il pinnacolo
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.2, location=(0, 0, ROOF_Z + 13.2)); put(bpy.context.object, STEEL, True)
box(-7, -9, ROOF_Z + 3.2, 5, 3.4, 1.0, STEEL, rot=(math.radians(-28), 0, math.radians(-25)))   # il boccaporto
for (x0, y0, z0, z1) in ((15.2, -12.8, 0.5, DECK_Z), (9.6, -16.6, DECK_Z, ROOF_Z + 1)):   # le scale
    for dx in (0, 3.0): box(x0 + dx, y0, (z0 + z1) / 2, 1.1, 0.8, z1 - z0, STEEL)
    z = z0 + 2.2
    while z < z1 - 0.5: box(x0 + 1.5, y0, z, 3.0, 0.6, 0.9, STEEL); z += 3.0

# ---------------------------------------------------------------- camera ortografica inclinata
camd = bpy.data.cameras.new('cam'); camd.type = 'ORTHO'; camd.sensor_fit = 'VERTICAL'; camd.ortho_scale = H
cam = bpy.data.objects.new('cam', camd); sc.collection.objects.link(cam); sc.camera = cam
target = Vector((0, 0, 38.5)); t = math.radians(TILT)
cam.location = target - Vector((0, math.cos(t), -math.sin(t))) * 300
cam.rotation_euler = (math.radians(90 - TILT), 0, 0)
sc.cycles.samples = 1; sc.cycles.filter_width = 0.01; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.color_mode = 'RGBA'

def render(kind):
    set_pass(kind)
    p = os.path.join(OUT, f'cisterna_{kind}.exr'); sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(p); img.colorspace_settings.name = 'Non-Color'
    a = np.array(img.pixels[:], dtype=np.float32).reshape(H * SS, W * SS, 4)[::-1]
    bpy.data.images.remove(img)
    return a

Np, Ip, Dp = render('n'), render('i'), render('d')

# ---------------------------------------------------------------- riduzione a 4x4: copertura, materiale di maggioranza, normale media
ids = np.rint(Ip[..., 0] * 10).astype(int); tint = np.rint(Ip[..., 1] * 10).astype(int) - 2
cov = Ip[..., 3] > 0.5
idA, tA, nxA, nyA, dA = [], [], [], [], []
for j in range(H):
    for i in range(W):
        sl = (slice(j * SS, (j + 1) * SS), slice(i * SS, (i + 1) * SS))
        c = cov[sl]
        if c.sum() < SS * SS // 2:
            idA.append(0); tA.append(0); nxA.append(0); nyA.append(0); dA.append(0); continue
        bid = ids[sl][c]; m = np.bincount(bid).argmax(); sel = c & (ids[sl] == m)
        n = Np[sl][sel][:, :3].mean(0) * 2 - 1; n /= (np.linalg.norm(n) or 1)
        idA.append(int(m)); tA.append(int(np.bincount(tint[sl][sel] + 2).argmax() - 2))
        nxA.append(int(round(n[0] * 127))); nyA.append(int(round(-n[2] * 127)))   # x mondo = destra, z mondo = su
        dA.append(float(Dp[sl][sel][:, 0].mean() * 1000))
d = np.array(dA); solid = np.array(idA) > 0
med = float(np.median(d[solid]))
dz = [int(np.clip(round((v - med) * 0.3), -5, 5)) if s else 0 for v, s in zip(dA, solid)]

# il piede (origine del mondo) in pixel del gioco: l'ancora per posarla sul tetto
u = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
anchor = [round(u.x * W - 0.5), round((1 - u.y) * H - 0.5)]
data = { 'w': W, 'h': H, 'ax': anchor[0], 'ay': anchor[1], 'id': idA, 'tint': tA, 'nx': nxA, 'ny': nyA, 'dz': dz }
js = '// generato da tools/blender/cisterna.py: NON modificare a mano\nexport default ' + json.dumps(data, separators=(',', ':')) + ';\n'
open(os.path.join(ROOT, 'assets', 'cisterna_blender.js'), 'w', encoding='utf-8').write(js)
print('cisterna: px pieni', int(solid.sum()), 'ancora', anchor, 'materiali', sorted(set(idA)))

# ---------------------------------------------------------------- prova illuminata (solo per guardarla)
for m in MATS.values():
    nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); nt.links.new(nt.nodes[m['_b']].outputs[0], out.inputs['Surface'])
ld = bpy.data.lights.new('sun', 'SUN'); ld.energy = 4; lo = bpy.data.objects.new('sun', ld); sc.collection.objects.link(lo); lo.rotation_euler = (math.radians(50), 0, math.radians(-35))
sc.cycles.samples = 32; sc.cycles.filter_width = 1.5; sc.cycles.max_bounces = 4
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'
sc.render.filepath = os.path.join(OUT, 'cisterna_prova.png'); bpy.ops.render.render(write_still=True)
