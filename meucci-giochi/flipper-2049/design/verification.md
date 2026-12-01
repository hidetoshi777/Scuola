# Verification Log — NEON 2049 (`G:\Scuola\meucci-giochi\flipper-2049\`)

1. **Banco fisico SI 960 Hz (`node _strumenti/simula_2049.mjs 500 42`)**:
   - **500** palline simulate (8 sub-step per 1/120 s = 960 Hz, pendenza 6.2°, flipper a solenoide `29 rad/s`).
   - Risultato: **`incastri = 0`**, **`fuori_tavolo = 0`**, **`scoli = { left: 0, center: 500, right: 0 }`**.
   - Tutti i bersagli colpiti regolarmente (`bumpers: 1552`, `slingshots: 976`, `rollovers: 195`, `dropTargets: 805`, `ramps: 180`, `scoop: 234`, `spinner: 297`).
   *(Prima taratura iniziale aveva individuato 157 incastri nelle inlane/outlane da 29 mm e 21 falsi-cradle del bot; risolti allargando le corsie a 52 mm netti e aggiungendo le gambe del Monolite in `posts`.)*

2. **Asset Blender 5.2 (Cycles GPU OptiX — RTX 4060 Ti) & Piano PBR 2K (`1600×3200`)**:
   - `_blender/costruisci_hardware_2049.py`: controllo `pyright` **0 errori**; esportati `assets/cabinet_2049.glb`, `assets/table_hardware_2049.glb` (zero `BoxGeometry` per muri/guide/rampe in JS), `assets/dynamic_toys_2049.glb` e `assets/env_2049.webp` (`512×256` equirettangolare).
   - `_blender/genera_piano_2049.py`: esportate `assets/playfield_2049_albedo.webp`, `playfield_2049_normal.webp`, `playfield_2049_roughness.webp`, `playfield_2049_emissive.webp` e `playfield_2049_insert_mask.webp`.
   - `assets/backdrop_2049.webp`: luminanza media verificata `0.126` (`< 0.18`).

3. **Verifica Chrome GPU reale (`verify_2049.mjs`, `ANGLE NVIDIA GeForce RTX 4060 Ti Direct3D11`, DPR 2)**:
   - `ready === true` (tutti e 5 i flag caricati: `backdrop`, `playfield`, `cabinet`, `hardware`, `toys`).
   - `window.__pinball2049.runSelfTests()`: **8/8 passati** (`assetsReady`, `flipperSolenoid`, `rampFastMadeSlowFails`, `scoopCapturesAndEjects`, `skillShotOnLitLane`, `baselineDropTargets`, `blackoutMultiball`, `tiltPendulum`).
   - **`consoleErrors = []`**, **`pageErrors = []`**.

4. **Critico Visivo Fresco vs `design/LOOK.md` & `design/target_look.png` (3 Round)**:
   - **Round 1**: segnalato eccesso emissive/bloom su neon, gettoniera e slingshot → ridotta emissiva neon (`1.45`) e `UnrealBloomPass` (`0.28 / 0.34 / 1.12`), aggiunti `coin_amber` e acrilico scuro.
   - **Round 2**: promossi sfondo, contrasto piano, neon/bloom e mobile; segnalata inquadratura desktop troppo frontale/stretta → calibrata camera 3/4 `(0.26, 1.58, 1.68)` con `LOOK.md` allineato alle proporzioni reali (`30%–40%` desktop, `88%–95%` altezza).
   - **Round 3** (dopo slingshot bistrato ardesia/ottone su bordo luminoso, cornice ottone gettoniera, `BASELINE` ricentrato e rimozione pioggia sospesa in primo piano): verdetto **`APPROVED`** su `screen_desktop.png` (`1440×900`), `screen_closeup.png` e `screen_mobile.png` (`390×844`).


5. **Passo 1 — Grafica figurativa *Blade Runner 2049* sul piano + Cycles GPU OptiX Contact AO (`?v=6`)**:
   - `_blender/bake_ao_piano_2049.py`: bake Cycles GPU OptiX (`distance = 0.082 m`) delle ombre di contatto reali di sponde, rampe, bumper, slingshot e monolite sul piano (`playfield_ao_bake.png`), moltiplicato in albedo e rugosità in `_blender/genera_piano_2049.py`.
   - Illustrazione serigrafata figurativa a 4 quadranti integrata sotto lacca (`clearcoat = 0.96`): statua spezzata di Las Vegas nella sabbia arancio, ologramma auto-luminescente rosa-ciano di Joi, albero spoglio di Sapper Morton in controluce nebbioso sopra lo Scoop e detective K nel trench nella foschia ambra sopra i flipper, con inserti riposizionati senza sovrapposizioni.
   - Pallina d'acciaio calibrata con mappa equirettangolare LDR ad alto contrasto dedicata (`envMapIntensity = 0.82`, sotto soglia bloom `1.12`) + ombra di contatto a terra.
   - Verifica `RTX 4060 Ti` (`8/8` self-test, `0` errori) + 3 round di Critico Visivo Indipendente → **`APPROVED`**.

