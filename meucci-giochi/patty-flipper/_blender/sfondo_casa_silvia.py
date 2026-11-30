"""Render serale del salotto di Casa Silvia (1920x1080) e mini-HDRI serale (512x256) in sola lettura.

Uso:
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/sfondo_casa_silvia.py
"""

from __future__ import annotations

import math
from pathlib import Path
import bpy
from mathutils import Vector

BLEND_PATH = Path(r"G:\Progetti_Blender\Casa_Sorella\03_Blender_Project\casa_silvia_completa.blend")
QUI = Path(__file__).resolve().parent
ASSETS = QUI.parent / "assets"
PREVIEW_PNG = QUI / "anteprima_sfondo.png"
ENV_PNG_TMP = QUI / "casa_silvia_env_tmp.png"


def setup_cycles_gpu(scene: bpy.types.Scene) -> None:
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for compute_type in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = compute_type
            prefs.get_devices()
            gpu_devs = [d for d in prefs.devices if d.type != "CPU"]
            if gpu_devs:
                for d in prefs.devices:
                    d.use = d.type != "CPU"
                scene.cycles.device = "GPU"
                scene.cycles.use_denoising = True
                print(f"[Cycles] GPU attiva ({compute_type}): {[d.name for d in gpu_devs]}")
                return
        except Exception:
            continue
    raise RuntimeError("Nessuna GPU Cycles OptiX/CUDA disponibile: interrompo per regola GPU obbligatoria.")


def add_point_light(
    scene: bpy.types.Scene,
    name: str,
    loc: tuple[float, float, float],
    energy: float,
    color: tuple[float, float, float],
    radius: float = 0.25,
) -> bpy.types.Object:
    ldata = bpy.data.lights.new(name=f"{name}_Data", type="POINT")
    ldata.energy = energy
    ldata.color = color
    ldata.shadow_soft_size = radius
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    scene.collection.objects.link(lobj)
    lobj.location = Vector(loc)
    return lobj


def setup_evening_lighting(scene: bpy.types.Scene) -> None:
    # Mondo notturno profondo blu-notte
    world = scene.world
    if world is not None:
        nt = world.node_tree
        if nt is not None:
            out = next((n for n in nt.nodes if n.type == "OUTPUT_WORLD"), None)
            bg = next((n for n in nt.nodes if n.type == "BACKGROUND"), None)
            if bg is None:
                bg = nt.nodes.new("ShaderNodeBackground")
            for link in list(nt.links):
                if link.to_node == bg:
                    nt.links.remove(link)
            bg.inputs["Color"].default_value = (0.014, 0.024, 0.058, 1.0)
            bg.inputs["Strength"].default_value = 0.45
            if out is not None:
                nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Sole trasformato in leggera luce lunare esterna
    for obj in bpy.data.objects:
        if obj.type != "LIGHT":
            continue
        lname = obj.name.lower()
        if obj.data.type == "SUN" or "sole" in lname:
            obj.data.energy = 0.04
            obj.data.color = (0.38, 0.56, 1.0)
        elif "cucina" in lname:
            obj.data.energy = 16.0
            obj.data.color = (1.0, 0.72, 0.40)
        elif "salotto" in lname:
            obj.data.energy = 7.0
            obj.data.color = (1.0, 0.68, 0.36)
        elif "disimpegno" in lname:
            obj.data.energy = 4.0
            obj.data.color = (1.0, 0.70, 0.42)
        else:
            obj.data.energy = min(float(obj.data.energy), 4.0)

    # Posizione reale del paralume della piantana ad arco
    lamp_shade = bpy.data.objects.get("Piantana_paralume_lampada")
    if lamp_shade is not None:
        pts = [lamp_shade.matrix_world @ Vector(c) for c in lamp_shade.bound_box]
        lamp_center = sum(pts, Vector()) / 8.0
        lamp_pos = (float(lamp_center.x), float(lamp_center.y), float(lamp_center.z - 0.08))
    else:
        lamp_pos = (2.90, 2.36, 1.62)

    add_point_light(scene, "Lampada_Piantana_Calda", lamp_pos, energy=68.0, color=(1.0, 0.66, 0.32), radius=0.28)
    # Riempimento morbido su zona cucina/penisola (sinistra in camera)
    add_point_light(scene, "Luce_Cucina_Calda", (6.1, 2.5, 2.25), energy=26.0, color=(1.0, 0.72, 0.42), radius=0.80)
    # Accento soffuso lungo la scala sospesa (destra in camera)
    add_point_light(scene, "Luce_Scala_Calda", (1.85, 2.05, 2.45), energy=22.0, color=(0.82, 0.84, 1.0), radius=0.65)
    # Riverbero caldo/fucsia del flipper sul parquet al centro in basso
    add_point_light(scene, "Riverbero_Flipper_Parquet", (1.65, 3.85, 0.35), energy=14.0, color=(1.0, 0.42, 0.78), radius=0.60)

    # Sposta leggermente in memoria l'abete decorativo sul lato destro verso la scala per non coprire il divano/vetrata dietro la testata
    for name in ("Albero_natale_base", "Albero_natale_chioma", "Albero_natale_lucine_lampada", "Albero_natale_tronco"):
        obj = bpy.data.objects.get(name)
        if obj is not None:
            obj.hide_render = True


