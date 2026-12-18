# LOOK.md — Run & Gun (Visual, Animation & Game-Feel Targets)

Measurable visual, lighting, animation, and feel targets for `G:\Progetti_Giochi\run_gun`, modeled on the 3D benchmark contracts (`flipper-2049/design/LOOK.md` and `acireale-diorama/LOOK.md`). Every visual round and independent critic review is judged numerically against this file.

---

## 1. Frame, Scale & Silhouette Hierarchy

- **Internal Resolution**: `480×270` (16:9), integer-scaled (`image-rendering: pixelated`), `1 art pixel = 1 internal pixel`.
- **Silhouette Floor**: Heroine `34 px` tall (`12.6%` of height); every enemy, pickup, and named prop `>= 14 px` and instantly recognizable as a solid black silhouette at `1×`.
- **Heroine Contrast Spec (Locked Choice A2)**:
  - **Pale ivory / off-white jacket + cyan Verlet scarf** (7 nodes) with dark outline/trim.
  - Must achieve clear **luminance separation** against both warm dark sodium-lit brick (`porto`, `tetti`, `centrale`) and sunlit pastel terracotta/ochre facades (`pescatori`) when viewed in **grayscale**.
  - **Midair Contact Shadow**: Always active via `ground: (x, y) => L.topY(x)` so jump height above platforms/pits reads cleanly at every tick.
  - **Non-Hiding Invulnerability**: During i-frames, flash interior fill only (keep outline + eye visible — never hide the heroine sprite).

---

## 2. Per-Biome 3-Band Grayscale Separation & Lighting Spec

Every side-scrolling biome MUST separate cleanly into 3+ value bands when desaturated to grayscale (`sky/bg2` calm & low-contrast -> `bg1` readable mid-ground with aerial perspective -> `play` highest local contrast -> `fore` framed `10–20%` silhouette in 2–3 ink tones).

| Biome / Level | Mood & Key | Grayscale Value Bands (Sky/Far -> Mid -> Play) | Specific Lighting & Atmosphere Rules |
|---|---|---|---|
| **Lv1 — Il Porto** (`porto`) | Rainy cyber-noir harbor | Cool dark indigo sky + soft mist -> desaturated harbor cranes/silos (`bg1`) -> warm sodium-lit brick/stone play plane | Streetlamps `intensity <= 1.1` (no `> 2.0` flooding); neon signs via `addAreaLight`; `bakeReflection` dock water; masonry-aligned quay stone (`courses` + `formBevel`), **zero** Voronoi noise blotches. |
| **Lv2 — I Tetti** (`tetti`) | Rainy neon rooftops | Deep night sky (`starField` + `cloudField`, soft moon — no bullseye disc) -> silhouetted skyline w/ `bakeRim` -> wet asphalt/brick/iron roof plane | Aligned window grids `emis 85–95` (zero polka-dot halos); distant antenna beacons `emis <= 60`; `SKIN × CYAN` palette mix so neon signs never turn heroine's face radioactive cyan; `paintBlender` water towers (`assets/cisterna_blender.js`). |
| **Intermezzo — La Fuga** (`fuga`) | Top-down rainy highway chase | Dark wet asphalt play surface (`gloss: 0` on `formFlat`) -> lit sprite-stacked vehicles/drones -> varied rooftop flanking blocks | Soft tapered twin-layer headlight cones; `r.fx.streak` wet-asphalt reflections; sloped-normal vehicle windshields/hoods; varied roof recipes; lane warning telegraphs for oncoming traffic; puddle spray triggers. |
| **Lv3 — La Centrale** (`centrale`) | Blackout storm stealth | Storm-lit overcast/lightning sky -> cylindrical cooling towers (`formRound`) -> dark industrial play plane with stark warm/amber/electric pools | Readable unlit shadow floor (`contrast >= 0.11`, no crushed flat black voids); Searcher & Mech spotlights **clipped cleanly behind solid ground**; masonry/slab-aligned concrete ground cutaway; flares (`12 s` red bounce light) clearly illuminate enemies without `> 2.0` washout. |
| **Lv5 — Porto dei Pescatori** (`pescatori`) | Sunlit Ligurian afternoon | Bright warm-lilac sky (`>= 14` steps, soft `cloudField` wisps) -> pale low-detail hillside town (`fog.keepShade ~ 0.5`) -> warm pastel Ligurian rowhouses + cool slate roofs + darker calm quay | **CRITICAL: `day: true` gates OFF harbor `RED_L`/`GREEN_L` nav-lights and hero cyan point light** (zero neon-green/cyan blotches on sunlit plaster); `bakeReflection` harbor water; subtle moving `sun.cookie` cloud shadows; stone quay normals `> 40%`. |

