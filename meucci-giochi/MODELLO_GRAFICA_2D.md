# Modello per i giochi 2D in pixel art — metodo e tecniche (dal Run & Gun)

Questo è il riferimento per i prossimi giochi 2D a pixel (motore **pixelcore** sul web, **Godot 4** per le versioni
installabili). È il gemello di `MODELLO_GRAFICA_3D.md` (flipper e diorama).
Il gioco di riferimento è il **Run & Gun** (in questo repo `run-gun/`, sorgenti Godot in `run-gun/godot/`; sul PC
`G:\Progetti_Giochi\run_gun` e `G:\Progetti_Giochi\run_gun_godot`): ogni tecnica qui sotto è usata lì e si può
copiare da lì. Le foto prima/dopo del primo giro sono in `run-gun/grafica/`.
**Va aggiornato ogni volta che introduciamo una tecnica nuova o scopriamo una trappola.**

## 1. Catena di produzione

| Pezzo | Dove nasce | Cosa diventa |
|---|---|---|
| Livelli web (sfondi, edifici, terreno, luce) | `run_gun/main.js`, dipinti a codice con le primitive di pixelcore (forme, materiali, normali) | cotti al caricamento, luce calcolata dal motore |
| Livelli Godot | `run_gun_godot/sprites_src/<livello>.mjs` (stesse primitive, cotte in Node) | `godot/assets/livello/<id>_<strato>_{albedo,normal,emissive}.png` + `<id>.json` |
| Figure e boss Godot | `sprites_src/sheet.js` (eroina, soldati), `sprites_src/guardiano.mjs` (il boss) | atlanti `*_albedo/_normal/_emissive.png` + json dei rettangoli |
| Effetti dal vivo | Godot: shader (`shaders/cascata.gdshader`), particelle, `PointLight2D`/`DirectionalLight2D` | sopra gli strati cotti |
| Pagella grafica | `run_gun/tools/pagella.mjs` | `shots/pagella/<nome>/` foto, metriche, confronto prima/dopo |

Comandi:
- Ricuocere un livello Godot: `node sprites_src/giungla.mjs godot/assets/livello`, poi
  `Godot_v4.7.2-stable_win64_console.exe --headless --path godot --import`.
- Pagella: `PX_PORT=8091 node tools/pagella.mjs --nome dopo1 [--solo porto,giungla] --confronta prima`
  (server statico di `run_gun` già acceso sulla porta; Chrome con `PX_GPU=vulkan` su Windows).
- Demo come prova che la grafica non ha toccato il gioco (web):
  `node <pixelcore>/scripts/node-run.mjs main.js --params "demo=1&level=N" --ticks 20000 --until "s.won" --state`
  deve dare **lo stesso tick di vittoria, punteggio e morti** di prima. Godot usa `randomize()`: lì si controlla
  solo che la demo arrivi alle stesse fasi, e che il JSON del livello (griglia, nemici, checkpoint) sia identico.

## 2. Le regole (in ordine di importanza)

1. **La luce si calcola, non si dipinge.** Ogni volume ha le sue normali: fronte, fianco girato, tetto inclinato,
   smussi sugli spigoli, cupole sui sassi e sulle nocche, incavi con le pareti rivolte all'interno. Un rettangolo con
   `formFlat` su un volume è una «carta pallida»: la luce non lo modella (le case vecchie del porto dei pescatori).
   In Godot le normali vanno nell'atlante (`CanvasTexture` con `normal_texture`), così le luci 2D lo modellano.
   **Mai `draw_rect` per un oggetto che deve sembrare solido** (il Guardiano era 28 `draw_rect` nel colore del tempio).
2. **Valori separati, controllati in bianco e nero.** Piano di gioco, edifici e fondo devono stare su tre valori
   diversi. Il primo giro delle case liguri era «confusionario»: in scala di grigi case, paese di fondo, banchina e
   cielo erano tutti lo stesso grigio medio. Rimedio: fondo più chiaro e semplice (masse pallide, poche finestre
   rade), foschia più densa sul piano vicino, banchina più calma e più scura.
