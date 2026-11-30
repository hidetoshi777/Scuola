"""Costruisce il mobile del Flipper di Patty (cassa, grembiule, gambe in ottone, testata a doghe, speaker e marquee) in Blender 5.2."""

from __future__ import annotations

import math
import subprocess
from pathlib import Path
import numpy as np
import bmesh
import bpy
from mathutils import Vector

QUI = Path(__file__).resolve().parent
GIOCO = QUI.parent
ASSETS = GIOCO / "assets"
WOOD_TEX = QUI / "texture" / "dark_wood_diff_2k.jpg"
MARQUEE_PNG = QUI / "marquee_v4.png"
AO_PNG = QUI / "cabinet_ao_bake.png"
WALNUT_PNG = QUI / "cabinet_walnut_albedo.png"
OUT_BLEND = QUI / "mobile_v4.blend"
OUT_GLB = ASSETS / "pinball_cabinet.glb"
PREVIEW_PNG = QUI / "anteprima_mobile.png"


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.cameras, bpy.data.lights):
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
    roughness: float = 0.42,
    metalness: float = 0.04,
    emission_color: tuple[float, float, float] | None = None,
    emission_strength: float = 0.0,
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
    if emission_color is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission_color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.035,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    assert obj is not None
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
        bpy.ops.object.modifier_apply(modifier=b.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    return obj


def add_prism(
    name: str,
    pts_xy: list[tuple[float, float]],
    z0: float,
    z1: float,
    mat: bpy.types.Material,
    bevel: float = 0.02,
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
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
        bpy.ops.object.modifier_apply(modifier=b.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    return obj


def add_tapered_leg(
    name: str,
    x: float,
    y: float,
    z_top: float,
    z_bot: float,
    w_top: float,
    w_bot: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    ht = w_top / 2.0
    hb = w_bot / 2.0
    v_bot = [
        bm.verts.new((x - hb, y - hb, z_bot)),
        bm.verts.new((x + hb, y - hb, z_bot)),
        bm.verts.new((x + hb, y + hb, z_bot)),
        bm.verts.new((x - hb, y + hb, z_bot)),
    ]
    v_top = [
        bm.verts.new((x - ht, y - ht, z_top)),
        bm.verts.new((x + ht, y - ht, z_top)),
        bm.verts.new((x + ht, y + ht, z_top)),
        bm.verts.new((x - ht, y + ht, z_top)),
    ]
    bm.faces.new(list(reversed(v_bot)))
    bm.faces.new(v_top)
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new([v_bot[i], v_bot[j], v_top[j], v_top[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    b = obj.modifiers.new("Bevel", "BEVEL")
    b.width = 0.025
    b.segments = 2
    bpy.ops.object.modifier_apply(modifier=b.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    return obj


def add_strip_between(
    name: str,
    p1: tuple[float, float],
    p2: tuple[float, float],
    z: float,
    width: float,
    height: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    dx = p2[0] - p1[0]
    dy = p2[1] - p1[1]
    length = math.hypot(dx, dy)
    ang = math.atan2(dy, dx)
    return add_box(
        name,
        ((p1[0] + p2[0]) / 2.0, (p1[1] + p2[1]) / 2.0, z),
        (length, width, height),
        mat,
        bevel=0.012,
        rot=(0.0, 0.0, ang),
    )


def ensure_marquee() -> None:
    subprocess.run(["python", str(QUI / "crea_marquee.py")], check=True)


def build_walnut_albedo_with_ao(ao_img: bpy.types.Image) -> bpy.types.Image:
    w, h = 1024, 1024
    ao_px = np.array(ao_img.pixels[:], dtype=np.float32).reshape((h, w, 4))[..., 0]
    ao_shade = 0.30 + 0.70 * np.clip(ao_px, 0.0, 1.0)

    if WOOD_TEX.exists():
        src_img = bpy.data.images.load(str(WOOD_TEX))
        sw, sh = src_img.size[0], src_img.size[1]
        src_px = np.array(src_img.pixels[:], dtype=np.float32).reshape((sh, sw, 4))[..., :3]
        # Campiona 1024x1024 ruotato di 90 gradi per venatura verticale coerente
        yi = np.linspace(0, sw - 1, h).astype(np.int32)
        xi = np.linspace(0, sh - 1, w).astype(np.int32)
        grain_rgb = np.rot90(src_px, k=1)[yi[:, None], xi[None, :]]
        # Scurisce e scalda leggermente come noce scuro ricco
        grain_rgb = np.clip(grain_rgb * np.array([0.46, 0.38, 0.34], dtype=np.float32), 0.0, 1.0)
        bpy.data.images.remove(src_img)
    else:
        y_idx, x_idx = np.mgrid[0:h, 0:w].astype(np.float32)
        wave = np.sin((x_idx / 24.0) + 1.8 * np.sin(y_idx / 95.0)) * 0.5 + 0.5
        fine = np.sin((x_idx / 6.0) + 0.6 * np.sin(y_idx / 26.0)) * 0.5 + 0.5
        grain = np.clip(0.65 * wave + 0.35 * fine, 0.0, 1.0)
        grain_rgb = np.stack([0.055 + 0.042 * grain, 0.022 + 0.018 * grain, 0.009 + 0.007 * grain], axis=-1)

    albedo = np.ones((h, w, 4), dtype=np.float32)
    albedo[..., :3] = np.clip(grain_rgb * ao_shade[..., None], 0.0, 1.0)

    walnut_img = bpy.data.images.new("CabinetWalnutAlbedo", width=w, height=h)
    walnut_img.pixels[:] = albedo.ravel().tolist()
    walnut_img.filepath_raw = str(WALNUT_PNG)
    walnut_img.file_format = "PNG"
    walnut_img.save()
    walnut_img.pack()
    return walnut_img


def main() -> None:
    clear_scene()
    ASSETS.mkdir(parents=True, exist_ok=True)
    ensure_marquee()

    # Convenzione assi Blender -> Three.js: Three X = Bl X, Three Y = Bl Z, Three Z = -Bl Y
    walnut = make_mat("CabinetWalnut", (0.09, 0.042, 0.020), roughness=0.40, metalness=0.04)
    brass = make_mat("CabinetBrass", (0.86, 0.64, 0.28), roughness=0.24, metalness=0.88)
    pedestal_brass = make_mat("PedestalBrass", (0.78, 0.58, 0.24), roughness=0.52, metalness=0.58)
    speaker_dark = make_mat("SpeakerGrill", (0.04, 0.025, 0.02), roughness=0.68, metalness=0.25)
    speaker_glow = make_mat("SpeakerGlow", (1.0, 0.72, 0.28), roughness=0.25, metalness=0.1, emission_color=(1.0, 0.64, 0.22), emission_strength=1.65)
    amber_btn = make_mat("StartButtonGlow", (1.0, 0.78, 0.32), roughness=0.2, metalness=0.05, emission_color=(1.0, 0.68, 0.22), emission_strength=2.1)

    marquee_mat = make_mat("BackboxMarquee", (1.0, 1.0, 1.0), roughness=0.18, metalness=0.02)
    mnt = marquee_mat.node_tree
    assert mnt is not None
    mbsdf = next(n for n in mnt.nodes if n.type == "BSDF_PRINCIPLED")
    mtex = mnt.nodes.new("ShaderNodeTexImage")
    mtex.image = bpy.data.images.load(str(MARQUEE_PNG))
    mtex.image.pack()
    mnt.links.new(mtex.outputs["Color"], mbsdf.inputs["Base Color"])
    if "Emission Color" in mbsdf.inputs:
        mnt.links.new(mtex.outputs["Color"], mbsdf.inputs["Emission Color"])
        mbsdf.inputs["Emission Strength"].default_value = 1.45

    wood_parts: list[bpy.types.Object] = []

    # Cassa principale profonda (sotto il piano di gioco Y_three=0 -> Z_bl=0)
    wood_parts.append(add_box("CabBase", (0.0, 0.0, -1.12), (11.16, 19.35, 2.15), walnut, bevel=0.05))
    wood_parts.append(add_box("CabLeft", (-5.30, 0.0, -0.72), (0.52, 19.35, 2.95), walnut, bevel=0.05))
    wood_parts.append(add_box("CabRight", (5.30, 0.0, -0.72), (0.52, 19.35, 2.95), walnut, bevel=0.05))
    wood_parts.append(add_box("CabTop", (0.0, 9.42, -0.72), (11.12, 0.52, 2.95), walnut, bevel=0.05))
    wood_parts.append(add_box("CabFront", (0.0, -9.42, -0.78), (11.12, 0.62, 2.83), walnut, bevel=0.05))

    # Testata (Backbox) a Y_bl = 9.85 (Z_three = -9.85)
    wood_parts.append(add_box("BackboxBody", (0.0, 9.85, 2.12), (11.12, 1.32, 3.85), walnut, bevel=0.06))
    # Pannello inferiore a doghe verticali sulla testata (a sinistra e centro; a destra c'è lo speaker)
    slat_x_positions = np.linspace(-4.25, 1.75, 5)
    for idx, sx in enumerate(slat_x_positions):
        wood_parts.append(add_box(f"BackboxSlat_{idx}", (float(sx), 9.15, 1.34), (1.38, 0.08, 1.32), walnut, bevel=0.02))
    wood_parts.append(add_box("BackboxSpeakerPanel", (3.55, 9.17, 1.34), (2.25, 0.06, 1.32), walnut, bevel=0.02))

    # Grembiule (Apron) sagomato sugli angoli morti in fondo al piano (lascia liberi scolo centrale e canale di lancio!)
    wood_parts.append(add_prism(
        "ApronLeft",
        [(-5.02, -6.28), (-1.52, -8.58), (-1.52, -9.08), (-5.02, -9.08)],
        -0.02, 0.24, walnut, bevel=0.02,
    ))
    wood_parts.append(add_prism(
        "ApronRight",
        [(4.06, -6.36), (0.78, -8.58), (0.78, -9.08), (4.06, -9.08)],
        -0.02, 0.24, walnut, bevel=0.02,
    ))
    wood_parts.append(add_box("ApronDrainLip", (-0.38, -8.92, 0.07), (2.34, 0.36, 0.16), walnut, bevel=0.025))
    wood_parts.append(add_box("ApronShooterCap", (4.54, -8.78, 0.11), (0.88, 0.62, 0.24), walnut, bevel=0.02))

    # Base del piedistallo di Patty nell'angolo alto sinistro (-3.95, +7.85)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.84, depth=0.28, location=(-3.95, 7.85, 0.14))
    ped_wood = bpy.context.active_object
    assert ped_wood is not None
    ped_wood.name = "PattyPedestalWood"
    ped_wood.data.materials.append(walnut)
    for p in ped_wood.data.polygons:
        p.use_smooth = True
    wood_parts.append(ped_wood)

    # Unisci tutte le parti in legno e fai il bake AO Cycles su GPU
    bpy.ops.object.select_all(action="DESELECT")
    for o in wood_parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = wood_parts[0]
    bpy.ops.object.join()
    cab_wood = bpy.context.active_object
    assert cab_wood is not None
    cab_wood.name = "Cabinet_Walnut_AO"

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.018)
    bpy.ops.object.mode_set(mode="OBJECT")

    ao_img = bpy.data.images.new("CabinetAOBake", width=1024, height=1024)
    wnt = walnut.node_tree
    assert wnt is not None
    wbsdf = next(n for n in wnt.nodes if n.type == "BSDF_PRINCIPLED")
    ao_node = wnt.nodes.new("ShaderNodeTexImage")
    ao_node.image = ao_img
    wnt.nodes.active = ao_node

    setup_cycles_gpu(bpy.context.scene)
    bpy.context.scene.cycles.samples = 32
    bpy.ops.object.select_all(action="DESELECT")
    cab_wood.select_set(True)
    bpy.context.view_layer.objects.active = cab_wood
    bpy.ops.object.bake(type="AO", use_clear=True)
    ao_img.filepath_raw = str(AO_PNG)
    ao_img.file_format = "PNG"
    ao_img.save()

    walnut_img = build_walnut_albedo_with_ao(ao_img)
    ao_node.image = walnut_img
    wnt.links.new(ao_node.outputs["Color"], wbsdf.inputs["Base Color"])

    # Lockdown bar, guide laterali e profili testata in ottone spazzolato
    add_box("BrassLockdown", (0.0, -9.44, 0.66), (11.24, 0.70, 0.16), brass, bevel=0.035)
    add_box("BrassSideL", (-5.30, 0.0, 0.78), (0.30, 19.32, 0.10), brass, bevel=0.025)
    add_box("BrassSideR", (5.30, 0.0, 0.78), (0.30, 19.32, 0.10), brass, bevel=0.025)
    for y_riv in (-6.5, -1.5, 3.5, 8.0):
        for sx in (-5.30, 5.30):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.055, location=(sx, y_riv, 0.84))
            rv = bpy.context.active_object
            assert rv is not None
            rv.data.materials.append(brass)

    # Profili ottone del grembiule lungo l'imbuto dello scolo
    add_strip_between("ApronBrassL", (-4.96, -6.32), (-1.52, -8.56), 0.245, 0.08, 0.04, brass)
    add_strip_between("ApronBrassR", (4.04, -6.36), (0.78, -8.56), 0.245, 0.08, 0.04, brass)

    # Gambe anteriori affusolate con piastre angolari e piedini regolabili
    for side, sx in (("L", -5.22), ("R", 5.22)):
        add_tapered_leg(f"CabLeg_{side}", sx, -9.32, -1.35, -6.75, 0.56, 0.32, brass)
        add_box(f"LegPlateFront_{side}", (sx - math.copysign(0.18, sx), -9.68, -1.78), (0.96, 0.12, 0.82), brass, bevel=0.025)
        add_box(f"LegPlateSide_{side}", (sx + math.copysign(0.24, sx), -9.24, -1.78), (0.12, 0.94, 0.82), brass, bevel=0.025)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.28, depth=0.14, location=(sx, -9.32, -6.82))
        foot = bpy.context.active_object
        assert foot is not None
        foot.name = f"LegFoot_{side}"
        foot.data.materials.append(brass)

    # Cornici testata e listelli pannello inferiore
    add_box("BrassBackboxTop", (0.0, 9.85, 4.09), (11.20, 1.38, 0.12), brass, bevel=0.025)
    add_box("BrassMarqueeTop", (0.0, 9.16, 3.84), (9.88, 0.14, 0.10), brass, bevel=0.02)
    add_box("BrassMarqueeBot", (0.0, 9.16, 2.24), (9.88, 0.14, 0.10), brass, bevel=0.02)
    add_box("BrassMarqueeL", (-4.89, 9.16, 3.04), (0.10, 0.14, 1.66), brass, bevel=0.02)
    add_box("BrassMarqueeR", (4.89, 9.16, 3.04), (0.10, 0.14, 1.66), brass, bevel=0.02)
    add_box("BrassSlatMid", (0.0, 9.15, 2.04), (10.50, 0.12, 0.08), brass, bevel=0.02)
    add_box("BrassSlatBot", (0.0, 9.15, 0.62), (10.50, 0.12, 0.08), brass, bevel=0.02)

    # Piano Marquee rivolto verso il giocatore (+Z Three.js = -Y Blender)
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 9.17, 3.04), rotation=(math.radians(90), 0.0, 0.0))
    mq = bpy.context.active_object
    assert mq is not None
    mq.name = "Backbox_Marquee_Face"
    mq.scale = (9.68, 1.50, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mq.data.materials.append(marquee_mat)

    # Speaker destro illuminato sulla testata
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=12, major_radius=0.52, minor_radius=0.065, location=(3.55, 9.12, 1.34), rotation=(math.radians(90), 0.0, 0.0))
    spk_rim = bpy.context.active_object
    assert spk_rim is not None
    spk_rim.name = "Speaker_Rim"
    spk_rim.data.materials.append(brass)

    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=10, major_radius=0.42, minor_radius=0.028, location=(3.55, 9.14, 1.34), rotation=(math.radians(90), 0.0, 0.0))
    spk_glow = bpy.context.active_object
    assert spk_glow is not None
    spk_glow.name = "Speaker_GlowRing"
    spk_glow.data.materials.append(speaker_glow)

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.45, depth=0.06, location=(3.55, 9.16, 1.34), rotation=(math.radians(90), 0.0, 0.0))
    spk_in = bpy.context.active_object
    assert spk_in is not None
    spk_in.name = "Speaker_Grill"
    spk_in.data.materials.append(speaker_dark)

    # Hardware frontale: bottone Start ambrato a sinistra e lanciatore a molla in ottone a destra
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8, major_radius=0.18, minor_radius=0.035, location=(-3.85, -9.73, -0.35), rotation=(math.radians(90), 0.0, 0.0))
    btn_rim = bpy.context.active_object
    assert btn_rim is not None
    btn_rim.name = "StartBtn_Rim"
    btn_rim.data.materials.append(brass)

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.15, depth=0.08, location=(-3.85, -9.75, -0.35), rotation=(math.radians(90), 0.0, 0.0))
    btn_core = bpy.context.active_object
    assert btn_core is not None
    btn_core.name = "StartBtn_Glow"
    btn_core.data.materials.append(amber_btn)

    add_box("ShooterPlate", (4.54, -9.74, -0.35), (0.68, 0.08, 0.68), brass, bevel=0.02)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.12, depth=0.42, location=(4.54, -9.95, -0.35), rotation=(math.radians(90), 0.0, 0.0))
    sh_rod = bpy.context.active_object
    assert sh_rod is not None
    sh_rod.name = "ShooterRod"
    sh_rod.data.materials.append(brass)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.21, location=(4.54, -10.16, -0.35))
    sh_knob = bpy.context.active_object
    assert sh_knob is not None
    sh_knob.name = "ShooterKnob"
    sh_knob.data.materials.append(brass)

    # Balconcino curvo in ottone satinato per Patty nell'angolo alto sinistro (-3.95, +7.85), top a Z=0.35
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.80, depth=0.08, location=(-3.95, 7.85, 0.31))
    ped_gold = bpy.context.active_object
    assert ped_gold is not None
    ped_gold.name = "Patty_Pedestal_Gold"
    ped_gold.data.materials.append(pedestal_brass)
    for p in ped_gold.data.polygons:
        p.use_smooth = True

    for i, (px, py) in enumerate(((-3.36, 7.36), (-4.44, 7.24))):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.045, depth=0.34, location=(px, py, 0.17))
        col = bpy.context.active_object
        assert col is not None
        col.name = f"PedestalPillar_{i}"
        col.data.materials.append(pedestal_brass)

    # Salva blend ed esporta GLB
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
    )
    print("EXPORTED_CABINET_GLB:", OUT_GLB, OUT_GLB.stat().st_size)

    # Render rapido d'anteprima per verifica visiva
    scene = bpy.context.scene
    setup_cycles_gpu(scene)
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    world.use_nodes = True
    assert world.node_tree is not None
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.04, 0.025, 0.018, 1.0)
    bg.inputs["Strength"].default_value = 1.0

    ldata = bpy.data.lights.new("KeyPreview", type="AREA")
    ldata.energy = 1600.0
    ldata.size = 8.0
    ldata.color = (1.0, 0.88, 0.72)
    lobj = bpy.data.objects.new("KeyPreview", ldata)
    scene.collection.objects.link(lobj)
    lobj.location = Vector((4.0, -8.0, 14.0))
    lobj.rotation_euler = (Vector((0.0, 0.0, 0.0)) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 28.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector((0.0, -21.0, 17.5))
    cam_obj.rotation_euler = (Vector((0.0, 0.0, -1.0)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj

    scene.cycles.samples = 32
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(PREVIEW_PNG)
    bpy.ops.render.render(write_still=True)
    print("PREVIEW_MOBILE:", PREVIEW_PNG)


if __name__ == "__main__":
    main()
