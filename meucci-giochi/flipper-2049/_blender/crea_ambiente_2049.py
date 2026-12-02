"""Mappa d'ambiente a 360° (2048x1024) della stanza attorno al flipper, per i riflessi di cromo, lacca e vetro.

Stanza buia in cemento con vetrate sui lati (città notturna sfocata), plafoniere calde a soffitto e insegne neon
ambra/ciano/magenta sulle pareti, fotografata in Cycles GPU con una camera panoramica equirettangolare al centro
del tavolo. Esce `assets/env_stanza_2049.webp`, caricata da scene3d.js come `scene.environment`.

Uso:
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/crea_ambiente_2049.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

QUI = Path(__file__).resolve().parent
OUT_PNG = QUI / "env_stanza_2049_tmp.png"


def setup_gpu(scene: bpy.types.Scene) -> None:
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
                print(f"[Ambiente] GPU attiva ({ct})")
                return
        except Exception:
            continue
    raise RuntimeError("Nessuna GPU Cycles disponibile.")


def mat(name: str, color, rough=0.5, metal=0.0, emit=None, strength=0.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit is not None:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = strength
    return m


def box(name: str, loc, size, material) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    return o


def main() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_gpu(scene)
    random.seed(2049)

    world = bpy.data.worlds.new("Notte")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.004, 0.005, 0.008, 1.0)

    concrete = mat("Cemento", (0.035, 0.037, 0.042), rough=0.75)
    floor = mat("PavimentoBagnato", (0.02, 0.022, 0.026), rough=0.12, metal=0.2)
    mullion = mat("Montanti", (0.01, 0.01, 0.012), rough=0.4, metal=0.6)
    warm = mat("Plafoniera", (1.0, 0.86, 0.66), emit=(1.0, 0.80, 0.58), strength=9.0)
    amber = mat("NeonAmbra", (1.0, 0.5, 0.15), emit=(1.0, 0.46, 0.10), strength=14.0)
    cyan = mat("NeonCiano", (0.1, 0.8, 1.0), emit=(0.10, 0.78, 1.0), strength=14.0)
    magenta = mat("NeonMagenta", (1.0, 0.2, 0.6), emit=(1.0, 0.18, 0.58), strength=12.0)

    # Stanza: pavimento, soffitto, quattro pareti (il tavolo è all'origine, il giocatore verso -Y)
    box("Pavimento", (0, 0, -0.95), (7.0, 9.0, 0.1), floor)
    box("Soffitto", (0, 0, 2.3), (7.0, 9.0, 0.1), concrete)
    box("ParetePost", (0, 4.5, 0.7), (7.0, 0.1, 3.4), concrete)
    box("PareteFront", (0, -4.5, 0.7), (7.0, 0.1, 3.4), concrete)
    for sx in (-3.5, 3.5):
        box(f"Parete_{sx}", (sx, 0, 0.7), (0.1, 9.0, 3.4), concrete)

    # Vetrate sui lati: pannelli emissivi con la città sfocata (colori e luminosità a bande) e montanti scuri
    for side, sx in (("S", -3.44), ("D", 3.44)):
        for k in range(6):
            y = -3.0 + k * 1.2
            tint = (0.18 + random.random() * 0.12, 0.26 + random.random() * 0.12, 0.38 + random.random() * 0.15)
            pane = mat(f"Vetrata_{side}{k}", (0.02, 0.02, 0.03), rough=0.05, emit=tint, strength=0.45 + random.random() * 0.35)
            box(f"Vetro_{side}{k}", (sx, y, 0.65), (0.02, 1.05, 2.3), pane)
            # finestre accese della città dietro: piccoli rettangoli caldi e freddi
            for _ in range(10):
                wy = y + (random.random() - 0.5) * 0.9
                wz = 0.0 + random.random() * 1.8
                col = (1.0, 0.72, 0.42) if random.random() < 0.6 else (0.55, 0.85, 1.0)
                lit = mat(f"Finestra_{side}{k}_{_}", col, emit=col, strength=5.0 + random.random() * 6.0)
                box(f"Fin_{side}{k}_{_}", (sx + (0.012 if sx > 0 else -0.012), wy, wz), (0.01, 0.06, 0.03), lit)
            box(f"Montante_{side}{k}", (sx * 0.997, y + 0.6, 0.65), (0.06, 0.06, 2.4), mullion)
        box(f"Traverso_{side}", (sx * 0.997, 0.0, 1.82), (0.06, 7.2, 0.06), mullion)

    # Plafoniere calde a soffitto e insegne neon
    for y in (-1.4, 1.2):
        box(f"Plafoniera_{y}", (0.0, y, 2.2), (1.6, 0.18, 0.03), warm)
    box("InsegnaAmbra", (-3.38, 0.6, 1.45), (0.04, 1.6, 0.07), amber)
    box("InsegnaCiano", (3.38, -0.8, 1.35), (0.04, 1.4, 0.07), cyan)
    box("InsegnaMagenta", (0.4, 4.42, 1.6), (1.8, 0.04, 0.08), magenta)
    box("InsegnaAmbraAlta", (-1.2, 4.42, 1.9), (0.9, 0.04, 0.05), amber)

    cam_data = bpy.data.cameras.new("Pano")
    cam_data.type = "PANO"
    if hasattr(cam_data, "panorama_type"):
        cam_data.panorama_type = "EQUIRECTANGULAR"
    else:
        cam_data.cycles.panorama_type = "EQUIRECTANGULAR"
    cam = bpy.data.objects.new("Pano", cam_data)
    scene.collection.objects.link(cam)
    cam.location = Vector((0.0, 0.0, 0.32))
    cam.rotation_euler = (math.radians(90), 0.0, 0.0)
    scene.camera = cam

    scene.cycles.samples = 160
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x = 2048
    scene.render.resolution_y = 1024
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(OUT_PNG)
    bpy.ops.render.render(write_still=True)
    print(f"ENV_STANZA_OK: {OUT_PNG}")


if __name__ == "__main__":
    main()
