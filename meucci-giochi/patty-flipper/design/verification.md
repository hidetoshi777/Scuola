# Verification Plan

1. `openmotion_game_validate` -> 0 diagnostics / 0 errori su ESM e asset.
2. `openmotion_game_playtest` -> `window.__omGame.runSelfTests()` tutti verdi, avvio partita, lancio pallina, uso flipper, 0 errori console/WebGL.
3. `openmotion_game_capture_cover` -> verifica visiva di Patty 3D, playfield illustrato, HUD e controlli 9:16.
4. Fase A: `window.__omGame.runSelfTests()` comprende `rampFastMadeSlowFails` e `scoopCapturesAndEjects`;
   l'azione `sendAction({ type: 'place', x, z, vx, vz })` mette la pallina in un punto (collaudi visivi delle rampe).
5. Fase B: `runSelfTests()` comprende `skillShotOnLitLane`, `lockStartsMultiball`, `missionStartsAndCompletes`
   (10 in tutto); `sendAction({ type: 'qaRules', set: {...} })` imposta lo stato delle regole per i collaudi.

## Tappa 2 (Scena, 30/11/2026)

1. **Sfondo Casa Silvia & Mini-HDRI serale**: `_blender/sfondo_casa_silvia.py` (Cycles OptiX GPU, `casa_silvia_completa.blend` in sola lettura) → `assets/casa_silvia_backdrop.webp` (`1920×1080`) e `assets/casa_silvia_env.webp` (`512×256` equirettangolare 360°).
2. **Mobile nuovo**: `_blender/crea_marquee.py` + `_blender/mobile.py` (Cycles GPU AO bake `1024×1024` su Dark Wood CC0) → `assets/pinball_cabinet.glb` (cassa noce, grembiule sagomato, gambe anteriori affusolate con placche/piedini in ottone, lockdown bar, testata a doghe, speaker destro illuminato, balconcino e marquee `1536×240`).
3. **Banco fisico col bot (`node _strumenti/simula_flipper.mjs 500 7`)**: 500 palline, `durata_media_s = 50.4`, `durata_mediana_s = 33.6`, `scoli_per_lato = { sinistra: 0, centro: 500, destra: 0 }`, `incastri = 0`.
4. **Chrome su GPU reale (`ANGLE NVIDIA GeForce RTX 4060 Ti Direct3D11`)**: `ready === true`, `runSelfTests()` **10/10** passati, `consoleErrors = []`, `pageErrors = []`.
5. **Ispezione visiva & Critico Fresco (3 round)**: verificati screenshot `1440×900` (salotto Casa Silvia visibile, mobile completo dalla testata ai piedini, pannelli laterali leggibili, zero sbavature bloom sull'ottone) e `390×844` (HUD, pill missione, callout e comandi touch senza sovrapposizioni).

## Tappa 3 (Piano illustrato PBR + Pezzi 3D HD, 30/11/2026)

1. **Pianta guida e illustrazioni 2D**: `_blender/esporta_pianta.py` → `_blender/pianta_guida.png` (`1000×1800` da `layout.json`); generate 3 illustrazioni Art-Nouveau coerenti (`arte_sfondo_piano.png`, `arte_medaglione_patty.png` dal turnaround ufficiale, `arte_elefantino.png`).
2. **Mappe PBR 1600×2880 (`_blender/genera_piano.py`)**: prodotti `assets/playfield_dark_albedo.webp`, `assets/playfield_normal.webp` (OpenGL tangent-space), `assets/playfield_roughness.webp`, `assets/playfield_emissive.webp`, `assets/playfield_insert_mask.webp` + griglia `_blender/anteprima_piano.png`.
3. **Pezzi 3D HD (`_blender/pezzi_tavolo.py` → `assets/pinball_toys.glb`)**: ricostruiti con Cycles GPU OptiX AO bake isolato `Toy_Elefantino` (proboscide Bezier continua, occhi lucidi, orecchie scolpite), `Toy_Biscotto` (osso scolpito a vita stretta), `Toy_Ciotola` (ceramica turchese cava con zampina e 28 crocchette con AO), `Toy_Flipper` (noce/ottone/avorio), `Toy_DropBiscuit`, `Toy_SlingshotCap_L/R` (colonnine ottone, elastico e calotta acrilica traslucida).
4. **Integrazione Three.js (`src/scene3d.js`, `src/main.js`)**: `normalMap`, `clearcoatNormalMap`, `roughnessMap`, `playfieldLoaded` nel gate `ready`, rampe acriliche trasparenti (`opacity 0.13`) con pilastrini collegati fino al binario superiore, spinner ottone/cromo.
5. **Verifica completa**:
   - Banco fisico (`node _strumenti/simula_flipper.mjs 500 7`): `500` palline, `durata_media_s = 50.4`, `durata_mediana_s = 33.6`, `scoli_per_lato = { sinistra: 0, centro: 500, destra: 0 }`, `incastri = 0`.
   - Chrome GPU reale (`ANGLE NVIDIA GeForce RTX 4060 Ti Direct3D11`, `deviceScaleFactor: 2`): `ready === true`, `runSelfTests()` **10/10** passati, `consoleErrors = []`, `pageErrors = []`.
   - Critico visivo fresco (2 round su `1440×900`, zoom ravvicinato `2880×1800` e `390×844` vs `design/target_look.png`): **Tappa 3 pronta** (ritoccato in chiusura anche il contrasto dell'etichetta `SCALE` e riverificato in Chrome).
