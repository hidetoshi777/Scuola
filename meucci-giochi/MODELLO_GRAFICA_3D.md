# Modello per i giochi 3D — metodo e tecniche (dal flipper NEON 2049)

Questo è il riferimento per i prossimi giochi in three.js + Blender del repository.
Il gioco di riferimento è `flipper-2049/`: ogni tecnica qui sotto è usata lì e si può copiare da lì.
**Va aggiornato ogni volta che introduciamo una tecnica nuova o scopriamo una trappola.**

## 1. Catena di produzione

| Pezzo | Dove nasce | Cosa diventa |
|---|---|---|
| Geometria e PBR (mobile, hardware, pezzi mobili) | `_blender/prepara_pbr_2049.py` (pre-tinta Poly Haven `512×512`) + `costruisci_hardware_2049.py`, da `src/layout.json` | `assets/*.glb` (con texture WebP native) |
| Arte del piano (albedo, normal, roughness, emissive) | `_blender/genera_piano_2049.py` | `assets/playfield_*.webp` |
| Luce cotta sul piano | `_blender/bake_luce_piano_2049.py` (Cycles GPU, ~30 s) | `assets/playfield_2049_light.webp` + `.json` (scala) |
| Plastiche serigrafate, marquee | `_blender/crea_plastiche_2049.py`, `crea_marquee_2049.py` (+ `marquee_art_banana.png` da Nano Banana o fallback `render_marquee_bg_2049.py` Cycles) | atlanti incorporati nei `.glb` |
| Suoni | `_strumenti/genera_sfx_2049.py` (ElevenLabs) | `assets/sfx/*.mp3` |
| Ambiente a 360° per i riflessi | `_buildNeonStudioEnv` in `scene3d.js` (stanza virtuale scura con barre HDR a 0 KB, cotta con `PMREMGenerator`) | `scene.environment` + fallback pallina su mobile |

Regole:
- **Una sola fonte di verità**: le misure stanno in `layout.json`; Blender e la fisica leggono lo stesso file.
  Quello che si vede deve coincidere con quello che collide (i flipper hanno lo stesso profilo dei raggi della fisica).
- Blender sempre da riga di comando e **sempre su GPU** (OptiX):
  `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P _blender/<script>.py`
- Il builder rigenera **tutti** i glb. Dopo la build, rimettere com'erano (`git checkout -- <file>`) quelli che non
  dovevano cambiare, e confrontare i nodi/vertici di quelli cambiati con la versione in git.
- Dopo ogni modifica all'hardware: **ricuocere la luce** (`bake_luce_piano_2049.py`), perché cambiano ombre e riflessi colorati.
- I PNG intermedi stanno in `_blender/.gitignore`; in git vanno gli script e gli asset finali (webp, glb, json).

## 2. Convenzioni Blender → three.js

