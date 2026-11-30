"""Ricostruzione ad alta definizione dei bumper, flipper, slingshot e drop target in Blender 5.2 Cycles GPU.

Genera:
  - _blender/pezzi_tavolo_v4.blend
  - assets/pinball_toys.glb
  - _blender/anteprima_pezzi.png (render ravvicinato di verifica)

Uso:
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/pezzi_tavolo.py
"""

from __future__ import annotations

import json
import math
import random
from pathlib import Path
import numpy as np
import bmesh
import bpy
from mathutils import Vector

QUI = Path(__file__).resolve().parent
GIOCO = QUI.parent
ASSETS = GIOCO / "assets"
L = json.loads((QUI / "layout.json").read_text(encoding="utf-8"))
OUT_BLEND = QUI / "pezzi_tavolo_v4.blend"
OUT_GLB = ASSETS / "pinball_toys.glb"
PREVIEW_PNG = QUI / "anteprima_pezzi.png"


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.cameras, bpy.data.lights, bpy.data.curves):
        for item in list(col):
            if item.users == 0:
                col.remove(item)


def setup_cycles_gpu(scene: bpy.types.Scene) -> None:
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for ct in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = ct
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type != "CPU"]
            if devs:
                for d in prefs.devices:
                    d.use = d.type != "CPU"
                scene.cycles.device = "GPU"
                scene.cycles.use_denoising = True
                print(f"[Cycles] GPU attiva ({ct}): {[d.name for d in devs]}")
                return
        except Exception:
            continue
    raise RuntimeError("Nessuna GPU Cycles OptiX/CUDA disponibile.")


def make_mat(
    name: str,
    color: tuple[float, float, float],
    roughness: float = 0.35,
    metalness: float = 0.04,
    clearcoat: float = 0.0,
    emission: tuple[float, float, float] | None = None,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    assert nt is not None
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metalness
    if "Alpha" in bsdf.inputs and alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    if emission and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj: bpy.types.Object) -> None:
    if obj.type != "MESH":
        return
    for p in obj.data.polygons:
        p.use_smooth = True


def add_subsurf(obj: bpy.types.Object, levels: int = 2) -> None:
    mod = obj.modifiers.new("Subsurf", "SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    set_smooth(obj)


def join_objects(objs: list[bpy.types.Object], name: str) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    joined = bpy.context.active_object
    assert joined is not None
    joined.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    set_smooth(joined)
    return joined


def make_group(name: str, children: list[bpy.types.Object]) -> bpy.types.Object:
    empty = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(empty)
    for c in children:
        c.parent = empty
    return empty


def bake_ao_texture(
    obj: bpy.types.Object,
    mat: bpy.types.Material,
    tex_name: str,
    base_rgb: tuple[float, float, float],
    ao_strength: float = 0.65,
    noise_amp: float = 0.03,
    size: int = 512,
    samples: int = 32,
    occluders: list[bpy.types.Object] | None = None,
) -> bpy.types.Image:
    # Nasconde gli altri oggetti a (0,0,0) durante il bake AO così non proiettano ombre spurie
    allowed = {obj} | set(occluders or [])
    prev_hidden = {o: o.hide_render for o in bpy.context.scene.objects}
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            o.hide_render = o not in allowed

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.025)
    bpy.ops.object.mode_set(mode="OBJECT")

    ao_img = bpy.data.images.new(f"{tex_name}_AO", width=size, height=size)
    nt = mat.node_tree
    assert nt is not None
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex_node = nt.nodes.new("ShaderNodeTexImage")
    tex_node.image = ao_img
    nt.nodes.active = tex_node

    bpy.context.scene.cycles.samples = samples
    bpy.ops.object.bake(type="AO", use_clear=True)

    for o, h in prev_hidden.items():
        o.hide_render = h

    ao_px = np.array(ao_img.pixels[:], dtype=np.float32).reshape((size, size, 4))[..., 0]
    ao_shade = (1.0 - ao_strength) + ao_strength * np.clip(ao_px, 0.0, 1.0)
    rng = np.random.default_rng(42)
    grain = rng.uniform(-noise_amp, noise_amp, size=(size, size, 1)).astype(np.float32)

    albedo = np.ones((size, size, 4), dtype=np.float32)
    base = np.array(base_rgb, dtype=np.float32).reshape((1, 1, 3))
    albedo[..., :3] = np.clip((base + grain) * ao_shade[..., None], 0.0, 1.0)

    out_img = bpy.data.images.new(tex_name, width=size, height=size)
    out_img.pixels[:] = albedo.ravel().tolist()
    out_path = QUI / f"{tex_name}.png"
    out_img.filepath_raw = str(out_path)
    out_img.file_format = "PNG"
    out_img.save()
    out_img.pack()

    tex_node.image = out_img
    nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    bpy.data.images.remove(ao_img)
    return out_img


