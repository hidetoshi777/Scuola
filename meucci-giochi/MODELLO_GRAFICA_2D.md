# Modello per i Giochi 2D in Pixel Art — Metodo, Kit e Trappole (dal Run & Gun)

Questo è il riferimento canonico per tutti i futuri giochi 2D in pixel art del repository (motore **pixelcore** sul web in ESM puro senza bundler, e **Godot 4** per le versioni installabili). È il gemello 2D di `MODELLO_GRAFICA_3D.md` (Flipper NEON 2049 e Diorama Acireale).

Il gioco di riferimento è **`G:\Progetti_Giochi\run_gun`** (pubblicato su Giochi Meucci `meucci-giochi/run-gun/`): ogni tecnica, modulo `kit/`, soglia QA e ricetta qui sotto è verificata lì e pronta al riuso.
**Regola viva:** aggiornare la tabella `Trappola | Fix` ogni volta che si conferma un bug reale o una nuova tecnica di produzione.

---

## 1. Catena di Produzione & Architettura Zero-Bundler ESM

| Pezzo | Dove nasce | Cosa diventa |
|---|---|---|
| **Motore WebGL2 patchato** | `engine/` (copia patchata 15 file di `pixelcore` 0.2.0 — **mai** sovrascrivere da `_vendor/pixelcore` senza portare le 15 patch D3D11/Mali/Mobile!) | deferred 2D G-buffer, GI, bloom, LUT `<= 256` |
| **Kit riusabile (13 moduli)** | `kit/*.js` (zero-bundler relative ESM, zero `Math.random`/`Date`, Node-import-safe) | mattone condiviso per ogni futuro gioco 2D |
| **Livelli & entità del gioco** | `src/palette.js`, `src/levels/*`, `src/painters/*`, `src/entities/*`, `src/game.js`, `fuga.js`, `menu.js` | `main.js` sottile (~250 righe) |
| **Starter clonabile** | `starter_main.js` | scena funzionante con tutti i 13 moduli `kit/` |
| **Asset 3D-to-2D (Blender 3-pass)** | `tools/blender/*.py` (`normal + material_id + depth` renderizzati 4× orto → quantizzati) | `assets/*_blender.js` dipinti con `paintBlenderAsset` (illuminati dal vivo!) |
| **Veicoli / droni top-down** | `tools/stack/veicoli.py` (`sprite-stacking` a 16–32 angoli) | `assets/stack_data.js` nel G-buffer |
| **VFX procedurali compatti** | `fx/*.js` (fork `<= 128×104`, `<= 1.4 s`, palette per bioma) + `kit/fx_manager.js` | draw call `-50–80%` (2D rect merge + buffer pool) |
| **Audio (ElevenLabs + ffmpeg)** | `tools/genera_suoni.py` → `audio-src/` → `tools/elabora_suoni.py` | `audio/{amb,sfx}/*.mp3` + `audio/manifest.json` |
| **Livelli & boss Godot (separati)** | `run_gun_godot/sprites_src/*.mjs` (stesse primitive cotte in Node) | `*_albedo/_normal/_emissive.png` + JSON livello |
| **Contratti & QA automatica** | `DECISIONS.md`, `LOOK.md`, `refs/SOURCES.md`, `tools/pagella.mjs`, `tools/playtest.mjs`, `design/verification.md` | gate oggettivi, confronto prima/dopo, 3 backend GPU |

### Catalogo dei 13 Moduli Riusabili (`kit/`)