---

## 3. Numeric Visual Quality & `pagella.mjs` Gates

Measured via `node tools/pagella.mjs` (`look.mjs` + G-buffer view inspection):

| Metric | Target / Gate | Notes & Enforcement |
|---|---|---|
| **`flat`** | `<= 22%` | Eliminate flat unmodeled facades, quays, and sky slabs |
| **`largestFlat`** | `<= 2.5%` | Dedicated `z: 1.0` `skyGradient` + `cloudField` + `starField` kills large flat sky bands |
| **`contrast`** | `>= 0.11` | Especially enforced in `centrale` (`0.056 -> >=0.11`) and `pescatori` (`0.077 -> >=0.11`) |
| **`hueEntropy`** | `>= 1.5 bit` | Warm vs cool counterpoint in every biome (e.g. slate roofs/violet shade vs ochre walls) |
| **`palette` count** | `<= 240` warn / `<= 256` hard fail | Measured per biome via `paletteBudget()` in `tools/playtest.mjs` (`pescatori` pruned before additions) |
| **`materialCount`** | `<= 24` warn / `<= 32` hard fail | Canonical `MAT` table (`<= 16` presets) in `kit/surfaces.js` |
| **Live Normals (`bg1`, `bg2`)** | `>= 50%` | `formRelief`/`formPlane` + `bakeRim({ plane: true })` + `castKeyShade` |
| **Live Normals (`play`)** | `>= 35%` | `formRidged` corrugated roofs, `formBevel` bays/coping, masonry `courses` (quay `> 40%` in `pescatori`) |
| **Foreground (`fore`)** | `10–20%` frame, 2–3 ink tones | Multi-tone `inkPost`/`inkRope`/`frameMember`, zero flat single-color triangles |
| **Light Ceiling (`--view light`)** | **Zero `light > 2.0` hatched flooding** | Balanced lamp intensities (`<= 1.1`), `addAreaLight` for neons, daylight lamp gating |
| **Point-Light & Bloom Hygiene** | `lights.dither <= 0.02`, `bloom.halo <= 0.02`, `gloss: 0` on `formFlat` | Prevents stippling noise and hard circular gloss discs on flat roads/floors |
| **Background Rigidity** | `rigid.mjs --noair` PASS | `sky`/`far`/`mid` layers scroll rigidly with zero screen-space lighting drift |

---

## 4. Animation, Acting & PixelFX Spec

- **Player Rig (`machine: 'body'`)**:
  - Full state coverage: idle (breathing + rain-shake/look-around), run (distance-driven + footstep dust/wet splashes + reversal skid dust), jump anticipation (3 ticks), rise/apex/fall stretch, velocity-scaled land squash, **explicit `wall` slide pose + wall-friction sparks**, jump-cancelable slide with `createAfterimages`, smooth kneel transition, 8-way aim with centered-origin rotated muzzle flashes (`angle` supported for up & ±45°), upper-body + gun recoil impulse (`lean`/`bow`/`nod`), distinct plasma muzzle flash for Spread gun (no brass shell).
  - Performance invariant: **1 `R.build()` per tick** (eliminate 4–5× redundant rebuilds).
- **Enemy & Boss Telegraphing / Hit Feedback**:
  - Every ranged/lethal attacker (`trooper`, `drone`, `turret`, `searcher`, `diver`, `gull`, bosses) displays a **`0.35–0.45 s` anticipation telegraph** (visual wind-up/charge + audio cue) before firing/striking.
  - Every hit produces an **`80–90 ms` interior body flash** + directional knockback/stagger + impact sparks + ricochet sparks on armored deflects.
  - **Hitstop & Trauma Table**: `hurtHero` = `5–6 ticks` hitstop + `0.45` trauma + brief audio duck; heavy enemy/boss part break = `3–4 ticks` hitstop + lightweight radial `impactFrame` (no 320×180 software raster).
  - **Boss Hulls (A3)**: Peschereccio & Trasformatore hulls sculpted via Blender 3-pass (`paintBlender`) for true cylindrical/beveled normal response under flashes and flares.
- **PixelFX Manager (`kit/fx_manager.js`)**:
  - Pooled frame buffers (zero GC per spawn), 2D horizontal+vertical rect merging (`-40–65%` draw calls), `back`/`front` two-pass draw around actors, biome-safe palettes (`P_FX -> P_LUT`), canvases `<= 128×104`, durations `<= 1.4 s`, `?pfx=0` killswitch, isolated `rngFx`/`hash1`.