def build_elefantino(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    # Base bumper tornita (metallo scuro + anello cromato lucido)
    base_parts: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.45, depth=0.07, location=(0, 0, 0.035))
    skirt = bpy.context.active_object
    assert skirt is not None
    skirt.data.materials.append(mats["dark_metal"])
    base_parts.append(skirt)

    bpy.ops.mesh.primitive_torus_add(major_segments=40, minor_segments=14, major_radius=0.43, minor_radius=0.042, location=(0, 0, 0.075))
    rim = bpy.context.active_object
    assert rim is not None
    rim.data.materials.append(mats["chrome"])
    base_parts.append(rim)
    base_obj = join_objects(base_parts, "Elefantino_Base")

    # Corpo peluche fuso + testa + zampe + orecchie + proboscide continua (materiale fucsia con AO bake)
    plush_mat = make_mat("ElefantinoPlushBake", (0.88, 0.14, 0.52), roughness=0.42, metalness=0.02, clearcoat=0.14)
    plush_parts: list[bpy.types.Object] = []

    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=0.25, location=(0, -0.02, 0.27))
    body = bpy.context.active_object
    assert body is not None
    body.scale = (0.98, 0.92, 1.04)
    body.data.materials.append(plush_mat)
    plush_parts.append(body)

    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.088, location=(sx * 0.24, 0.06, 0.30))
        arm = bpy.context.active_object
        assert arm is not None
        arm.scale = (1.12, 0.86, 0.76)
        arm.rotation_euler = (0.0, sx * 0.42, -sx * 0.2)
        arm.data.materials.append(plush_mat)
        plush_parts.append(arm)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.10, location=(sx * 0.14, 0.17, 0.15))
        foot = bpy.context.active_object
        assert foot is not None
        foot.scale = (0.92, 1.18, 0.78)
        foot.data.materials.append(plush_mat)
        plush_parts.append(foot)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=0.23, location=(0, 0.02, 0.56))
    head = bpy.context.active_object
    assert head is not None
    head.scale = (1.05, 0.96, 0.95)
    head.data.materials.append(plush_mat)
    plush_parts.append(head)

    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.20, location=(sx * 0.255, -0.02, 0.58))
        ear = bpy.context.active_object
        assert ear is not None
        ear.scale = (0.95, 0.30, 1.10)
        ear.rotation_euler = (0.0, sx * 0.16, -sx * 0.28)
        ear.data.materials.append(plush_mat)
        plush_parts.append(ear)

    # Proboscide curva continua (curva Bezier convertita a mesh + punta arrotondata)
    curve_data = bpy.data.curves.new("EleTrunkCurve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = 16
    curve_data.bevel_depth = 0.058
    curve_data.bevel_resolution = 8
    curve_data.use_fill_caps = True
    spline = curve_data.splines.new("BEZIER")
    pts = [
        (Vector((0, 0.21, 0.50)), 1.15),
        (Vector((0, 0.33, 0.44)), 0.85),
        (Vector((0, 0.40, 0.55)), 0.68),
    ]
    spline.bezier_points.add(len(pts) - 1)
    for idx, (co, rad) in enumerate(pts):
        bp = spline.bezier_points[idx]
        bp.co = co
        bp.radius = rad
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    trunk_obj = bpy.data.objects.new("EleTrunk", curve_data)
    bpy.context.scene.collection.objects.link(trunk_obj)
    bpy.context.view_layer.objects.active = trunk_obj
    trunk_obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    trunk_obj = bpy.context.active_object
    assert trunk_obj is not None
    trunk_obj.data.materials.append(plush_mat)
    plush_parts.append(trunk_obj)

    # Punta arrotondata della proboscide
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.042, location=(0, 0.40, 0.55))
    ttip = bpy.context.active_object
    assert ttip is not None
    ttip.data.materials.append(plush_mat)
    plush_parts.append(ttip)

    plush_obj = join_objects(plush_parts, "Elefantino_Plush")
    add_subsurf(plush_obj, levels=1)

    # Dettagli secondari ben sporgenti davanti a testa/orecchie
    detail_parts: list[bpy.types.Object] = []
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.13, location=(sx * 0.255, 0.058, 0.58))
        inear = bpy.context.active_object
        assert inear is not None
        inear.scale = (0.82, 0.22, 0.96)
        inear.rotation_euler = (0.0, sx * 0.16, -sx * 0.28)
        inear.data.materials.append(mats["pink_soft"])
        detail_parts.append(inear)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.050, location=(sx * 0.095, 0.225, 0.605))
        eye = bpy.context.active_object
        assert eye is not None
        eye.scale = (0.78, 0.58, 1.24)
        eye.data.materials.append(mats["black_gloss"])
        detail_parts.append(eye)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.015, location=(sx * 0.095 + 0.014, 0.252, 0.622))
        spec = bpy.context.active_object
        assert spec is not None
        spec.data.materials.append(mats["cream"])
        detail_parts.append(spec)

    bpy.ops.mesh.primitive_cube_add(size=0.09, location=(-0.24, -0.05, 0.26))
    tag = bpy.context.active_object
    assert tag is not None
    tag.scale = (0.2, 0.88, 0.68)
    tag.rotation_euler = (0.0, 0.22, 0.25)
    tag.data.materials.append(mats["cream"])
    detail_parts.append(tag)
    detail_obj = join_objects(detail_parts, "Elefantino_Details")

    # Ruota di 180° intorno a Z così guarda verso il giocatore (+Z Three.js = -Y Blender)
    for o in (plush_obj, detail_obj):
        o.rotation_euler = (0.0, 0.0, math.pi)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)

    bake_ao_texture(plush_obj, plush_mat, "elefantino_albedo", (0.88, 0.14, 0.52), ao_strength=0.62, noise_amp=0.03, occluders=[base_obj, detail_obj])
    return make_group("Toy_Elefantino", [base_obj, plush_obj, detail_obj])