| Modulo | Responsabilità | Garanzie chiave |
|---|---|---|
| `kit/palettes.js` | `createBiomePalette`, `paletteBudget`, `HERO_IVORY`, `SCARF_CYAN`, `verifySilhouetteContrast` | `<= 240` warn / `<= 256` hard fail, contrasto scala di grigi |
| `kit/lighting_presets.js` | `createBiomeStack`, `makeBiomeEnv`, `applyBiomeEnv`, `shouldLightNightProp`, `detectMobile` | `rimPlaneOnly`, `lights.dither <= 0.02`, `penumbra: isMobile ? 0 : 0.15` |
| `kit/surfaces.js` | `MAT` (12 preset canonici `<= 16`), `paintSkyLayer`, `paintQuaySlab`, `paintMasonryWall`, `paintBgDepth`, `paintForeFrame`, `paintWaterDock`, `paintBlenderAsset` | `gloss: 0` su ogni `formFlat`, `MAT_MAX = 32` protetto |
| `kit/jump_feel.js` | `RUN_GUN_FEEL`, `computeFallGravity`, `shouldStartSlide`, `resolveSlideCancel`, `clearInputBuffers` | Celeste feel 60 Hz: coyote 6t, buffer 6t, gravità asimmetrica `1.25×/1.65×`, `6×20`/`6×12` |
| `kit/actor_kit.js` | `createActorRig`, `aimArmsOnPose`, `computeAim8Way`, `createTelegraph`, `applyActorFlash` | `1 R.build()`/tick, `lock` prima di `kneel`, i-frame non invisibili, telegraph FSM |
| `kit/combat.js` | `WEAPONS`, `segHit`, `muzzleBacktrace`, `computeCoreHurtbox`, `computeSafeKnockback`, `createProjectilePool` | proiettili in pool SoA (0 GC), collisione swept anti-tunneling |
| `kit/entities.js` | `createEntityRegistry`, `createEntityManager` (`spawn`, `update`, `draw`, `onHit`, `onDie`) | archetipi pluggabili, query AABB, pruning deterministico |
| `kit/fx_manager.js` | `createFxManager`, `palettesForBiome`, `createFxRng`, `fxSeed`, `impactFrame` | pool buffer, 2D rect-merge, split `back`/`front`, palette per bioma (`P_FX -> P_LUT`) |
| `kit/feel_bridge.js` | `JUICE_PRESETS`, `createFeelBridge`, `playGamepadRumble` | `app.loop.hitstop` (preserva input buffer), trauma, `cam.kick`, duck audio |
| `kit/audio_director.js` | `DUCK_PROFILES`, `createAudioDirector` | `enterScene`, `enterBoss`/`exitBoss`, `lowHpTick`, ducking dinamico, volume/muto persistenti |
| `kit/score_loop.js` | `createScoreLoop`, `computeLevelRank`, `saveScoreWithRank` | combo `×1..×4` (decadimento 3,5 s), popup mondo, medaglia `S/A/B/C` |
| `kit/ui_chrome.js` | `drawBeveledPanel`, `drawCentered`, `drawHeartRow`, `drawWeaponBadge`, `drawFlarePips`, `drawBossBar`, `drawIris` | centratura esatta con `measure()`, `drawIris` a bande da 4 px (`-75%` draw call) |
| `kit/touch_controls.js` | `createTouchControls`, `computeTouchLayout`, `quantizePad8Way`, `shouldAutoShowTouch` | multitouch 8-way, `AUTO` fire, preset `platformer`/`topdown`, `0` overlap HUD, `0` blur CSS |

---

## 2. Regole Grafiche, Illuminazione & Silhouette

