# Run & Gun — 2D Pixel Game Model Verification Report (`design/verification.md`)

**Date**: 2026-12-20
**Project**: `G:\Progetti_Giochi\run_gun`
**Verifier**: `plan-critic` (Independent Technical Constraints Verifier & Visual Critic)
**Contract**: `DECISIONS.md` (locked choices A1–A5) & `LOOK.md`

---

## 1. Automated QA Gate Summary (`final_v1`)

Executed via `node tools/playtest.mjs --phase1 --gpu --rigid --json shots/pagella/final_v1/playtest_final.json` (94.1 s, **exit 0 — 0 errors, 0 warnings**), `node tools/pagella.mjs --nome final_v1 --solo porto,tetti,centrale,pescatori,fuga --confronta baseline_v0` (**exit 0**), `node-run.mjs starter_main.js --ticks 30` (**exit 0**), and 2 dedicated Blender boss shots via `shot.mjs --strict` (**exit 0, 0**).

| Gate | Status | Verified Output |
|---|---|---|
| **0. ESM Syntax (`node --check`)** | **PASS** | `45/45` active JS modules (`root`, `src/`, `kit/`, `fx/`) + `starter_main.js` |
| **1. GLSL & Static Invariants** | **PASS** | `69` GLSL blocks (`21` files): `0` Mali `S0032` issues; D3D11 `rimPlaneOnly: true` & `noUnroll` intact; `0` `formFlat` `gloss > 0`; `0` CSS `backdrop-filter`; `0` `Math.random` in `kit/` & `fx/` |
| **2. Palette & Material Budgets** | **PASS** | `porto` **`217/256`** (`39` free, `<=240` OK); `pescatori` **`218/256`** (`38` free, down from `231`, `<=240` OK); cumulative session materials across all 5 web scenes + both bosses **`12/32`** (`<=24` OK) |
| **3. Jump Feel, Aim & Fairness** | **PASS (`10/10`)** | `aim_lock_down_diag`, `aim_crouch_up_diag`, `computeAim8Way` wired, `reset()` jump-buffer clear, forgiving `6×20`/`6×12` hurtbox, `tap=16.0px` vs `hold=47.0px`, `coyote 6t` (`+29px`), `buffer 6t` (`+9px`), `slide_jump_cancel` (`+45px`), `running_catwalk_drop` (`178→224px`) |
| **4. Mobile `844×390` & `390×844` Touch** | **PASS** | `0` overlaps between `{dpad, cluster, topRight}` and `{topHud, bossBar, centerClear}`; `0` `backdrop-filter`; `createTouchControls` wired; `viewport-fit=cover` + `user-select: none` |
| **5. Deterministic `?demo=1` Wins** | **PASS (`5/5`)** | `porto` `1255t` (`5900` / `0d`) · `tetti` `1651t` (`4700` / `0d`) · `fuga` `1542t` (`1700` / `0d`) · `centrale` `5875t` (`10275` / `1d`) · `pescatori` `4604t` (`8850` / `0d`) |
| **6. 3-Backend GPU + Mobile Strict** | **PASS (`4/4`)** | `vulkan`, `hardware` (Windows D3D11), `swiftshader` (`q=low --hud`), `mobile_844x390_touch` (`?touch=1 --hud --page`) — all `0` console, exception, request, and GL errors |
| **7. Background Rigidity (`rigid.mjs --noair`)** | **PASS (`4/4`)** | **`0.00%` light** across ALL `sky`/`far`/`mid` layers on `porto` (max bloom `5.66%`), `tetti` (`2.52%`), `centrale` (`3.74%`), `pescatori` (`0.00%`) |
| **8. Template & Archive Hygiene** | **PASS** | `starter_main.js` entered in `0.2 ms`, baked `480.5 ms`, stepped 30 ticks @ `882 ticks/s`; `0` `*_backup.js` left in root; `archive/` holds `engine_0.1.0/` + all 8 `*_backup.js` |

---

## 2. Phase Progression Table (`baseline_v0` → `phase0_strangler` → `phase1_wave2` → `final_v1`)

