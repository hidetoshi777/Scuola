# CREDITS.md — Run & Gun (2D Pixel Game Model)

Provenance, licenses, engines, vendor libraries, tooling, and creative references for `G:\Progetti_Giochi\run_gun`.

**Originality & IP Statement:** All gameplay code, levels, characters, pixel architecture, palettes, boss designs, Blender generator scripts, UI chrome, and audio cues in Run & Gun are **100% original** (or generated/licensed for public deployment on Giochi Meucci). Zero third-party copyrighted sprites, code, music, or IP are copied.

---

## 1. Core Engine & Vendored Open-Source Libraries

| Library / Tool | Author / Source | License | Role in Run & Gun |
|---|---|---|---|
| **pixelcore** `0.2.0` *(+ 15 local WebGL2 D3D11/Mali/mobile patches in `engine/`)* | `github.com/xikhar/pixelcore` (`G:\Progetti_Giochi\_vendor\pixelcore`) | MIT | Zero-dependency WebGL2 deferred-lighting 2D pixel engine (G-buffer, GI, bloom, palette LUT, fixed 60 Hz app/input/audio/anim loop) |
| **pixelfx** *(compact game-ready forks in `fx/` + `vendor/pixelfx/`)* | `G:\Progetti_Giochi\_vendor\pixelfx` | MIT | Procedural pixel-art VFX architecture (adapted into `<= 128×104` biome-safe forks with 2D rect merging & buffer pooling in `kit/fx_manager.js`) |
| **sprite-stacking** | Daniel WH (`github.com/danielwh2/sprite-stacking`, `G:\Progetti_Giochi\_vendor\sprite-stacking`) | MIT | Pre-sliced 16–32 angle top-down vehicle/drone/barricade turntables baked via `tools/stack/veicoli.py` into `assets/stack_data.js` |
| **2d-platformer-jump-lab** *(design/parameter reference)* | `kumi0708` (`github.com/kumi0708/2d-platformer-jump-lab`, `G:\Progetti_Giochi\_vendor\2d-platformer-jump-lab`) | MIT | Calibration reference for 60 Hz Celeste jump-feel parameters (`kit/jump_feel.js`) |

---

## 2. 3D-to-2D Asset Tooling & Audio Generation

| Pipeline | Tooling | Ownership / License | Output |
|---|---|---|---|
| **Blender 3-Pass Pixel Assets** | Blender 5.2+ headless Python (`tools/blender/cisterna.py`, `peschereccio.py`, `trasformatore.py`) | Original scripts & geometry | 4× ortho `normal + material_id + depth` quantized into `assets/*_blender.js`, dynamically lit via `kit/surfaces.js` (`paintBlenderAsset`) |
| **Sound Effects, Ambience & Music** | ElevenLabs Sound Effects (`eleven_text_to_sound_v2`) via `tools/genera_suoni.py` + `ffmpeg` normalization via `tools/elabora_suoni.py` | User-generated commercial-cleared audio | `audio/amb/*.mp3` (`music`, `music_day`, `music_boss`, `win`, `rain_harbor`, `rain_roof`, `storm`, `engine`, `amb_sea`) and `audio/sfx/*.mp3` + `audio/manifest.json` |
| **Menu UI Synth Feedback** | Built-in `pixelcore` WebAudio procedural recipes (`ui_move`, `ui_select`, `ui_back`) | MIT (`engine/audio/synth.js`) | Dedicated `ui` bus menu navigation & confirmation cues |

---

## 3. Creative & Technical Benchmarks Studied (Techniques Only — Never Copied)

Detailed breakdown in [`refs/SOURCES.md`](refs/SOURCES.md):

- **Crab Dash** (`https://freemy.ai/en/works/crab-dash/` · `https://github.com/itsdannyt/crab-dash`) — deterministic 60 Hz level/physics verification pattern, zero-build browser ergonomics.
- **CodeQuest** (`https://freemy.ai/en/works/codequest-survival/` · `https://github.com/Stark-52/codequest`) — unified micro-combat hit triplet (body flash + knockback + spark burst + trauma) and `explore -> boss` music switch.
- **Hearthlight** (`https://freemy.ai/en/works/hearthlight/` · `https://github.com/Hearthlight/hearthlight.github.io`) — zero-bundler plain ES module architecture and phone-first controller ergonomics.
- **Dead Cells** (Motion Twin — Thomas Vasseur & Gwenaël Massé Game Developer Deep Dives) — 3D-to-2D normal-mapped pixel rendering, hand-authored environment normals, high-saturation foreground silhouette discipline, and hitstop.
- **Celeste** (Maddy Thorson — *Celeste & Forgiveness* / *TowerFall and Celeste Physics*) — platformer forgiveness stack (coyote, buffer, apex hang, corner/ledge correction, asymmetric gravity, 1 px step collision).
- **Huntdown** (Easy Trigger — Tommy Gustafsson & Andreas Rehnberg) — strict nocturnal palette discipline, localized neon/explosion lighting, heavy weapon recoil, and dynamic audio ducking.

---

## 4. Internal Model Lineage

- **Flipper NEON 2049** (`G:\Scuola\meucci-giochi\MODELLO_GRAFICA_3D.md`, `design/LOOK.md`, `design/verification.md`) — numeric `LOOK.md`, automated self-tests/physics gates, anti-stutter contract, ElevenLabs SFX workflow.
- **Diorama Night Acireale** (`threejs-diorama-playbook`, `threejs-blender-quality-loop`, `acireale-diorama/LOOK.md`) — Fresh Independent Visual Critic loop (`<= 5` rounds), mobile viewport/HUD overlap verification, and reusable global skill packaging (`pixel-2d-playbook`).
