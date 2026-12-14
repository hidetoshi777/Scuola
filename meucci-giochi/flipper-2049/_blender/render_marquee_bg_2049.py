"""Fallback Cycles GPU renderer for the 2049 cyber-noir backglass translite art (1536x360)."""

import math
import random
from pathlib import Path
import bpy
from mathutils import Vector

OUT_PATH = Path(__file__).resolve().parent / "marquee_art_banana.png"


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def setup_cycles_gpu(scene):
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
                return
        except Exception:
            continue


def make_mat(name, base_col, rough=0.45, metal=0.1, em_col=None, em_str=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*base_col, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if em_col is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*em_col, 1.0)
        bsdf.inputs["Emission Strength"].default_value = em_str
    return mat


def add_box(name, loc, scale, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    return ob


def main():
    clear_scene()
    scene = bpy.context.scene
    setup_cycles_gpu(scene)
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("MarqueeWorld")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.008, 0.011, 0.020, 1.0)
    bg.inputs["Strength"].default_value = 0.8

    dark_slate = make_mat("TowerDark", (0.018, 0.022, 0.030), rough=0.32, metal=0.45)
    wet_floor = make_mat("WetFloor", (0.012, 0.016, 0.024), rough=0.08, metal=0.25)
    em_amber = make_mat("WinAmber", (1.0, 0.56, 0.16), rough=0.2, em_col=(1.0, 0.52, 0.12), em_str=5.5)
    em_cyan = make_mat("WinCyan", (0.14, 0.84, 1.0), rough=0.2, em_col=(0.12, 0.82, 1.0), em_str=5.5)
    em_mag = make_mat("WinMag", (1.0, 0.22, 0.62), rough=0.2, em_col=(1.0, 0.22, 0.62), em_str=4.2)

    add_box("Floor", (0.0, 12.0, -3.2), (38.0, 30.0, 0.2), wet_floor)

    rng = random.Random(2049)
    # Stepped brutalist megalopolis left (amber) & right (cyan/magenta), clear dark center sky
    for i in range(36):
        side = -1 if i < 18 else 1
        x = side * rng.uniform(3.4, 14.5)
        y = rng.uniform(5.0, 19.0)
        w = rng.uniform(1.1, 2.8)
        d = rng.uniform(1.1, 2.8)
        h = rng.uniform(4.2, 11.5)
        add_box(f"Tower_{i}", (x, y, -3.1 + h * 0.5), (w, d, h), dark_slate)
        # Stepped crown
        if rng.random() > 0.35:
            add_box(f"Crown_{i}", (x, y, -3.1 + h + 0.55), (w * 0.62, d * 0.62, 1.1), dark_slate)
        # Vertical neon accent or window grid on camera-facing side
        win_mat = em_amber if side < 0 else (em_mag if i % 5 == 0 else em_cyan)
        if rng.random() > 0.25:
            strip_x = x + rng.uniform(-w * 0.3, w * 0.3)
            add_box(f"Strip_{i}", (strip_x, y - d * 0.51, -3.1 + h * 0.55), (0.08, 0.05, h * 0.72), win_mat)
        for row in range(rng.randint(2, 6)):
            wz = -2.2 + row * rng.uniform(0.7, 1.2)
            if wz < -3.1 + h - 0.5:
                add_box(f"Win_{i}_{row}", (x + rng.uniform(-w * 0.25, w * 0.25), y - d * 0.51, wz), (w * 0.48, 0.05, 0.10), win_mat)

    # Distant low skyline silhouettes in center (keeping upper/mid center dark for typography)
    for k in range(10):
        x = -2.8 + k * 0.62
        y = rng.uniform(17.0, 22.0)
        h = rng.uniform(1.8, 3.3)
        add_box(f"Dist_{k}", (x, y, -3.1 + h * 0.5), (0.55, 0.9, h), dark_slate)

    # Side haze lights
    def add_area(name, loc, tgt, energy, sz, col):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = sz
        ld.color = col
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - lo.location).to_track_quat("-Z", "Y").to_euler()

    add_area("GlowAmber", (-8.5, 9.0, 2.5), (-3.0, 10.0, 0.0), 1400.0, 5.0, (1.0, 0.52, 0.14))
    add_area("GlowCyan", (8.5, 9.0, 2.5), (3.0, 10.0, 0.0), 1400.0, 5.0, (0.12, 0.80, 1.0))

    cam_data = bpy.data.cameras.new("MarqueeCam")
    cam_data.lens = 24.0
    cam_obj = bpy.data.objects.new("MarqueeCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector((0.0, -3.5, 0.4))
    cam_obj.rotation_euler = (Vector((0.0, 10.0, 0.4)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj

    scene.cycles.samples = 64
    scene.render.resolution_x = 1536
    scene.render.resolution_y = 360
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(OUT_PATH)
    bpy.ops.render.render(write_still=True)
    print(f"OK cycles-marquee saved: {OUT_PATH}")


if __name__ == "__main__":
    main()