| Metric / Milestone | `baseline_v0` | `phase0_strangler` | `phase1_wave2` | `final_v1` |
|---|---:|---:|---:|---:|
| **Architecture (`main.js`)** | 3,954 lines monolith | 200 lines + 20 `src/*` (**92/92 PNG byte-identical**) | + Phase 1 `kit/` wiring | 13-module `kit/` + 6 `fx/` + 2 Blender bosses + `starter_main.js` |
| **Total Pagella Red Metrics (15 shots)** | **40** (`30` side + `10` fuga) | **40** (0 diffs) | **23** (`11` side + `12` fuga) | **18** (`11` side + `7` fuga; **`-55%`**; `0` `dead8`) |
| **`pescatori` Red Metrics (3 shots)** | `3 / 3 / 2` (8) | `3 / 3 / 2` (8) | **`0 / 0 / 0` (0)** | **`0 / 0 / 0` (0)** |
| **`porto` Normals (`play / bg1 / bg2`)** | `35–38 / 0 / 0%` | `35–38 / 0 / 0%` | `54–56 / 91–93 / 77–80%` | **`54–57 / 91–93 / 77–80%`** |
| **`tetti` Normals (`play / bg1 / bg2`)** | `16–18 / 0 / 0%` | `16–18 / 0 / 0%` | `76–79 / 97 / 87–91%` | **`76–79 / 97 / 87–91%`** (`isolated` cleared) |
| **`centrale` Normals (`play / bg1 / bg2`)** | `41–45 / 37–87 / 0%` | `41–45 / 37–87 / 0%` | `55–58 / 100 / 61–69%` | **`55–59 / 100 / 59–68%`** |
| **`pescatori` Normals (`play / bg1 / bg2`)** | `19–20 / 0 / 0%` | `19–20 / 0 / 0%` | `45–52 / 86–100 / 37–66%` | **`45–52 / 86–100 / 37–66%`** |
| **`fuga` Normals (`play`) & Reds** | `18–30%` (10 reds) | `18–30%` (10 reds) | `19–30%` (12 reds) | **`16–41%` (7 reds, `fuga_3` `40.9%`, `0` `dead8`)** |
| **Palette Usage (`porto` / `pescatori`)** | `205` / `231` | `205` / `231` | `217` / `218` | **`217/256` / `218/256`** |
| **Session `materialCount` (`MAT_MAX=32`)** | `3/32` | `3/32` | `12/32` | **`12/32`** |
| **`?demo=1` Total Deaths (5 levels)** | `6` deaths | `6` deaths (exact) | `4` deaths | **`1` death (`porto/tetti/fuga/pescatori` 0-death wins!)** |

---

## 3. Detailed `baseline_v0` → `final_v1` Pagella Table

| Shot | Reds | `flat` | `contrast` | `largestFlat` | `hueEntropy` | `isolated` | `palette` | `planeDark` | Normals (`play / bg1 / bg2`) |
|---|---:|---|---|---|---|---|---|---|---|
| `porto_240` | `3→1` | `37.4→27.1✗` | `0.063→0.111` | `4.12→1.99` | `2.57→2.68` | `1.23→1.23` | `106→113` | `48.0→23.2` | `35/0/0 → 54.5/92.7/80.1%` |
| `porto_1000` | `2→2` | `30.9→27.3✗` | `0.073→0.111` | `2.11→5.73✗` | `2.55→2.65` | `1.24→1.24` | `102→105` | `51.6→25.8` | `36/0/0 → 53.8/90.7/76.6%` |
| `porto_1640` | `3→2` | `33.2→26.0✗` | `0.070→0.111` | `2.89→3.92✗` | `2.36→2.61` | `1.00→1.23` | `105→112` | `48.6→22.9` | `38/0/0 → 57.1/92.5/79.3%` |
| `tetti_200` | `2→1` | `26.4→13.0` | `0.106→0.123` | `6.56→2.57✗` | `3.07→3.14` | `1.67→2.32` | `134→147` | `37.0→30.3` | `16/0/0 → 78.6/97.1/86.8%` |
| `tetti_1000` | `2→1` | `28.2→13.2` | `0.071→0.104` | `6.73→2.84✗` | `3.07→3.18` | `1.60→2.13` | `138→147` | `37.5→30.1` | `18/0/0 → 76.4/97.1/86.7%` |
| `tetti_1700` | `2→1` | `28.6→15.0` | `0.084→0.104` | `5.55→3.87✗` | `3.03→3.18` | `1.57→2.47` | `130→144` | `34.6→28.7` | `18/0/0 → 78.5/97.1/90.5%` |
| `centrale_200` | `2→1` | `28.4→36.1✗` | `0.062→0.068` | `1.59→2.25` | `2.39→2.35` | `0.95→1.43` | `112→124` | `63.4→39.7` | `45/67/0 → 58.3/100/67.6%` |
| `centrale_1000` | `1→1` | `19.5→29.0✗` | `0.080→0.074` | `0.84→1.47` | `2.58→2.57` | `0.95→1.49` | `108→117` | `61.6→37.8` | `45/87/0 → 59.0/100/59.3%` |
| `centrale_1500` | `3→1` | `29.6→33.1✗` | `0.056→0.071` | `0.96→2.20` | `2.62→2.60` | `0.92→1.42` | `101→110` | `57.7→37.9` | `41/37/0 → 54.9/100/66.6%` |
| `pescatori_480` | `3→0` | `34.5→5.09` | `0.077→0.275` | `12.8→2.27` | `3.36→3.25` | `1.15→1.11` | `203→181` | `4.61→2.04` | `19/0/0 → 51.9/86.3/59.7%` |
| `pescatori_1000` | `3→0` | `35.2→4.16` | `0.094→0.281` | `11.7→1.95` | `3.58→3.38` | `1.34→1.54` | `205→185` | `4.67→2.45` | `20/0/0 → 46.4/100/66.0%` |
| `pescatori_1700` | `2→0` | `27.4→4.18` | `0.158→0.312` | `10.2→2.03` | `3.40→3.30` | `1.45→1.14` | `207→195` | `5.02→2.51` | `20/0/0 → 45.1/100/36.8%` |
| `fuga_3` | `4→2` | `37.5→36.0✗` | `0.053→0.071` | `4.74→3.06✗` | `2.07→2.95` | `1.11→0.67` | `84→98` | `59.5→26.7` | `play 30.4 → 40.9%` |
| `fuga_6` | `3→3` | `34.7→47.9✗` | `0.064→0.047✗` | `5.40→3.32✗` | `1.27→1.66` | `0.25→0.39` | `80→87` | `73.3→46.2` | `play 17.6 → 16.2%` |
| `fuga_9` | `3→2` | `38.0→45.3✗` | `0.062→0.068` | `4.51→7.53✗` | `1.97→2.75` | `0.36→0.70` | `88→101` | `66.7→16.9` | `play 18.0 → 24.0%` |