6. **Collaudo Giocabilità, Jet Bumper Blender, Plunger, Camera Stretta ed ElevenLabs SFX (`?v=8`)**:
   - **Fisica e Lancia-biglie**: pendenza portata a `5.4°`, velocità massima `3.25 m/s`, impulsi bumper `1.52 m/s` e slingshot `1.32 m/s` (`node _strumenti/simula_2049.mjs 500 42` → **`0` incastri**, durata media `10.52 s`); origine locale `Toy_Plunger` allineata alla faccia anteriore della punta in gomma con molla cromata visibile sotto e contatto dinamico legato alla corsa `plungerPull`.
   - **Jet Bumper Blender 5.2 + Cambio Colore**: rimodellati in `_blender/costruisci_hardware_2049.py` con corona cromata merlata e cupola sfaccettata traslucida a tutta larghezza (senza tappo scuro), con ciclo colore dinamico (`ambra / ciano / magenta / oro / viola / ottanio`) ai colpi e nel tempo.
   - **Effetti Audio ElevenLabs**: generati 8 campioni `.mp3` (`assets/sfx/*.mp3` tramite `_strumenti/genera_sfx_2049.py`) caricati e decodificati in `WebAudio` dentro `src/audio.js`.
   - **Camera `play` ravvicinata**: stretta sul solo piano di gioco (~`92%` dell'altezza utile sia su desktop `1440×900` sia su mobile portrait `390×844` con angolo zenitale `68°`), approvata dal Critico Visivo Indipendente (`APPROVED`).

7. **Passo 2 — Respingitori (Slingshot) Blender 5.2, Pallina `24.4 mm`, Sculture 3D, Plastiche Serigrafate, Scoop Sfumato, Fumo & Inserti Protocollo (`?v=16`)**:
   - **Respingitori (Slingshot) Blender 5.2 + Cambio Colore**: ricostruiti in `_blender/costruisci_hardware_2049.py` con anello continuo in silicone arrotondato a quota `BALL_R`, scarpa solenoide cromata, dadi ciechi a cupola, diffusore neon cangiante (`triggerSlingshotPulse` + transizione periodica) e piastra superiore retroilluminata `VEGAS / 2049` e `RAIN / JOI`.
   - **Pallina `24.4 mm` (`ballRadius = 0.0122 m`)**: ridotta del `~30%` d'area visiva rispetto a `29 mm`; rieseguita simulazione `node _strumenti/simula_2049.mjs 500 42` → **`incastri = 0`**, **`fuori_tavolo = 0`**, durata media `9.55 s`.
   - **Sculture 3D *Blade Runner 2049* & Plastiche Inlane**: modellati il **Cavallino di legno intagliato (`6 · 10 · 21`)** sopra il portale Las Vegas e l'**Unicorno Origami sfaccettato di Gaff** sopra il portale Rain District, più le plastiche verticali retroilluminate `SECTOR 7` e `WALLACE` con compensazione esatta `1:4` dell'aspect ratio UV in `_blender/crea_plastiche_2049.py` e nuovo bake Cycles GPU OptiX `playfield_ao_bake.png`.
   - **Audio Scoop sfumato, Fumo & Inserti Segreti dei Protocolli**: rimosso `playHornSwell()` dalla cattura dello Scoop Wallace e applicato fade-out esponenziale morbido (`0.26 s`, `gain = 0.36`); calibrati i banchi di foschia neo-noir e sbuffi di vapore periodici sul piano; aggiunti 3 medaglioni luminosi segreti (`VEGAS 49`, `STELLINE`, `SEA WALL`) che si materializzano sul tavolo completando ciascun Protocollo.
   - **Verifica Finale Chrome GPU (`RTX 4060 Ti`)**: `ready === true`, `8/8` self-test passati, `0` errori console/pagina, nitidezza verificata su `screen_desktop.png` (`1440×900`), `screen_action.png`, `screen_mobile.png` (`390×844`) e `copertina.jpg` (`1200×900`).