1. **La luce si calcola, non si dipinge.** Ogni volume ha normali reali (`formPlane`, `formRound`, `formRelief`, `formRidged`, `formBevel`, `formFacet`, oppure 3-pass `paintBlenderAsset`). Un rettangolo `formFlat` su un volume è una carta piatta.
2. **Separazione su 3+ bande in scala di grigi.** Cielo/sfondo (`bg2`), architettura intermedia (`bg1`), piano di gioco (`play`) e cornice (`fore`, 10–20% in 2–3 toni ink) devono staccarsi nettamente in bianco e nero.
3. **Eroina sempre leggibile contro il fondo.** Contrasto cromatico e di luminanza verificato (`HERO_IVORY` + `SCARF_CYAN` → `9.95:1` su mattone notturno, `6.21:1` su terracotta diurna) + ombra di contatto persistente in volo (`ground: (x, y) => L.topY(x)`).
4. **Caldo contro freddo, zero flooding `light > 2.0`.** Lampioni notturni `<= 1.1`, insegne al neon con `addAreaLight` morbide, finestre in griglia ordinata `emis 70–95`, fari lontani `emis <= 60`, in giorno (`day: true`) spegnere categoricamente luci di navigazione e luce ciano del protagonista (`shouldLightNightProp(env)`).
5. **Niente griglie ripetute, dettagli agganciati.** Variare finestre, corsi di muratura (`paintQuaySlab`/`paintMasonryWall`), tetti (ardesia/catrame/padiglione) e gruppi di alberi con seme deterministico; ogni dettaglio poggia su una struttura reale.
6. **Cielo dedicato su `z: 1.0`.** Usare `paintSkyLayer` (`skyGradient` >= 12–14 passi + `cloudField` + `starField`) con `grade.ditherFar: 0` per azzerare le fasce piatte (`largestFlat <= 2.5%`) e il retino sull'orizzonte.
7. **Sfondi rigidi (`rigid.mjs --noair`).** Ogni effetto di pioggia, nebbia, critters o pulviscolo usa `r.fx.style({ air: true })` (resettando subito `air: false`) così i piani `sky`/`far`/`mid` restano al `0.00%` di deriva luminosa nello scorrimento.
8. **Ricette verificate (Web & Godot):**
   - *Case liguri / facciate*: `paintCasaLigure`, `paintMagazzino`, `paintCapannone` con fianco in ombra, tetto inclinato (`buildRoof`), cornicione, finestre a telaio cavo (anello!).
   - *Riflessi su acqua e asfalto*: `bakeReflection` sui bacini + `r.fx.streak` sotto fari/lampioni; fari con 4 fasce annidate a bassa alfa (`0.016–0.030`), mai pale opache.
   - *Boss Blender 3-pass*: script headless `tools/blender/*.py` → `paintBlenderAsset(..., { flipX })` (pre-quantizzando le normali canoniche prima di negare `nx` per simmetria esatta).
   - *Cascata & raggi Godot*: `shaders/cascata.gdshader` (accelerazione quadratica + creste a 3 gradini + spuma) e raggi a 3 lame a bassa alfa con pulviscolo figlio.

---

## 3. Animazione, Acting & PixelFX

1. **Un solo `R.build()` per tick.** Calcolare le pose delle braccia *prima* del build con `aimArmsOnPose` (`kit/actor_kit.js`) usando la predizione chiusa della spalla (`predictShoulder`): evita 4–5 rebuild/tick e GC inutile.
2. **I-frame mai invisibili (`engine/anim/rig.js:28`).** Non nascondere mai lo sprite: lampeggiare il riempimento interno (`applyActorFlash`/`restoreActorColors`) conservando contorno scuro e occhio leggibili.
3. **Telegraphing equo (`0.30–0.45 s`).** Ogni nemico/boss usa `createTelegraph(windup, active, recovery)` prima di sparare o colpire (glint/carica/postura + suono), più hit-flash di 2 tick sul corpo intero, recoil di busto/canna e scia `createAfterimages` su scivolata/wall-jump.
4. **PixelFX compatti e in pool (`kit/fx_manager.js`).** Canvas `<= 128×104`, durata `<= 1.4 s`, buffer pool (0 allocazioni), merge 2D dei rettangoli (`-50%` a `-80%` draw call), doppio passo `draw(fx, 'back' | 'front')` intorno agli attori, origine centrata per spari 8-way con `angle`, e palette coerenti col bioma (perché `P_FX` gira **prima** di `P_LUT`).
5. **Determinismo rigoroso (`rngFx`).** Effetti, particelle, piume, critters e meteo usano **sempre** `rngFx` o `hash1(tick, ...)` e **mai** `rng()` di gioco né `Math.random()`.

---

## 4. Gameplay Feel, Controlli & Audio Director