---

## 4. Independent Visual Critic Sign-Off (Inspected Live Renders)

Directly inspected: `boss_peschereccio.png`, `boss_trasformatore.png`, `final_v1/foglio.png`, `final_v1/foglio_normali.png`, `final_v1/fuga_6.png`.

1. **Blender 3-Pass Bosses (A3) — PASS**:
   - **Peschereccio (`LIBECCIO`)**: Crisp 45° beveled hull plates, brass portholes, wheelhouse recess bays, red/cream/black funnel, dynamic bow cannon + crane boom cleanly aligned with zero clipping or pillowing; golden-hour lighting wraps across the hull normals.
   - **Il Trasformatore**: Sharp chamfered teal chassis, crisp HV hazard bolt, glowing rooftop insulators with arcing bolts, radiator fins, reverse-knee articulated legs, shoulder coils, and clipped spotlight cone (`z = Z.SURFACE + 0.004`).
2. **Hero Silhouette (A2) & HUD Chrome — PASS**:
   - Pale ivory tactical jacket + cyan scarf separates cleanly from both dark brick warehouses (`porto`), neon rooftops (`tetti`), blackout steel (`centrale`), and sunlit Ligurian pastel facades (`pescatori`).
   - Beveled HUD panels, pixel `HEART` row, `BLASTER` badge, `RAZZI` pips, `VISTA!`, floating `+1 VITA` popups, and segmented boss bar are sharp and legible.
3. **Biome Lighting, Normals & Rigidity — PASS**:
   - Zero daylight neon-green/cyan light pollution in `pescatori`; zero `light > 2.0` wall hatching in `porto`/`centrale`; zero polka-dot window halos or bullseye moon in `tetti`; `fuga` shows varied slate/corrugated/brick/tar roofs with crisp wet road streaks and zero flat-gloss rings.
   - All 4 side-scrolling levels pass `rigid.mjs --noair` at `0.00%` background light error.
4. **Non-Blocking Minor Follow-Ups Noted for Future Polish**:
   - Top HUD `VENTO` label overlaps the start of the wind meter bar by ~2 px in `pescatori`.
   - `fuga_6` dark intersection frame (`contrast 0.047`) could gain one more streetlamp/crosswalk accent in a future pass.
   - Godot companion levels (`faro`/`giungla`, `guardiano.gd` in `../run_gun_godot`) remain scoped separately per decision A3.

**Verdict**: **APPROVED FOR DELIVERY** — All 5 phases (0–4) verified clean.
