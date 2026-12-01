"""Genera gli effetti sonori reali MP3 di NEON 2049 tramite ElevenLabs Sound Generation API."""
import json
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, r"G:\Bot di Trading")
from trading_system.config.config_secret import get_elevenlabs_api_key  # type: ignore

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "sfx"

SFX_SPECS: list[tuple[str, float, str]] = [
    (
        "flipper.mp3",
        0.5,
        "Crisp heavy pinball machine solenoid coil clack and solid mechanical paddle thud, dry close foley, punchy transient",
    ),
    (
        "bumper.mp3",
        0.6,
        "Arcade pinball jet bumper electromagnetic pop thump with bright futuristic sci-fi neon pulse resonance, tight impact",
    ),
    (
        "slingshot.mp3",
        0.5,
        "Pinball rubber slingshot snap kick with crisp electro-mechanical solenoid click, dry arcade foley",
    ),
    (
        "plunger.mp3",
        0.8,
        "Pinball steel spring plunger release snap followed by chrome ball rolling fast up a metal chute, crisp foley",
    ),
    (
        "droptarget.mp3",
        0.6,
        "Pinball acrylic drop target knocked down with crisp mechanical latch clack and short cybernetic baseline tone",
    ),
    (
        "ramp.mp3",
        1.2,
        "Chrome steel pinball racing along curved metal wireform rails with warm futuristic analog synth shimmer rise",
    ),
    (
        "scoop.mp3",
        0.9,
        "Futuristic pinball scoop magnetic catch and heavy pneumatic solenoid eject clunk, crisp mechanical sci-fi foley",
    ),
    (
        "horn2049.mp3",
        2.2,
        "Deep cinematic neo-noir dystopian analog brass synth swell impact, dark futuristic low bass horn resonance",
    ),
]


def generate_one(api_key: str, filename: str, duration: float, prompt: str) -> None:
    out_path = OUT_DIR / filename
    payload = json.dumps(
        {
            "text": prompt,
            "duration_seconds": duration,
            "prompt_influence": 0.45,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/sound-generation",
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        audio_bytes = resp.read()
    out_path.write_bytes(audio_bytes)
    print(f"OK {filename}: {len(audio_bytes)} bytes")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    api_key = get_elevenlabs_api_key()
    if not api_key:
        raise RuntimeError("Chiave ElevenLabs non trovata")
    for fname, dur, prompt in SFX_SPECS:
        generate_one(api_key, fname, dur, prompt)


if __name__ == "__main__":
    main()
