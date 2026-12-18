"""Genera gli effetti sonori del run & gun con ElevenLabs (sound-generation).

Uso:  python tools/genera_suoni.py <id> [<id> ...]   oppure   --tutti
Gli originali vanno in audio-src/<id>.mp3; non rigenera un file che esiste gia' (usa --forza).
La chiave e' quella del progetto trading (config_secret.get_elevenlabs_api_key).
"""
import json, sys, tomllib, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "audio-src"
SECRETS_PATH = Path(r"g:\Bot di Trading\trading_system\config\secrets.toml")


def get_elevenlabs_api_key() -> str:
    data = tomllib.loads(SECRETS_PATH.read_text(encoding="utf-8"))
    return data["api_keys"]["elevenlabs"]

# id -> (prompt, durata s, prompt_influence, loop)
SUONI = {
    "shot": ("Single futuristic laser blaster pistol shot, short bright punchy zap, sci-fi, close-mic, dry, no reverb, isolated one-shot.", 0.5, 0.6, False),
    "shot_2": ("Single futuristic laser blaster pistol shot, tight snappy high-tech energy zap with crisp transient click, sci-fi, close-mic, dry, no reverb, isolated one-shot.", 0.5, 0.6, False),
    "shot_3": ("Single futuristic laser blaster pistol shot, punchy sharp sci-fi plasma bolt pew with quick clean tail, close-mic, dry, no reverb, isolated one-shot.", 0.5, 0.6, False),
    "enemy_shot": ("Single heavy energy rifle shot, low buzzy plasma pulse, sci-fi, close-mic, dry, no reverb, isolated one-shot.", 0.5, 0.6, False),
    "explosion": ("Single explosion of a small metal drone, punchy deep boom with crackle and metal debris, close, no music, isolated one-shot.", 1.6, 0.5, False),
    "explosion_2": ("Single big fiery explosion, deep boom, rumbling tail, metal shrapnel rattling, no music, isolated one-shot.", 2.0, 0.5, False),
    "hit_metal": ("Single bullet impact on thin sheet metal, sharp bright ping with short rattle, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "hit_metal_2": ("Single bullet ricochet impact on steel armor plate, crisp metallic clink with brief ring, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "hit_metal_3": ("Single projectile strike on metal hull, tight dull clang with quick metallic buzz, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "hurt": ("Single short sci-fi energy shield hit: crunchy electric zap with a dull metallic armor thud underneath, quick decay, no voice, no vocals, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "jump": ("Single quick jump, cloth whoosh and sneaker scuff on wet concrete, close-mic, dry, isolated one-shot.", 0.5, 0.5, False),
    "land": ("Single landing of boots on wet concrete with a small splash, close-mic, dry, isolated one-shot.", 0.5, 0.5, False),
    "step": ("Single footstep, rubber boot on wet concrete puddle, soft, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "step_2": ("Single soft footstep, rubber sneaker sole stepping on damp concrete pavement, subtle crisp tap, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "step_3": ("Single quiet footstep, boot heel touching wet asphalt with tiny splash scuff, soft, close-mic, dry, isolated one-shot.", 0.5, 0.6, False),
    "low_hp": ("Single subtle soft low-health UI warning pulse, gentle muted double heartbeat blip with warm soft electronic tone, clean, non-piercing, video game HUD, close, dry, no reverb, isolated one-shot.", 0.6, 0.6, False),
    "splash": ("Single person falling into deep harbor water, heavy splash then bubbling, close, no music, isolated one-shot.", 1.5, 0.5, False),
    "win": ("A 3 second instrumental synthwave stinger, triumphant rising arpeggio and warm pad chord, starts immediately, rings out into silence.", 3.0, 0.5, False),
    "pickup_heart": ("Single soft magical heart pickup chime, warm rising two-note bell with sparkle, video game, close, dry, isolated one-shot.", 0.8, 0.6, False),
    "pickup_weapon": ("Single weapon power-up pickup, metallic gun cocking click followed by rising electronic charge, video game, close, dry, isolated one-shot.", 1.0, 0.6, False),
    "shot_spread": ("Single sci-fi plasma shotgun blast, wide punchy burst with crackling energy, close-mic, dry, no reverb, isolated one-shot.", 0.6, 0.6, False),
    "fall": ("Single long falling whoosh, wind rushing past, descending pitch, fading away into the distance, no voice, no impact, isolated one-shot.", 1.5, 0.5, False),
    "thunder": ("Single close thunder clap: sharp crack splitting the air then a deep rolling rumble fading away, heavy storm, no rain music, isolated one-shot.", 4.0, 0.5, False),
    "thunder_2": ("Single distant rolling thunder, long low rumble that grows and fades, stormy night, isolated one-shot.", 4.0, 0.5, False),
    "lamp_break": ("Single street lamp shot out: glass bulb shattering with a sharp electric pop and a short fizz of sparks, close, dry, isolated one-shot.", 1.0, 0.6, False),
    "flare": ("Single road flare being struck and ignited: scratch, whoosh of ignition, then a steady hissing sizzle that fades, close, isolated one-shot.", 1.6, 0.6, False),
    "zap": ("Single high voltage electric arc crackle, short violent buzzing snap with sizzle, close, dry, isolated one-shot.", 0.7, 0.6, False),
    "alarm": ("Single short alarm alert from a searchlight drone: two quick rising electronic warning beeps, sci-fi, close, dry, isolated one-shot.", 0.8, 0.6, False),
    "storm": ("Steady violent night thunderstorm in an industrial area: heavy rain on metal sheds and puddles, low hum of dead transformers, occasional very distant thunder rumble, continuous, even level, no music.", 22.0, 0.45, True),
    "slide": ("Single quick slide on wet concrete: sneaker skid with a short spray of water and cloth scraping, close-mic, dry, isolated one-shot.", 0.7, 0.6, False),
    "body_fall": ("Single body of an armored soldier collapsing onto wet concrete: dull heavy thud with gear and buckles rattling, no voice, close, isolated one-shot.", 0.8, 0.6, False),
    "gun_drop": ("Single metal rifle dropped on wet concrete: two quick metallic clatters, close-mic, dry, isolated one-shot.", 0.6, 0.6, False),
    "crash": ("Single car crash: metal body slamming into another car, crunch of sheet metal and breaking plastic, short skid, no voice, close, isolated one-shot.", 1.2, 0.6, False),
    "engine": ("Steady sporty car engine heard from inside the car at constant medium speed on a wet road at night, tyres hissing on puddles, heavy rain on the roof, continuous, even level, no music, no gear changes.", 22.0, 0.45, True),
    "rain_harbor": ("Steady heavy night rain on a harbor, rain on concrete and water, soft distant ship horn hum, continuous, even level, no music, no sudden events.", 22.0, 0.45, True),
    "rain_roof": ("Steady night rain on metal rooftops, dripping gutters, distant city traffic rumble far below, continuous, even level, no music, no sudden events.", 22.0, 0.45, True),
    "amb_sea": ("Steady daytime Mediterranean fishing harbor ambience: gentle coastal sea waves lapping against stone pier and wooden boats, soft sea breeze, faint distant seagulls, continuous, even level, no music, no voices, no sudden loud events.", 22.0, 0.45, True),
    "music": ("Dark driving synthwave instrumental loop, 110 bpm, pulsing analog bass arpeggio, gated drums, moody minor pads, cyberpunk night chase. Even dynamics from start to finish with no intro or outro so it can loop seamlessly. No vocals.", 22.0, 0.45, True),
    "music_day": ("Upbeat sunny Mediterranean retro-arcade instrumental loop, 118 bpm, bright sparkling synth lead with warm acoustic nylon guitar strums, bouncy chiptune-inspired bassline, crisp arcade percussion, coastal daylight adventure vibe. Even dynamics from start to finish with no intro, no outro, no fade-out so it can loop seamlessly. No vocals.", 24.0, 0.45, True),
    "music_boss": ("High-tempo 142 bpm retro-arcade boss battle instrumental loop, aggressive distorted electric guitar riffs, driving heavy synthwave bassline, pounding industrial rock drums, urgent heroic lead synth melody, intense relentless energy. Even dynamics from start to finish with no intro, no outro, no fade-out so it can loop seamlessly. No vocals.", 24.0, 0.45, True),
}


def genera(sid: str, forza: bool) -> None:
    out = SRC / f"{sid}.mp3"
    if out.exists() and not forza:
        print(f"{sid}: gia' presente")
        return
    testo, dur, infl, loop = SUONI[sid]
    body = {"text": testo, "duration_seconds": dur, "prompt_influence": infl, "model_id": "eleven_text_to_sound_v2"}
    if loop:
        body["loop"] = True
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), method="POST",
        headers={"xi-api-key": get_elevenlabs_api_key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        dati = r.read()
    out.write_bytes(dati)
    print(f"{sid}: {len(dati)} byte")


def crediti() -> int:
    req = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": get_elevenlabs_api_key()})
    d = json.load(urllib.request.urlopen(req))
    return d["character_count"]


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    forza = "--forza" in sys.argv
    ids = list(SUONI) if "--tutti" in sys.argv else args
    c0 = crediti()
    for sid in ids:
        genera(sid, forza)
    c1 = crediti()
    print(f"crediti usati: {c1 - c0} (totale del mese {c1})")
