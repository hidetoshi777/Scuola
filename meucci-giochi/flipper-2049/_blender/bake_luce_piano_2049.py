"""Cuoce in Blender 5.2 (Cycles GPU) la LUCE che il tavolo getta su se stesso, come light map del piano.

Cosa entra nella cottura (luce fissa, sempre dello stesso colore):
  tubi neon laterali, lampadine GI, plastiche serigrafate, marquee, luci di pista, fari e fanali dell'auto,
  più tutti gli oggetti come ostacoli (ombre morbide di colonnine, rampe, bumper, slingshot, flipper a riposo).
Cosa NON emette nella cottura (cambia colore dal vivo in scene3d.js, la sua luce la fanno le pozze dinamiche):
  bumper, slingshot, flipper, lampeggianti e strisce neon dell'auto.

Il risultato è l'irradianza sul piano (luce diretta + rimbalzi, senza il colore del piano), salvata come
`assets/playfield_2049_light.webp` in sRGB normalizzato, con la scala in `assets/playfield_2049_light.json`.
In three.js va come `lightMap` del materiale del piano con `lightMapIntensity = scala`.

Uso (dopo costruisci_hardware_2049.py, che salva hardware_2049.blend):
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/bake_luce_piano_2049.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
import numpy as np

QUI = Path(__file__).resolve().parent
ROOT = QUI.parent
ASSETS = ROOT / "assets"
LAYOUT = json.loads((ROOT / "src" / "layout.json").read_text(encoding="utf-8"))
HW_BLEND = QUI / "hardware_2049.blend"
OUT_PNG = QUI / "playfield_light_bake.png"
OUT_JSON = ASSETS / "playfield_2049_light.json"

BAKE_W, BAKE_H = 1024, 2048
SAMPLES = 1024

# Materiali il cui colore cambia nel gioco: in cottura restano ostacoli ma non emettono
DYNAMIC_MATS = (
    "SlingNeon", "SlingSilicone", "FlipperNeon", "FlipperSilicone",
    "CarBeacon", "CarNeon", "AmberAcrylic", "CyanAcrylic", "MagentaAcrylic",
)
DYNAMIC_OBJ_PREFIX = ("Toy_Bumper_",)  # i bumper usano NeonAmber/Cyan/Magenta come i tubi: si spengono per oggetto


def to_bl(x: float, y: float, z: float) -> tuple[float, float, float]:
    return (x, -z, y)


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
                print(f"[Bake luce] GPU attiva ({ct}): {[d.name for d in devs]}")
                return
        except Exception:
            continue
    raise RuntimeError("Nessuna GPU Cycles OptiX/CUDA disponibile.")


def dark_copy(mat: bpy.types.Material) -> bpy.types.Material:
    """Copia del materiale con l'emissione spenta (resta l'ostacolo, sparisce la luce)."""
    cp = mat.copy()
    cp.name = f"{mat.name}_BakeOff"
    if cp.node_tree:
        for n in cp.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED" and "Emission Strength" in n.inputs:
                n.inputs["Emission Strength"].default_value = 0.0
            elif n.type == "EMISSION":
                n.inputs["Strength"].default_value = 0.0
    return cp


def switch_off_dynamic_emitters() -> None:
    cache: dict[str, bpy.types.Material] = {}
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        whole_obj = obj.name.startswith(DYNAMIC_OBJ_PREFIX)
        for slot in obj.material_slots:
            m = slot.material
            if m is None:
                continue
            if whole_obj or any(k in m.name for k in DYNAMIC_MATS):
                if m.name not in cache:
                    cache[m.name] = dark_copy(m)
                slot.material = cache[m.name]


def place_toys() -> None:
    bumpers = {"Toy_Bumper_Amber": 0, "Toy_Bumper_Cyan": 1, "Toy_Bumper_Magenta": 2}
    sp = LAYOUT["setpieces"]["spinnerCar"]
    for obj in bpy.data.objects:
        n = obj.name
        if n in bumpers:
            b = LAYOUT["bumpers"][bumpers[n]]
            obj.location = to_bl(b["x"], 0.0, b["z"])
        elif n in ("Toy_Flipper_L", "Toy_Flipper_R"):
            fl = LAYOUT["flippers"][0 if n.endswith("_L") else 1]
            obj.location = to_bl(fl["pivotX"], 0.0, fl["pivotZ"])
            obj.rotation_euler = (0.0, 0.0, -math.radians(fl["restAngleDeg"]))
        elif n == "Toy_HoverCruiser":
            obj.location = to_bl(sp["x"], sp["y"], sp["z"])
            obj.rotation_euler = (0.0, 0.0, -sp.get("yaw", 0.48))
        elif n.startswith("Toy_"):
            obj.hide_render = True  # plunger, drop target, paletta spinner: si muovono, niente ombra fissa
        elif n.startswith("Cab_Subfloor") or n.startswith("Preview") or n.startswith("Env"):
            obj.hide_render = True


def make_bake_plane() -> bpy.types.Object:
    hw = LAYOUT["table"]["width"] * 0.5
    hl = LAYOUT["table"]["length"] * 0.5
    mesh = bpy.data.meshes.new("BakeLight_Mesh")
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in ((-hw, -hl, 0.0004), (hw, -hl, 0.0004), (hw, hl, 0.0004), (-hw, hl, 0.0004))]
    face = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new("UVMap")
    for loop, co in zip(face.loops, ((0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0))):
        loop[uv].uv = co
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("BakeLightPlane", mesh)
    bpy.context.scene.collection.objects.link(obj)

    mat = bpy.data.materials.new("BakeLightMat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.8, 0.8, 0.8, 1.0)
    bsdf.inputs["Roughness"].default_value = 1.0
    img = bpy.data.images.new("PlayfieldLightBake", width=BAKE_W, height=BAKE_H, alpha=False, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    for n in nt.nodes:
        n.select = False
    tex.select = True
    nt.nodes.active = tex
    obj.data.materials.append(mat)
    return obj


def main() -> None:
    bpy.ops.wm.open_mainfile(filepath=str(HW_BLEND))
    scene = bpy.context.scene
    setup_cycles_gpu(scene)

    # Mondo quasi nero: la luce arriva solo da ciò che sul tavolo è acceso
    if scene.world is None:
        scene.world = bpy.data.worlds.new("BakeWorld")
    scene.world.use_nodes = True
    bg = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.0035, 0.0042, 0.0060, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    for obj in list(bpy.data.objects):
        if obj.type in ("LIGHT", "CAMERA"):
            bpy.data.objects.remove(obj, do_unlink=True)

    place_toys()
    switch_off_dynamic_emitters()
    plane = make_bake_plane()

    bpy.ops.object.select_all(action="DESELECT")
    plane.select_set(True)
    bpy.context.view_layer.objects.active = plane

    scene.cycles.samples = SAMPLES
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.render.bake.margin = 8
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False  # solo irradianza: il colore del piano lo mette three.js
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})

    img = bpy.data.images["PlayfieldLightBake"]
    px = np.array(img.pixels[:], dtype=np.float32).reshape(BAKE_H, BAKE_W, 4)[..., :3]

    # Ammorbidisce il rumore residuo (Cycles non denoisa le cotture): sfocatura separabile 5 tap
    k = np.array([1, 4, 6, 4, 1], dtype=np.float32)
    k /= k.sum()
    for axis in (0, 1):
        pad = [(0, 0)] * 3
        pad[axis] = (2, 2)
        p = np.pad(px, pad, mode="edge")
        acc = np.zeros_like(px)
        for i, w in enumerate(k):
            sl = [slice(None)] * 3
            sl[axis] = slice(i, i + px.shape[axis])
            acc += w * p[tuple(sl)]
        px = acc

    # Normalizza: il 99,7° percentile del canale più forte va a 1, poi codifica sRGB a 8 bit
    scale = float(np.percentile(px.max(axis=2), 99.7))
    scale = max(scale, 1e-4)
    lin = np.clip(px / scale, 0.0, 1.0)
    srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.power(lin, 1.0 / 2.4) - 0.055)

    out = bpy.data.images.new("PlayfieldLightOut", width=BAKE_W, height=BAKE_H, alpha=False)
    out.colorspace_settings.name = "Non-Color"
    rgba = np.concatenate([srgb, np.ones((BAKE_H, BAKE_W, 1), dtype=np.float32)], axis=2)
    out.pixels.foreach_set(rgba.ravel())
    out.filepath_raw = str(OUT_PNG)
    out.file_format = "PNG"
    out.save()

    OUT_JSON.write_text(json.dumps({"scale": round(scale, 6), "samples": SAMPLES, "size": [BAKE_W, BAKE_H]}, indent=2) + "\n", encoding="utf-8")
    print(f"LIGHT_BAKE_SAVED: {OUT_PNG} scala={scale:.5f} media={float(px.mean()):.5f}")


if __name__ == "__main__":
    main()
