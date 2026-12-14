"""Prepara texture PBR 512x512 pre-tintate da librerie locali CC0 Poly Haven.

Evita ShaderNodeMix su Base Color in Blender (scartato dall'exporter glTF) e
genera PNG pronti per make_pbr_mat() in costruisci_hardware_2049.py.
"""

from pathlib import Path
import numpy as np
from PIL import Image

TEX_SRC = Path(r"G:\Progetti_Blender\Meucci_Slug\tex")
OUT_DIR = Path(__file__).resolve().parent / "tex_pbr"
SIZE = (512, 512)


def _load_rgb(name: str) -> np.ndarray:
    img = Image.open(TEX_SRC / name).convert("RGB").resize(SIZE, Image.Resampling.LANCZOS)
    return np.asarray(img, dtype=np.float32) / 255.0


def _load_l(name: str) -> np.ndarray:
    img = Image.open(TEX_SRC / name).convert("L").resize(SIZE, Image.Resampling.LANCZOS)
    return np.asarray(img, dtype=np.float32) / 255.0


def _save_rgb(arr: np.ndarray, path: Path) -> None:
    u8 = np.clip(arr * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(u8, mode="RGB").save(path, "PNG")


def _save_l(arr: np.ndarray, path: Path) -> None:
    u8 = np.clip(arr * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(u8, mode="L").save(path, "PNG")


def build_slate() -> None:
    diff = _load_rgb("concrete_wall_008_diff.jpg")
    rough = _load_l("concrete_wall_008_rough.jpg")
    nor = _load_rgb("concrete_wall_008_nor.jpg")

    lum = 0.299 * diff[..., 0] + 0.587 * diff[..., 1] + 0.114 * diff[..., 2]
    # Normalizza variazione attorno a 1.0 e tinta verso ardesia ossidiana (RGB ~18..42)
    detail = lum / (float(np.mean(lum)) + 1e-5)
    base = np.array([26.0 / 255.0, 30.0 / 255.0, 36.0 / 255.0], dtype=np.float32)
    albedo = np.clip(base * np.clip(detail[..., None], 0.65, 1.45), 14.0 / 255.0, 52.0 / 255.0)
    r_out = np.clip(0.38 + (rough - float(np.min(rough))) / (float(np.ptp(rough)) + 1e-5) * 0.30, 0.38, 0.68)

    _save_rgb(albedo, OUT_DIR / "slate_albedo.png")
    _save_l(r_out, OUT_DIR / "slate_rough.png")
    _save_rgb(nor, OUT_DIR / "slate_nor.png")


def build_gunmetal() -> None:
    diff = _load_rgb("metal_plate_diff.jpg")
    rough = _load_l("metal_plate_rough.jpg")
    nor = _load_rgb("metal_plate_nor.jpg")

    lum = 0.299 * diff[..., 0] + 0.587 * diff[..., 1] + 0.114 * diff[..., 2]
    detail = lum / (float(np.mean(lum)) + 1e-5)
    base = np.array([46.0 / 255.0, 51.0 / 255.0, 58.0 / 255.0], dtype=np.float32)
    albedo = np.clip(base * np.clip(detail[..., None], 0.72, 1.32), 28.0 / 255.0, 74.0 / 255.0)
    r_out = np.clip(0.22 + (rough - float(np.min(rough))) / (float(np.ptp(rough)) + 1e-5) * 0.20, 0.22, 0.42)

    _save_rgb(albedo, OUT_DIR / "gunmetal_albedo.png")
    _save_l(r_out, OUT_DIR / "gunmetal_rough.png")
    _save_rgb(nor, OUT_DIR / "gunmetal_nor.png")


def build_brass() -> None:
    diff = _load_rgb("metal_plate_diff.jpg")
    rough = _load_l("metal_plate_rough.jpg")
    nor = _load_rgb("metal_plate_nor.jpg")

    lum = 0.299 * diff[..., 0] + 0.587 * diff[..., 1] + 0.114 * diff[..., 2]
    detail = np.clip(lum / (float(np.mean(lum)) + 1e-5), 0.72, 1.28)
    base = np.array([182.0 / 255.0, 132.0 / 255.0, 60.0 / 255.0], dtype=np.float32)
    # Leggera patina più scura nei punti ruvidi
    patina = 1.0 - 0.18 * np.clip((rough - float(np.mean(rough))) * 2.0, -0.4, 0.6)
    albedo = np.clip(base * detail[..., None] * patina[..., None], 0.12, 0.88)
    r_out = np.clip(0.18 + (rough - float(np.min(rough))) / (float(np.ptp(rough)) + 1e-5) * 0.20, 0.18, 0.38)

    _save_rgb(albedo, OUT_DIR / "brass_albedo.png")
    _save_l(r_out, OUT_DIR / "brass_rough.png")
    _save_rgb(nor, OUT_DIR / "brass_nor.png")


def build_wood() -> None:
    diff = _load_rgb("wood_table_001_diff.jpg")
    rough = _load_l("wood_table_001_rough.jpg")
    nor = _load_rgb("wood_table_001_nor.jpg")

    lum = 0.299 * diff[..., 0] + 0.587 * diff[..., 1] + 0.114 * diff[..., 2]
    detail = np.clip(lum / (float(np.mean(lum)) + 1e-5), 0.68, 1.32)
    base = np.array([110.0 / 255.0, 62.0 / 255.0, 30.0 / 255.0], dtype=np.float32)
    albedo = np.clip(base * detail[..., None], 0.10, 0.65)
    r_out = np.clip(0.34 + (rough - float(np.min(rough))) / (float(np.ptp(rough)) + 1e-5) * 0.22, 0.34, 0.56)

    _save_rgb(albedo, OUT_DIR / "wood_albedo.png")
    _save_l(r_out, OUT_DIR / "wood_rough.png")
    _save_rgb(nor, OUT_DIR / "wood_nor.png")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    build_slate()
    build_gunmetal()
    build_brass()
    build_wood()
    print(f"PBR 512x512 salvati in {OUT_DIR}")


if __name__ == "__main__":
    main()