def build_biscotto_bumper(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    base_parts: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.42, depth=0.08, location=(0, 0, 0.04))
    d1 = bpy.context.active_object
    assert d1 is not None
    d1.data.materials.append(mats["brass"])
    base_parts.append(d1)

    bpy.ops.mesh.primitive_torus_add(major_segments=40, minor_segments=12, major_radius=0.39, minor_radius=0.036, location=(0, 0, 0.085))
    col = bpy.context.active_object
    assert col is not None
    col.data.materials.append(mats["cream"])
    base_parts.append(col)
    base_obj = join_objects(base_parts, "Biscotto_Base")

    # Osso scolpito a vita stretta (silhouette netta da osso di biscotto anche dall'alto)
    bone_mat = make_mat("BiscuitBake", (0.88, 0.58, 0.24), roughness=0.46, metalness=0.02)
    bm = bmesh.new()
    outline: list[tuple[float, float]] = []
    # Vita superiore stretta -> lobo sup dx -> incavo dx -> lobo inf dx -> vita inferiore -> lobo inf sx -> incavo sx -> lobo sup sx
    outline.extend([(-0.11, 0.052), (0.0, 0.048), (0.11, 0.052)])
    for i in range(11):
        a = math.pi * 0.85 - (i / 10) * (math.pi * 1.15)
        outline.append((0.25 + math.cos(a) * 0.115, 0.115 + math.sin(a) * 0.115))
    outline.append((0.24, 0.0))
    for i in range(11):
        a = math.pi * 0.30 - (i / 10) * (math.pi * 1.15)
        outline.append((0.25 + math.cos(a) * 0.115, -0.115 + math.sin(a) * 0.115))
    outline.extend([(0.11, -0.052), (0.0, -0.048), (-0.11, -0.052)])
    for i in range(11):
        a = -math.pi * 0.15 - (i / 10) * (math.pi * 1.15)
        outline.append((-0.25 + math.cos(a) * 0.115, -0.115 + math.sin(a) * 0.115))
    outline.append((-0.24, 0.0))
    for i in range(11):
        a = -math.pi * 0.70 - (i / 10) * (math.pi * 1.15)
        outline.append((-0.25 + math.cos(a) * 0.115, 0.115 + math.sin(a) * 0.115))

    vb = [bm.verts.new((x, y, 0.125)) for (x, y) in outline]
    vt = [bm.verts.new((x, y, 0.255)) for (x, y) in outline]
    bm.faces.new(list(reversed(vb)))
    bm.faces.new(vt)
    n_out = len(outline)
    for i in range(n_out):
        j = (i + 1) % n_out
        bm.faces.new([vb[i], vb[j], vt[j], vt[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bone_mesh = bpy.data.meshes.new("BiscuitBoneMesh")
    bm.to_mesh(bone_mesh)
    bm.free()

    bone_obj = bpy.data.objects.new("Biscotto_Bone", bone_mesh)
    bpy.context.scene.collection.objects.link(bone_obj)
    bone_obj.data.materials.append(bone_mat)
    bev_b = bone_obj.modifiers.new("Bevel", "BEVEL")
    bev_b.width = 0.018
    bev_b.segments = 3
    bev_b.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = bone_obj
    bpy.ops.object.modifier_apply(modifier=bev_b.name)
    set_smooth(bone_obj)

    bone_obj.rotation_euler = (0.0, 0.0, -0.25)
    bpy.context.view_layer.objects.active = bone_obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=False)
    bake_ao_texture(bone_obj, bone_mat, "biscotto_albedo", (0.88, 0.58, 0.24), ao_strength=0.35, noise_amp=0.04, occluders=[base_obj])

    # Sottile nervatura crema a forma di mini-osso incassata al centro (niente rettangolo piatto)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.262))
    icing = bpy.context.active_object
    assert icing is not None
    icing.name = "Biscotto_Icing"
    icing.scale = (0.28, 0.038, 0.018)
    bev2 = icing.modifiers.new("Bevel", "BEVEL")
    bev2.width = 0.008
    bev2.segments = 2
    bpy.ops.object.modifier_apply(modifier=bev2.name)
    icing.data.materials.append(mats["cream"])
    icing.rotation_euler = (0.0, 0.0, -0.25)
    bpy.context.view_layer.objects.active = icing
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=False)

    return make_group("Toy_Biscotto", [base_obj, bone_obj, icing])


def build_ciotola_bumper(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    # Ciotola cava tornita con bordo arrotondato (48 segmenti)
    profile = [
        (0.00, 0.00),
        (0.42, 0.00),
        (0.39, 0.14),
        (0.35, 0.24),
        (0.37, 0.27),
        (0.35, 0.295),
        (0.31, 0.285),
        (0.29, 0.23),
        (0.28, 0.12),
        (0.00, 0.12),
    ]
    bm = bmesh.new()
    segs = 48
    rings: list[list[bmesh.types.BMVert]] = []
    for r, z in profile:
        if r == 0.0:
            v = bm.verts.new((0.0, 0.0, z))
            rings.append([v])
        else:
            ring = [bm.verts.new((math.cos(i * math.tau / segs) * r, math.sin(i * math.tau / segs) * r, z)) for i in range(segs)]
            rings.append(ring)

    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        if len(a) == 1:
            for k in range(segs):
                bm.faces.new([a[0], b[(k + 1) % segs], b[k]])
        elif len(b) == 1:
            for k in range(segs):
                bm.faces.new([a[k], a[(k + 1) % segs], b[0]])
        else:
            for k in range(segs):
                kn = (k + 1) % segs
                bm.faces.new([a[k], a[kn], b[kn], b[k]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bowl_mesh = bpy.data.meshes.new("CiotolaBowlMesh")
    bm.to_mesh(bowl_mesh)
    bm.free()

    bowl_obj = bpy.data.objects.new("Ciotola_Bowl", bowl_mesh)
    bpy.context.scene.collection.objects.link(bowl_obj)
    set_smooth(bowl_obj)
    bowl_obj.data.materials.append(mats["teal_ceramic"])

    # Zampina decorativa crema sul davanti (-Y Blender = +Z Three.js) fuori dal muro conico (r=0.394 a z=0.12)
    badge_parts: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.048, location=(0, -0.402, 0.115))
    pad = bpy.context.active_object
    assert pad is not None
    pad.scale = (1.1, 0.35, 0.85)
    pad.data.materials.append(mats["cream"])
    badge_parts.append(pad)
    for dx, dz in ((-0.045, 0.162), (-0.015, 0.178), (0.015, 0.178), (0.045, 0.162)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.016, location=(dx, -0.392, dz))
        toe = bpy.context.active_object
        assert toe is not None
        toe.scale = (0.9, 0.45, 1.1)
        toe.data.materials.append(mats["cream"])
        badge_parts.append(toe)
    badge_obj = join_objects(badge_parts, "Ciotola_Badge")

    # 28 crocchette scolpite ammucchiate con Cycles AO bake
    kibble_mat = make_mat("KibbleBake", (0.62, 0.36, 0.14), roughness=0.40, metalness=0.02)
    kibble_parts: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.28, depth=0.05, location=(0, 0, 0.18))
    kbase = bpy.context.active_object
    assert kbase is not None
    kbase.data.materials.append(kibble_mat)
    kibble_parts.append(kbase)

    rng = random.Random(101)
    for layer, (count, r_ring, z_h) in enumerate(((12, 0.21, 0.23), (10, 0.12, 0.275), (6, 0.045, 0.31))):
        for i in range(count):
            ang = i * (math.tau / count) + layer * 0.4
            rr = r_ring * rng.uniform(0.82, 1.08)
            bpy.ops.mesh.primitive_uv_sphere_add(
                segments=12, ring_count=8,
                radius=rng.uniform(0.055, 0.068),
                location=(math.cos(ang) * rr, math.sin(ang) * rr, z_h + rng.uniform(-0.01, 0.014)),
            )
            kp = bpy.context.active_object
            assert kp is not None
            kp.scale = (rng.uniform(0.95, 1.25), rng.uniform(0.85, 1.1), rng.uniform(0.65, 0.85))
            kp.rotation_euler = (rng.uniform(-0.4, 0.4), rng.uniform(-0.4, 0.4), rng.uniform(0, math.tau))
            kp.data.materials.append(kibble_mat)
            kibble_parts.append(kp)

    kibble_obj = join_objects(kibble_parts, "Ciotola_Kibble")
    bake_ao_texture(kibble_obj, kibble_mat, "ciotola_kibble_albedo", (0.62, 0.36, 0.14), ao_strength=0.68, noise_amp=0.05, occluders=[bowl_obj])
    return make_group("Toy_Ciotola", [bowl_obj, badge_obj, kibble_obj])


def build_drop_biscuit(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.22))
    plate = bpy.context.active_object
    assert plate is not None
    plate.scale = (0.58, 0.13, 0.40)
    bev = plate.modifiers.new("Bevel", "BEVEL")
    bev.width = 0.025
    bev.segments = 3
    bpy.ops.object.modifier_apply(modifier=bev.name)
    plate.data.materials.append(mats["walnut_gloss"])
    parts.append(plate)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.072, 0.23))
    bone = bpy.context.active_object
    assert bone is not None
    bone.scale = (0.34, 0.032, 0.10)
    bone.data.materials.append(mats["biscuit"])
    parts.append(bone)
    for sx in (-1, 1):
        for sz in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.048, location=(sx * 0.17, -0.072, 0.23 + sz * 0.04))
            kb = bpy.context.active_object
            assert kb is not None
            kb.scale = (1.0, 0.55, 1.0)
            kb.data.materials.append(mats["biscuit"])
            parts.append(kb)

    return join_objects(parts, "Toy_DropBiscuit")