- **Living World**: `createCritters` (harbor birds scattering on gunfire, dock fish, lamp moths) + `createAmbience` (lamp rain-mist, steam vents, sunset dust shafts) + animated landmarks (lighthouse beam, crane cables, cooling-tower steam, AC fans, rebounding awning trampoline).

---

## 5. Gameplay Feel, Hurtbox & Controls Spec

- **Platformer Physics (Celeste / `2d-platformer-jump-lab` calibrated on fixed 60 Hz tick + input latch)**:
  - Coyote time `0.10 s` (6 ticks), jump buffer `0.10 s` (6 ticks, **cleared on `reset()`**), apex hang `|vy| < 40 px/s`, ceiling corner correction `4 px`, airborne-only ledge step-up `4 px`, wall-jump (`3 px` probe, `0.14–0.16 s` kick lock), wall-slide cap `<= 85 px/s`, mild asymmetric fall gravity even when jump is held (`1.25×` held / `1.65×` released, verified against all level gaps).
  - Slide allows **jump-cancel** and running `down + jump` drops cleanly through one-way catwalks.
  - Lock-Aim (`C`/`Shift`/`LB`/`LT`) takes precedence over crouch so **down-diagonal aiming** works cleanly from ledges; crouch allows upward 45° aiming.
- **Forgiving Arcade Hitboxes**:
  - Player hurtbox shrunk from `10×30 px` to **`6×20 px` standing / `6×12 px` kneel & slide** (centered inside torso); player bullets keep generous `segHit` + muzzle back-trace.
  - Edge-aware softened knockback on `hurtHero` (`vx ±95, vy -120`) + `camHoldLook` to avoid unfair pit-dumps.
- **Audio & Feedback (A4)**:
  - Dedicated tracks (`music` night, `music_day` Pescatori, `music_boss` crossfaded on boss entry, `amb_sea`), 2–3 pitch/sample variants for high-frequency SFX (`shot`, `step`, `hit_metal`), subtle `low_hp` heartbeat/pulse, and WebAudio dynamic ducking of ambient/rain beds during firefights.

---

## 6. UI/HUD, Mobile Safe Zones & Verification Matrix

- **Desktop (`1440×900`, DPR 2)**:
  - Integer-scaled playfield centered with clean dark frame; top HUD bar `<= 11%` of internal height (`<= 30 px` of `270 px`): pixel `HEART` icons, weapon badge, flare pips (`centrale`), framed `NEMICI N`, beveled 2 px panels, `measure()`-centered banners.
  - Menu: `SCEGLI IL LIVELLO` clean spacing (`y=8, y0=46`), translucent dark scrim behind text/controls, quantized `assets/anteprime/*.png` (`<= 20` colors), 4 px-band `drawIris` transition, unified Pause overlay with `TORNA AL MENU` (including `fuga.js`) and Mute/Volume toggle.
- **Mobile Landscape (`844×390`, plus Portrait `390×844` layout check)**:
  - Multitouch virtual D-pad/stick (bottom-left `<= 24%` width) + Jump / Fire / Lock / Special + Auto-Fire toggle (bottom-right `<= 28%` width) + compact Pause/Fullscreen corner buttons.
  - **`0` overlap** between touch controls, top HUD strip, and central combat zone (`60%` central screen clear).
  - CSS/WebGL rules: `viewport-fit=cover`, `touch-action: none`, `user-select: none`, `quality: 'low'`, `desynchronized: false`, `penumbra: 0`, **zero `backdrop-filter: blur()`** over active WebGL canvas, multi-stage loading progress bar (`createRendererAsync`).
- **Mandatory Ship Gates (Logged in `design/verification.md`)**:
  1. `node tools/pagella.mjs --confronta <base>` — zero new red metrics + visual crop & grayscale squint review.
  2. `node tools/playtest.mjs` — deterministic `?demo=1` win across all levels, `paletteBudget <= 240/256`, `materialCount <= 24/32`, Mali `S0032` GLSL lint clean, mobile HUD overlap check clean.
  3. `shot.mjs --strict` across `--gpu vulkan`, `--gpu hardware` (Windows D3D11), `--gpu swiftshader --q=low` -> **`0` console, exception, request, and GL errors**.
  4. **Fresh Independent Visual Critic Loop (`<= 5` rounds)** reviewing screenshots + grayscale + `normal`/`light` views against this `LOOK.md`.