- Nomi degli oggetti: `Toy_*` = pezzi mobili (in `dynamic_toys`, all'origine; li posiziona e anima il JS),
  `Hardware_*` / `Setpiece_*` = fissi (in `table_hardware`, già al loro posto).
- **I materiali da animare hanno un nome riconoscibile** e il JS li trova per nome e li **clona per istanza**:
  `FlipperNeon`, `FlipperSilicone`, `CarBeaconA/B`, `CarNeon`, `RampLEDAmber/Cyan`, `DisplayGlass`, `RampAcrylic*`…
  Mai cercare i nodi shader per nome: i nomi dei nodi in Blender sono **localizzati** (italiano), cercare per `type`.
- Coordinate: Three `(x, y, z)` → Blender `(x, -z, y)` (funzione `to_bl`); rotazione Blender Z di θ = three `rotation.y` di θ.
- Forme organiche: **modificatore Skin** su uno scheletro + Subsurf, faccette piatte = intaglio (cavallino).
  Forme piegate: un poligono di profilo «a tenda» + Solidify sottile (origami). Canali e tubi: «loft» di sezioni.
- Strisce luminose animate: dare **UV lungo la lunghezza** (u = 0..1) e far scorrere una texture a impulsi in JS (rampe).
- **PBR e UV nei `.glb` (`costruisci_hardware_2049.py`)**: pre-tintare in Python le mappe Poly Haven (`prepara_pbr_2049.py`) per evitare l'export bianco di `ShaderNodeMix` su `Base Color`; proiettare `ensure_box_uvs()` solo sui materiali senza UV custom (saltando `Marquee2049`, `SilkscreenPlastics`, `RampLED`) normalizzando sempre `"UVMap"`; esportare con `export_image_format="WEBP", export_image_quality=85` (`EXT_texture_webp` nativo in Three.js r170 senza decoder extra).
- Disegni **originali**: niente copie di veicoli, personaggi o oggetti riconoscibili di film o giochi (il gioco è pubblico).

## 3. Luci (in ordine di importanza)

1. **Luce cotta in Cycles** come `lightMap` del piano: irradianza (diretta + rimbalzi, senza colore del piano), codificata
   sRGB normalizzata, scala nel JSON accanto, `lightMapIntensity = scala × guadagno`.
   Nella cottura gli oggetti **che cambiano colore** restano ostacoli ma **non emettono** (sennò la luce cotta contraddice il colore vivo).
2. **Pozze di luce dal vivo** per ciò che cambia colore: piano additivo con gradiente radiale sotto bumper, slingshot,
   flipper, auto; colore e opacità seguono il colore e l'impulso del momento. Costano quasi niente, anche sui telefoni.
3. **Tone mapping `NeutralToneMapping`**, esposizione 1,0. Provati sullo stesso tavolo: ACES vira al bronzo,
   AgX di three.js desatura troppo lo stile neon. Per regolare senza toccare il codice: `?tm=neutral|agx|aces&exp=1.0&lm=3`.
4. RectAreaLight per i tubi neon (riflessi lineari su cromo e lacca), flasher a pool, «voltage sag» sui colpi forti.
5. Bloom selettivo: soglia sopra 1, solo neon, inserti e flasher.
6. **Shadow map statica + `SpotLight` completa**: dopo `isReady`, impostare `renderer.shadowMap.autoUpdate = false` e `needsUpdate = true` (proteggendo `needsUpdate` nei pre-pass di riflesso/cubo); su ogni `SpotLight` aggiungere alla scena **sia** la luce **sia** `.target`.

## 3b. Riflessi e pallina (qualità alta su desktop + parità mobile)

- **PMREM Neon-Studio HDR procedurale (`_buildNeonStudioEnv`, 0 KB)**: stanza scura virtuale con 8 pannelli emissivi HDR cotta via `PMREMGenerator` all'avvio. Sostituisce le mappe 8-bit LDR su desktop e dà alla pallina su mobile gli stessi riflessi neon colorati senza scaricare EXR/WebP.
- **Riflesso planare del piano (solo `high`)**: seconda vista della scena dalla camera specchiata sotto `y = 0`, a metà risoluzione,
  in `HalfFloat` (i neon oltre 1 restano luminosi). Il materiale del piano la campiona in proiezione
  (`onBeforeCompile`, matrice bias × proiezione × vista specchiata), la deforma con la normal map, la sfoca con la
  rugosità e la pesa con Fresnel. Nel passaggio di riflesso: piano di taglio globale a `y = 0,0026` (fuori piano,
  decalcomanie e pozze), ombre ferme (`autoUpdate = false`, `needsUpdate = false`), e nascosti vetro, sfondo, foschia e **la testata** (la scritta capovolta a metà
  tavolo distrae). Forza: `PF_REFLECTION_STRENGTH`, prova da URL `?refl=3`.
- **Pallina con micro-graffi + `CubeCamera` + ombra di contatto analitica**:
  - `_makeBallMicroScratchMaps()` genera una `DataTexture` 256×256 con 72 micro-graffi curvi (`roughnessMap` + Sobel `normalMap`) + `ballGlintLight` (`PointLight` corta che segue la sfera).
  - Su `high`, `CubeCamera` a 128 px aggiornata ogni 2 fotogrammi usa `studioEnvTex` come cielo sopra il vetro; su `low` (mobile), la pallina usa direttamente `studioEnvTex`.
  - L'**ombra di contatto** è calcolata analiticamente nel fragment shader del piano (`uBallPos[3]`, attenuazione esponenziale per altezza e distanza) su desktop e mobile per tutte le palline, eliminando sprite quad e shadow acne.
- **Livelli di qualità e post-pass**: `high` sui computer (`samples: 4` MSAA sul render target `HalfFloatType` di `EffectComposer`), `low` su touch o schermi sotto 600 px (`samples: 0`, niente riflesso planare né cubo); forzabile con `?q=low|high`. Verificato: 60 fotogrammi al secondo stabili in alta sulla RTX 4060 Ti.

## 3c. Inserti come plastica vera

Lenti a filo della lacca sopra il disegno del piano, ~30% più grandi, texture disegnata su canvas per forma
(cerchio, anello, esagono, rombo, freccia): centro caldo quasi bianco → colore → bordo scuro (incasso), raggiera del
diffusore, filo di luce sul bordo, scritta corta in inchiostro scuro con contorno chiaro. Materiale con clearcoat.
Spento = plastica colorata non illuminata (abbastanza chiara da leggere la scritta), acceso = emissiva dal centro,
lampeggi da `modeLevel`. Le scritte lunghe restano stampate sul piano.

## 3d. Mobile, vita a riposo e rifinitura

- **Ambiente vero per i cromati**: stanza modellata e fotografata a 360° in Cycles (vista «Standard», vetrate tenute
  sotto la saturazione sennò diventano bianche e la città sparisce). Sostituisce la mappa minuscola di tre strisce.
- **Pareti laterali con grafica** (side blades) e **cartoline del grembiule**: disegnate a codice su canvas, arte
  originale (skyline notturno con finestre accese come mappa emissiva, pioggia, linea neon del colore del lato;
  cartoline con le regole vere del gioco). Le cartoline un filo sotto il bianco puro, in una stanza buia.
- **Pioggia sulle vetrate dello sfondo**: shader sulla foto di sfondo (gocce ferme + gocce che scivolano con la scia)
  che devia la lettura dell'immagine, pesato sulla luminosità: le gocce si vedono sulle vetrate, non sui muri.
- **Neon che balbettano**: ogni 9-23 s un tubo sfarfalla per un attimo.
- **Attract mode**: in attesa e a fine partita gli inserti fanno tre giochi di luce a rotazione (onda dal fondo,
  da sinistra a destra, scintille); i flipper no, cambiano colore solo quando colpiscono la pallina.
- **Rifinitura cinematografica** (passaggio dopo il tone mapping): vignettatura 0,32, grana 0,024 **pesata sulle ombre** (`1 - smoothstep(0, 0.28, lum)` per eliminare il banding sugli scuri senza sporcare i neon), aberrazione cromatica 0,0008 solo ai bordi (a 0,0018 le cartoline in basso avevano le frange).
- **DMD a matrice di LED (`_buildDMD`)**: `ShaderMaterial` su griglia discreta `128×55` con maschera circolare dei singoli LED, leggero bleed dei fosfori vicini e substrato spento scuro (`#080b10`), molto più tattile di una texture Canvas 2D piatta.

## 3e. Informazioni sul tavolo, scia e fumo

- **Niente pannelli che fluttuano sopra gli oggetti**: il vecchio ologramma volante tagliava il bumper. Le informazioni
  di gioco vanno **piatte sul piano**, in una zona libera: disco olografico additivo (anelli che si accendono coi
  progressi: protocolli, bersagli, LOCK; scritta del momento al centro; braccio di scansione; lampo a ogni progresso).
  Il canvas si ridisegna solo quando cambia lo stato (`setHoloProgress` chiamata da `syncUI`). Testo almeno 50 px su
  un canvas da 512 per un disco da 9 cm, sennò dalla camera di gioco non si legge.
- **Niente sculture alte davanti ai bersagli**: dalla camera di gioco un oggetto alto copre tutto ciò che sta dietro
  (l'arco di 9 cm sopra lo scoop tagliava il bumper magenta). Tenere i pezzi decorativi bassi (≤ 4 cm) vicino ai
  bersagli, e far coincidere le parti solide con la fisica: dove la pallina passa, il pezzo deve lasciarla passare
  (la porta dell'archivio ha le colonnine sui paletti della fisica e la trave a 3,3 cm, sopra la pallina).
- **Scritte lunghe degli inserti come targhette**: le scritte stampate nell'immagine del piano erano piccole e
  sfocate; targhetta scura con filo colorato e testo grande, posata sopra la scritta vecchia per coprirla.
- **Scia della pallina veloce**: lama di luce additiva (testa piena, coda che sfuma) allineata alla velocità, sopra
  1,5 m/s, lunga fino a 9 cm; in rampa restano le perle. Va nascosta durante la cattura del cubo della pallina.
- **Fumo mirato**: le lastre di fumo fisse vanno tenute bassissime (fanno la fascia lattiginosa); il fumo si vede dentro
  coni di luce che compaiono sopra i flasher solo mentre sono accesi (texture di fumo che scorre, colore del flasher).
- **Drop target con decal frontale & punteggio fluido**: applicare ai `Toy_DropTarget` una targhetta retroilluminata (`_makeDropTargetDecal` su fronte locale `+Z` con `clearcoat: 0.90`) per mostrare le lettere sul tavolo 3D; animare il punteggio HUD/DMD con rullaggio fluido (`tabular-nums` + `.score-pop`, stile `ui-moments`).

## 4. Texture

- **Filtro anisotropico al massimo su tutte le texture** a caricamento finito (`_applyMaxAnisotropy`): il tavolo è visto
  di sbieco, senza filtro le scritte e le plastiche si sgranano (lo slot dei glb non lo imposta da solo).
- **Normal map fluida e usura di gioco (`genera_piano_2049.py`)**: evitare rumore gaussiano bianco nella heightmap (gonfia il WebP a `> 1 MB` restando piatto); usare onde morbide di lacca + venatura leggera + incavi smussati (`~20 KB` con riflessi fluidi) e archi di usura opaca su `roughnessMap` lungo flipper, inlane e orbite.
- Vetro: piano singolo (`ShaderMaterial` additivo con `depthWrite` spento), **Fresnel di Schlick** (`F0 = 0,042`) + riflesso morbido del marquee in alto + strisce softbox e micro-polvere procedurale `128×128` al posto della banda statica piatta.
- Swapchain WebGL: `preserveDrawingBuffer` attivo **solo** con `?qa=1` (spento in gioco per evitare cali di frame rate).
- Cache: ogni modifica a un file servito alza il suo `?v=` (glb in `scene3d.js`, moduli in `main.js`, `main.js` e `styles.css` in `index.html`).

## 5. Codice di gioco: trappole già pagate

- **Il ciclo dei fotogrammi non deve mai morire**: `requestAnimationFrame` si prenota per primo e il corpo è in `try/catch`.
  Un'eccezione nell'audio aveva bloccato il gioco dopo 5 secondi mentre i tasti suonavano ancora.
- WebAudio: `src.stop(t)` va chiamato **dopo** `src.start(t)`, altrimenti InvalidStateError.
- Gli eventi fisici a ogni sotto-passo (es. `flipperHit`) vanno ridotti a un colpo con un cooldown.
- PowerShell 5.1 `Set-Content -Encoding utf8` aggiunge il BOM all'HTML: usare sed/Python o l'editor.
- I file del repo hanno a capo misti (LF/CRLF): le sostituzioni da script vanno fatte rispettando quello del file.

## 6. Verifica (ogni modifica grafica)

- Screenshot in **Edge headless con la GPU vera** (`channel="msedge"`, `--use-angle=d3d11`): SwiftShader va a 1 fps e non dice nulla.
- **Prima/dopo affiancati** e ritagli ingranditi dei pezzi toccati; per le scelte di stile, griglia di 3-4 varianti in un colpo.
- **Test di gioco di 75 s** (rampe, scoop, bersagli, multiball, tilt) controllando che il punteggio salga e zero errori in console.
- Fisica: `node _strumenti/simula_2049.mjs 500 42` → zero incastri.

## 7. Cosa manca ancora al modello (lista di lavoro)

1. ~~Riflesso planare del piano~~ e ~~mappa d'ambiente vera~~ (fatti).
2. ~~Pallina a specchio vero~~ e ~~scia quando è veloce~~ (fatti).
3. ~~Inserti come plastica~~ (fatto).
4. ~~Mobile: pareti laterali e cartoline~~ (fatto).
5. ~~Attract mode, pioggia sulle vetrate, sfarfallio, fumo nei fasci~~ (fatti).
6. Figura olografica (shader fresnel + scansione + disturbi): l'utente la prepara con Grok, va integrata; figura originale.
7. ~~Rifinitura cinematografica~~ e ~~qualità automatica per i telefoni~~ (fatte, inclusi MSAA 4× su `EffectComposer`, PMREM HDR procedurale, vetro Fresnel, DMD LED e micro-graffi/ombra analitica pallina).
8. ~~Fase B su `flipper-2049`~~ (fatti: PBR Poly Haven pre-tintato su cabinato/hardware, `export_image_format="WEBP"`, normal map fluida + usura playfield, marquee Cycles retroilluminato, decal `C-E-L-S` e contatore punteggio fluido). Restano come moduli opzionali per i prossimi progetti: artwork playfield/backglass a layer via **Nano Banana 3** + `delight_albedo.py`, backdrop 2.5D ri-illuminabile **`playbanana3`**, animazioni DMD **`pixelcore`** e gate deterministici **`diorama`** (`scene-contract` + `action-clearance`).

## 8. Lezioni dal diorama di Acireale (scena grande, telefoni)

Il secondo gioco 3D del repo, `acireale-natale/`, è una città intera con passanti, traffico e luci. Il sorgente non sta
in questo repo: è in `progetti_personali/acireale-diorama/` nel repo trading, con un `README.md` che contiene
comandi, parametri d'indirizzo, script di collaudo e pubblicazione. Qui le lezioni valide anche per i prossimi giochi:

- **Unire i pezzi fermi e disegnare i ripetuti a istanze**: toglie draw call (-25% coi veicoli) senza perdere
  risoluzione, perché triangoli e texture restano gli stessi. Trappole:
  - l'unione butta gli attributi extra, quindi `uv1` della lightMap va aggiunto dopo;
  - le parti animate vanno escluse dall'unione;
  - i pezzi uniti condividono il materiale, quindi i lampeggi passano dal colore del materiale.
- **Luce cotta su una scena con molte luci sovrapposte**: in Cycles esce piatta. Alzare il guadagno satura, e cuocere
  solo la luce diretta non aiuta. Funziona così:
  - luci forti in cottura;
  - curva di contrasto (^2,6) nella codifica;
  - le pozze di luce finte tenute accanto, un po' attenuate.
  La lightMap si stende con UV calcolate dalle coordinate del mondo (vista dall'alto) su tutto il suolo
  (1024 px per ~32 m di diorama). Per confrontare tenere `?luce=0`.
- **Tone mapping: dipende dalla scena.** Qui resta ACES (la notte di Natale vuole calore), dove nel flipper vince
  Neutral. Decidere sempre con la griglia delle varianti sulla scena vera.
- **Rifinitura cinematografica come interruttore**: vignettatura 0,26 e grana 0,022, accese di default, pulsante 🎬
  Cinema e `?fin=0` per spegnerle. Gli effetti di stile vanno resi **disattivabili**, non tolti.
- **MSAA dentro l'EffectComposer**: l'`antialias` del renderer non vale, va chiesto al render target
  (`samples: 4` sul computer, 0 sui telefoni).
- **Telefoni**: si riconoscono da schermo piccolo o tocco e partono in modalità leggera (risoluzione 1,5x, ombre ogni
  3 fotogrammi, bloom a metà, meno luci minori, meno passanti), con gradini automatici se gli fps scendono sotto ~38.
  Le luci di notte restano accese: spegnerle toglie il senso della scena.
- **Stoffa vera (NeDO Web Sim)** solo dove c'è WebGPU (computer); sul telefono un ondeggiamento finto animato. Il
  motore in un file a parte, scaricato solo da chi lo usa: va pubblicato insieme all'HTML.
- **Pezzi tipici modellati in Blender da codice** (bmesh), con texture CC0 di Poly Haven. Per contenere il peso del
  glb: niente UV sui pezzi a tinta unita e sfere con pochi segmenti.
- **Collaudo**:
  - in headless Chrome gli fps si fermano a ~57, quindi il costo di un cambio si legge su draw call e triangoli;
  - con un pulsante nuovo misurare l'ingombro dei comandi su due telefoni (390 e 360 px): andando a capo
    coprivano la scritta di aiuto.
- **GitHub Pages**: se il deploy fallisce con «No artifacts named github-pages» è un errore passeggero, basta
  rilanciare il run.

## 8b. Lezioni dal piano grafico in 11 tappe (diorama di Acireale, 11/12/2026)

Tilt-shift, ombre di contatto, pioggia, dissolvenza fra atmosfere, campane, fili di lampadine al vento, stoffe NeDO,
mare vivo, fumo dai comignoli, pose nuove con zampognari, albero e presepe più ricchi. Dettagli e parametri nel
`README.md` del progetto; qui ciò che vale per i prossimi diorama.

**Metodo**
- Un piano a tappe va bene, ma **pubblicare a blocchi di 4-5 tappe**: una PR per tappa stanca chi prova.
- **Effetti discreti per default.** Tilt-shift e pioggia sono stati alleggeriti su richiesta («distoglie dal diorama»).
  Partire dal valore più basso che si vede, non da quello che fa effetto nello screenshot.
- Ogni effetto nuovo è acceso con un `?x=0` per spegnerlo (`?tilt`, `?ao`, `?bagnato`, `?stoffe`, `?scia`, `?fumo`,
  `?festoni`…). Serve sia al confronto prima/dopo sia a chi ha un telefono debole.
- **Pozze o asfalto bagnato solo insieme alla pioggia che cade**: da sole sembrano macchie scure.
- **Prima di mettere un dettaglio, guardare da dove lo vede la camera.** Il diorama parte da +x +z e ha
  `minDistance = 24`: le facciate rivolte a −z (le botteghe del Corso) non si vedono mai, e le inquadrature troppo
  vicine vengono respinte dentro i tetti. Le tende sono finite sulla trattoria della Timpa, l'unica faccia libera
  e visibile. Controllare con `inquadrature.py` PRIMA di rifinire il pezzo.

**Tecnica**
- **Stoffe NeDO: un solo mondo per tutte** (`nedo_mondo.js`, promessa memorizzata): un caricamento di
  `nedo-cloth.js`, un `createWorld`, un `addCloth` e un flusso di lettura per pezzo, `world.advance` una volta per
  fotogramma dal ciclo principale (mai da ogni modulo). Tutte le stoffe in un'unica geometria con un atlante di
  canvas, `alphaTest`, `DoubleSide`: 1 draw call. Tetto ai vertici totali (1.600).
- **Forze della stoffa**: con i valori dello striscione le bandiere si arrotolavano verso l'alto e i panni stavano
  orizzontali, come in una burrasca. Per le bandiere tessuto pesante (`denim`), forza bassa, vento senza componente
  verticale. Niente collisori sull'asta: i vertici fissati ci finirebbero dentro.
- **Leggere le posizioni dei marcatori (comignoli) PRIMA di `mergeStaticGroups`**: dopo l'unione i pezzi non esistono
  più. Le parti che non vanno unite si marcano con `userData.noMerge` (vale anche sugli antenati).
- **Un `ShaderPass` clona le uniform**: la texture del render target va riassegnata dopo averlo costruito, sennò legge
  quella vecchia. È così che funziona la dissolvenza fra atmosfere: si cattura il fotogramma e si sfuma, invece di
  interpolare decine di parametri.
- **Mare senza mesh in più**: scia (bracci di Kelvin + onda di prua + scia centrale), schiuma a merletto sul molo e
  scintille della luna stanno nello shader dell'acqua, con uniform per la barca e per l'atmosfera. Le scintille
  vanno pesate con la notte (`uNight`: mattina 0, tramonto 0,45, notte 1): a piena forza il mare diventava d'argento.
  Una barca che naviga orienta la prua con `atan2(vx, vz)` secondo l'asse del modello.
- **Fumo a `Points` con shader proprio**: dimensione dai pixel del drawing buffer e dal fov, con un tetto (64 px), e
  dissolvenza vicino alla camera, sennò gli sbuffi diventano macchie bianche enormi a tutto schermo.
- **Oggetti piccoli in mano ai passanti** (zampogna, telefono): chiari, contro cappotti scuri spariscono.
  Si costruiscono in JS e si agganciano alla matrice del passante (`matrixAutoUpdate = false`, matrice =
  radice × locale): niente glb da rigenerare.
- **Palline, regali, lampadine, campanelle a istanze** (`InstancedMesh`), con le matrici ricalcolate ogni fotogramma
  per dondolare col vento condiviso (`vento.js`), così striscione, festoni e palline si muovono insieme.
- **Pendolo a mano, non NeDORigid**, per campane e palline: la differenza non si vede e va anche sul telefono.
- **Suoni**: effetti brevi da ElevenLabs (`tools/generate_sfx.py`), con volume legato alla distanza della camera.

**Collaudo**
- `npm run verify:clearance` controlla i passanti contro ostacoli e veicoli, **non i passanti fra loro**: chi
  segue un altro (bimbo sulle spalle) va guardato a occhio.
- Le prove in `file://` non caricano `nedo-cloth.js` (errore innocuo, parte la finta). Per la stoffa vera serve un
  server http locale e Chrome con `--enable-unsafe-webgpu`.
- `misura_fps.py` ignora i parametri d'indirizzo: per misurare un effetto spento serve un'altra via.
- Blender MCP: se l'addon risulta vecchio va reinstallato (`uvx mcp-for-blender install-addon`) e Blender va aperto.
  Senza, i pezzi si fanno procedurali in JS (l'albero e il presepe della tappa 11).
- Pages: con «Found 0 artifacts» non basta rilanciare il job, serve `gh run rerun` del run intero.

## Mondo dipinto: lezioni per il telefono (28/12/2026)

Dettagli, ricetta per un quadro nuovo e prove in `mondo-dipinto/_sorgente/LEGGIMI.md`.

- **Audio muto sul telefono**: il browser concede il suono quando il dito si alza, non quando si appoggia. Un `resume()`
  chiamato solo al `pointerdown` resta sospeso per sempre: ripeterlo a ogni `pointerup`, `touchend` e `click` finché
  lo stato è `running`. Nelle prove Playwright `evaluate` vale come gesto e nasconde il difetto: far scrivere lo stato
  alla pagina con `console.log`.
- **Lampi neri**: cambiare misura a un canvas WebGL lo azzera. Farlo solo un istante prima di ridisegnare.
- **Risoluzione adattiva**: scendere solo se scendere rende davvero più fluido (il risparmio batteria tiene 30 fps
  comunque) e poter risalire.
- **Schermi a 90 Hz**: un limite «salta se sono passati meno di 13,5 ms» li porta a 45 fps.
- **Tasto indietro**: non dipendere da `history.back()`, e lasciare al tocco almeno 12 pixel di tremolio.
- **Verticale**: un'isola larga quanto lo schermo lascia metà pagina vuota; avvicinare la vista (circa due volte,
  finché riempie lo schermo in altezza) e farle seguire il dito.