1. **Fisica Celeste su tick fisso 60 Hz + input latch (`kit/jump_feel.js`).** Coyote `0.10 s` (6 tick), jump buffer `0.10 s` (6 tick, azzerato in `reset()`), salto variabile, gravità asimmetrica (`1.25×` tenuto / `1.65×` rilasciato), apex hang (`|vy| < 40`), corner/ledge correction `4 px`, wall-jump (`3 px` probe) + wall-slide con posa dedicata, scivolata jump-cancelable, drop-through in corsa (`giù + salto` su passerelle one-way).
2. **Mira 8-way & hurtbox generosa (`kit/actor_kit.js`, `kit/combat.js`).** Controllare sempre `lock` **prima** di `kneel` (permette diagonale in basso da terra in lock-aim e diagonale in alto in ginocchio); hurtbox giocatore stretta nel torso (`6×20` in piedi, `6×12` in ginocchio/scivolata), proiettili giocatore con `segHit` swept + `muzzleBacktrace`, knockback mitigato vicino ai baratri (`±48` vs `±95`).
3. **Hitstop che non mangia gli input (`kit/feel_bridge.js`).** Usare `app.loop.hitstop(ticks)` + `frozenUpdate(dt)` (incluso in `menu.js` se lo sfondo è una demo live!) invece di congelare il loop a mano.
4. **Audio Director (`kit/audio_director.js`).** Tracce distinte giorno/notte/boss (`music`, `music_day`, `music_boss` con crossfade su ingresso/morte boss), 3 varianti per i suoni frequenti (`shot`, `step`, `hit_metal`), `low_hp` cadenzato, ducking dinamico di musica e ambiente durante esplosioni/colpi, bus UI nativo (`ui_move`, `ui_select`, `ui_back`) nei menu, volume/muto persistenti in `localStorage`.

---

## 5. Parità Mobile, Menu Touch & Anti-Stutter

1. **Viewport & CSS nativi (`index.html`).** `viewport-fit=cover`, `100dvh`, `touch-action: none`, `user-select: none`, `-webkit-tap-highlight-color: transparent`, `overscroll-behavior: none`, prompt puro CSS/DOM per ruotare in orizzontale sui telefoni portrait.
2. **Controlli touch consapevoli della scena (`kit/touch_controls.js`).** Auto-show su dispositivi touch o `?touch=1`; nascosti sul `menu` (`data-preset="menu"`) per tap diretti su titolo/livelli/iniziali; `platformer` nei livelli a scorrimento; `topdown` in `fuga.js` (nasconde `JUMP`/`LOCK`/`SPEC`); `0` overlap con HUD superiore (`<= 11%` H) e barra boss.
3. **Caricamento progressivo & loop protetto.** `createRendererAsync` + `onProgress` con yield `rAF + setTimeout(0)` tra gli stadi; `quality: 'low'` e `desynchronized: false` su mobile; **zero `backdrop-filter`** sopra il canvas WebGL attivo; `requestAnimationFrame` prenotato per primo con `try/catch`; WebAudio `src.start()` sempre prima di `src.stop()`.

---

## 6. Cancelli QA Obbligatori (Prima di Ogni Consegna)

```powershell
# 1. Suite automatica completa (syntax, Mali GLSL lint, palette <=240/256, MAT <=24/32, 10/10 feel, mobile 844x390, 5/5 ?demo=1, 4/4 GPU strict)
node tools/playtest.mjs --gpu

# 2. Rigidità degli sfondi scorrevoli (target 0.00% light su sky/far/mid)
node tools/rigid.mjs --noair

# 3. Pagella grafica con confronto prima/dopo + viste normal/depth/light/albedo/shadow
node tools/pagella.mjs --nome <tag> --confronta <base>
```

- **Soglie `pagella.mjs` (`look.mjs`)**: `flat <= 22%`, `largestFlat <= 2.5%`, `contrast >= 0.11`, `hueEntropy >= 1.5 bit`, `palette <= 240` (hard `<= 256`), `materialCount <= 24` (hard `<= 32`), normali vive `bg1/bg2 >= 50%`, `play >= 35%`, **zero hatching `light > 2.0`**.
- **Matrice 3 backend GPU (`shot.mjs --strict`)**: `--gpu vulkan`, `--gpu hardware` (Windows ANGLE D3D11), `--gpu swiftshader --q=low --hud`, più viewport mobile `844×390` `?touch=1` → **`0` console / exception / request / GL errors**.
- **Visual Critic indipendente (`<= 5` round)**: ispezionare sempre gli screenshot (`foglio.png`, `foglio_normali.png`, scala di grigi, boss, mobile) rispetto a `LOOK.md` e registrare i verdetti in `design/verification.md`.

