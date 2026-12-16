"""Ripulisce gli originali di audio-src/ e scrive audio/ + audio/manifest.json.

sfx: taglio del silenzio iniziale, mono, picco -3 dBFS, 96k; il gain del manifest porta ogni suono al bersaglio
della sua classe (LUFS-M massimo, references/sound.md par. 7). Letti (ambienza, musica): generati gia' in loop,
quindi solo un guadagno costante (niente loudnorm, che rompe la cucitura) verso il bersaglio LUFS-I.
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "audio-src", ROOT / "audio"
FF = ["ffmpeg", "-hide_banner", "-nostats", "-y"]

# id sfx -> (file sorgenti, bersaglio LUFS-M, opzioni manifest)
SFX = {
    "shot": (["shot"], -22, {"pitchVar": 0.06, "max": 4, "rate": 14, "burst": 4}),
    "enemy_shot": (["enemy_shot"], -23, {"pitchVar": 0.08, "max": 4}),
    "explosion": (["explosion", "explosion_2"], -17, {"pitchVar": 0.08, "max": 3}),
    "hit_metal": (["hit_metal"], -22, {"pitchVar": 0.12, "max": 4, "rate": 16}),
    "hurt": (["hurt"], -18, {"pitchVar": 0.04}),
    "jump": (["jump"], -28, {"pitchVar": 0.08}),
    "land": (["land"], -27, {"pitchVar": 0.08}),
    "step": (["step"], -31, {"pitchVar": 0.12, "max": 2, "rate": 8}),
    "splash": (["splash"], -19, {}),
    "pickup_heart": (["pickup_heart"], -24, {}),
    "pickup_weapon": (["pickup_weapon"], -22, {}),
    "shot_spread": (["shot_spread"], -22, {"pitchVar": 0.05, "max": 3, "rate": 8}),
    "fall": (["fall"], -22, {}),
    "thunder": (["thunder", "thunder_2"], -16, {"pitchVar": 0.05, "max": 2}),
    "lamp_break": (["lamp_break"], -20, {"pitchVar": 0.08, "max": 3}),
    "flare": (["flare"], -22, {"max": 3}),
    "zap": (["zap"], -24, {"pitchVar": 0.12, "max": 3, "rate": 6}),
    "alarm": (["alarm"], -21, {"max": 2}),
    "slide": (["slide"], -24, {"pitchVar": 0.08, "max": 2}),
    "body_fall": (["body_fall"], -23, {"pitchVar": 0.1, "max": 3}),
    "gun_drop": (["gun_drop"], -26, {"pitchVar": 0.12, "max": 3}),
    "crash": (["crash"], -18, {"pitchVar": 0.06, "max": 2}),
}
BEDS = {  # id -> (sezione, bersaglio LUFS-I)
    "rain_harbor": ("ambience", -28), "rain_roof": ("ambience", -28), "storm": ("ambience", -27), "engine": ("ambience", -26), "music": ("music", -22),
}
STINGERS = {"win": -19}


def run(args):
    return subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace").stderr


def max_volume(path):
    return float(re.search(r"max_volume: (-?[\d.]+) dB", run(FF + ["-i", str(path), "-af", "volumedetect", "-f", "null", "-"])).group(1))


def lufs_m_max(path):
    vals = [float(v) for v in re.findall(r"M: *(-?[\d.]+)", run(FF + ["-i", str(path), "-af", "ebur128", "-f", "null", "-"]))]
    return max(vals) if vals else -70.0


def lufs_i(path):
    m = re.findall(r"I: *(-?[\d.]+) LUFS", run(FF + ["-i", str(path), "-af", "ebur128", "-f", "null", "-"]))
    return float(m[-1])


def durata(path):
    return float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", str(path)])).expand(r"\3")) + 0  # < 1 min


def sfx(nome_src, dest):
    src = SRC / f"{nome_src}.mp3"
    tmp = OUT / "_tmp.wav"
    run(FF + ["-i", str(src), "-af", "silenceremove=start_periods=1:start_threshold=-50dB", "-ac", "1", "-ar", "44100", str(tmp)])
    vol = -3 - max_volume(tmp)
    run(FF + ["-i", str(tmp), "-af", f"volume={vol:.2f}dB", "-c:a", "libmp3lame", "-b:a", "96k", str(dest)])
    tmp.unlink()


man = {"meta": {"sfxPeakDb": -3}, "music": {}, "ambience": {}, "sfx": {}, "sets": {"core": list(SFX)},
       "scenes": {"porto": {"music": "music", "ambience": "rain_harbor"}, "tetti": {"music": "music", "ambience": "rain_roof"}, "centrale": {"music": "music", "ambience": "storm"}, "fuga": {"music": "music", "ambience": "engine"}}}
rep = []
for sid, (srcs, target, extra) in SFX.items():
    files, misure = [], []
    for k, s in enumerate(srcs):
        rel = f"sfx/{sid}_{k + 1}.mp3"
        sfx(s, OUT / rel)
        files.append(rel)
        misure.append(lufs_m_max(OUT / rel))
    m = sum(misure) / len(misure)
    gain = min(1.25, 10 ** ((target - m) / 20))
    man["sfx"][sid] = {"files": files, "gain": round(gain, 3), **extra}
    rep.append(f"{sid:12s} M {m:6.1f} -> gain {gain:.3f}")
for sid, (sez, target) in BEDS.items():
    src, rel = SRC / f"{sid}.mp3", f"amb/{sid}.mp3"
    vol = target - lufs_i(src)
    run(FF + ["-i", str(src), "-af", f"volume={vol:.2f}dB,alimiter=limit=0.89", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k", str(OUT / rel)])
    d = float(re.search(r"Duration: \d+:\d+:([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", str(OUT / rel)])).group(1))
    man[sez][sid] = {"file": rel, "duration": round(d, 2), "loop": True, "loopXfade": 0.3, "gain": 1}
    rep.append(f"{sid:12s} I {target - vol:6.1f} -> {vol:+.1f} dB, {d:.1f} s")
for sid, target in STINGERS.items():
    src, rel = SRC / f"{sid}.mp3", f"amb/{sid}.mp3"
    vol = target - lufs_i(src)
    run(FF + ["-i", str(src), "-af", f"volume={vol:.2f}dB,alimiter=limit=0.89", "-c:a", "libmp3lame", "-b:a", "128k", str(OUT / rel)])
    d = float(re.search(r"Duration: \d+:\d+:([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", str(OUT / rel)])).group(1))
    man["music"][sid] = {"file": rel, "duration": round(d, 2), "loop": False, "gain": 1}
    rep.append(f"{sid:12s} stinger {vol:+.1f} dB")
(OUT / "manifest.json").write_text(json.dumps(man, indent=1), encoding="utf-8")
print("\n".join(rep))
