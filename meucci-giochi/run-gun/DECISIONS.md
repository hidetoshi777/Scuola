# DECISIONS.md — Run & Gun (2D Pixel Game Model)

Locked architectural, visual, gameplay, and technical decisions for elevating `G:\Progetti_Giochi\run_gun` into the gold-standard reusable **2D Pixel Game Model** (twin to Flipper NEON 2049 / Diorama Night for 3D).

- **Deliverable:** game — playable zero-bundler WebGL2 2D pixel-art Run & Gun (`4` side-scrolling levels + `1` top-down `fuga` intermission + menu/leaderboard) **plus** an extracted reusable 2D Pixel Game Kit (`kit/` + patched `engine/` + `starter_main.js` + `MODELLO_GRAFICA_2D.md` + `pixel-2d-playbook` skill).
- **Anchor:** none (measured numerically against `LOOK.md`, `tools/pagella.mjs` baselines, and `refs/SOURCES.md`).
- **Frame:** `480×270` internal (16:9, whole-number display scaling, 1 art pixel = 1 internal pixel). Heroine height `34 px` (`12.6%` of frame height); smallest readable actor/prop `>= 14 px`. Camera: smooth horizontal/vertical follow with lookahead & `cam.kick` on side-scrolling levels; top-down scrolling street in `fuga.js`.
- **Subject:** Original Mediterranean-industrial cyber-noir Run & Gun across 5 distinct moods: **Lv1 Il Porto** (rainy night docks), **Lv2 I Tetti** (neon rain rooftops), **Intermezzo La Fuga** (top-down rainy chase), **Lv3 La Centrale** (storm blackout stealth with flares), and **Lv5 Il Porto dei Pescatori** (sunlit Ligurian pastel harbor).

---

## 1. Approved Scope & Design Choices (Prof. Rossano — A1–A5)

| ID | Decision | Locked Choice |
|---|---|---|
| **A1** | **Scope** | **Polish-only** on the existing 4 web levels (`porto`, `tetti`, `centrale`, `pescatori`), `fuga` intermission, menu, and extracting the reusable 2D Model Kit. No new mini-bosses or extra weapons during this pass. |
| **A2** | **Heroine Silhouette** | **Pale ivory / off-white jacket + cyan scarf** (`34 px` tall) — guarantees instant figure-vs-background grayscale and hue separation against both warm sodium brick (`porto`) and sunlit pastel plaster (`pescatori`). |
| **A3** | **3D-to-2D & Godot Boundary** | **Blender 3-pass (`paintBlender`)** sculpted hulls for the Web bosses (**Peschereccio**, **Trasformatore**) and hero landmarks; keep `G:\Progetti_Giochi\run_gun_godot` (`guardiano.gd`) tracked separately outside this Web Model pass. |
| **A4** | **Audio Direction** | **ElevenLabs** audio director (`tools/genera_suoni.py` + `tools/elabora_suoni.py`): add `music_day` (Pescatori), `music_boss` (boss crossfade), `amb_sea` (coastal waves), 2nd/3rd variants for `shot`, `step`, `hit_metal`, subtle `low_hp` cue, plus WebAudio dynamic ducking during gunfire/impacts. |
| **A5** | **Repo Hygiene & Global Skill** | Archive the 8 root `*_backup.js` files and obsolete `engine_0.1.0/` safely into `archive/` (never silently delete); sync & expand `MODELLO_GRAFICA_2D.md`; create the global **`pixel-2d-playbook`** skill in `C:\Users\hidet\.gemini\config\skills\pixel-2d-playbook\SKILL.md`. |

---

## 2. Hard Technical Invariants (Non-Negotiable)

1. **Patched 15-File `engine/` Fork**:
   - **NEVER overwrite `run_gun/engine/` from `G:\Progetti_Giochi\_vendor\pixelcore` 0.2.0.**
   - 15 engine files carry verified cross-platform fixes (`app/app.js`, `gfx/{batch,gl,renderer}.js`, `passes/{bloom,composite,fx,gi,gi-glsl,present,sun}.js`, `shaders/{batch,common,composite,lut}.glsl.js`):
     - Windows ANGLE D3D11 (`fxc`): `rendererOptions: { rimPlaneOnly: true }` + `noUnroll` in `engine/gfx/gl.js`.
     - Android ARM Mali (`S0032`): zero GLSL array constructors (`vec2[4](...)`), zero local/global arrays in fragment shaders, explicit `highp` on every `uniform ...[...]`.
     - Mobile WebGL2: real `4×4` FBO completeness probes (`RGBA16F`, `RG16F`, mixed MRT, `EXT_color_buffer_float`), `desynchronized: false` on mobile, mobile default `quality: 'low'`, `touch-action: none`, readable top-anchored `#err` + `webglcontextlost` handler.
     - Startup UX: `createRendererAsync` + `onProgress` yielding browser paint frames (`rAF + setTimeout(0)`) between shader compilation and bake stages.
   - Any reusable 2D Kit vendors this patched `engine/` until upstreamed.