3. **Un freddo contro il caldo.** Un livello tutto in ocra/sabbia è piatto: i tetti d'ardesia grigio-blu, le ombre
   viola, il mare, il basalto del boss contro le rovine ocra danno il contrasto. Le ombre non si fanno scurendo
   l'albedo ma girando la normale.
4. **Niente griglie ripetute.** Finestre di tipo diverso per casa (vera, finta dipinta, murata, persiane chiuse,
   socchiuse, aperte), blocchi di muratura di larghezze e altezze diverse per corso, alberi a gruppi con radure
   (a passo fisso sono i denti di un pettine), seme per edificio.
5. **I dettagli si agganciano a qualcosa.** L'insegna sulla fascia della bottega, non sospesa sul muro; i panni fra
   due finestre vere; le colature di muschio sotto un giunto.
6. **La grafica non tocca il gioco.** Il codice visivo non consuma il generatore casuale del gioco e non chiama
   funzioni di gioco che lo fanno (vedi le trappole). Verifica: demo con lo stesso tick di vittoria.

## 3. Ricette

### Edificio (le case liguri, `paintCasaLigure` in `main.js`)
- Volume: fronte + **fianco** in ombra dove la casa supera la vicina; case alte e strette accostate a schiera, larghezze
  e altezze da una funzione pura del seme (`schiera(x, w, h, i)`), così due giri danno la stessa via.
- Tetto con `buildRoof` (`slope`/`hip`, `rows: 'shingle'`, rampa ardesia), gronda sporgente, comignolo con `paintBox`.
- Facciata: grana con poca usura (0,15), lesene d'angolo, zoccolo con macchie di salsedine, scrostature e una crepa,
  cornicione con dentelli, marcapiano, cornici chiare intorno alle finestre, davanzali, balconi con ringhiera e gerani.
- Piano terra: portico, portone con finestra a grata, o la bottega con la saracinesca e l'insegna sulla fascia.
- Rampe di colore proprie del livello (rosso pompeiano, arancio, salvia, ardesia) e i mix con la luce del sole e
  dell'ombra; il totale della palette resta ≤ 256.

### Capannoni e magazzini (`paintMagazzino`, `paintCapannone`)
- Mattone o cemento con il fianco, tetto `pitched` in lamiera a doghe o a shed (falde in luce + vetrate scure),
  lesene ogni 48 px, finestre a nastro con l'architrave in ombra e il davanzale in luce, alcune accese (emissivo),
  qualche vetro rotto, portone di carico con la saracinesca a metà, pluviale.

### Muratura antica (`paintMuratura` in `giungla.mjs`)
- Corsi di altezze diverse (12-16 px), blocchi larghi 18-44 px sfalsati per corso; per blocco: spigolo alto in luce
  (normale in su), giunto sotto e a sinistra in ombra, fianchi girati, un passo di tono suo, pietra butterata.
- Pochi blocchi caduti (2%) e angoli scheggiati: non di più, sennò il muro diventa una scacchiera nera.
- Muschio su una parte dei giunti alti con colature corte e sparse.

### Terra, roccia, acqua
- Terra: vena d'argilla ondulata, fondo più scuro, sassi a cupola (normale radiale), radici che corrono di traverso.
- Parete del fiume: roccia bagnata a corsi + `cliffFace` (faccette) + colature verdi, al posto del vuoto nero.
- Cascata (`shaders/cascata.gdshader`): colonne da 1 px che scorrono a velocità diverse e **accelerano scendendo**
  (spazio ∝ quadrato della quota), **creste** (onda lenta sulle colonne quantizzata a 3 gradini), labbro in luce
  sfrangiato in cima, **spuma che ribolle** al piede (macchie 2×3 px che salgono) invece di una sfumatura ferma;
  nebbiolina e **spruzzi** a particelle (gocce veloci con gravità che ricadono nella pozza).

