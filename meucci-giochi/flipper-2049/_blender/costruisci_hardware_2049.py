"""Costruzione hard-surface completa di NEON 2049 in Blender 5.2 (Cycles GPU OptiX).

Legge `src/layout.json` (unità SI in metri) ed esporta:
  - assets/cabinet_2049.glb
  - assets/table_hardware_2049.glb
  - assets/dynamic_toys_2049.glb
  - assets/env_2049.webp (512x256 equirettangolare Cycles GPU per riflessi)
  - _blender/anteprima_hardware_2049.png (render ravvicinato di verifica)

Uso:
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/costruisci_hardware_2049.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path
import bmesh
import bpy
from mathutils import Vector

QUI = Path(__file__).resolve().parent
ROOT = QUI.parent
ASSETS = ROOT / "assets"
LAYOUT = json.loads((ROOT / "src" / "layout.json").read_text(encoding="utf-8"))
MARQUEE_ALBEDO = QUI / "marquee_2049_albedo.png"
MARQUEE_EMISSIVE = QUI / "marquee_2049_emissive.png"
PLASTICS_ALBEDO = QUI / "plastics_2049_albedo.png"
PLASTICS_EMISSIVE = QUI / "plastics_2049_emissive.png"
TEX_PBR = QUI / "tex_pbr"
BALL_R = float(LAYOUT["table"]["ballRadius"])


def to_bl(x: float, y: float, z: float) -> Vector:
    """Converte coordinate Three.js (x, y, z) in Blender (X, Y, Z) per export_yup=True."""
    return Vector((x, -z, y))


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
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    if "Alpha" in bsdf.inputs and alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else "OPAQUE"
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_pbr_mat(
    name: str,
    prefix: str,
    metalness: float = 0.1,
    clearcoat: float = 0.0,
    normal_strength: float = 0.45,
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
    bsdf.inputs["Metallic"].default_value = metalness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat

    p_alb = TEX_PBR / f"{prefix}_albedo.png"
    p_rgh = TEX_PBR / f"{prefix}_rough.png"
    p_nor = TEX_PBR / f"{prefix}_nor.png"
    if p_alb.exists():
        tex_a = nt.nodes.new("ShaderNodeTexImage")
        img_a = bpy.data.images.load(str(p_alb), check_existing=True)
        img_a.colorspace_settings.name = "sRGB"
        tex_a.image = img_a
        nt.links.new(tex_a.outputs["Color"], bsdf.inputs["Base Color"])
    if p_rgh.exists():
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        img_r = bpy.data.images.load(str(p_rgh), check_existing=True)
        img_r.colorspace_settings.name = "Non-Color"
        tex_r.image = img_r
        nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])
    if p_nor.exists():
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        img_n = bpy.data.images.load(str(p_nor), check_existing=True)
        img_n.colorspace_settings.name = "Non-Color"
        tex_n.image = img_n
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = normal_strength
        nt.links.new(tex_n.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_marquee_mat() -> bpy.types.Material:
    mat = bpy.data.materials.new(name="Marquee2049")
    mat.use_nodes = True
    nt = mat.node_tree
    assert nt is not None
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Roughness"].default_value = 0.14
    bsdf.inputs["Metallic"].default_value = 0.02
    if MARQUEE_ALBEDO.exists():
        tex_a = nt.nodes.new("ShaderNodeTexImage")
        img_a = bpy.data.images.load(str(MARQUEE_ALBEDO), check_existing=True)
        img_a.colorspace_settings.name = "sRGB"
        tex_a.image = img_a
        nt.links.new(tex_a.outputs["Color"], bsdf.inputs["Base Color"])
    if MARQUEE_EMISSIVE.exists() and "Emission Color" in bsdf.inputs:
        tex_e = nt.nodes.new("ShaderNodeTexImage")
        img_e = bpy.data.images.load(str(MARQUEE_EMISSIVE), check_existing=True)
        img_e.colorspace_settings.name = "sRGB"
        tex_e.image = img_e
        nt.links.new(tex_e.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 2.0
    return mat


def make_plastics_mat() -> bpy.types.Material:
    mat = bpy.data.materials.new(name="SilkscreenPlastics2049")
    mat.use_nodes = True
    nt = mat.node_tree
    assert nt is not None
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["Metallic"].default_value = 0.04
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.96
    if PLASTICS_ALBEDO.exists():
        tex_a = nt.nodes.new("ShaderNodeTexImage")
        img_a = bpy.data.images.load(str(PLASTICS_ALBEDO), check_existing=True)
        img_a.colorspace_settings.name = "sRGB"
        tex_a.image = img_a
        nt.links.new(tex_a.outputs["Color"], bsdf.inputs["Base Color"])
    if PLASTICS_EMISSIVE.exists() and "Emission Color" in bsdf.inputs:
        tex_e = nt.nodes.new("ShaderNodeTexImage")
        img_e = bpy.data.images.load(str(PLASTICS_EMISSIVE), check_existing=True)
        img_e.colorspace_settings.name = "sRGB"
        tex_e.image = img_e
        nt.links.new(tex_e.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.55
    return mat


def rounded_hull_pts(centers: list[tuple[float, float]], radius: float, arc_steps: int = 14) -> list[tuple[float, float]]:
    """Calcola il contorno convesso arrotondato tangente a cerchi di raggio `radius` centrati in `centers`."""
    pts = list(centers)
    area2 = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        area2 += x1 * y2 - x2 * y1
    if area2 < 0.0:
        pts.reverse()

    out_angles: list[float] = []
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        dx, dy = x2 - x1, y2 - y1
        out_angles.append(math.atan2(-dx, dy))  # normale esterna per poligono CCW: (dy, -dx)

    # Verifica orientamento normale esterna rispetto al baricentro
    cx = sum(p[0] for p in pts) / n
    cy = sum(p[1] for p in pts) / n
    mx = (pts[0][0] + pts[1][0]) * 0.5
    my = (pts[0][1] + pts[1][1]) * 0.5
    if (mx - cx) * math.cos(out_angles[0]) + (my - cy) * math.sin(out_angles[0]) < 0.0:
        out_angles = [math.atan2(pts[(i + 1) % n][0] - pts[i][0], -(pts[(i + 1) % n][1] - pts[i][1])) for i in range(n)]

    hull: list[tuple[float, float]] = []
    for i in range(n):
        a_start = out_angles[(i - 1) % n]
        a_end = out_angles[i]
        delta = (a_end - a_start) % (2.0 * math.pi)
        vx, vy = pts[i]
        for s in range(arc_steps + 1):
            ang = a_start + delta * (s / arc_steps)
            hull.append((vx + radius * math.cos(ang), vy + radius * math.sin(ang)))
    return hull


def add_uv_prism(
    name: str,
    pts_xy: list[tuple[float, float]],
    z0: float,
    z1: float,
    mat: bpy.types.Material,
    uv_rect: tuple[float, float, float, float],
    bevel: float = 0.0008,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    bottom = [bm.verts.new((x, y, z0)) for x, y in pts_xy]
    top = [bm.verts.new((x, y, z1)) for x, y in pts_xy]
    f_bot = bm.faces.new(list(reversed(bottom)))
    f_top = bm.faces.new(top)
    n = len(pts_xy)
    side_faces = []
    for i in range(n):
        j = (i + 1) % n
        side_faces.append(bm.faces.new([bottom[i], bottom[j], top[j], top[i]]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    xs = [p[0] for p in pts_xy]
    ys = [p[1] for p in pts_xy]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    span_x = max(1e-5, max_x - min_x)
    span_y = max(1e-5, max_y - min_y)
    u0, v0, u1, v1 = uv_rect
    for f in [f_top, f_bot] + side_faces:
        for loop in f.loops:
            co = loop.vert.co
            tx = (co.x - min_x) / span_x
            ty = (co.y - min_y) / span_y
            loop[uv_layer].uv = (u0 + tx * (u1 - u0), v0 + ty * (v1 - v0))

    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def make_closed_tube(name: str, loop_xy: list[tuple[float, float]], z_h: float, tube_r: float, mat: bpy.types.Material) -> bpy.types.Object:
    cdata = bpy.data.curves.new(name, type="CURVE")
    cdata.dimensions = "3D"
    cdata.bevel_depth = tube_r
    cdata.bevel_resolution = 4
    cdata.resolution_u = 4
    sp = cdata.splines.new("POLY")
    sp.use_cyclic_u = True
    sp.points.add(len(loop_xy) - 1)
    for k, (px, py) in enumerate(loop_xy):
        sp.points[k].co = (px, py, z_h, 1.0)
    cobj = bpy.data.objects.new(name, cdata)
    bpy.context.scene.collection.objects.link(cobj)
    bpy.context.view_layer.objects.active = cobj
    cobj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mobj = bpy.context.active_object
    assert mobj is not None
    set_smooth(mobj)
    mobj.data.materials.append(mat)
    return mobj


def set_smooth(obj: bpy.types.Object) -> None:
    if obj.type != "MESH":
        return
    for p in obj.data.polygons:
        p.use_smooth = True


def add_bevel(obj: bpy.types.Object, width: float, segments: int = 2) -> None:
    if width <= 0.0:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    b = obj.modifiers.new("Bevel", "BEVEL")
    b.width = width
    b.segments = segments
    b.use_clamp_overlap = True
    bpy.ops.object.modifier_apply(modifier=b.name)
    set_smooth(obj)


def add_box(
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.002,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    assert obj is not None
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_bevel(obj, bevel)
    obj.data.materials.append(mat)
    return obj


def add_prism(
    name: str,
    pts_xy: list[tuple[float, float]],
    z0: float,
    z1: float,
    mat: bpy.types.Material,
    bevel: float = 0.0015,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    bottom = [bm.verts.new((x, y, z0)) for x, y in pts_xy]
    top = [bm.verts.new((x, y, z1)) for x, y in pts_xy]
    bm.faces.new(list(reversed(bottom)))
    bm.faces.new(top)
    n = len(pts_xy)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([bottom[i], bottom[j], top[j], top[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    add_bevel(obj, bevel)
    obj.data.materials.append(mat)
    return obj


def add_cyl(
    name: str,
    loc: tuple[float, float, float],
    radius: float,
    depth: float,
    mat: bpy.types.Material,
    verts: int = 24,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.0008,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    assert obj is not None
    obj.name = name
    add_bevel(obj, bevel, segments=1)
    obj.data.materials.append(mat)
    return obj


def add_torus(
    name: str,
    loc: tuple[float, float, float],
    maj_r: float,
    min_r: float,
    mat: bpy.types.Material,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    maj_seg: int = 28,
    min_seg: int = 10,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_seg,
        minor_segments=min_seg,
        major_radius=maj_r,
        minor_radius=min_r,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    assert obj is not None
    obj.name = name
    set_smooth(obj)
    obj.data.materials.append(mat)
    return obj


def join_objects(objs: list[bpy.types.Object], name: str, apply_loc: bool = True) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        if o.type == "MESH" and len(o.data.uv_layers) > 0:
            o.data.uv_layers[0].name = "UVMap"
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    joined = bpy.context.active_object
    assert joined is not None
    joined.name = name
    bpy.ops.object.transform_apply(location=apply_loc, rotation=True, scale=True)
    return joined


def make_materials() -> dict[str, bpy.types.Material]:
    return {
        "slate": make_pbr_mat("SlateBrutalist", "slate", metalness=0.14, normal_strength=0.45),
        "slate_dark": make_pbr_mat("SlateDark", "slate", metalness=0.10, normal_strength=0.35),
        "gunmetal": make_pbr_mat("Gunmetal", "gunmetal", metalness=0.86, normal_strength=0.38),
        "chrome": make_mat("ChromeBright", (0.86, 0.90, 0.95), roughness=0.10, metalness=0.96),
        "brass": make_pbr_mat("OxidizedBrass", "brass", metalness=0.88, normal_strength=0.36),
        "gold_monolith": make_pbr_mat("WallaceGold", "brass", metalness=0.90, clearcoat=0.25, normal_strength=0.30),
        "rubber_dark": make_mat("RubberSlate", (0.06, 0.065, 0.075), roughness=0.68, metalness=0.02),
        "rubber_amber": make_mat("RubberAmber", (0.88, 0.40, 0.10), roughness=0.52, metalness=0.02, emission=(1.0, 0.42, 0.10), emission_strength=0.18),
        "rubber_cyan": make_mat("RubberCyan", (0.10, 0.66, 0.88), roughness=0.52, metalness=0.02, emission=(0.10, 0.72, 1.0), emission_strength=0.18),
        "glass_amber": make_mat("AmberAcrylic", (0.18, 0.08, 0.025), roughness=0.18, metalness=0.04, clearcoat=0.9, emission=(0.95, 0.42, 0.10), emission_strength=0.28, alpha=0.72),
        "glass_cyan": make_mat("CyanAcrylic", (0.025, 0.12, 0.18), roughness=0.18, metalness=0.04, clearcoat=0.9, emission=(0.10, 0.72, 0.98), emission_strength=0.28, alpha=0.72),
        "glass_magenta": make_mat("MagentaAcrylic", (0.20, 0.03, 0.12), roughness=0.18, metalness=0.04, clearcoat=0.9, emission=(0.98, 0.18, 0.56), emission_strength=0.28, alpha=0.72),
        "neon_amber": make_mat("NeonAmber", (1.0, 0.44, 0.10), roughness=0.15, emission=(1.0, 0.42, 0.09), emission_strength=1.45),
        "neon_cyan": make_mat("NeonCyan", (0.08, 0.76, 1.0), roughness=0.15, emission=(0.08, 0.74, 1.0), emission_strength=1.45),
        "neon_magenta": make_mat("NeonMagenta", (1.0, 0.20, 0.60), roughness=0.15, emission=(1.0, 0.20, 0.60), emission_strength=1.45),
        "coin_amber": make_mat("CoinAmber", (0.85, 0.48, 0.14), roughness=0.25, emission=(0.95, 0.46, 0.12), emission_strength=0.75),
        "speaker_dark": make_mat("SpeakerGrill", (0.02, 0.022, 0.026), roughness=0.72, metalness=0.35),
        "marquee": make_marquee_mat(),
        "plastics": make_plastics_mat(),
        "sling_neon_l": make_mat("SlingNeonL", (1.0, 0.46, 0.12), roughness=0.16, clearcoat=0.9, emission=(1.0, 0.44, 0.10), emission_strength=1.35),
        "sling_neon_r": make_mat("SlingNeonR", (0.10, 0.78, 1.0), roughness=0.16, clearcoat=0.9, emission=(0.10, 0.76, 1.0), emission_strength=1.35),
        "sling_rubber_l": make_mat("SlingSiliconeL", (0.95, 0.48, 0.16), roughness=0.32, clearcoat=0.6, emission=(1.0, 0.44, 0.10), emission_strength=0.55),
        "sling_rubber_r": make_mat("SlingSiliconeR", (0.14, 0.78, 0.98), roughness=0.32, clearcoat=0.6, emission=(0.10, 0.76, 1.0), emission_strength=0.55),
        "wood_carved": make_pbr_mat("CarvedMapleWood", "wood", metalness=0.02, clearcoat=0.25, normal_strength=0.42),
        "wood_dark": make_mat("CarvedWoodDark", (0.14, 0.075, 0.035), roughness=0.52, metalness=0.02),
        "origami_chrome": make_mat("OrigamiFoilChrome", (0.82, 0.95, 1.0), roughness=0.22, metalness=0.76, clearcoat=0.85, emission=(0.16, 0.78, 1.0), emission_strength=0.20),
        "gi_warm": make_mat("GIBulbWarm", (1.0, 0.78, 0.44), roughness=0.15, emission=(1.0, 0.72, 0.36), emission_strength=1.40),
        # Flipper: colori di partenza ambra; nel gioco scene3d.js li clona e li fa scorrere sulla palette
        "fl_neon": make_mat("FlipperNeon", (1.0, 0.56, 0.20), roughness=0.12, emission=(1.0, 0.52, 0.16), emission_strength=2.2),
        "fl_silicone": make_mat("FlipperSilicone", (0.92, 0.50, 0.18), roughness=0.30, clearcoat=0.7, emission=(1.0, 0.46, 0.12), emission_strength=0.55),
        "fl_smoke": make_mat("FlipperSmoke", (0.030, 0.034, 0.042), roughness=0.07, metalness=0.25, clearcoat=1.0),
        # Incrociatore sospeso: livrea chiara laccata, vetro fumé illuminato, luci animate in scene3d.js
        "car_paint": make_mat("CarPaint", (0.58, 0.57, 0.54), roughness=0.22, metalness=0.35, clearcoat=1.0),
        "car_canopy": make_mat("CarCanopy", (0.015, 0.03, 0.045), roughness=0.05, metalness=0.2, clearcoat=1.0, emission=(0.10, 0.55, 0.85), emission_strength=0.35),
        "car_beacon_a": make_mat("CarBeaconA", (1.0, 0.16, 0.12), roughness=0.2, emission=(1.0, 0.12, 0.08), emission_strength=2.0),
        "car_beacon_b": make_mat("CarBeaconB", (0.16, 0.55, 1.0), roughness=0.2, emission=(0.12, 0.45, 1.0), emission_strength=2.0),
        "car_neon": make_mat("CarNeon", (0.10, 0.80, 1.0), roughness=0.15, emission=(0.08, 0.76, 1.0), emission_strength=1.8),
        "car_thrust": make_mat("CarThrust", (0.20, 0.75, 1.0), roughness=0.3, emission=(0.18, 0.70, 1.0), emission_strength=2.4),
        "car_headlight": make_mat("CarHeadlight", (1.0, 0.92, 0.80), roughness=0.1, emission=(1.0, 0.90, 0.75), emission_strength=3.0),
        "car_tail": make_mat("CarTail", (1.0, 0.10, 0.10), roughness=0.2, emission=(1.0, 0.06, 0.06), emission_strength=2.0),
        # Rampe: canale acrilico traslucido colorato e striscia LED (l'inseguitore lo anima scene3d.js)
        "ramp_acrylic_amber": make_mat("RampAcrylicAmber", (0.95, 0.46, 0.12), roughness=0.05, clearcoat=1.0, emission=(1.0, 0.42, 0.10), emission_strength=0.05, alpha=0.20),
        "ramp_acrylic_cyan": make_mat("RampAcrylicCyan", (0.12, 0.70, 0.95), roughness=0.05, clearcoat=1.0, emission=(0.10, 0.70, 1.0), emission_strength=0.05, alpha=0.20),
        "ramp_led_amber": make_mat("RampLEDAmber", (1.0, 0.55, 0.18), roughness=0.3, emission=(1.0, 0.50, 0.14), emission_strength=1.2),
        "ramp_led_cyan": make_mat("RampLEDCyan", (0.20, 0.80, 1.0), roughness=0.3, emission=(0.14, 0.78, 1.0), emission_strength=1.2),
        # Vetrine: vetro della campana e carta metallizzata dell'origami
        "display_glass": make_mat("DisplayGlass", (0.86, 0.92, 1.0), roughness=0.02, metalness=0.0, clearcoat=1.0, alpha=0.10),
        "origami_foil": make_mat("OrigamiFoil", (0.80, 0.82, 0.86), roughness=0.30, metalness=0.55, clearcoat=0.4, emission=(0.12, 0.60, 0.85), emission_strength=0.06),
    }


def ensure_box_uvs(obj: bpy.types.Object, scale: float = 2.5) -> None:
    if obj.type != "MESH" or not obj.data:
        return
    mat_names = [m.name for m in obj.data.materials if m]
    if any(k in mn for mn in mat_names for k in ("Marquee2049", "SilkscreenPlastics", "RampLED")):
        if len(obj.data.uv_layers) > 0:
            obj.data.uv_layers[0].name = "UVMap"
        return

    me = obj.data
    while len(me.uv_layers) > 0:
        me.uv_layers.remove(me.uv_layers[0])
    bm = bmesh.new()
    bm.from_mesh(me)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x * scale, co.y * scale)
            elif ax >= ay and ax >= az:
                loop[uv_layer].uv = (co.y * scale, co.z * scale)
            else:
                loop[uv_layer].uv = (co.x * scale, co.z * scale)
    bm.to_mesh(me)
    bm.free()


def export_clean_glb(objs: list[bpy.types.Object], filepath: Path) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        ensure_box_uvs(o, scale=2.5)
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    try:
        bpy.ops.export_scene.gltf(
            filepath=str(filepath),
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_materials="EXPORT",
            export_image_format="WEBP",
            export_image_quality=85,
        )
    except (TypeError, ValueError):
        bpy.ops.export_scene.gltf(
            filepath=str(filepath),
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_materials="EXPORT",
        )
    print(f"EXPORTED: {filepath} ({filepath.stat().st_size} bytes)")


# ---------------------------------------------------------------------------
# 1. CABINET_2049.GLB
# ---------------------------------------------------------------------------
def build_cabinet(mats: dict[str, bpy.types.Material]) -> list[bpy.types.Object]:
    objs: list[bpy.types.Object] = []
    # Base sotto il piano di gioco (lascia libero Z=0 per il piano Three.js)
    objs.append(add_box("Cab_Subfloor", (0.0, 0.0, -0.155), (0.616, 1.180, 0.290), mats["slate_dark"], bevel=0.004))

    # Fianchi alti brutalisti con profilo inclinato verso l'alto
    for side, sx in (("L", -0.295), ("R", 0.295)):
        objs.append(add_box(f"Cab_Side_{side}", (sx, 0.0, -0.115), (0.030, 1.180, 0.368), mats["slate"], bevel=0.004))
        objs.append(add_box(f"Cab_Rail_{side}", (sx, 0.0, 0.072), (0.032, 1.184, 0.012), mats["gunmetal"], bevel=0.0025))
        # Placche esterne in ottone ossidato + nervature industriali
        out_x = sx + (-0.017 if side == "L" else 0.017)
        for k, py in enumerate((-0.34, -0.06, 0.22)):
            objs.append(add_box(f"Cab_Rib_{side}_{k}", (out_x, py, -0.09), (0.008, 0.16, 0.022), mats["brass"], bevel=0.0015))

    # Frontale cassa e lockdown bar
    objs.append(add_box("Cab_Front", (0.0, -0.588, -0.125), (0.618, 0.034, 0.345), mats["slate"], bevel=0.004))
    objs.append(add_box("Cab_Lockdown", (0.0, -0.578, 0.064), (0.624, 0.056, 0.028), mats["gunmetal"], bevel=0.005))
    objs.append(add_box("Cab_LockdownTrim", (0.0, -0.578, 0.078), (0.612, 0.012, 0.004), mats["brass"], bevel=0.001))

    # Coin door dettagliato frontale + cornice ottone
    objs.append(add_box("Cab_CoinBrassRim", (-0.015, -0.602, -0.135), (0.208, 0.010, 0.224), mats["brass"], bevel=0.002))
    objs.append(add_box("Cab_CoinFrame", (-0.015, -0.606, -0.135), (0.195, 0.014, 0.210), mats["gunmetal"], bevel=0.003))
    objs.append(add_box("Cab_CoinPlate", (-0.015, -0.613, -0.135), (0.165, 0.008, 0.180), mats["slate_dark"], bevel=0.002))
    for cx in (-0.055, 0.025):
        objs.append(add_box("Cab_CoinSlot", (cx, -0.618, -0.085), (0.022, 0.006, 0.028), mats["coin_amber"], bevel=0.001))
    objs.append(add_box("Cab_CoinReject", (-0.015, -0.618, -0.175), (0.030, 0.006, 0.028), mats["brass"], bevel=0.001))

    # Bottone START (sinistra) + Gruppo Plunger frontale (destra x=0.247)
    objs.append(add_torus("Cab_StartRim", (-0.215, -0.606, -0.032), 0.016, 0.0035, mats["brass"], rot=(math.radians(90), 0.0, 0.0)))
    objs.append(add_cyl("Cab_StartGlow", (-0.215, -0.609, -0.032), 0.011, 0.008, mats["coin_amber"], verts=18, rot=(math.radians(90), 0.0, 0.0)))

    objs.append(add_box("Cab_ShooterPlate", (0.247, -0.606, -0.032), (0.048, 0.010, 0.048), mats["brass"], bevel=0.002))
    objs.append(add_cyl("Cab_ShooterRod", (0.247, -0.625, -0.032), 0.007, 0.040, mats["chrome"], verts=16, rot=(math.radians(90), 0.0, 0.0)))
    objs.append(add_cyl("Cab_ShooterKnob", (0.247, -0.648, -0.032), 0.015, 0.014, mats["brass"], verts=20, rot=(math.radians(90), 0.0, 0.0)))

    # 4 gambe brutaliste affusolate con piastre ottone
    for idx, (lx, ly) in enumerate(((-0.296, -0.565), (0.296, -0.565), (-0.296, 0.565), (0.296, 0.565))):
        objs.append(add_box(f"Cab_CornerBrass_{idx}", (lx, ly, -0.255), (0.046, 0.046, 0.095), mats["brass"], bevel=0.002))
        objs.append(add_box(f"Cab_Leg_{idx}", (lx, ly, -0.535), (0.036, 0.036, 0.560), mats["gunmetal"], bevel=0.003))
        objs.append(add_cyl(f"Cab_Foot_{idx}", (lx, ly, -0.822), 0.025, 0.016, mats["brass"], verts=18))

    # Grembiule (Apron) frontale basso sx/dx per coprire l'area sotto le inlane lasciando il canale centrale
    apron_l = add_prism("Cab_Apron_L", [(-0.278, -0.556), (-0.092, -0.556), (-0.278, -0.442)], 0.002, 0.032, mats["slate_dark"], bevel=0.002)
    apron_r = add_prism("Cab_Apron_R", [(0.222, -0.556), (0.044, -0.556), (0.222, -0.442)], 0.002, 0.032, mats["slate_dark"], bevel=0.002)
    objs.extend([apron_l, apron_r])
    objs.append(add_box("Cab_ApronBar", (0.0, -0.554, 0.022), (0.556, 0.014, 0.038), mats["slate_dark"], bevel=0.002))

    # Backbox architettonico (Y = +0.585 .. +0.765, Z = 0.04 .. 0.62)
    objs.append(add_box("Backbox_Body", (0.0, 0.665, 0.335), (0.622, 0.165, 0.575), mats["slate"], bevel=0.005))
    objs.append(add_box("Backbox_Crown", (0.0, 0.655, 0.625), (0.636, 0.185, 0.024), mats["gunmetal"], bevel=0.003))
    objs.append(add_box("Backbox_Frame_Brass", (0.0, 0.578, 0.435), (0.576, 0.018, 0.272), mats["brass"], bevel=0.003))
    objs.append(add_box("Backbox_Trim_Top", (0.0, 0.574, 0.575), (0.584, 0.010, 0.008), mats["neon_amber"], bevel=0.001))

    # Piano UV mappato per il Marquee NEON 2049 rivolto verso il giocatore (-Y in Blender -> +Z in Three.js)
    mesh = bpy.data.meshes.new("Backbox_Marquee_Mesh")
    bm = bmesh.new()
    mw, mh = 0.272, 0.118
    cy, cz = 0.568, 0.435
    v0 = bm.verts.new((-mw, cy, cz - mh))
    v1 = bm.verts.new((mw, cy, cz - mh))
    v2 = bm.verts.new((mw, cy, cz + mh))
    v3 = bm.verts.new((-mw, cy, cz + mh))
    f = bm.faces.new([v0, v1, v2, v3])
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv
    bm.to_mesh(mesh)
    bm.free()
    mq = bpy.data.objects.new("Backbox_Marquee_Face", mesh)
    bpy.context.scene.collection.objects.link(mq)
    mq.data.materials.append(mats["marquee"])
    objs.append(mq)

    # Pannello speaker e cornice DMD in basso sulla testata
    objs.append(add_box("Backbox_SpeakerDeck", (0.0, 0.574, 0.175), (0.576, 0.016, 0.145), mats["slate_dark"], bevel=0.002))
    objs.append(add_box("Backbox_DMDFrame", (0.0, 0.564, 0.175), (0.245, 0.010, 0.105), mats["gunmetal"], bevel=0.002))
    for sx, glow_key in ((-0.205, "neon_amber"), (0.205, "neon_cyan")):
        objs.append(add_cyl(f"Speaker_Grill_{glow_key}", (sx, 0.566, 0.175), 0.056, 0.008, mats["speaker_dark"], verts=28, rot=(math.radians(90), 0.0, 0.0)))
        objs.append(add_torus(f"Speaker_Ring_{glow_key}", (sx, 0.561, 0.175), 0.056, 0.0045, mats[glow_key], rot=(math.radians(90), 0.0, 0.0)))
        objs.append(add_torus(f"Speaker_Bezel_{glow_key}", (sx, 0.563, 0.175), 0.062, 0.0055, mats["brass"], rot=(math.radians(90), 0.0, 0.0)))

    return objs


# ---------------------------------------------------------------------------
# 2. TABLE_HARDWARE_2049.GLB
# ---------------------------------------------------------------------------
def build_wireform_ramp(
    name: str,
    pts_three: list[list[float]],
    tube_mat: bpy.types.Material,
    brass_mat: bpy.types.Material,
    accent_mat: bpy.types.Material,
    acrylic_mat: bpy.types.Material,
    led_mat: bpy.types.Material,
) -> list[bpy.types.Object]:
    objs: list[bpy.types.Object] = []
    pts_bl = [to_bl(p[0], p[1], p[2]) for p in pts_three]

    # Ricampiona spline Catmull-Rom morbida in 44 punti
    def catmull(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
        t2, t3 = t * t, t * t * t
        return 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )

    samples: list[Vector] = []
    n_seg = len(pts_bl) - 1
    steps_per_seg = 9
    for i in range(n_seg):
        p0 = pts_bl[max(0, i - 1)]
        p1 = pts_bl[i]
        p2 = pts_bl[i + 1]
        p3 = pts_bl[min(n_seg, i + 2)]
        for s in range(steps_per_seg):
            samples.append(catmull(p0, p1, p2, p3, s / steps_per_seg))
    samples.append(pts_bl[-1])

    # Calcola normali laterali XY lungo la curva
    side_vecs: list[Vector] = []
    for i, p in enumerate(samples):
        if i == 0:
            tan = (samples[1] - p).normalized()
        elif i == len(samples) - 1:
            tan = (p - samples[-2]).normalized()
        else:
            tan = (samples[i + 1] - samples[i - 1]).normalized()
        lat = Vector((-tan.y, tan.x, 0.0))
        if lat.length < 1e-4:
            lat = Vector((1.0, 0.0, 0.0))
        side_vecs.append(lat.normalized())

    def make_wire_curve(cname: str, wire_pts: list[Vector], radius: float, mat: bpy.types.Material) -> bpy.types.Object:
        cdata = bpy.data.curves.new(cname, type="CURVE")
        cdata.dimensions = "3D"
        cdata.bevel_depth = radius
        cdata.bevel_resolution = 3
        cdata.resolution_u = 4
        sp = cdata.splines.new("POLY")
        sp.points.add(len(wire_pts) - 1)
        for k, wp in enumerate(wire_pts):
            sp.points[k].co = (wp.x, wp.y, wp.z, 1.0)
        cobj = bpy.data.objects.new(cname, cdata)
        bpy.context.scene.collection.objects.link(cobj)
        bpy.context.view_layer.objects.active = cobj
        cobj.select_set(True)
        bpy.ops.object.convert(target="MESH")
        mobj = bpy.context.active_object
        assert mobj is not None
        set_smooth(mobj)
        mobj.data.materials.append(mat)
        return mobj

    # --- Canale in acrilico colorato: la pallina rotola sul fondo (fondo = traiettoria della fisica) ---
    half_w = 0.0170
    # profilo a U (offset laterale, quota) rispetto al punto della traiettoria
    profile = [(-half_w, 0.0105), (-half_w, 0.0012), (-half_w + 0.004, -0.0006), (half_w - 0.004, -0.0006), (half_w, 0.0012), (half_w, 0.0105)]
    ch_mesh = bpy.data.meshes.new(f"{name}_Channel_Mesh")
    bm = bmesh.new()
    grid = [[bm.verts.new(c + lat * off + Vector((0.0, 0.0, dz))) for off, dz in profile] for c, lat in zip(samples, side_vecs)]
    for i in range(len(grid) - 1):
        for j in range(len(profile) - 1):
            bm.faces.new([grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ch_mesh)
    bm.free()
    channel = bpy.data.objects.new(f"{name}_Channel", ch_mesh)
    bpy.context.scene.collection.objects.link(channel)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = channel
    channel.select_set(True)
    sol = channel.modifiers.new("Spessore", "SOLIDIFY")
    sol.thickness = 0.0016
    sol.offset = -1.0
    bpy.ops.object.modifier_apply(modifier=sol.name)
    set_smooth(channel)
    channel.data.materials.append(acrylic_mat)
    objs.append(channel)

    # Binari cromati sul bordo delle sponde
    top_l = [p + lat * (half_w + 0.0004) + Vector((0.0, 0.0, 0.0118)) for p, lat in zip(samples, side_vecs)]
    top_r = [p - lat * (half_w + 0.0004) + Vector((0.0, 0.0, 0.0118)) for p, lat in zip(samples, side_vecs)]
    objs.append(make_wire_curve(f"{name}_RailL", top_l, 0.0017, tube_mat))
    objs.append(make_wire_curve(f"{name}_RailR", top_r, 0.0017, tube_mat))

    # Striscia LED con UV lungo la rampa (u = 0..1): in scene3d.js ci scorre sopra l'inseguitore di luce
    for side, sgn in (("L", 1.0), ("R", -1.0)):
        led_mesh = bpy.data.meshes.new(f"{name}_LED{side}_Mesh")
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")
        rows = []
        for c, lat in zip(samples, side_vecs):
            base = c + lat * sgn * (half_w + 0.0017)
            rows.append((bm.verts.new(base + Vector((0.0, 0.0, 0.0030))), bm.verts.new(base + Vector((0.0, 0.0, 0.0068)))))
        n_r = len(rows)
        for i in range(n_r - 1):
            f = bm.faces.new([rows[i][0], rows[i + 1][0], rows[i + 1][1], rows[i][1]])
            u0, u1 = i / (n_r - 1), (i + 1) / (n_r - 1)
            for loop, uv in zip(f.loops, ((u0, 0.0), (u1, 0.0), (u1, 1.0), (u0, 1.0))):
                loop[uv_layer].uv = uv
        bm.to_mesh(led_mesh)
        bm.free()
        led = bpy.data.objects.new(f"{name}_LED{side}", led_mesh)
        bpy.context.scene.collection.objects.link(led)
        led.data.materials.append(led_mat)
        objs.append(led)

    # Costole a U cromate che abbracciano il canale da sotto
    for idx in range(3, len(samples) - 2, 5):
        c = samples[idx]
        lat = side_vecs[idx]
        rib = [
            c + lat * (half_w + 0.0012) + Vector((0.0, 0.0, 0.0110)),
            c + lat * (half_w + 0.0012) + Vector((0.0, 0.0, 0.0005)),
            c + lat * (half_w - 0.0035) + Vector((0.0, 0.0, -0.0030)),
            c - lat * (half_w - 0.0035) + Vector((0.0, 0.0, -0.0030)),
            c - lat * (half_w + 0.0012) + Vector((0.0, 0.0, 0.0005)),
            c - lat * (half_w + 0.0012) + Vector((0.0, 0.0, 0.0110)),
        ]
        objs.append(make_wire_curve(f"{name}_Rib_{idx}", rib, 0.0011, tube_mat))
        # Pilastrini d'ottone dove la rampa è alta sul piano
        if c.z > 0.022 and (idx - 3) % 10 == 0:
            for sgn in (1.0, -1.0):
                foot = c + lat * sgn * (half_w - 0.002)
                h = c.z - 0.0035
                objs.append(add_cyl(f"{name}_Post_{idx}_{sgn}", (foot.x, foot.y, h * 0.5), 0.0021, h, brass_mat, verts=12, bevel=0.0))
                objs.append(add_cyl(f"{name}_Flange_{idx}_{sgn}", (foot.x, foot.y, 0.0018), 0.0048, 0.0036, brass_mat, verts=16, bevel=0.0005))

    # Portale d'ingresso: arco cromato con insegna luminosa
    p0, p1 = samples[0], samples[2]
    lat0 = side_vecs[0]
    ang = math.atan2(p1.y - p0.y, p1.x - p0.x)
    objs.append(add_box(f"{name}_GateTop", (p0.x, p0.y, 0.044), (0.012, 0.050, 0.006), tube_mat, bevel=0.0018, rot=(0.0, 0.0, ang)))
    objs.append(add_box(f"{name}_GateGlow", (p0.x, p0.y, 0.0398), (0.008, 0.042, 0.0028), accent_mat, bevel=0.0006, rot=(0.0, 0.0, ang)))
    for sgn in (-1.0, 1.0):
        px, py = p0.x + lat0.x * sgn * 0.0235, p0.y + lat0.y * sgn * 0.0235
        objs.append(add_cyl(f"{name}_GatePillar_{sgn}", (px, py, 0.022), 0.0030, 0.044, tube_mat, verts=14, bevel=0.0))
        objs.append(add_cyl(f"{name}_GateFoot_{sgn}", (px, py, 0.0018), 0.0055, 0.0036, brass_mat, verts=16, bevel=0.0005))

    return objs


def build_spinner_car(mats: dict[str, bpy.types.Material], spot: dict) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    # Base e paletta sbalzata sul lato sinistro del tavolo
    deck = add_prism("SpinnerDeck", [(-0.068, -0.055), (0.068, -0.055), (0.056, 0.055), (-0.068, 0.055)], -0.006, 0.0, mats["slate_dark"], bevel=0.0015)
    parts.append(deck)
    parts.append(add_cyl("SpinnerDeckLegA", (-0.052, -0.042, -0.042), 0.004, 0.082, mats["brass"], verts=14))
    parts.append(add_cyl("SpinnerDeckLegB", (0.045, 0.040, -0.042), 0.004, 0.082, mats["brass"], verts=14))

    # Piazzola d'atterraggio: griglia di luci di pista (l'auto vera è un pezzo mobile in dynamic_toys)
    for k in range(5):
        lx = -0.050 + k * 0.025
        for ly in (-0.046, 0.046):
            parts.append(add_cyl(f"PadLight_{k}_{ly}", (lx, ly, 0.0008), 0.0022, 0.0016, mats["gi_warm"], verts=12, bevel=0.0004))
    parts.append(add_torus("PadRing", (0.0, 0.0, 0.0006), 0.036, 0.0010, mats["brass"], maj_seg=48, min_seg=8))

    car = join_objects(parts, "Setpiece_CarDeck", apply_loc=False)
    bl = to_bl(spot["x"], spot["y"], spot["z"])
    car.location = bl
    car.rotation_euler = (0.0, 0.0, -spot.get("yaw", 0.45))
    bpy.context.view_layer.objects.active = car
    car.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return car


def build_table_hardware(mats: dict[str, bpy.types.Material]) -> list[bpy.types.Object]:
    objs: list[bpy.types.Object] = []

    # 1. Tutti i muri e le guide metalliche di layout.json (ZERO BoxGeometry in Three.js)
    wall_objs: list[bpy.types.Object] = []
    for w in LAYOUT["walls"]:
        p1 = to_bl(w["x1"], 0.0, w["z1"])
        p2 = to_bl(w["x2"], 0.0, w["z2"])
        dx, dy = p2.x - p1.x, p2.y - p1.y
        length = math.hypot(dx, dy)
        if length < 1e-4:
            continue
        ang = math.atan2(dy, dx)
        mid = (p1 + p2) * 0.5
        kind = w["kind"]
        mat = mats["chrome"] if kind in ("rail", "arch") else mats["brass"] if kind in ("brass", "lane") else mats["slate_dark"]
        h = w.get("h", 0.036)
        thick = w.get("w", 0.009)
        seg = add_box(f"Wall_{w['id']}", (mid.x, mid.y, h * 0.5), (length + thick * 0.4, thick, h), mat, bevel=0.0015, rot=(0.0, 0.0, ang))
        wall_objs.append(seg)
    objs.append(join_objects(wall_objs, "Hardware_Walls"))

    # 2. Tutte le colonnine tornite + gommino + dado
    post_objs: list[bpy.types.Object] = []
    for p in LAYOUT["posts"]:
        pos = to_bl(p["x"], 0.0, p["z"])
        r = p["r"]
        st = p.get("style", "brass")
        rmat = mats["rubber_amber"] if st == "amber" else mats["rubber_cyan"] if st == "cyan" else mats["rubber_dark"]
        post_objs.append(add_cyl(f"PostBase_{p['id']}", (pos.x, pos.y, 0.015), r * 0.72, 0.030, mats["brass"], verts=16))
        post_objs.append(add_torus(f"PostRubber_{p['id']}", (pos.x, pos.y, 0.012), r * 0.85, r * 0.34, rmat, maj_seg=20, min_seg=8))
        post_objs.append(add_cyl(f"PostNut_{p['id']}", (pos.x, pos.y, 0.033), r * 0.48, 0.005, mats["chrome"], verts=6, bevel=0.0005))
    objs.append(join_objects(post_objs, "Hardware_Posts"))

    # 3. Veri Respingitori (Slingshot) arrotondati: anello elastico continuo, scarpa kicker cromata,
    #    diffusore neon cangiante, plastica acrilica serigrafata UV e dadi ciechi a cupola!
    for sl in LAYOUT["slingshots"]:
        sl_parts: list[bpy.types.Object] = []
        pts = [to_bl(px, 0.0, pz) for px, pz in sl["pts"]]
        pts_xy = [(pt.x, pt.y) for pt in pts]
        is_left = "left" in sl["id"]

        rubber_mat = mats["sling_rubber_l" if is_left else "sling_rubber_r"]
        neon_mat = mats["sling_neon_l" if is_left else "sling_neon_r"]
        uv_q = (0.02, 0.52, 0.48, 0.98) if is_left else (0.52, 0.52, 0.98, 0.98)

        # a) Anello elastico continuo arrotondato attorno ai 3 perni a quota pallina (zero spigoli scalettati!)
        rubber_loop = rounded_hull_pts(pts_xy, 0.0100, arc_steps=14)
        sl_parts.append(make_closed_tube(f"{sl['id']}_RubberLoop", rubber_loop, BALL_R, 0.0032, rubber_mat))

        # b) Scarpa metallica del solenoide kicker dietro il lato diagonale attivo
        act_idx = int(sl.get("activeEdge", 2))
        pa, pb = pts[act_idx], pts[(act_idx + 1) % 3]
        mx, my = (pa.x + pb.x) * 0.5, (pa.y + pb.y) * 0.5
        cx_s = sum(p.x for p in pts) / 3.0
        cy_s = sum(p.y for p in pts) / 3.0
        in_x, in_y = cx_s - mx, cy_s - my
        in_len = max(1e-5, math.hypot(in_x, in_y))
        kx, ky = mx + (in_x / in_len) * 0.0065, my + (in_y / in_len) * 0.0065
        kang = math.atan2(pb.y - pa.y, pb.x - pa.x)
        sl_parts.append(add_box(f"{sl['id']}_KickerShoe", (kx, ky, BALL_R), (0.036, 0.0045, 0.012), mats["chrome"], rot=(0.0, 0.0, kang), bevel=0.0008))

        # c) Diffusore neon traslucido sotto la plastica + 2 bulbi GI interni (cambia colore in Three.js!)
        neon_hull = rounded_hull_pts(pts_xy, 0.0082, arc_steps=12)
        sl_parts.append(add_prism(f"{sl['id']}_NeonDiffuser", neon_hull, 0.0225, 0.0285, neon_mat, bevel=0.0010))
        sl_parts.append(add_cyl(f"{sl['id']}_GIBulb", (cx_s, cy_s, 0.018), 0.0055, 0.012, mats["gi_warm"], verts=14))

        # d) Plastica superiore acrilica serigrafata arrotondata: tenuta COME OGGETTO SEPARATO per preservare TEXCOORD_0 UVMap intatto in Blender IT!
        plastic_hull = rounded_hull_pts(pts_xy, 0.0108, arc_steps=14)
        top_pl = add_uv_prism(f"Plastic_{sl['id']}", plastic_hull, 0.0288, 0.0322, mats["plastics"], uv_q)
        objs.append(top_pl)
        trim_loop = rounded_hull_pts(pts_xy, 0.0110, arc_steps=14)
        sl_parts.append(make_closed_tube(f"{sl['id']}_BrassTrim", trim_loop, 0.0308, 0.0012, mats["brass"]))

        for i, pt in enumerate(pts):
            sl_parts.append(add_cyl(f"{sl['id']}_Washer_{i}", (pt.x, pt.y, 0.0330), 0.0056, 0.0014, mats["brass"], verts=18, bevel=0.0003))
            sl_parts.append(add_cyl(f"{sl['id']}_AcornCap_{i}", (pt.x, pt.y, 0.0352), 0.0038, 0.0042, mats["chrome"], verts=16, bevel=0.0016))

        objs.append(join_objects(sl_parts, f"Hardware_{sl['id']}"))

    # 3b. Plastiche serigrafate retroilluminate sopra i divisori Inlane/Outlane (simmetriche e libere sia dalle rampe sia dai tubi neon!)
    inlane_specs = [
        ("L", [(-0.246, 0.222), (-0.212, 0.222), (-0.212, 0.358), (-0.246, 0.358)], (0.02, 0.02, 0.48, 0.48), "sling_neon_l"),
        ("R", [(0.171, 0.222), (0.205, 0.222), (0.205, 0.358), (0.171, 0.358)], (0.52, 0.17, 0.98, 0.49), "sling_neon_r"),
    ]
    for side_tag, corners_3js, uv_r, glow_k in inlane_specs:
        il_parts: list[bpy.types.Object] = []
        c_bl = [to_bl(px, 0.0, pz) for px, pz in corners_3js]
        c_xy = [(p.x, p.y) for p in c_bl]
        il_hull = rounded_hull_pts(c_xy, 0.0055, arc_steps=10)
        il_glow_hull = rounded_hull_pts(c_xy, 0.0035, arc_steps=8)
        il_parts.append(add_prism(f"InlaneGlow_{side_tag}", il_glow_hull, 0.0315, 0.0350, mats[glow_k], bevel=0.0008))
        # Tenuta separata da join_objects così UVMap resta TEXCOORD_0 primario!
        objs.append(add_uv_prism(f"Plastic_Inlane_{side_tag}", il_hull, 0.0352, 0.0384, mats["plastics"], uv_r))
        for k_idx, p_st in enumerate((c_bl[0], c_bl[2])):
            il_parts.append(add_cyl(f"InlaneStandoff_{side_tag}_{k_idx}", (p_st.x, p_st.y, 0.0175), 0.0032, 0.035, mats["brass"], verts=12))
            il_parts.append(add_cyl(f"InlaneNut_{side_tag}_{k_idx}", (p_st.x, p_st.y, 0.0402), 0.0035, 0.0036, mats["chrome"], verts=14, bevel=0.0012))
        objs.append(join_objects(il_parts, f"Hardware_InlaneFrame_{side_tag}"))

    # 4. Rampe wireform cromate + staffe
    for rmp in LAYOUT["ramps"]:
        vegas = "vegas" in rmp["id"]
        accent = mats["neon_amber"] if vegas else mats["neon_cyan"]
        acrylic = mats["ramp_acrylic_amber"] if vegas else mats["ramp_acrylic_cyan"]
        led = mats["ramp_led_amber"] if vegas else mats["ramp_led_cyan"]
        objs.extend(build_wireform_ramp(f"Ramp_{rmp['id']}", rmp["pts"], mats["chrome"], mats["brass"], accent, acrylic, led))

    # 5. Porta bassa dell'archivio dietro lo scoop (disegno originale, alta 4 cm: non copre i bumper).
    #    Le colonnine stanno ESATTAMENTE sui paletti della fisica (post_mono_l/r); la trave curva passa a 3,3 cm,
    #    sopra la pallina (Ø 2,44 cm), quindi fra i paletti si passa come prima.
    objs.append(build_archive_gate(mats))

    # 6. Auto Spinner 2049 + Cavallino di Legno 6.10.21 + Origami Unicorno di Gaff (Passo 2)
    objs.append(build_spinner_car(mats, LAYOUT["setpieces"]["spinnerCar"]))
    objs.append(build_wooden_horse(mats, (-0.156, 0.0475, -0.095), math.radians(-18)))
    objs.append(build_origami_unicorn(mats, (0.134, 0.0475, -0.105), math.radians(18)))

    # 7. Tubi neon fisici lungo le sponde (SX ambra, DX ciano)
    for side_key, neon_mat in (("neonLeft", "neon_amber"), ("neonRight", "neon_cyan")):
        nd = LAYOUT["setpieces"][side_key]
        z_mid = (nd["z1"] + nd["z2"]) * 0.5
        length = abs(nd["z2"] - nd["z1"])
        pos = to_bl(nd["x"], nd["y"], z_mid)
        tube = add_cyl(f"Hardware_{side_key}_Tube", (pos.x, pos.y, pos.z), 0.0034, length, mats[neon_mat], verts=16, rot=(math.radians(90), 0.0, 0.0), bevel=0.0)
        cap_a = add_cyl(f"Hardware_{side_key}_CapA", (pos.x, pos.y - length * 0.5, pos.z), 0.0085, 0.016, mats["gunmetal"], verts=14, rot=(math.radians(90), 0.0, 0.0))
        cap_b = add_cyl(f"Hardware_{side_key}_CapB", (pos.x, pos.y + length * 0.5, pos.z), 0.0085, 0.016, mats["gunmetal"], verts=14, rot=(math.radians(90), 0.0, 0.0))
        objs.append(join_objects([tube, cap_a, cap_b], f"Hardware_{side_key}"))

    return objs


def build_display_case(prefix: str, mats: dict[str, bpy.types.Material], ring_mat: bpy.types.Material, radius: float, height: float) -> list[bpy.types.Object]:
    """Vetrina da museo: base tonda canna di fucile, ghiera d'ottone, anello di luce, campana di vetro con pomolo."""
    parts: list[bpy.types.Object] = []
    parts.append(add_cyl(f"{prefix}Base", (0.0, 0.0, 0.0030), radius + 0.0030, 0.0060, mats["gunmetal"], verts=48, bevel=0.0012))
    parts.append(add_cyl(f"{prefix}Deck", (0.0, 0.0, 0.0068), radius - 0.0010, 0.0016, mats["slate_dark"], verts=48, bevel=0.0005))
    parts.append(add_torus(f"{prefix}BrassRing", (0.0, 0.0, 0.0062), radius + 0.0008, 0.0011, mats["brass"], maj_seg=56, min_seg=10))
    parts.append(add_torus(f"{prefix}LightRing", (0.0, 0.0, 0.0072), radius - 0.0020, 0.0006, ring_mat, maj_seg=56, min_seg=8))

    # Campana di vetro per rivoluzione di un profilo (raggio, quota)
    prof = [(radius, 0.0), (radius, height * 0.80), (radius * 0.94, height * 0.91), (radius * 0.74, height * 0.975), (radius * 0.42, height), (0.0004, height)]
    mesh = bpy.data.meshes.new(f"{prefix}Glass_Mesh")
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0.0, z + 0.0076)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0.0, 0.0, 0.0), axis=(0.0, 0.0, 1.0), angle=math.tau, steps=56, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    glass = bpy.data.objects.new(f"{prefix}Glass", mesh)
    bpy.context.scene.collection.objects.link(glass)
    set_smooth(glass)
    glass.data.materials.append(mats["display_glass"])
    parts.append(glass)
    parts.append(add_cyl(f"{prefix}Knob", (0.0, 0.0, height + 0.0090), 0.0024, 0.0028, mats["brass"], verts=20, bevel=0.0009))
    return parts