2. **Zero-Bundler Relative ESM Architecture**:
   - Plain ES modules loaded directly by `index.html` (`<script type="module" src="main.js">`) with **zero build step** and **zero npm runtime dependencies**.
   - Clean split:
     - `main.js`: thin composition root (~200–350 lines).
     - `src/`: game-specific code (`src/palette.js`, `src/levels/*`, `src/painters/*`, `src/entities/*`).
     - `kit/`: reusable 2D Pixel Game Model modules (`fx_manager.js`, `jump_feel.js`, `feel_bridge.js`, `combat.js`, `actor_kit.js`, `palettes.js`, `lighting_presets.js`, `surfaces.js`, `ui_chrome.js`, `touch_controls.js`, `audio_director.js`, `score_loop.js`).
     - `fx/`: compact, biome-safe PixelFX forks (`<= 128×104`, `<= 1.4 s`).
   - Must remain 100% compatible with `GIOCA.bat`, `tools/serve_rungun.mjs`, `shot.mjs`, `tools/pagella.mjs`, `node-run.mjs`, and static `meucci-giochi/` GitHub Pages deploy.

3. **Palette Budget (`<= 256` Hard Cap / `<= 240` Target)**:
   - `buildPalette()` throws past 256 colors (`engine/gfx/palette.js:425`).
   - Measured baselines: `porto` = `205/256`, `pescatori` = `231/256`. Before adding hero/sky/mix ramps to `pescatori`, consolidate overlapping `TEAL`/`CYAN` ramps.
   - Enforce `paletteBudget()` in `tools/playtest.mjs` (`> 240` warn, `> 256` fail).
   - Always call `preloadPalette(env.palette)` for the active biome (never hardcode `'porto'`).

4. **Global Material Registry (`MAT_MAX = 32`)**:
   - `engine/gfx/material.js` enforces a global 32-row table across the entire page session (across all levels + `fuga` + `menu`).
   - Centralize all `{receive, gloss, transl, reflect, unlit}` combinations into `<= 16` canonical presets in `kit/surfaces.js`; assert `materialCount() <= 24` in `tools/playtest.mjs`.

5. **Render Pass Order (`P_FX -> P_LUT`)**:
   - In `engine/gfx/renderer.js`, Pass 5 (`P_FX`) draws into `hdrTex` **before** Pass 7 (`P_LUT` palette quantization); only Pass 8 (`P_UI`) is unsnapped.
   - World-space `pixelfx` effects consume `0` palette slots, **but** their rendered pixels snap to the active biome palette. Every FX must use biome-safe ramps (e.g. cyan/gold instead of violet/magenta on `pescatori`, which has no `MAG` ramp).

6. **Lighting, Layer & Mobile Performance Caps**:
   - Hard engine caps: `MAX_LIGHTS = 256`, `MAX_POINTS = 16` (`POINT_BUDGET = 12`), `MAX_AREAS = 8`, `MAX_CLS = 8` (currently 5 depth classes -> adding dedicated `z: 1.0` `sky` class is safe).
   - **`lights.penumbra` Mobile Gate**: `penumbra > 0` triples shadow raymarches (`composite.glsl.js`) and is **not** disabled automatically on `q=low` -> mandatory `penumbra: isMobile ? 0 : 0.15`.
   - `gloss: 0` on all `formFlat` surfaces; `lights.dither <= 0.02`; zero new GLSL shaders required.
   - Main loop safety: reserve `requestAnimationFrame` first + `try/catch` frame body; WebAudio always calls `src.start(t)` before `src.stop(t)`; no `backdrop-filter: blur()` over active WebGL canvas.

7. **Determinism & Phase Isolation (`rngFx`)**:
   - Gameplay RNG (`rng()`) is strictly isolated from visual-only effects (particles, critters, weather, ambient props, feather bursts), which MUST use `rngFx` or pure `hash1(tick, ...)`.
   - **Phase 0 Strangler refactor** is strictly zero-behavior-change (`pagella.mjs --confronta baseline_v0` bit-identical); gameplay and visual tuning occur in separate phases with explicit re-baselining.

---

## 3. Quality Gates & Out of Scope

- **Mandatory QA Gates (`tools/playtest.mjs` + `tools/pagella.mjs` + `design/verification.md`)**:
  - `shot.mjs --strict` (`0` console errors, `0` exceptions, `0` failed requests, `0` GL errors) across **all 3 GPU backends**: `--gpu vulkan`, `--gpu hardware` (Windows D3D11), `--gpu swiftshader --q=low`.
  - Static Mali `S0032` GLSL lint on `engine/shaders/*.js` and `engine/passes/gi-glsl.js`.
  - Deterministic `?demo=1` regression across `porto`, `tetti`, `fuga`, `centrale`, `pescatori`.
  - `rigid.mjs --noair` check confirming scrolling background layers remain rigid.
  - Mobile HUD non-overlap check at `844×390` (landscape) and `390×844` (portrait).
  - Fresh Independent Visual Critic loop (`<= 5` rounds) against `LOOK.md`.
- **Out of Scope**:
  - Adding new levels, new mini-bosses, or new player weapons beyond existing Blaster + Spread + Centrale Flares (A1).
  - Godot `guardiano.gd` / `run_gun_godot` changes in this pass (A3).
  - Bundlers (Vite/Webpack), third-party runtime frameworks, or copied external art/code.