### Raggi di sole fra le foglie (Godot)
- Un raggio nel buco fra due ciuffi della chioma, ruotato come il sole, additivo e non illuminato; texture a **tre lame**
  di larghezza e forza diverse (non una barra liscia), più forte in alto e spento prima di terra.
- Alfa bassa che respira (0,05-0,15) e si spegne con la pioggia: i raggi non devono bruciare i chiari.
- **Pulviscolo**: 10 puntini figli del raggio (coordinate locali, ruotano con lui), lentissimi, con alfa legata a quella
  del raggio: si vedono solo dentro la luce.

### Boss e figure in Godot (`guardiano.mjs` → `guardiano.gd`)
- Atlante di parti cotte in Node scrivendo a mano colore e normale per px (blocchi smussati, cupole, incavi, crepe,
  muschio); nel `_draw` `draw_texture_rect_region(gtex, dest, src, modulate)`. Il busto che esce dal terreno è la
  stessa texture tagliata dall'alto (`src` alto quanto la parte fuori terra). Lampo del colpo = `modulate` > 1.
- Le parti che brillano (rune, occhio) restano disegnate a parte in un nodo additivo non illuminato.
- Materiale scelto per **staccarsi** dal fondo (basalto freddo contro le rovine ocra).

### Cielo e foschia (pixelcore)
- Rampa del cielo con abbastanza passi (14): con 8 si vedeva una fascia grigio-blu.
- Foschia `day` con i pavimenti alzati sul piano vicino (`floor: { near: 0.34, far: 0.5 }`) e un colore lilla:
  allontana il paese di fondo dalle case di gioco.
- Nuvole: `createCloudDrift` con un secondo strato di veli (`kind: 'wisp'`) nei toni del cielo.

### Effetti
- Il nemico volante abbattuto (gabbiano) **non esplode**: piume che volano col vento (`g.wind.at`) e il corpo che cade
  ruotando e si posa sul tetto. Le folate di vento: poche righe corte, solo nel 40% alto dello schermo, alfa bassa.

## 4. La pagella (le soglie)

`pagella.mjs` fotografa ogni livello a x fisse (web con `shot.mjs`, Godot con Movie Maker a 60 fps, ultimo
fotogramma dopo 330 tick), con le viste normali/profondità sul web, e calcola le metriche di `look.mjs`:
`flat ≤ 22%`, `contrast ≥ 0,11`, `largestFlat ≤ 2,5%`, `hueEntropy ≥ 1,5 bit`, palette ≤ 256 (solo web), più la
quota di normali «vive» per piano. Ogni fase si chiude solo se la pagella **migliora o tiene, senza rossi nuovi**,
e con un'occhiata alle foto ingrandite (le metriche non vedono il «confusionario»: per quello, scala di grigi).

Risultati del primo giro (prima → dopo): pescatori `largestFlat` 15-16% → 10-13%; porto normali vive 24,7% → 32,1%,
`flat` 35 → 31,7; giungla a x 900 contrasto 0,103 → 0,203, rossi 3 → 1. I rossi rimasti sono soprattutto cielo e
foschia (grandi zone piatte volute).

## 5. Trappole già pagate