def skin_sculpture(name: str, verts: list[tuple[float, float, float]], radii: list[tuple[float, float]], edges: list[tuple[int, int]], mat: bpy.types.Material, subsurf: int = 1) -> bpy.types.Object:
    """Corpo unico da scheletro (modificatore Skin) + Subsurf, lasciato a faccette come un intaglio a coltello."""
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    mesh.from_pydata(verts, edges, [])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    skin = obj.modifiers.new("Skin", "SKIN")
    skin.use_smooth_shade = False
    sv = mesh.skin_vertices[0].data
    for i, (rx, ry) in enumerate(radii):
        sv[i].radius = (rx, ry)
    sv[0].use_root = True
    sub = obj.modifiers.new("Sub", "SUBSURF")
    sub.levels = subsurf
    sub.render_levels = subsurf
    bpy.ops.object.modifier_apply(modifier=skin.name)
    bpy.ops.object.modifier_apply(modifier=sub.name)
    for poly in obj.data.polygons:
        poly.use_smooth = False  # faccette nette: legno intagliato
    obj.data.materials.append(mat)
    return obj


def build_archive_gate(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    """Porta bassa dell'archivio: due colonnine ottagonali sui paletti della fisica, trave curva dietro lo scoop
    con striscia di luce sul lato interno e chiave di volta a rombo luminosa."""
    posts = {p["id"]: p for p in LAYOUT["posts"]}
    pl, pr = posts["post_mono_l"], posts["post_mono_r"]
    sc = LAYOUT["scoop"]
    parts: list[bpy.types.Object] = []
    col_h = 0.036
    for p in (pl, pr):
        c = to_bl(p["x"], 0.0, p["z"])
        parts.append(add_cyl(f"GateBase_{p['id']}", (c.x, c.y, 0.0022), p["r"] + 0.0035, 0.0044, mats["gunmetal"], verts=8, bevel=0.0010))
        parts.append(add_cyl(f"GateColumn_{p['id']}", (c.x, c.y, col_h * 0.5), p["r"] + 0.0006, col_h, mats["gold_monolith"], verts=8, bevel=0.0012))
        parts.append(add_cyl(f"GateBand_{p['id']}", (c.x, c.y, col_h * 0.55), p["r"] + 0.0012, 0.0028, mats["neon_amber"], verts=8, bevel=0.0004))
        parts.append(add_cyl(f"GateCap_{p['id']}", (c.x, c.y, col_h + 0.0018), p["r"] + 0.0022, 0.0036, mats["gunmetal"], verts=8, bevel=0.0010))

    # Trave curva: arco di cerchio centrato sullo scoop che passa per i due paletti, dal lato dei bumper
    cx, cz = sc["x"], sc["z"]
    R = math.hypot(pl["x"] - cx, pl["z"] - cz)
    a_l = math.atan2(pl["z"] - cz, pl["x"] - cx)
    a_r = math.atan2(pr["z"] - cz, pr["x"] - cx)
    n = 24
    z0, z1 = 0.0330, 0.0395
    beam_secs, glow_secs = [], []
    for i in range(n + 1):
        a = a_l + (a_r - a_l) * (i / n)
        c = to_bl(cx + R * math.cos(a), 0.0, cz + R * math.sin(a))
        rad = Vector((math.cos(a), -math.sin(a), 0.0))  # verso l'esterno, in coordinate Blender
        def ring(w_in: float, w_out: float, zb: float, zt: float, ch: float):
            yz = [(-w_in + ch, zb), (w_out - ch, zb), (w_out, zb + ch), (w_out, zt - ch), (w_out - ch, zt), (-w_in + ch, zt), (-w_in, zt - ch), (-w_in, zb + ch)]
            return [tuple(c + rad * u + Vector((0.0, 0.0, zz))) for u, zz in yz]
        beam_secs.append(ring(0.0038, 0.0038, z0, z1, 0.0012))
        glow_secs.append(ring(0.0046, -0.0036, z0 + 0.0012, z1 - 0.0016, 0.0003))
    parts.append(loft("GateBeam", beam_secs, mats["gold_monolith"], bevel=0.0, smooth_deg=40.0))
    parts.append(loft("GateBeamGlow", glow_secs, mats["neon_amber"], bevel=0.0, smooth_deg=60.0))

    # Chiave di volta a rombo luminosa al centro della trave
    am = (a_l + a_r) * 0.5
    kc = to_bl(cx + R * math.cos(am), 0.0, cz + R * math.sin(am))
    parts.append(add_box("GateKeystone", (kc.x, kc.y, z1 + 0.0032), (0.0072, 0.0072, 0.0050), mats["gold_monolith"], rot=(0.0, 0.0, math.radians(45) - am), bevel=0.0012))
    parts.append(add_box("GateKeyGlow", (kc.x, kc.y, z1 + 0.0060), (0.0042, 0.0042, 0.0012), mats["neon_amber"], rot=(0.0, 0.0, math.radians(45) - am), bevel=0.0003))
    return join_objects(parts, "Setpiece_ArchiveGate")


def build_wooden_horse(mats: dict[str, bpy.types.Material], loc_three: tuple[float, float, float], yaw: float) -> bpy.types.Object:
    """Cavallino di legno intagliato (disegno originale) in vetrina, con targhetta 6 · 10 · 21."""
    parts = build_display_case("Horse", mats, mats["gi_warm"], 0.026, 0.056)
    plaque = add_uv_prism(
        "HorsePlaque",
        [(-0.016, -0.0300), (0.016, -0.0300), (0.016, -0.0282), (-0.016, -0.0282)],
        0.0008,
        0.0056,
        mats["plastics"],
        (0.52, 0.01, 0.98, 0.15),
        bevel=0.0003,
    )
    parts.append(plaque)

    # Scheletro: muso a +X, quote sopra il ripiano della vetrina (z = 0.0076)
    z0 = 0.0076
    V = [
        (-0.013, 0.0, 0.020), (0.000, 0.0, 0.0215), (0.0115, 0.0, 0.022),    # 0 groppa, 1 ventre, 2 petto
        (0.0150, 0.0, 0.0275), (0.0185, 0.0, 0.0355), (0.0195, 0.0, 0.0385),  # 3-5 collo, nuca
        (0.0275, 0.0, 0.0345),                                                  # 6 muso
        (0.0105, -0.0033, 0.0160), (0.0115, -0.0036, 0.0090), (0.0120, -0.0036, 0.0020),   # 7-9 anteriore sx
        (0.0105, 0.0033, 0.0160), (0.0100, 0.0036, 0.0090), (0.0095, 0.0036, 0.0020),      # 10-12 anteriore dx (passo)
        (-0.0120, -0.0033, 0.0155), (-0.0140, -0.0036, 0.0090), (-0.0125, -0.0036, 0.0020),  # 13-15 posteriore sx
        (-0.0120, 0.0033, 0.0155), (-0.0110, 0.0036, 0.0090), (-0.0115, 0.0036, 0.0020),    # 16-18 posteriore dx
        (-0.0175, 0.0, 0.0225), (-0.0215, 0.0, 0.0150),                         # 19-20 coda
        (0.0185, -0.0016, 0.0425), (0.0185, 0.0016, 0.0425),                    # 21-22 orecchie
    ]
    V = [(x, y, z + z0) for x, y, z in V]
    R = [
        (0.0058, 0.0050), (0.0064, 0.0056), (0.0060, 0.0052),
        (0.0040, 0.0034), (0.0033, 0.0029), (0.0034, 0.0030),
        (0.0024, 0.0021),
        (0.0024, 0.0022), (0.0017, 0.0017), (0.0019, 0.0019),
        (0.0024, 0.0022), (0.0017, 0.0017), (0.0019, 0.0019),
        (0.0030, 0.0026), (0.0018, 0.0017), (0.0019, 0.0019),
        (0.0030, 0.0026), (0.0018, 0.0017), (0.0019, 0.0019),
        (0.0016, 0.0014), (0.0010, 0.0009),
        (0.0008, 0.0006), (0.0008, 0.0006),
    ]
    E = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6),
         (2, 7), (7, 8), (8, 9), (2, 10), (10, 11), (11, 12),
         (0, 13), (13, 14), (14, 15), (0, 16), (16, 17), (17, 18),
         (0, 19), (19, 20), (5, 21), (5, 22)]
    parts.append(skin_sculpture("HorseBody", V, R, E, mats["wood_carved"], subsurf=1))
    # Criniera intagliata in legno scuro lungo il collo
    for k in range(4):
        t = k / 3.0
        mx = 0.0145 + 0.0045 * t
        mz = z0 + 0.0300 + 0.0095 * t
        parts.append(add_box(f"HorseMane_{k}", (mx - 0.0018, 0.0, mz + 0.0012), (0.0030, 0.0016, 0.0034), mats["wood_dark"], rot=(0.0, math.radians(-30), 0.0), bevel=0.0004))

    horse = join_objects(parts, "Setpiece_WoodenHorse", apply_loc=False)
    horse.location = to_bl(*loc_three)
    horse.rotation_euler = (0.0, 0.0, yaw)
    bpy.context.view_layer.objects.active = horse
    horse.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return horse


