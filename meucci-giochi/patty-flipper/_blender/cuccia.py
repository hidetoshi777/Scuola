"""
Cuccia di Patty per il flipper (fase A, 30/11/2026) -> assets/pinball_cuccia.glb.

Si esegue DENTRO Blender (anche via MCP):
    import importlib.util
    spec = importlib.util.spec_from_file_location("cuccia", r"<repo>/meucci-giochi/patty-flipper/_blender/cuccia.py")
    C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
    C.costruisci(); C.esporta()

Misure in unità del tavolo (pallina r = 0,21): copre la buca a U larga 1,0 e profonda 0,9 (SCOOP nel layout).
Origine = centro della base; la porta guarda -Y di Blender, cioè +Z del gioco (verso i flipper).
"""
import math
import os

import bmesh
import bpy

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(os.path.dirname(QUI), "assets", "pinball_cuccia.glb")
SCENA = "Cuccia flipper"
LARGH, PROF, ALT_MURI, ALT_TETTO = 1.16, 1.12, 0.56, 0.42
PORTA_R, PORTA_ALT = 0.27, 0.3


def mat(nome, colore, rugosita=0.6, metallo=0.0, emissione=0.0):
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    c = tuple(int(colore[i:i + 2], 16) / 255 for i in (1, 3, 5))
    b.inputs["Base Color"].default_value = (*[(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c], 1)
    b.inputs["Roughness"].default_value = rugosita
    b.inputs["Metallic"].default_value = metallo
    if emissione:
        b.inputs["Emission Color"].default_value = b.inputs["Base Color"].default_value
        b.inputs["Emission Strength"].default_value = emissione
    return m


def oggetto(nome, bm, materiale, coll):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(materiale)
    ob = bpy.data.objects.new(nome, me)
    coll.objects.link(ob)
    return ob


def scatola(sx, sy, sz, cx=0, cy=0, cz=0, smusso=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = v.co.x * sx + cx
        v.co.y = v.co.y * sy + cy
        v.co.z = v.co.z * sz + cz
    if smusso:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=smusso, segments=2, affect="EDGES")
    return bm


def costruisci():
    sc = bpy.data.scenes.get(SCENA) or bpy.data.scenes.new(SCENA)
    bpy.context.window.scene = sc
    for ob in list(sc.collection.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    coll = sc.collection
    legno = mat("Cuccia legno", "#c98a4b", 0.55)
    listelli = mat("Cuccia listelli", "#8a5530", 0.6)
    coppi = mat("Cuccia coppi", "#b8432d", 0.42)
    buio = mat("Cuccia buio", "#0e0603", 1.0)
    targa = mat("Cuccia targa", "#ffe066", 0.3, emissione=0.8)
    osso = mat("Cuccia osso", "#fff2d6", 0.35)
    pezzi = []

    # muri con la porta ad arco (differenza booleana fatta a mano: muro frontale in due pezzi + architrave ad arco)
    pezzi.append(oggetto("muri", scatola(LARGH, PROF, ALT_MURI, cz=ALT_MURI / 2, smusso=0.02), legno, coll))
    # doghe orizzontali in rilievo sui fianchi e sul retro
    for k in range(5):
        z = 0.08 + k * 0.105
        for sx, cx in ((0.03, -LARGH / 2 - 0.01), (0.03, LARGH / 2 + 0.01)):
            pezzi.append(oggetto("doga", scatola(sx, PROF - 0.04, 0.022, cx=cx, cz=z), listelli, coll))
        pezzi.append(oggetto("doga", scatola(LARGH - 0.04, 0.03, 0.022, cy=PROF / 2 + 0.01, cz=z), listelli, coll))
    # porta: buio ad arco sporgente di poco dalla facciata
    bm = bmesh.new()
    n = 20
    verts = [bm.verts.new((-PORTA_R, 0, 0)), bm.verts.new((PORTA_R, 0, 0))]
    for i in range(n + 1):
        a = i / n * math.pi
        verts.append(bm.verts.new((PORTA_R * math.cos(a), 0, PORTA_ALT + PORTA_R * math.sin(a))))
    bm.faces.new([verts[0], verts[1]] + verts[2:])
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, -PROF / 2 - 0.004, 0))
    pezzi.append(oggetto("porta", bm, buio, coll))
    # cornice della porta
    for i in range(n):
        a0, a1 = i / n * math.pi, (i + 1) / n * math.pi
        am = (a0 + a1) / 2
        r = PORTA_R + 0.035
        b = scatola(0.05, 0.03, 2 * r * math.sin(math.pi / n / 2) + 0.01,
                    cx=r * math.cos(am), cy=-PROF / 2 - 0.012, cz=PORTA_ALT + r * math.sin(am))
        bmesh.ops.rotate(b, verts=b.verts, cent=(r * math.cos(am), -PROF / 2 - 0.012, PORTA_ALT + r * math.sin(am)),
                         matrix=__import__("mathutils").Matrix.Rotation(-am, 3, "Y"))
        pezzi.append(oggetto("cornice", b, listelli, coll))
    for s in (-1, 1):
        pezzi.append(oggetto("stipite", scatola(0.05, 0.03, PORTA_ALT, cx=s * (PORTA_R + 0.035), cy=-PROF / 2 - 0.012, cz=PORTA_ALT / 2), listelli, coll))

    # tetto a due falde con i coppi (file di semicilindri), colmo lungo Y
    sporto = 0.1
    falda = math.hypot(LARGH / 2 + sporto, ALT_TETTO)
    ang = math.atan2(ALT_TETTO, LARGH / 2 + sporto)
    from mathutils import Matrix
    for s in (-1, 1):
        cx, cz = s * (LARGH / 2 + sporto) / 2, ALT_MURI + ALT_TETTO / 2
        b = scatola(falda, PROF + 2 * sporto, 0.04, cx=0, cz=0)
        bmesh.ops.rotate(b, verts=b.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(s * ang, 3, "Y"))  # scende verso l'esterno
        bmesh.ops.translate(b, verts=b.verts, vec=(cx, 0, cz))
        pezzi.append(oggetto("falda", b, coppi, coll))
        # file di coppi: cilindri lungo la pendenza
        for k in range(10):
            y = -(PROF / 2 + sporto) + (k + 0.5) * (PROF + 2 * sporto) / 10
            c = bmesh.new()
            bmesh.ops.create_cone(c, cap_ends=True, segments=10, radius1=0.04, radius2=0.036, depth=falda)
            bmesh.ops.rotate(c, verts=c.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
            bmesh.ops.rotate(c, verts=c.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(s * ang, 3, "Y"))
            bmesh.ops.translate(c, verts=c.verts, vec=(cx, y, cz + 0.03))
            pezzi.append(oggetto("coppo", c, coppi, coll))
    # colmo e frontoni
    c = bmesh.new()
    bmesh.ops.create_cone(c, cap_ends=True, segments=12, radius1=0.06, radius2=0.06, depth=PROF + 2 * sporto)
    bmesh.ops.rotate(c, verts=c.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
    bmesh.ops.translate(c, verts=c.verts, vec=(0, 0, ALT_MURI + ALT_TETTO + 0.03))
    pezzi.append(oggetto("colmo", c, coppi, coll))
    for sy in (-1, 1):
        f = bmesh.new()
        a, b_, t = f.verts.new((-LARGH / 2, 0, ALT_MURI)), f.verts.new((LARGH / 2, 0, ALT_MURI)), f.verts.new((0, 0, ALT_MURI + ALT_TETTO))
        f.faces.new((a, b_, t))
        bmesh.ops.solidify(f, geom=f.faces[:], thickness=0.04)
        bmesh.ops.translate(f, verts=f.verts, vec=(0, sy * (PROF / 2 - 0.02), 0))
        pezzi.append(oggetto("frontone", f, legno, coll))

    # targhetta «PATTY» sopra la porta e un osso sul colmo
    pezzi.append(oggetto("targa", scatola(0.5, 0.03, 0.12, cy=-PROF / 2 - 0.03, cz=ALT_MURI + 0.13, smusso=0.01), targa, coll))
    bpy.ops.object.text_add(location=(0, -PROF / 2 - 0.05, ALT_MURI + 0.13), rotation=(math.pi / 2, 0, 0))
    tx = bpy.context.object
    tx.data.body = "PATTY"
    tx.data.align_x = "CENTER"
    tx.data.align_y = "CENTER"
    tx.data.size = 0.1
    tx.data.extrude = 0.006
    tx.data.materials.append(mat("Cuccia scritta", "#3a1c0c", 0.5))
    bpy.ops.object.convert(target="MESH")
    pezzi.append(bpy.context.object)
    for s in (-1, 1):
        o = bmesh.new()
        bmesh.ops.create_uvsphere(o, u_segments=10, v_segments=8, radius=0.05)
        bmesh.ops.translate(o, verts=o.verts, vec=(s * 0.16, -0.03, ALT_MURI + ALT_TETTO + 0.12))
        pezzi.append(oggetto("osso_capo", o, osso, coll))
        o = bmesh.new()
        bmesh.ops.create_uvsphere(o, u_segments=10, v_segments=8, radius=0.05)
        bmesh.ops.translate(o, verts=o.verts, vec=(s * 0.16, 0.05, ALT_MURI + ALT_TETTO + 0.12))
        pezzi.append(oggetto("osso_capo", o, osso, coll))
    o = bmesh.new()
    bmesh.ops.create_cone(o, cap_ends=True, segments=10, radius1=0.032, radius2=0.032, depth=0.32)
    bmesh.ops.rotate(o, verts=o.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    bmesh.ops.translate(o, verts=o.verts, vec=(0, 0.01, ALT_MURI + ALT_TETTO + 0.12))
    pezzi.append(oggetto("osso", o, osso, coll))

    # tutto in un oggetto solo
    for ob in pezzi:
        for p in ob.data.polygons:
            p.use_smooth = ob.name.startswith(("coppo", "colmo", "osso"))
    base = pezzi[0]
    with bpy.context.temp_override(active_object=base, selected_editable_objects=pezzi, selected_objects=pezzi):
        bpy.ops.object.join()
    base.name = base.data.name = "Toy_Cuccia"
    return base


def esporta(percorso=USCITA):
    sc = bpy.data.scenes[SCENA]
    for ob in sc.objects:
        ob.select_set(ob.name == "Toy_Cuccia")
    bpy.ops.export_scene.gltf(filepath=percorso, export_format="GLB", use_selection=True, use_active_scene=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
    return percorso