- **Cornice piena davanti al vetro**: una cornice di finestra dipinta piena a profondità più vicina rifiuta il vetro
  e le persiane dipinti dopo (lo z-test di pixelcore scarta il px se ce n'è già uno più vicino). La cornice va
  dipinta come **anello**; zoccolo, scrostature e crepe sul piano del muro.
- **Particelle «solid» col colore del batch**: prendono lo stile corrente e sono uscite color fango. Le piume sono
  disegnate a mano con `r.fx.style({ blend: 'alpha', lit: false })` + `r.fx.rect`.
- **Effetti che consumano il caso del gioco**: `explode()` usa `rng()` e mette il fermo immagine; chiamarla per un
  effetto visivo cambia la partita (la demo è passata da tick 4333 a 4412). Per gli effetti usare `hash1` col seme.
- **Foschia `day`**: di default i pavimenti sono 0,10 (vicino) e 0,42 (lontano): il piano vicino resta troppo nitido
  e si confonde con le case. Alzarli.
- **Rampa di cielo corta** = fascia visibile.
- **Godot `randomize()`**: la demo non è ripetibile; il confronto si fa sul JSON del livello e sulle fasi raggiunte.
- **Godot: un video aperto non si sovrascrive** (file bloccato): scrivere con un nome nuovo.
- **Chrome su Windows usa Direct3D 11, non Vulkan**: la pagina pubblicata è andata in `[gl] link failed for
  composite`. Il compilatore HLSL (fxc) che ANGLE chiama al link ha esaurito lo stack sullo shader composite con
  entrambi i rami del rim: il processo GPU muore (0xC00000FD) e il log resta vuoto. In più fxc **srotola ogni ciclo a
  limiti costanti**: gli shader GI impiegavano 12-15 s l'uno, ~90 s per partire. Correzioni nel motore del gioco:
  `rendererOptions.rimPlaneOnly` (compila solo il ramo `rim.plane`, l'unico usato) e `noUnroll` in `engine/gfx/gl.js`
  (solo su Direct3D somma al limite di ogni `for` un uniform mai impostato, così il ciclo resta ciclo): avvio in
  ~12 s al primo caricamento. **Collaudare sempre anche con `--gpu hardware`** (harness pixelcore = D3D11 su
  Windows), non solo con Vulkan; `--verbose` mostra l'uscita del processo GPU, `WEBGL_debug_shaders` l'HLSL.
- **Telefoni Android con GPU Mali: niente costruttori di array negli shader** (`vec2[4](…)`, `const float W[5] =
  float[5](…)`): il driver li rifiuta con `S0032: no default precision defined for variable 'vec2[4]'`, anche se
  WebGL2 li ammette e sul PC passano. Al loro posto una funzione con le scelte in fila (`k == 0 ? … : k == 1 ? …`) o
  una formula (il retino di Bayer 4×4 = due livelli 2×2). Prima di pubblicare: `grep` dei costruttori di array.
- **Telefoni Android (Mali / Adreno, es. Redmi Note 15): precisione array, FBO float e `desynchronized`**:
  - Anche gli array locali/globali (`float w[4]`, `vec2 g_P[4]`) e i `uniform` array senza qualificatore di precisione
    esplicito possono attivare `S0032` su driver Mali: evitare array locali/globali nei fragment shader (`vec4` /
    scalari con helper) e mettere sempre `highp` esplicito su tutti i `uniform ...[...]`.
  - `EXT_color_buffer_half_float` da solo non garantisce FBO `RG16F` né MRT misti `[RGBA16F, RG16F]`/`[RGBA16F, RGBA8]`:
    fare sempre un probe 4×4 reale in `createContext()` / `gi.js` con fallback sicuro.
  - `desynchronized: true` su WebGL2 provoca schermi neri, flicker o `webglcontextlost` su Android Chrome: disattivarlo
    su mobile e partire con `quality: 'low'` su smartphone, mantenendo `#err` leggibile in alto con `webglcontextlost`.
- **Barra di avanzamento reale all'avvio**: la compilazione degli shader e il bake iniziale bloccano il thread JS se
  eseguiti in un unico blocco sincrono. Usare `createRendererAsync` + `onProgress` cedendo un frame di paint
  (`requestAnimationFrame` + `setTimeout(0)`) tra gli stadi così la barra avanza davvero su telefono e Windows D3D11.

## 6. Skill e strumenti

- Skill `pixelcore` (stile, scene, superfici, controlli) e `pixelcore-windows-workflow` (avvio Vulkan, `shot.mjs`).
- Skill `pixel-2d-playbook`: queste regole in forma di cancelli, da caricare all'inizio di un lavoro grafico 2D.
- `shader-art-coding` per gli shader Godot (cascata, raggi fra le foglie).