def build_origami_unicorn(mats: dict[str, bpy.types.Material], loc_three: tuple[float, float, float], yaw: float) -> bpy.types.Object:
    """Unicorno origami in vetrina: un foglio piegato a tenda lungo la schiena (disegno originale).

    Il profilo laterale è un unico poligono; i due fianchi si aprono verso il basso, così le zampe si separano
    come in un vero origami. Criniera a zig-zag e corno a spigoli vivi, carta metallizzata.
    """
    parts = build_display_case("Uni", mats, mats["neon_cyan"], 0.026, 0.060)
    z0 = 0.0076
    # Profilo laterale (x avanti, z su), in senso orario dalla punta della coda
    prof = [
        (-0.0230, 0.0170), (-0.0160, 0.0265), (0.0040, 0.0275), (0.0110, 0.0305),
        (0.0165, 0.0420), (0.0195, 0.0440), (0.0270, 0.0370), (0.0245, 0.0345),
        (0.0175, 0.0365), (0.0135, 0.0280), (0.0150, 0.0200), (0.0170, 0.0010),
        (0.0135, 0.0010), (0.0095, 0.0185), (-0.0085, 0.0190), (-0.0105, 0.0010),
        (-0.0140, 0.0010), (-0.0150, 0.0185), (-0.0175, 0.0225),
    ]

    def fold_y(z: float) -> float:
        return 0.00045 + max(0.0, 0.0285 - z) * 0.24

    for side, sgn in (("L", 1.0), ("R", -1.0)):
        mesh = bpy.data.meshes.new(f"UniSheet{side}_Mesh")
        bm = bmesh.new()
        vs = [bm.verts.new((x, sgn * fold_y(z), z + z0)) for x, z in prof]
        for i in range(len(vs)):
            bm.edges.new((vs[i], vs[(i + 1) % len(vs)]))
        bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=bm.edges[:])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        sheet = bpy.data.objects.new(f"UniSheet{side}", mesh)
        bpy.context.scene.collection.objects.link(sheet)
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = sheet
        sheet.select_set(True)
        sol = sheet.modifiers.new("Carta", "SOLIDIFY")
        sol.thickness = 0.00035
        bpy.ops.object.modifier_apply(modifier=sol.name)
        for poly in sheet.data.polygons:
            poly.use_smooth = False
        sheet.data.materials.append(mats["origami_foil"])
        parts.append(sheet)

    # Corno: piramide sottile a tre spigoli dalla fronte, in avanti e in alto
    hb = (0.0200, z0 + 0.0435)
    tip = (0.0300, 0.0, z0 + 0.0590)
    horn_v = [(hb[0] - 0.0012, -0.0010, hb[1]), (hb[0] - 0.0012, 0.0010, hb[1]), (hb[0] + 0.0014, 0.0, hb[1] - 0.0004), tip]
    hmesh = bpy.data.meshes.new("UniHorn_Mesh")
    hmesh.from_pydata(horn_v, [], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)])
    horn = bpy.data.objects.new("UniHorn", hmesh)
    bpy.context.scene.collection.objects.link(horn)
    horn.data.materials.append(mats["gold_monolith"])
    parts.append(horn)

    # Criniera a zig-zag: alette di carta sul collo
    for k in range(4):
        t = k / 3.0
        mx = 0.0115 + 0.0055 * t
        mz = z0 + 0.0310 + 0.0105 * t
        fv = [(mx - 0.0018, 0.0, mz), (mx + 0.0012, 0.0, mz + 0.0006), (mx - 0.0034, 0.0, mz + 0.0042)]
        fm = bpy.data.meshes.new(f"UniMane_{k}_Mesh")
        fm.from_pydata(fv, [], [(0, 1, 2)])
        fo = bpy.data.objects.new(f"UniMane_{k}", fm)
        bpy.context.scene.collection.objects.link(fo)
        fo.data.materials.append(mats["origami_foil"])
        parts.append(fo)

    uni = join_objects(parts, "Setpiece_OrigamiUnicorn", apply_loc=False)
    uni.location = to_bl(*loc_three)
    uni.rotation_euler = (0.0, 0.0, math.radians(-26))  # di tre quarti verso la camera centrale
    bpy.context.view_layer.objects.active = uni
    uni.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return uni


