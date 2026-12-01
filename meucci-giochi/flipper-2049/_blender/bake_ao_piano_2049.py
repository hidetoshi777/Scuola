"""Cuoce in Blender 5.2 (Cycles GPU OptiX) la mappa di Ambient Occlusion di contatto (1024x2048)
di tutto l'hardware statico e dei bumper direttamente sul piano di gioco 0.56 x 1.12 m.

Uso:
    "C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe" -b -P _blender/bake_ao_piano_2049.py
"""

from __future__ import annotations

import json
from pathlib import Path
import bmesh
import bpy

QUI = Path(__file__).resolve().parent
ROOT = QUI.parent
ASSETS = ROOT / "assets"
LAYOUT = json.loads((ROOT / "src" / "layout.json").read_text(encoding="utf-8"))
HW_BLEND = QUI / "hardware_2049.blend"
OUT_AO = QUI / "playfield_ao_bake.png"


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
                print(f"[Cycles Bake] GPU attiva ({ct}): {[d.name for d in devs]}")
                return
        except Exception:
            continue
    raise RuntimeError("Nessuna GPU Cycles OptiX/CUDA disponibile.")


def main() -> None:
    if not HW_BLEND.exists():
        raise FileNotFoundError(f"File blend non trovato: {HW_BLEND}")
    bpy.ops.wm.open_mainfile(filepath=str(HW_BLEND))

    scene = bpy.context.scene
    setup_cycles_gpu(scene)

    # Posiziona i 3 bumper nelle loro coordinate reali per includere anche la loro ombra di contatto
    b_map = {
        "Toy_Bumper_Amber": LAYOUT["bumpers"][0],
        "Toy_Bumper_Cyan": LAYOUT["bumpers"][1],
        "Toy_Bumper_Magenta": LAYOUT["bumpers"][2],
    }
    for obj in bpy.data.objects:
        if obj.name in b_map:
            b = b_map[obj.name]
            obj.location = (b["x"], -b["z"], 0.0)
            obj.hide_render = False
        elif obj.name.startswith("Toy_"):
            # Gli elementi mobili (flipper, plunger, drop target) non devono lasciare ombre fisse
            obj.hide_render = True
        elif obj.name.startswith("Cab_Subfloor"):
            # Nasconde il sottopiano per non auto-occludere il piano a Z=0
            obj.hide_render = True

    # Crea il piano di bake 0.56 x 1.12 m a Z = 0.0006 m con UV esatte
    tw = LAYOUT["table"]["width"]
    tl = LAYOUT["table"]["length"]
    hw, hl = tw * 0.5, tl * 0.5

    mesh = bpy.data.meshes.new("BakePlayfield_Mesh")
    bm = bmesh.new()
    v_bl = bm.verts.new((-hw, -hl, 0.0006))
    v_br = bm.verts.new((hw, -hl, 0.0006))
    v_tr = bm.verts.new((hw, hl, 0.0006))
    v_tl = bm.verts.new((-hw, hl, 0.0006))
    face = bm.faces.new([v_bl, v_br, v_tr, v_tl])
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    bm.to_mesh(mesh)
    bm.free()

    pf_obj = bpy.data.objects.new("BakePlayfield", mesh)
    scene.collection.objects.link(pf_obj)

    # Materiale con nodo Ambient Occlusion locale (distance = 0.075 m) cotto via EMIT
    mat = bpy.data.materials.new("BakeAOMat")
    mat.use_nodes = True
    nt = mat.node_tree
    assert nt is not None
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    ao_node = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao_node.samples = 4
    ao_node.inputs["Distance"].default_value = 0.082
    nt.links.new(ao_node.outputs["AO"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])

    bake_img = bpy.data.images.new("PlayfieldAOBake", width=512, height=1024, alpha=False)
    bake_img.colorspace_settings.name = "Non-Color"
    tex_node = nt.nodes.new("ShaderNodeTexImage")
    tex_node.image = bake_img
    for n in nt.nodes:
        n.select = False
    tex_node.select = True
    nt.nodes.active = tex_node

    pf_obj.data.materials.append(mat)

    bpy.ops.object.select_all(action="DESELECT")
    pf_obj.select_set(True)
    bpy.context.view_layer.objects.active = pf_obj

    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.bake.margin = 4
    bpy.ops.object.bake(type="EMIT")

    bake_img.filepath_raw = str(OUT_AO)
    bake_img.file_format = "PNG"
    bake_img.save()
    print(f"AO_BAKE_SAVED: {OUT_AO} ({OUT_AO.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