def build_flipper(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    bm = bmesh.new()
    length = 1.24
    r0 = 0.145
    r1 = 0.095
    segs = 22
    pts = []
    for i in range(segs + 1):
        a = math.pi * 0.5 + (i / segs) * math.pi
        pts.append((math.cos(a) * r0, math.sin(a) * r0))
    for i in range(segs + 1):
        a = -math.pi * 0.5 + (i / segs) * math.pi
        pts.append((length + math.cos(a) * r1, math.sin(a) * r1))

    vb = [bm.verts.new((x, y, 0.02)) for (x, y) in pts]
    vt = [bm.verts.new((x, y, 0.22)) for (x, y) in pts]
    bm.faces.new(list(reversed(vb)))
    bm.faces.new(vt)
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([vb[i], vb[j], vt[j], vt[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("FlipperCoreMesh")
    bm.to_mesh(mesh)
    bm.free()

    core = bpy.data.objects.new("FlipperCore", mesh)
    bpy.context.scene.collection.objects.link(core)
    bev = core.modifiers.new("Bevel", "BEVEL")
    bev.width = 0.022
    bev.segments = 2
    bpy.context.view_layer.objects.active = core
    bpy.ops.object.modifier_apply(modifier=bev.name)
    core.data.materials.append(mats["cream"])
    parts.append(core)

    # Dorso superiore in noce scuro + cornice ottone spazzolato
    bm2 = bmesh.new()
    pts_top = [(x * 0.94 + 0.03, y * 0.68) for (x, y) in pts]
    vb2 = [bm2.verts.new((x, y, 0.21)) for (x, y) in pts_top]
    vt2 = [bm2.verts.new((x, y, 0.265)) for (x, y) in pts_top]
    bm2.faces.new(list(reversed(vb2)))
    bm2.faces.new(vt2)
    for i in range(n):
        j = (i + 1) % n
        bm2.faces.new([vb2[i], vb2[j], vt2[j], vt2[i]])
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    top_mesh = bpy.data.meshes.new("FlipperTopMesh")
    bm2.to_mesh(top_mesh)
    bm2.free()
    top_obj = bpy.data.objects.new("FlipperTop", top_mesh)
    bpy.context.scene.collection.objects.link(top_obj)
    top_obj.data.materials.append(mats["walnut_gloss"])
    parts.append(top_obj)

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.088, depth=0.29, location=(0, 0, 0.145))
    cap = bpy.context.active_object
    assert cap is not None
    cap.data.materials.append(mats["brass"])
    parts.append(cap)

    return join_objects(parts, "Toy_Flipper")


def build_slingshot_cap(name: str, vertices_xz: list[dict[str, float]], mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    pts = [(float(v["x"]), -float(v["z"])) for v in vertices_xz]

    # Calotta acrilica ambrata/rosa smussata con bordo ottone
    bm = bmesh.new()
    vb = [bm.verts.new((x, y, 0.24)) for (x, y) in pts]
    vt = [bm.verts.new((x, y, 0.32)) for (x, y) in pts]
    bm.faces.new(list(reversed(vb)))
    bm.faces.new(vt)
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new([vb[i], vb[j], vt[j], vt[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "Mesh")
    bm.to_mesh(mesh)
    bm.free()

    cap = bpy.data.objects.new(name + "Plate", mesh)
    bpy.context.scene.collection.objects.link(cap)
    bev = cap.modifiers.new("Bevel", "BEVEL")
    bev.width = 0.025
    bev.segments = 2
    bpy.context.view_layer.objects.active = cap
    bpy.ops.object.modifier_apply(modifier=bev.name)
    cap.data.materials.append(mats["amber_acrylic"])
    parts.append(cap)

    # 3 colonnine tornite in ottone + dadi cromati + elastico crema perimetrale
    for i in range(3):
        x, y = pts[i]
        x2, y2 = pts[(i + 1) % 3]
        bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.062, depth=0.28, location=(x, y, 0.14))
        post = bpy.context.active_object
        assert post is not None
        post.data.materials.append(mats["brass"])
        parts.append(post)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.048, location=(x, y, 0.335))
        nut = bpy.context.active_object
        assert nut is not None
        nut.scale = (1.0, 1.0, 0.65)
        nut.data.materials.append(mats["chrome"])
        parts.append(nut)

        dx, dy = x2 - x, y2 - y
        seg_len = math.hypot(dx, dy)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=((x + x2) / 2.0, (y + y2) / 2.0, 0.13))
        band = bpy.context.active_object
        assert band is not None
        band.scale = (seg_len, 0.055, 0.07)
        band.rotation_euler = (0.0, 0.0, math.atan2(dy, dx))
        band.data.materials.append(mats["cream"])
        parts.append(band)

    return join_objects(parts, name)


def main() -> None:
    clear_scene()
    ASSETS.mkdir(parents=True, exist_ok=True)
    setup_cycles_gpu(bpy.context.scene)

    mats = {
        "dark_metal": make_mat("DarkMetal", (0.10, 0.08, 0.07), roughness=0.34, metalness=0.82),
        "walnut_gloss": make_mat("WalnutGloss", (0.14, 0.06, 0.025), roughness=0.22, metalness=0.04, clearcoat=0.7),
        "pink_soft": make_mat("PinkSoft", (0.98, 0.56, 0.78), roughness=0.52, metalness=0.02),
        "biscuit": make_mat("Biscuit", (0.88, 0.58, 0.22), roughness=0.48, metalness=0.02),
        "teal_ceramic": make_mat("TealCeramic", (0.11, 0.66, 0.64), roughness=0.14, metalness=0.04, clearcoat=0.85),
        "cream": make_mat("Cream", (0.96, 0.91, 0.80), roughness=0.34, metalness=0.02),
        "brass": make_mat("Brass", (0.86, 0.64, 0.28), roughness=0.24, metalness=0.88),
        "chrome": make_mat("Chrome", (0.88, 0.92, 0.96), roughness=0.12, metalness=0.95),
        "black_gloss": make_mat("BlackGloss", (0.02, 0.02, 0.03), roughness=0.08, metalness=0.10),
        "amber_acrylic": make_mat("AmberAcrylic", (0.95, 0.34, 0.44), roughness=0.08, metalness=0.02, clearcoat=1.0, emission=(0.95, 0.28, 0.42), emission_strength=0.14, alpha=0.42),
    }

    ele = build_elefantino(mats)
    bis = build_biscotto_bumper(mats)
    cio = build_ciotola_bumper(mats)
    drop = build_drop_biscuit(mats)
    flip = build_flipper(mats)
    sl_l = build_slingshot_cap("Toy_SlingshotCap_L", L["SLINGSHOTS"][0]["vertices"], mats)
    sl_r = build_slingshot_cap("Toy_SlingshotCap_R", L["SLINGSHOTS"][1]["vertices"], mats)

    # Dispone temporaneamente per l'anteprima ravvicinata, poi ripristina a (0,0,0) per l'export GLB
    preview_spots = [(ele, (-1.05, 0.0, 0.0)), (bis, (0.0, 0.0, 0.0)), (cio, (1.05, 0.0, 0.0)), (flip, (-0.6, -0.95, 0.0))]
    for obj, loc in preview_spots:
        obj.location = loc
    for obj in (drop, sl_l, sl_r):
        obj.hide_render = True

    scene = bpy.context.scene
    world = bpy.data.worlds.new("ToysPreviewWorld")
    scene.world = world
    world.use_nodes = True
    assert world.node_tree is not None
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.04, 0.025, 0.018, 1.0)
    bg.inputs["Strength"].default_value = 1.0

    ldata = bpy.data.lights.new("ToysKey", type="AREA")
    ldata.energy = 120.0
    ldata.size = 3.0
    ldata.color = (1.0, 0.92, 0.82)
    lobj = bpy.data.objects.new("ToysKey", ldata)
    scene.collection.objects.link(lobj)
    lobj.location = Vector((1.2, -2.5, 2.8))
    lobj.rotation_euler = (Vector((0, 0, 0.2)) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    cam_data = bpy.data.cameras.new("ToysCam")
    cam_data.lens = 45.0
    cam_obj = bpy.data.objects.new("ToysCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector((0.0, -3.2, 1.95))
    cam_obj.rotation_euler = (Vector((0.0, -0.15, 0.22)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj

    scene.view_settings.view_transform = "AgX"
    scene.cycles.samples = 48
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(PREVIEW_PNG)
    bpy.ops.render.render(write_still=True)
    print("PREVIEW_PEZZI_OK:", PREVIEW_PNG)

    # Ripristina posizioni reali a (0,0,0) e rimuovi luci/cam prima di esportare il GLB
    for obj, _ in preview_spots:
        obj.location = (0.0, 0.0, 0.0)
    for obj in (drop, sl_l, sl_r):
        obj.hide_render = False
    for tmp_obj in (lobj, cam_obj):
        bpy.data.objects.remove(tmp_obj, do_unlink=True)

    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
    )
    print("EXPORTED_TOYS_GLB:", OUT_GLB, OUT_GLB.stat().st_size)


if __name__ == "__main__":
    main()