---

## 7. Trappole Già Pagate (`Trappola | Fix`)

| Trappola | Fix |
|---|---|
| Sovrascrivere `run_gun/engine/` da `_vendor/pixelcore` rompe D3D11 e Mali | `engine/` ha **15 file patchati** (`rimPlaneOnly`, `noUnroll`, Mali `highp`, FBO probes, `createRendererAsync`): vendere sempre questa copia patchata finché le patch non vanno upstream |
| Chrome Windows (ANGLE D3D11 `fxc`) crasha (`0xC00000FD`) su `composite` o impiega ~90 s | Impostare `rendererOptions: { rimPlaneOnly: true }`, tenere `noUnroll` in `engine/gfx/gl.js` e collaudare **sempre** con `--gpu hardware` oltre a `--gpu vulkan` |
| GPU ARM Mali (Android) rifiuta shader con `S0032: no default precision` | Vietati costruttori di array (`vec2[4](...)`), array locali/globali nei fragment shader e `uniform` array senza `highp` esplicito; verificare col lint Mali in `playtest.mjs` |
| `EXT_color_buffer_half_float` su Android non garantisce `RG16F`/MRT misti, e `desynchronized: true` dà schermo nero | Eseguire probe FBO `4×4` reale in `createContext()`/`gi.js`, disattivare `desynchronized` su mobile e partire con `quality: 'low'` |
| `materialId()` lancia errore dopo una campagna multi-livello | `MAT_MAX = 32` è globale per tutta la sessione pagina: centralizzare `<= 16` preset canonici in `kit/surfaces.js` e asserire `materialCount() <= 24` |
| `buildPalette()` lancia errore o colori sbagliati entrando in un secondo bioma | Tenere ogni bioma `<= 240/256` (`paletteBudget`), consolidare rampe sovrapposte (`TEAL`/`CYAN`) e chiamare `preloadPalette(env.palette)` (mai hardcodare `'porto'`) |
| PixelFX con colori violetti/estranei escono sporchi in `pescatori` | `P_FX` (pass 5) gira **prima** di `P_LUT` (pass 7): i pixel FX vengono snappati alla palette del bioma attivo → usare palette FX per bioma (`palettesForBiome`) |
| `lights.penumbra > 0` crolla gli FPS su smartphone anche con `q=low` | `penumbra` triplica i raymarch delle ombre e non si spegne da solo su `q=low`: forzare `penumbra: isMobile ? 0 : 0.15` |
| Cerchi duri attorno ai lampioni su strade/pavimenti `formFlat` | Tenere sempre `gloss: 0` su ogni superficie `formFlat()` e `lights.dither <= 0.02`; riservare `gloss > 0` a superfici inclinate/curve |
| Macchie neon verdi/ciano sulle facciate diurne in `pescatori` | Gating obbligatorio con `shouldLightNightProp(env)` (`!day`): spegnere luci di navigazione porto e luce ciano del protagonista di giorno |
| `rigid.mjs --noair` fallisce perché pioggia/nebbia/critters muovono la luce di sfondo | Wrappare tutti gli effetti atmosferici/meteo in `r.fx.style({ air: true })` e ripristinare subito `air: false` |
| Effetti visivi (`explode()`, piume, critters) cambiano il tick di vittoria di `?demo=1` | Mai chiamare il `rng()` di gioco o funzioni di gioco da effetti visivi: usare `rngFx` isolato o `hash1(tick, ...)` |
| `Lock-Aim + Giù + Destra` fa accovacciare invece di mirare in diagonale basso | In `computeAim8Way` controllare `lock` **prima** di `kneel`; in `reset()` svuotare il buffer del salto (`clearInputBuffers`) |
| Scivolata blocca il salto o la discesa dalle passerelle (`giù + salto`) | Consentire jump-cancel sulla scivolata (`resolveSlideCancel`) e far bypassare la scivolata a `giù + salto` su tile one-way |
| Eroina o nemici spariscono lampeggiando durante gli i-frame o rebuildano il rig 4–5×/tick | Usare `applyActorFlash` (flash interno, contorno+occhio visibili) e `aimArmsOnPose` prima di un solo `R.build()` per tick |
| Cornice finestra dipinta piena nasconde vetro/persiane; particelle solid color fango | Dipingere le cornici come **anello** (z-test scarta ciò che sta dietro); per piume/scaglie usare `r.fx.style({ blend: 'alpha', lit: false })` |
| `paintBlenderAsset` con `flipX: true` mostra ombre asimmetriche sul boss | Pre-quantizzare la normale canonica prima di negare `nx` (evita il tie-break di `Math.round(-2.5)`) |
| Tappi/click sul menu persi a intermittenza mentre gira la demo di sfondo | `app.loop.hitstop` chiama `frozenUpdate(dt)` consumando `input.pointer.pressed`: processare l'input menu anche in `frozenUpdate(dt)` |
| Pulsante `B` sul pad Xbox conferma e torna indietro insieme nel menu | Separare `PAD[1]` solo su `['cancel']` (sparo su `X`/`RB`/`RT`) e non legare `attack` alla conferma menu |
| `backdrop-filter: blur()` su overlay DOM/HUD sopra WebGL causa scatti `> 100 ms` | Vietato `backdrop-filter` sugli overlay attivi (touch controls, HUD, rotate prompt): usare fondi solidi/traslucidi `rgba(...)` |
| Caricamento iniziale sembra congelato su mobile / D3D11 | Usare `createRendererAsync` + `onProgress` con yield `rAF + setTimeout(0)` tra gli stadi di compilazione shader |
| `SimpleHTTPRequestHandler` Python in test Playwright dà `ERR_CONNECTION_REFUSED` su 30+ moduli ESM | Usare `ThreadingHTTPServer` con `request_queue_size = 128` (o `tools/serve_rungun.mjs`) |
| Oggetti isometrici da spostare (`nove-metri/`): ombra incollata alla figura, ordine sbagliato, clic sul vuoto | Rendere in Blender figura e ombra **separate** (shadow catcher), tutte le ombre prima delle figure, ordine topologico sulle caselle (non per `x+y`), clic con maschera alpha; `_blender/stanza.py` + `impacchetta.py` fanno atlante e origini |
| Due Blender insieme con una scheda da 8 GB: blocchi di 3 minuti a immagine | Un processo alla volta (2-8 s a immagine); scrivere i dati (`.json`) subito dopo ogni oggetto, non alla fine, o un processo fermato li perde |
| `makeBiomeEnv(mood, { palette: 'x' })` non applica la palette (opzione ignorata in silenzio): `starter_main.js` girava senza palette, `'porto'` non registrata = colori non quantizzati | Passarla dentro `env`: `makeBiomeEnv(mood, { …, env: { palette: PAL.id } })`; controllare che la console NON dica `palette "…" is not registered` |
| Con la palette accesa: bande ad anelli nel bagliore di un lampione e chiazze blu/marroni sulla pietra | La LUT fa dithering solo fra due colori vicini **della stessa rampa** (croma ×4, `MAX_DITHER_DIST` 0.25): ogni tono di luce deve avere la sua rampa. Pietra in ombra = rampa luna sopra l'ambiente; luce mista (coda del lampione + luna) = rampa lampione debole con `fill` = ambiente + quota di luna; bagliore vicino alla fiamma = intera rampa del materiale con `factors` fino a ~2,4. **Mai** allargare `lights.dither`/`grade.dither` (lo dice `ditherNotice`). Misurare senza browser con `tools/palette_copertura/` (18/12, starter: pavimento 5,1 → 2,5; muro 27% → 0,2% di pixel senza vicino) |
| Un `// @ts-check` sul punto d'ingresso non basta: errori veri passano per «solo tipi» | Controllare tutto il grafo con `npx -y -p typescript@5 tsc --noEmit --allowJs --checkJs --target es2022 --module esnext --moduleResolution bundler --skipLibCheck src/game.js` (VSCode senza jsconfig guarda solo i file col `@ts-check`). Il 18/12 ha trovato `createTelegraph(0.32, 0.08, 1.2)` (vuole un oggetto: tempi ignorati) e `prewarm([[w, h]])` senza conteggio (`NaN`: nessun buffer preparato) |
| Tipi JSDoc: `@typedef {import(...).X} X` ripetuto in più moduli collide nei barrel `export *` (TS2308); `Object.freeze({...})` rende i valori tipi letterali (`bg: 724502`); `0xRRGGBB`, `…` o `±` subito dopo un parametro opzionale `[nome]` rompono il parser (TS1125/TS1127) | Alias con `/** @import { X } from '...' */` (non riesporta); tipo esplicito o `{ -readonly [K in keyof typeof X]: number }` sui `freeze`; nei commenti scrivere «24-bit RGB» / «-» / «either way». `vendor/pixelfx` non si tocca (copie non modificate, `NOTICE.md`) |
| Canvas unico disegnato a 640 px e mostrato a 366 px sul telefono: scritte da 7-8 px diventano illeggibili (~4,5 px veri) | Sul telefono dare al canvas una larghezza logica vicina a quella dello schermo (MIM Claw: 640 → 460) e meno personaggi; testo canvas × (px CSS / larghezza logica) mai sotto ~9 px (22/12) |
| Nemico che resta addosso dopo il colpo: la barra si svuota da sola anche se il giocatore è solo distratto (Meucci Slug: morto in 5 s da fermo) | Dopo il contatto il nemico rimbalza indietro (~0,9 s) e l'invincibilità dura 1,4 s; i nemici partono quando ti vedono, non tutti al secondo 0. Provare SEMPRE 8 s senza toccare nulla |
| Messaggio a 1 o 2 righe sopra i comandi: i pulsanti si spostano proprio mentre si tocca | Altezza minima fissa per due righe sulla riga dei messaggi |
| Gioco a messaggi (La Firmetta): tarare le barre «a occhio» lascia finali irraggiungibili e battute che non escono mai | Far giocare anni interi in automatico (tutti sì, tutti no, metà) prima di pubblicare: 3 s ciascuno. Per le prove d'abilità, giocatore simulato con 0,3 s di ritardo: deve vincere bene con le barre alte e per un soffio con le basse (22/12) |
| Gag in 3D con teste e oggetti già pronti | `firmetta/_blender/scene.py`: 12 ritratti, 12 scene e la mano in ~1 minuto su GPU; `--solo sc_nome` per rifarne una, `--bozza` per vederle in fretta |
| Con pixelcore 0.4.0 `rimPlaneOnly` + `noUnroll` non bastano più in Direct3D 11: `composite` 25-42 s, `fx` 14-25 s, `matter` oltre 45 s (La Colata, 27/12/2026) | `la-colata/engine/gfx/snello.js`: gli uniform che il gioco non cambia mai diventano costanti e i rami spenti si tagliano dal testo dello shader (composite 3-6 s, fx < 1 s, matter 1,6 s; immagini identiche byte per byte, `?snello=0` per confronto) |
| L'avvio in D3D11 sembra veloce solo perché Chrome ha gli shader in cache | Misurare ogni shader con un profilo di Chrome nuovo e nessun `--use-angle` |
| Simulazione a celle (`createMatter`): il giocatore può vincere un livello senza fare nulla, o il risultato cambia dopo il fischio | Partite automatiche «niente» e «vinci» su ogni livello a ogni modifica: «niente» deve perdere qualcosa, «vinci» deve salvare tutto; a partita finita congelare il conteggio |