def build_bumper(name: str, glass_mat: bpy.types.Material, neon_mat: bpy.types.Material, mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    # 1. Flangia base cromata e gonna metallica inferiore
    parts.append(add_cyl("BaseWafer", (0.0, 0.0, 0.003), 0.0275, 0.004, mats["chrome"], verts=32, bevel=0.0008))
    parts.append(add_cyl("WaistCollar", (0.0, 0.0, 0.019), 0.0175, 0.026, mats["brass"], verts=24, bevel=0.001))

    # 2. Anello attuatore cromato a quota pallina (Z = 0.0145) + 3 steli verticali
    parts.append(add_torus("ActuatorRing", (0.0, 0.0, 0.015), 0.0265, 0.0038, mats["chrome"], maj_seg=36, min_seg=12))
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        parts.append(add_cyl(f"ActuatorStem_{k}", (0.021 * math.cos(ang), 0.021 * math.sin(ang), 0.010), 0.0018, 0.012, mats["chrome"], verts=10, bevel=0.0))

    # 3. Corona merlata cromata + anello neon perimetrale
    parts.append(add_torus("GlowHalo", (0.0, 0.0, 0.034), 0.0245, 0.0036, neon_mat, maj_seg=36, min_seg=12))
    for k in range(12):
        ang = k * (2.0 * math.pi / 12.0)
        px, py = 0.0258 * math.cos(ang), 0.0258 * math.sin(ang)
        parts.append(add_box(f"CrownProng_{k}", (px, py, 0.039), (0.0032, 0.0032, 0.011), mats["chrome"], rot=(0.0, 0.0, ang), bevel=0.0006))

    # 4. Cupola sfaccettata a gemma traslucida A TUTTA LARGHEZZA (nessun tappo nero sopra!)
    parts.append(add_cyl("JewelLower", (0.0, 0.0, 0.041), 0.0255, 0.008, glass_mat, verts=16, bevel=0.0018))
    parts.append(add_cyl("JewelUpper", (0.0, 0.0, 0.0475), 0.0195, 0.006, glass_mat, verts=16, bevel=0.0018))
    for k in range(8):
        ang = k * (math.pi / 8.0)
        parts.append(add_box(f"JewelRib_{k}", (0.0, 0.0, 0.045), (0.046, 0.0020, 0.0065), glass_mat, rot=(0.0, 0.0, ang), bevel=0.0004))

    # 5. Nucleo luminoso centrale Voight-Kampff ben visibile dall'alto + sottile ghiera ottone
    parts.append(add_torus("IrisReticleBrass", (0.0, 0.0, 0.051), 0.0135, 0.0014, mats["brass"], maj_seg=28, min_seg=8))
    parts.append(add_cyl("GlowCore", (0.0, 0.0, 0.0505), 0.0118, 0.0045, neon_mat, verts=24, bevel=0.0012))
    parts.append(add_torus("GlowOuterIris", (0.0, 0.0, 0.0465), 0.0215, 0.0022, neon_mat, maj_seg=32, min_seg=8))
    return join_objects(parts, name, apply_loc=False)


def flipper_profile(rb: float, rt: float, length: float, n_base: int = 28, n_tip: int = 18) -> list[tuple[float, float]]:
    """Contorno a goccia di due cerchi (perno r=rb in 0, punta r=rt in length) uniti dalle tangenti esterne vere.

    Ordine antiorario, simmetrico rispetto all'asse X: lo stesso mesh serve al flipper sinistro e al destro.
    """
    phi = math.asin(max(-0.99, min(0.99, (rb - rt) / length)))
    a_top = math.pi * 0.5 - phi  # direzione della normale della tangente superiore
    pts: list[tuple[float, float]] = []
    for k in range(n_tip + 1):  # punta: da -a_top a +a_top passando per 0
        a = -a_top + (2.0 * a_top) * (k / n_tip)
        pts.append((length + rt * math.cos(a), rt * math.sin(a)))
    for k in range(1, n_base):  # perno: da a_top a 2π - a_top passando per π
        a = a_top + (2.0 * math.pi - 2.0 * a_top) * (k / n_base)
        pts.append((rb * math.cos(a), rb * math.sin(a)))
    return pts


def shade_by_angle(obj: bpy.types.Object, deg: float = 38.0) -> None:
    """Smooth sui raccordi, spigoli vivi sulle facce piane (niente ombre a ventaglio sul piatto superiore)."""
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(deg))
    except Exception:
        set_smooth(obj)


