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
        "slate": make_mat("SlateBrutalist", (0.055, 0.062, 0.072), roughness=0.46, metalness=0.14),
        "slate_dark": make_mat("SlateDark", (0.026, 0.030, 0.036), roughness=0.52, metalness=0.10),
        "gunmetal": make_mat("Gunmetal", (0.14, 0.16, 0.19), roughness=0.28, metalness=0.86),
        "chrome": make_mat("ChromeBright", (0.86, 0.90, 0.95), roughness=0.10, metalness=0.96),
        "brass": make_mat("OxidizedBrass", (0.68, 0.49, 0.22), roughness=0.26, metalness=0.88),
        "gold_monolith": make_mat("WallaceGold", (0.84, 0.62, 0.24), roughness=0.22, metalness=0.90),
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
    }


def export_clean_glb(objs: list[bpy.types.Object], filepath: Path) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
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

    half_w = 0.0175
    rail_l_pts = [p + lat * half_w + Vector((0.0, 0.0, 0.008)) for p, lat in zip(samples, side_vecs)]
    rail_r_pts = [p - lat * half_w + Vector((0.0, 0.0, 0.008)) for p, lat in zip(samples, side_vecs)]
    floor_l_pts = [p + lat * (half_w * 0.55) + Vector((0.0, 0.0, -0.010)) for p, lat in zip(samples, side_vecs)]
    floor_r_pts = [p - lat * (half_w * 0.55) + Vector((0.0, 0.0, -0.010)) for p, lat in zip(samples, side_vecs)]

    objs.append(make_wire_curve(f"{name}_RailL", rail_l_pts, 0.0024, tube_mat))
    objs.append(make_wire_curve(f"{name}_RailR", rail_r_pts, 0.0024, tube_mat))
    objs.append(make_wire_curve(f"{name}_TrackL", floor_l_pts, 0.0019, tube_mat))
    objs.append(make_wire_curve(f"{name}_TrackR", floor_r_pts, 0.0019, tube_mat))

    # Traversine a U e pilastrini di supporto ogni 6 campioni
    for idx in range(3, len(samples) - 2, 6):
        c = samples[idx]
        lat = side_vecs[idx]
        p_rl = c + lat * half_w + Vector((0.0, 0.0, 0.008))
        p_bl = c + lat * (half_w * 0.65) + Vector((0.0, 0.0, -0.011))
        p_br = c - lat * (half_w * 0.65) + Vector((0.0, 0.0, -0.011))
        p_rr = c - lat * half_w + Vector((0.0, 0.0, 0.008))
        objs.append(make_wire_curve(f"{name}_Rib_{idx}", [p_rl, p_bl, p_br, p_rr], 0.0018, tube_mat))
        # Pilastrino verticale su bordo esterno della rampa dove alto dal piano
        if c.z > 0.025 and idx in (9, 21, 33):
            foot = p_rl if abs(p_rl.x) > abs(p_rr.x) else p_rr
            objs.append(add_cyl(f"{name}_Post_{idx}", (foot.x, foot.y, foot.z * 0.5), 0.0032, foot.z, brass_mat, verts=12, bevel=0.0))
            objs.append(add_cyl(f"{name}_Flange_{idx}", (foot.x, foot.y, 0.002), 0.0065, 0.004, brass_mat, verts=14, bevel=0.0005))

    # Portale d'ingresso lucido luminoso sopra l'imbocco della rampa
    p0, p1 = samples[0], samples[2]
    lat0 = side_vecs[0]
    ang = math.atan2(p1.y - p0.y, p1.x - p0.x)
    objs.append(add_box(f"{name}_GateTop", (p0.x, p0.y, 0.044), (0.014, 0.052, 0.007), brass_mat, bevel=0.0015, rot=(0.0, 0.0, ang)))
    objs.append(add_box(f"{name}_GateGlow", (p0.x, p0.y, 0.040), (0.010, 0.044, 0.004), accent_mat, bevel=0.0005, rot=(0.0, 0.0, ang)))
    for sgn in (-1.0, 1.0):
        px, py = p0.x + lat0.x * sgn * 0.024, p0.y + lat0.y * sgn * 0.024
        objs.append(add_cyl(f"{name}_GatePillar_{sgn}", (px, py, 0.022), 0.0035, 0.044, tube_mat, verts=12))

    return objs