def main() -> None:
    import sys
    env_only = "--env-only" in sys.argv

    bpy.ops.wm.open_mainfile(filepath=str(BLEND_PATH))
    scene = bpy.context.scene
    scene.frame_set(1)

    setup_cycles_gpu(scene)
    if scene.cycles.device != "GPU":
        raise RuntimeError(f"Device Cycles atteso GPU, trovato: {scene.cycles.device}")

    setup_evening_lighting(scene)

    # Color management serale e intimo (evita pareti bianche bruciate dietro ai neon)
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -0.85

    if not env_only:
        # Camera principale 16:9 che lascia la fascia bassa al parquet e inquadra salotto, divano blu, lampada, vetrata e scala
        cam_data = bpy.data.cameras.new(name="Cam_Flipper_Backdrop_Data")
        cam_data.lens = 19.0
        cam_data.clip_start = 0.05
        cam_data.clip_end = 250.0
        cam_data.dof.use_dof = True
        cam_data.dof.focus_distance = 1.6
        cam_data.dof.aperture_fstop = 2.2

        cam_obj = bpy.data.objects.new(name="Cam_Flipper_Backdrop", object_data=cam_data)
        scene.collection.objects.link(cam_obj)
        pos_v = Vector((1.20, 5.42, 1.98))
        tgt_v = Vector((2.46, 0.88, 1.16))
        cam_obj.location = pos_v
        cam_obj.rotation_euler = (tgt_v - pos_v).to_track_quat("-Z", "Y").to_euler()
        scene.camera = cam_obj

        scene.cycles.samples = 72
        scene.render.resolution_x = 1920
        scene.render.resolution_y = 1080
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = str(PREVIEW_PNG)
        bpy.ops.render.render(write_still=True)
        print("SAVED_PREVIEW:", PREVIEW_PNG, PREVIEW_PNG.stat().st_size)

    # Mini-HDRI equirettangolare serale coerente (512x256)
    pano_data = bpy.data.cameras.new(name="Cam_Env_Serale_Data")
    pano_data.type = "PANO"
    if hasattr(pano_data, "panorama_type"):
        pano_data.panorama_type = "EQUIRECTANGULAR"
    if hasattr(pano_data, "cycles") and hasattr(pano_data.cycles, "panorama_type"):
        pano_data.cycles.panorama_type = "EQUIRECTANGULAR"
    pano_obj = bpy.data.objects.new(name="Cam_Env_Serale", object_data=pano_data)
    scene.collection.objects.link(pano_obj)
    pano_obj.location = Vector((3.85, 3.65, 1.45))
    pano_obj.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    scene.camera = pano_obj

    scene.cycles.samples = 32
    scene.render.resolution_x = 512
    scene.render.resolution_y = 256
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(ENV_PNG_TMP)
    bpy.ops.render.render(write_still=True)
    print("SAVED_ENV_TMP:", ENV_PNG_TMP, ENV_PNG_TMP.stat().st_size)


if __name__ == "__main__":
    main()