def build_flipper(name: str, mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    """Flipper NEON 2049: pivot in (0,0,0), esteso lungo +X, contorno identico alla fisica di layout.json.

    Strati (Z = su, quote in metri sopra il piano):
      - corpo canna di fucile (anima del flipper) con labbri sopra e sotto la gomma;
      - gomma in silicone traslucido luminoso (`FlipperSilicone`) alla quota di contatto della pallina;
      - piastra in acrilico fumé (`FlipperSmoke`) con tubo neon (`FlipperNeon`) lungo il bordo;
      - barra di luce a segmenti rastremata (`FlipperNeon`) divisa da costole cromate;
      - perno: cupola cromata, ghiera d'ottone, iride luminosa (`FlipperNeon`).
    I materiali `Flipper*` vengono clonati e colorati dal vivo in scene3d.js.
    """
    fl = LAYOUT["flippers"][0]
    L = float(fl["length"])
    rb, rt = float(fl["baseRadius"]), float(fl["tipRadius"])
    parts: list[bpy.types.Object] = []

    # 1. Gomma: contorno esatto della collisione, centrata sulla quota del centro pallina
    outer = flipper_profile(rb, rt, L)
    rubber = add_prism("FlSilicone", outer, BALL_R - 0.0062, BALL_R + 0.0062, mats["fl_silicone"], bevel=0.0019)
    parts.append(rubber)

    # 2. Anima in metallo: più stretta della gomma, sporge sopra e sotto come i labbri del flipper vero
    core = flipper_profile(rb - 0.0026, rt - 0.0022, L)
    parts.append(add_prism("FlCore", core, 0.0014, BALL_R + 0.0084, mats["gunmetal"], bevel=0.0011))
    lip = flipper_profile(rb - 0.0010, rt - 0.0010, L)
    parts.append(add_prism("FlLipLow", lip, 0.0010, 0.0046, mats["gunmetal"], bevel=0.0009))

    # 3. Piastra superiore in acrilico fumé lucido
    z_top0 = BALL_R + 0.0074
    z_top1 = z_top0 + 0.0030
    plate = flipper_profile(rb - 0.0006, rt - 0.0006, L)
    parts.append(add_prism("FlSmokePlate", plate, z_top0, z_top1, mats["fl_smoke"], bevel=0.0010))

    # 4. Tubo neon che corre su tutto il bordo della piastra
    edge = flipper_profile(rb - 0.0020, rt - 0.0018, L, n_base=40, n_tip=24)
    parts.append(make_closed_tube("FlNeonEdge", edge, z_top1 + 0.0002, 0.00085, mats["fl_neon"]))

    # 5. Barra di luce centrale rastremata, in rilievo sulla piastra
    x0, x1 = rb * 0.95, L - rt * 0.55
    w0, w1 = 0.0034, 0.0015
    bar = [(x0, -w0), (x1, -w1), (x1 + w1, 0.0), (x1, w1), (x0, w0), (x0 - w0 * 0.6, 0.0)]
    parts.append(add_prism("FlNeonBar", bar, z_top1 - 0.0004, z_top1 + 0.0011, mats["fl_neon"], bevel=0.0004))

    # 6. Costole cromate che dividono la barra in segmenti (scansione «Voight-Kampff»)
    n_ribs = 6
    for k in range(n_ribs):
        t = (k + 1) / (n_ribs + 1)
        rx = x0 + (x1 - x0) * t
        half_w = (w0 + (w1 - w0) * t) + 0.0011
        parts.append(add_box(f"FlRib_{k}", (rx, 0.0, z_top1 + 0.0010), (0.0007, half_w * 2.0, 0.0012), mats["chrome"], bevel=0.0002))

    # 7. Perno: ghiera d'ottone, cupola cromata, iride luminosa
    z_cap = z_top1
    parts.append(add_torus("FlPivotRing", (0.0, 0.0, z_cap + 0.0004), rb * 0.66, 0.0011, mats["brass"], maj_seg=36, min_seg=10))
    parts.append(add_cyl("FlPivotDome", (0.0, 0.0, z_cap + 0.0018), rb * 0.56, 0.0034, mats["chrome"], verts=36, bevel=0.0014))
    parts.append(add_cyl("FlPivotIris", (0.0, 0.0, z_cap + 0.0037), rb * 0.26, 0.0008, mats["fl_neon"], verts=28, bevel=0.0003))

    # 8. Dado cieco sulla punta per chiudere la linea di luce
    parts.append(add_cyl("FlTipStud", (L - rt * 0.15, 0.0, z_top1 + 0.0004), 0.0016, 0.0012, mats["chrome"], verts=18, bevel=0.0005))

    flipper = join_objects(parts, name, apply_loc=False)
    shade_by_angle(flipper)
    return flipper


def chamfer_section(x: float, hw: float, z0: float, z1: float, ch: float) -> list[tuple[float, float, float]]:
    """Sezione ottagonale (rettangolo smussato) nel piano YZ alla quota X, in senso antiorario visto da +X."""
    ch = min(ch, hw * 0.9, (z1 - z0) * 0.45)
    yz = [(-hw + ch, z0), (hw - ch, z0), (hw, z0 + ch), (hw, z1 - ch), (hw - ch, z1), (-hw + ch, z1), (-hw, z1 - ch), (-hw, z0 + ch)]
    return [(x, y, z) for y, z in yz]


def loft(name: str, sections: list[list[tuple[float, float, float]]], mat: bpy.types.Material, bevel: float = 0.0, smooth_deg: float = 34.0) -> bpy.types.Object:
    """Unisce sezioni con lo stesso numero di vertici (in ordine lungo X) e chiude le due estremità."""
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in sec] for sec in sections]
    n = len(sections[0])
    for a, b in zip(rings[:-1], rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new([a[i], a[j], b[j], b[i]])
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    add_bevel(obj, bevel)
    obj.data.materials.append(mat)
    shade_by_angle(obj, smooth_deg)
    return obj


def build_hover_cruiser(mats: dict[str, bpy.types.Material]) -> bpy.types.Object:
    """Incrociatore di pattuglia «Sector 7» su quattro ventole intubate (disegno originale).

    Origine = centro della piazzola, muso verso +X, Z su. Materiali animati da scene3d.js:
    CarBeaconA/CarBeaconB (lampeggianti), CarNeon (strisce laterali a colore vivo),
    CarThrust (bocche delle ventole), CarCanopy (abitacolo illuminato), CarHeadlight, CarTail.
    """
    parts: list[bpy.types.Object] = []
    z_lift = 0.010  # la scocca galleggia sopra la piazzola

    # 1. Scocca: sezioni smussate dalla coda al muso
    hull_spec = [
        (-0.060, 0.016, 0.010, 0.024, 0.004),
        (-0.054, 0.020, 0.007, 0.029, 0.005),
        (-0.030, 0.0225, 0.005, 0.032, 0.006),
        (0.000, 0.0225, 0.005, 0.031, 0.006),
        (0.024, 0.020, 0.006, 0.027, 0.006),
        (0.044, 0.015, 0.008, 0.021, 0.005),
        (0.060, 0.0085, 0.011, 0.0155, 0.003),
    ]
    hull = loft("CarHull", [chamfer_section(x, hw, z0 + z_lift, z1 + z_lift, c) for x, hw, z0, z1, c in hull_spec], mats["car_paint"], bevel=0.0012)
    parts.append(hull)

    # Gonna inferiore scura (dà peso e separa la livrea dal ventre)
    skirt_spec = [(-0.056, 0.0205, 0.006, 0.012, 0.003), (-0.030, 0.0235, 0.004, 0.011, 0.003), (0.010, 0.0232, 0.004, 0.011, 0.003), (0.040, 0.0165, 0.007, 0.012, 0.003)]
    parts.append(loft("CarSkirt", [chamfer_section(x, hw, z0 + z_lift, z1 + z_lift, c) for x, hw, z0, z1, c in skirt_spec], mats["gunmetal"], bevel=0.0008))

    # 2. Abitacolo in vetro scuro illuminato da dentro
    canopy_spec = [
        (-0.030, 0.0135, 0.029, 0.031, 0.002),
        (-0.016, 0.0170, 0.029, 0.043, 0.006),
        (0.004, 0.0165, 0.028, 0.041, 0.006),
        (0.020, 0.0120, 0.026, 0.033, 0.004),
        (0.032, 0.0060, 0.024, 0.026, 0.002),
    ]
    parts.append(loft("CarCanopy", [chamfer_section(x, hw, z0 + z_lift, z1 + z_lift, c) for x, hw, z0, z1, c in canopy_spec], mats["car_canopy"], bevel=0.0006, smooth_deg=50.0))
    # montanti cromati del parabrezza
    for sy in (-1.0, 1.0):
        parts.append(add_box(f"CarPillar_{sy}", (0.012, sy * 0.0128, 0.0368 + z_lift), (0.026, 0.0012, 0.0012), mats["chrome"], rot=(0.0, math.radians(-26), sy * math.radians(-10)), bevel=0.0003))

    # 3. Barra lampeggianti sul tetto, dietro l'abitacolo
    parts.append(add_box("CarBarBase", (-0.038, 0.0, 0.0335 + z_lift), (0.008, 0.030, 0.0030), mats["gunmetal"], bevel=0.0007))
    parts.append(add_box("CarBeaconA", (-0.038, -0.0078, 0.0362 + z_lift), (0.0062, 0.0128, 0.0030), mats["car_beacon_a"], bevel=0.0008))
    parts.append(add_box("CarBeaconB", (-0.038, 0.0078, 0.0362 + z_lift), (0.0062, 0.0128, 0.0030), mats["car_beacon_b"], bevel=0.0008))

    # 4. Fari e fanali
    for sy in (-1.0, 1.0):
        parts.append(add_box(f"CarHeadlight_{sy}", (0.0575, sy * 0.0052, 0.0134 + z_lift), (0.0030, 0.0062, 0.0016), mats["car_headlight"], rot=(0.0, 0.0, sy * math.radians(-18)), bevel=0.0004))
    parts.append(add_box("CarTail", (-0.0598, 0.0, 0.0175 + z_lift), (0.0016, 0.026, 0.0022), mats["car_tail"], bevel=0.0004))

    # 5. Strisce neon lungo i fianchi
    for sy in (-1.0, 1.0):
        parts.append(add_box(f"CarNeonStrip_{sy}", (-0.006, sy * 0.0233, 0.0118 + z_lift), (0.082, 0.0010, 0.0013), mats["car_neon"], bevel=0.0003))

    # 6. Quattro ventole intubate agli angoli, con piloni verso la scocca
    for fx in (-0.040, 0.036):
        for sy in (-1.0, 1.0):
            cx, cy, cz = fx, sy * 0.0365, 0.0105 + z_lift
            tag = f"{'R' if fx < 0 else 'F'}{'L' if sy > 0 else 'D'}"
            parts.append(add_torus(f"CarDuct_{tag}", (cx, cy, cz), 0.0118, 0.0030, mats["car_paint"], maj_seg=40, min_seg=12))
            parts.append(add_torus(f"CarDuctLip_{tag}", (cx, cy, cz + 0.0026), 0.0118, 0.0011, mats["chrome"], maj_seg=40, min_seg=8))
            parts.append(add_cyl(f"CarFanHub_{tag}", (cx, cy, cz), 0.0030, 0.0040, mats["gunmetal"], verts=18, bevel=0.0008))
            for k in range(7):
                ang = k * (2.0 * math.pi / 7.0)
                bx, by = cx + 0.0058 * math.cos(ang), cy + 0.0058 * math.sin(ang)
                parts.append(add_box(f"CarBlade_{tag}_{k}", (bx, by, cz), (0.0064, 0.0022, 0.0006), mats["gunmetal"], rot=(math.radians(24), 0.0, ang), bevel=0.0))
            parts.append(add_cyl(f"CarThrust_{tag}", (cx, cy, cz - 0.0026), 0.0098, 0.0008, mats["car_thrust"], verts=32, bevel=0.0))
            # pilone: dal fianco della scocca alla carenatura
            py = sy * 0.0235
            parts.append(add_box(f"CarPylon_{tag}", (cx, (py + cy - sy * 0.009) * 0.5, cz + 0.0005), (0.0060, abs(cy - sy * 0.009 - py), 0.0030), mats["gunmetal"], bevel=0.0006))

    # 7. Codolo con antenna e prese d'aria sul muso
    parts.append(add_box("CarTailFin", (-0.054, 0.0, 0.031 + z_lift), (0.010, 0.0016, 0.006), mats["car_paint"], rot=(0.0, math.radians(-20), 0.0), bevel=0.0005))
    parts.append(add_cyl("CarAntenna", (-0.050, 0.0105, 0.038 + z_lift), 0.0004, 0.012, mats["chrome"], verts=6, rot=(0.0, math.radians(-12), 0.0), bevel=0.0))
    for k in range(3):
        parts.append(add_box(f"CarVent_{k}", (0.034 + k * 0.0045, 0.0, 0.0262 + z_lift - k * 0.0012), (0.0018, 0.016 - k * 0.002, 0.0009), mats["gunmetal"], bevel=0.0002))

    car = join_objects(parts, "Toy_HoverCruiser", apply_loc=False)
    shade_by_angle(car, 34.0)
    return car


def build_dynamic_toys(mats: dict[str, bpy.types.Material]) -> list[bpy.types.Object]:
    objs = [
        build_bumper("Toy_Bumper_Amber", mats["glass_amber"], mats["neon_amber"], mats),
        build_bumper("Toy_Bumper_Cyan", mats["glass_cyan"], mats["neon_cyan"], mats),
        build_bumper("Toy_Bumper_Magenta", mats["glass_magenta"], mats["neon_magenta"], mats),
        build_flipper("Toy_Flipper_L", mats),
        build_flipper("Toy_Flipper_R", mats),
        build_hover_cruiser(mats),
    ]

    # Drop Target laminato acrilico ambra
    dt_base = add_box("DT_Body", (0.0, 0.0, 0.012), (0.024, 0.007, 0.024), mats["glass_amber"], bevel=0.001)
    dt_cap = add_box("DT_Cap", (0.0, 0.0, 0.025), (0.025, 0.008, 0.004), mats["neon_amber"], bevel=0.0006)
    objs.append(join_objects([dt_base, dt_cap], "Toy_DropTarget", apply_loc=False))

    # Spinner paletta cromata + staffa
    sp_blade = add_box("SP_Blade", (0.0, 0.0, 0.022), (0.036, 0.0025, 0.022), mats["chrome"], bevel=0.0005)
    sp_rod = add_cyl("SP_Rod", (0.0, 0.0, 0.032), 0.0018, 0.048, mats["brass"], verts=10, rot=(0.0, math.radians(90), 0.0))
    objs.append(join_objects([sp_blade, sp_rod], "Toy_SpinnerBlade", apply_loc=False))

    # Plunger: origine locale Y=0.0 ESATTAMENTE sulla faccia anteriore di contatto della punta in gomma!
    # Quota Z allineata a BALL_R (0.0122 m)
    pl_parts: list[bpy.types.Object] = [
        add_cyl("PL_Tip", (0.0, -0.0045, BALL_R), 0.0084, 0.009, mats["rubber_amber"], verts=20, rot=(math.radians(90), 0.0, 0.0), bevel=0.0012),
        add_cyl("PL_BrassCollar", (0.0, -0.0105, BALL_R), 0.0094, 0.0035, mats["brass"], verts=20, rot=(math.radians(90), 0.0, 0.0), bevel=0.0006),
        add_cyl("PL_Rod", (0.0, -0.044, BALL_R), 0.0038, 0.066, mats["chrome"], verts=16, rot=(math.radians(90), 0.0, 0.0), bevel=0.0),
    ]
    for s in range(6):
        sy = -0.016 - s * 0.0052
        pl_parts.append(add_torus(f"PL_Spring_{s}", (0.0, sy, BALL_R), 0.0066, 0.0011, mats["chrome"], maj_seg=18, min_seg=8, rot=(math.radians(90), 0.0, 0.0)))
    objs.append(join_objects(pl_parts, "Toy_Plunger", apply_loc=False))
    return objs


# ---------------------------------------------------------------------------
# 4. MINI-HDRI CYCLES GPU (assets/env_2049.webp) & ANTEPRIMA HARDWARE
# ---------------------------------------------------------------------------
def render_env_and_preview(cabinet_objs: list[bpy.types.Object], hw_objs: list[bpy.types.Object], toys: list[bpy.types.Object], mats: dict[str, bpy.types.Material]) -> None:
    scene = bpy.context.scene
    setup_cycles_gpu(scene)
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("World2049")
    scene.world = world
    world.use_nodes = True
    assert world.node_tree is not None
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.016, 0.020, 0.028, 1.0)
    bg.inputs["Strength"].default_value = 1.0

    # Luci reali per riflessi equirettangolari e anteprima
    def add_area(name: str, loc: tuple[float, float, float], target: tuple[float, float, float], energy: float, size: float, col: tuple[float, float, float]) -> bpy.types.Object:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = col
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - lo.location).to_track_quat("-Z", "Y").to_euler()
        return lo

    l_amb = add_area("KeyAmber", (-0.95, -0.35, 0.65), (0.0, 0.0, 0.05), 36.0, 0.65, (1.0, 0.58, 0.22))
    l_cyn = add_area("KeyCyan", (0.95, -0.25, 0.65), (0.0, 0.0, 0.05), 34.0, 0.65, (0.20, 0.86, 1.0))
    l_top = add_area("RimWhite", (0.0, 0.30, 1.25), (0.0, 0.0, 0.05), 24.0, 0.90, (0.92, 0.94, 1.0))

    # Piano lucido nero di anteprima (non esportato nei GLB)
    pf_plane = add_box("PreviewPlayfield", (0.0, 0.0, -0.002), (0.56, 1.12, 0.004), mats["slate_dark"], bevel=0.0)

    # Posiziona temporaneamente i bumper e i flipper per l'anteprima composta
    b_map = {
        "Toy_Bumper_Amber": LAYOUT["bumpers"][0],
        "Toy_Bumper_Cyan": LAYOUT["bumpers"][1],
        "Toy_Bumper_Magenta": LAYOUT["bumpers"][2],
    }
    for obj in toys:
        if obj.name in b_map:
            b = b_map[obj.name]
            obj.location = to_bl(b["x"], 0.0, b["z"])
        elif obj.name == "Toy_Flipper_L":
            fl = LAYOUT["flippers"][0]
            obj.location = to_bl(fl["pivotX"], 0.0, fl["pivotZ"])
            obj.rotation_euler = (0.0, 0.0, -math.radians(fl["restAngleDeg"]))
        elif obj.name == "Toy_Flipper_R":
            fl = LAYOUT["flippers"][1]
            obj.location = to_bl(fl["pivotX"], 0.0, fl["pivotZ"])
            obj.rotation_euler = (0.0, 0.0, -math.radians(fl["restAngleDeg"]))
        else:
            obj.hide_render = True

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 34.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector((0.36, -1.28, 0.88))
    cam_obj.rotation_euler = (Vector((0.0, 0.05, 0.04)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj
    scene.cycles.samples = 40
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(QUI / "anteprima_hardware_2049.png")
    bpy.ops.render.render(write_still=True)

    # Ora renderizza HDRI equirettangolare 512x256 solo con le luci (nasconde cabinet/piano)
    for o in cabinet_objs + hw_objs + toys + [pf_plane]:
        o.hide_render = True
    # Aggiunge 2 pannelli emissivi alati per strisce speculari lunghe sui cromo/clearcoat
    strip_l = add_box("EnvStripAmber", (-1.8, 0.0, 0.8), (0.05, 2.8, 0.25), mats["neon_amber"], bevel=0.0)
    strip_r = add_box("EnvStripCyan", (1.8, 0.0, 0.8), (0.05, 2.8, 0.25), mats["neon_cyan"], bevel=0.0)
    strip_t = add_box("EnvStripTop", (0.0, 1.2, 1.6), (1.8, 0.18, 0.04), mats["neon_magenta"], bevel=0.0)

    pano_data = bpy.data.cameras.new("EnvPanoCam")
    pano_data.type = "PANO"
    pano_data.panorama_type = "EQUIRECTANGULAR"
    pano_obj = bpy.data.objects.new("EnvPanoCam", pano_data)
    scene.collection.objects.link(pano_obj)
    pano_obj.location = Vector((0.0, 0.0, 0.35))
    pano_obj.rotation_euler = (math.radians(90), 0.0, 0.0)
    scene.camera = pano_obj
    scene.cycles.samples = 24
    scene.render.resolution_x = 512
    scene.render.resolution_y = 256
    env_png = QUI / "env_2049_tmp.png"
    scene.render.filepath = str(env_png)
    bpy.ops.render.render(write_still=True)
    print("RENDERED_ENV_PNG:", env_png)

    # Pulizia oggetti temporanei anteprima prima di ripristinare visibilità
    for tmp in (pf_plane, strip_l, strip_r, strip_t, l_amb, l_cyn, l_top, cam_obj, pano_obj):
        bpy.data.objects.remove(tmp, do_unlink=True)
    for o in cabinet_objs + hw_objs:
        o.hide_render = False
    for obj in toys:
        obj.hide_render = False
        obj.location = (0.0, 0.0, 0.0)
        obj.rotation_euler = (0.0, 0.0, 0.0)


def main() -> None:
    clear_scene()
    ASSETS.mkdir(parents=True, exist_ok=True)
    mats = make_materials()

    cabinet_objs = build_cabinet(mats)
    hw_objs = build_table_hardware(mats)
    toys = build_dynamic_toys(mats)

    render_env_and_preview(cabinet_objs, hw_objs, toys, mats)

    export_clean_glb(cabinet_objs, ASSETS / "cabinet_2049.glb")
    export_clean_glb(hw_objs, ASSETS / "table_hardware_2049.glb")
    export_clean_glb(toys, ASSETS / "dynamic_toys_2049.glb")

    bpy.ops.wm.save_as_mainfile(filepath=str(QUI / "hardware_2049.blend"))
    print("HARDWARE_2049_OK")


if __name__ == "__main__":
    main()