def build_spinner_car(mats: dict[str, bpy.types.Material], spot: dict) -> bpy.types.Object:
    parts: list[bpy.types.Object] = []
    # Base e paletta sbalzata sul lato sinistro del tavolo
    deck = add_prism("SpinnerDeck", [(-0.068, -0.055), (0.068, -0.055), (0.056, 0.055), (-0.068, 0.055)], -0.006, 0.0, mats["slate_dark"], bevel=0.0015)
    parts.append(deck)
    parts.append(add_cyl("SpinnerDeckLegA", (-0.052, -0.042, -0.042), 0.004, 0.082, mats["brass"], verts=14))
    parts.append(add_cyl("SpinnerDeckLegB", (0.045, 0.040, -0.042), 0.004, 0.082, mats["brass"], verts=14))

    # Telaio angolare Spinner estilo retro-cyberpunk (lungo asse X locale)
    chassis = add_prism("CarChassis", [(-0.056, -0.022), (0.060, -0.014), (0.060, 0.014), (-0.056, 0.022)], 0.006, 0.026, mats["slate"], bevel=0.002)
    parts.append(chassis)
    cab = add_prism("CarCabin", [(-0.028, -0.017), (0.030, -0.011), (0.030, 0.011), (-0.028, 0.017)], 0.024, 0.040, mats["gunmetal"], bevel=0.002)
    parts.append(cab)
    parts.append(add_box("CarWindshield", (0.016, 0.0, 0.032), (0.028, 0.026, 0.009), mats["neon_amber"], bevel=0.001))
    for sy in (-0.024, 0.024):
        parts.append(add_box(f"CarPod_{sy}", (-0.012, sy, 0.016), (0.064, 0.012, 0.016), mats["gunmetal"], bevel=0.002))
        parts.append(add_box(f"CarThruster_{sy}", (-0.046, sy, 0.016), (0.006, 0.009, 0.009), mats["neon_cyan"], bevel=0.001))
    parts.append(add_box("CarTrimLine", (0.004, 0.0, 0.018), (0.114, 0.048, 0.003), mats["brass"], bevel=0.0005))

    car = join_objects(parts, "Setpiece_SpinnerCar", apply_loc=False)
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

    # 3. Slingshot completi (elastico, base acrilica luminosa sul bordo e placca superiore in ardesia/ottone)
    for sl in LAYOUT["slingshots"]:
        sl_parts: list[bpy.types.Object] = []
        pts = [to_bl(px, 0.0, pz) for px, pz in sl["pts"]]
        cx = sum(pt.x for pt in pts) / 3.0
        cy = sum(pt.y for pt in pts) / 3.0
        is_left = "left" in sl["id"]
        edge_mat = mats["rubber_amber" if is_left else "rubber_cyan"]
        base_edge = add_prism(f"{sl['id']}_GlowRim", [(pt.x, pt.y) for pt in pts], 0.023, 0.028, edge_mat, bevel=0.0014)
        sl_parts.append(base_edge)
        pts_in = [(cx + (pt.x - cx) * 0.78, cy + (pt.y - cy) * 0.78) for pt in pts]
        top_cover = add_prism(f"{sl['id']}_PlateTop", pts_in, 0.028, 0.032, mats["slate"], bevel=0.0014)
        sl_parts.append(top_cover)
        pts_brass = [(cx + (pt.x - cx) * 0.44, cy + (pt.y - cy) * 0.44) for pt in pts]
        brass_inlay = add_prism(f"{sl['id']}_Inlay", pts_brass, 0.031, 0.0335, mats["brass"], bevel=0.0008)
        sl_parts.append(brass_inlay)
        for i in range(3):
            a, b = pts[i], pts[(i + 1) % 3]
            dx, dy = b.x - a.x, b.y - a.y
            ang = math.atan2(dy, dx)
            sl_parts.append(add_box(f"{sl['id']}_Band_{i}", ((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 0.012), (math.hypot(dx, dy), 0.0055, 0.0075), mats["rubber_dark"], bevel=0.001, rot=(0.0, 0.0, ang)))
            sl_parts.append(add_cyl(f"{sl['id']}_Screw_{i}", (a.x, a.y, 0.031), 0.0038, 0.004, mats["chrome"], verts=8))
        objs.append(join_objects(sl_parts, f"Hardware_{sl['id']}"))

    # 4. Rampe wireform cromate + staffe
    for rmp in LAYOUT["ramps"]:
        accent = mats["neon_amber"] if "vegas" in rmp["id"] else mats["neon_cyan"]
        objs.extend(build_wireform_ramp(f"Ramp_{rmp['id']}", rmp["pts"], mats["chrome"], mats["brass"], accent))

    # 5. Monolite Wallace sopra lo scoop
    wm = LAYOUT["setpieces"]["wallaceMonolith"]
    wpos = to_bl(wm["x"], wm["y"], wm["z"])
    mono_parts: list[bpy.types.Object] = []
    for ox in (-0.032, 0.032):
        mono_parts.append(add_box(f"MonoPillar_{ox}", (wpos.x + ox, wpos.y, 0.044), (0.014, 0.028, 0.088), mats["gold_monolith"], bevel=0.002))
    mono_parts.append(add_box("MonoBeam", (wpos.x, wpos.y, 0.086), (0.084, 0.030, 0.020), mats["gold_monolith"], bevel=0.0025))
    mono_parts.append(add_box("MonoInnerGlow", (wpos.x, wpos.y - 0.013, 0.072), (0.046, 0.005, 0.007), mats["neon_amber"], bevel=0.0005))
    objs.append(join_objects(mono_parts, "Setpiece_WallaceMonolith"))

    # 6. Auto Spinner 2049
    objs.append(build_spinner_car(mats, LAYOUT["setpieces"]["spinnerCar"]))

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


# ---------------------------------------------------------------------------
# 3. DYNAMIC_TOYS_2049.GLB (ciascuno centrato a (0,0,0))
# ---------------------------------------------------------------------------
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


def build_flipper(name: str, mats: dict[str, bpy.types.Material], accent_mat: bpy.types.Material) -> bpy.types.Object:
    """Costruito con pivot a (0,0,0) esteso lungo +X secondo layout.json."""
    fl_len = LAYOUT["flippers"][0]["length"]
    rb, rt = 0.0112, 0.0066
    pts: list[tuple[float, float]] = []
    for k in range(9):
        a = math.pi * 0.5 + math.pi * (k / 8.0)
        pts.append((rb * math.cos(a), rb * math.sin(a)))
    for k in range(9):
        a = -math.pi * 0.5 + math.pi * (k / 8.0)
        pts.append((fl_len + rt * math.cos(a), rt * math.sin(a)))

    rubber = add_prism("FlRubber", pts, 0.003, 0.022, mats["rubber_dark"], bevel=0.0015)
    pts_in = [(x * 0.90 + 0.003, y * 0.72) for x, y in pts]
    body = add_prism("FlBody", pts_in, 0.002, 0.025, mats["gunmetal"], bevel=0.0012)
    spine = add_box("FlSpine", (fl_len * 0.48, 0.0, 0.0265), (fl_len * 0.76, 0.0045, 0.0025), mats["brass"], bevel=0.0005)
    glow = add_box("FlGlow", (fl_len * 0.48, 0.0, 0.014), (fl_len * 0.65, 0.0145, 0.0035), accent_mat, bevel=0.0004)
    return join_objects([rubber, body, spine, glow], name, apply_loc=False)


def build_dynamic_toys(mats: dict[str, bpy.types.Material]) -> list[bpy.types.Object]:
    objs = [
        build_bumper("Toy_Bumper_Amber", mats["glass_amber"], mats["neon_amber"], mats),
        build_bumper("Toy_Bumper_Cyan", mats["glass_cyan"], mats["neon_cyan"], mats),
        build_bumper("Toy_Bumper_Magenta", mats["glass_magenta"], mats["neon_magenta"], mats),
        build_flipper("Toy_Flipper_L", mats, mats["neon_amber"]),
        build_flipper("Toy_Flipper_R", mats, mats["neon_cyan"]),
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
    # L'asta e la molla cromata si estendono verso -Y (cioè +Z in Three.js, verso il giocatore)
    pl_parts: list[bpy.types.Object] = [
        add_cyl("PL_Tip", (0.0, -0.0045, 0.0145), 0.0092, 0.009, mats["rubber_amber"], verts=20, rot=(math.radians(90), 0.0, 0.0), bevel=0.0012),
        add_cyl("PL_BrassCollar", (0.0, -0.0105, 0.0145), 0.0102, 0.0035, mats["brass"], verts=20, rot=(math.radians(90), 0.0, 0.0), bevel=0.0006),
        add_cyl("PL_Rod", (0.0, -0.044, 0.0145), 0.0040, 0.066, mats["chrome"], verts=16, rot=(math.radians(90), 0.0, 0.0), bevel=0.0),
    ]
    for s in range(6):
        sy = -0.016 - s * 0.0052
        pl_parts.append(add_torus(f"PL_Spring_{s}", (0.0, sy, 0.0145), 0.0072, 0.0012, mats["chrome"], maj_seg=18, min_seg=8, rot=(math.radians(90), 0.0, 0.0)))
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
