# Flipper di Patty: Casa di Silvia

- **Genere / Stile**: Casual / Pinball 3D (`Three.js`, orientamento `portrait` 9:16)
- **Protagonista**: Patty (modello 3D `assets/Patty_HF_3D.glb` su piedistallo LED + ritratto illustrato sul playfield `assets/playfield_art.webp`)
- **Meccaniche**:
  - 2 flipper reattivi + lane-change sulle corsie `P-A-T` (moltiplicatore fino a `5×`)
  - 3 Pop Bumper (*Elefantino Fucsia*, *Biscotto Dorato*, *Ciotola di Patty*)
  - 2 Slingshot elastici
  - 3 Drop Target (*Biscotti Cucina*) che attivano **Elefantino Fever** (`2×` punti per 15s)
  - Spinner destro (*Giro in Giardino*), Plunger a molla variabile, Nudge/Tilt, Zampa Salva (8s ball save)

## Fase A (30/11/2026): tavolo nuovo

- **Rampe** *Scala di casa* (sinistra, rosa) e *Scala del giardino* (destra, turchese): binario 3D in `RAMPS` del layout;
  la pallina che passa la linea d'imbocco salendo lo percorre, se rallenta troppo torna giù (`rampFail`).
  Pendenza `RAMP_G = 75`: riesce ~65% degli ingressi. Escono sulla corsia del flipper dello stesso lato.
- **Orbite** sinistra e destra collegate in un giro completo; il ritorno è una guida poco inclinata saldata alla testa
  della corsia del flipper (le corsie esterne sono chiuse: si perde solo fra i flipper).
- **Cuccia di Patty** al centro (`SCOOP`): trattiene la pallina 1,35 s e la sputa verso un flipper, a turno.
  Modello Blender `_blender/cuccia.py` -> `assets/pinball_cuccia.glb`.
- **Bumper** a triangolo stretto sotto le P-A-T, più grandi; il colpo ha un piccolo angolo casuale.
- **Biscotti** spostati sul fianco sinistro, cadono solo se colpiti dal davanti.
- **Inserti a freccia** davanti a ogni tiro (`SHOT_INSERTS`): giro in attesa, lampo sul tiro fatto.
- **Piano** generato dal layout: `node _blender/esporta_layout.mjs` poi `python _blender/genera_piano.py`
  (legno CC0 Poly Haven «Dark Wood», illustrazioni riprese dal piano v3 in `_blender/piano_vecchio_albedo.webp`).
- **Fisica**: attrito di rotolamento 0,997 a fotogramma (era 0,992 = -38% di velocità al secondo, i tiri lunghi
  morivano a metà tavolo), arco poco elastico (0,12), slingshot solo sul lato attivo con pausa 0,15 s,
  tetti a punta dietro imbocchi e Cuccia (un fondo piatto, con la gravità lungo +Z, è una sacca).

Banco con un bot che gioca 1.500 palline (simulatore senza grafica, stesso seme), prima -> dopo:
durata media 13,8 -> 45 s, palline perse entro 8 s 43% -> 13%, bumper 5,5 -> 6,8, P-A-T 0,28 -> 0,44,
rampe 1,3 fatte su 1,9 tentate, Cuccia 0,9, orbite 2,0, incastri 0.

## Fase B (30/11/2026): regole e luci (`src/rules.js`)

- **Più palline**: la fisica tiene un elenco `balls` (max 3) con urti fra palline; `ball` resta la prima.
  La molla agisce solo sulla pallina ferma sopra (`restingBall`): prima la si poteva rilanciare a metà canale.
- **Eventi dei comandi**: la fisica azzerava la lista degli eventi all'inizio del passo e perdeva quelli
  di flipper e lancio (il «clac» dei flipper non suonava mai). Ora la lista si svuota dopo la consegna.
- **Tiro di precisione**: una corsia P-A-T lampeggia mentre la pallina è sulla molla; la molla è «a scala»
  (`PLUNGER_CURVE`): le fasce T/A/P della barra di carica portano nella rispettiva corsia (banco: 100/88/100%).
- **Multiball**: ogni rampa (1 per volta, poi 2, poi 3 dopo ogni multiball) apre la Cuccia; 2 palline in cuccia
  = multiball a 3 palline con Zampa Salva di 12 s. Rampe = JACKPOT (10.000 + 2.500 a ogni jackpot), prese tutte e
  due la Cuccia vale SUPER JACKPOT (25.000).
- **Missioni** dalla Cuccia (45 s): Ruba il biscotto (3 biscotti), Giro del giardino (2 orbite), Su e giù per le
  scale (2 rampe alternate), Caccia al gatto (2 colpi sul tiro acceso, che si sposta ogni 6 s). Si riaccendono con
  P-A-T completo o coi tre Biscotti. Dopo tutte e quattro: «Patty regina della casa», 40 s con tutti i tiri a 5.000.
  Palla extra alla seconda missione.
- **Bonus di fine pallina**: (rampe×500 + orbite×300 + cucce×400 + biscotti×200 + missioni×2.500) × moltiplicatore;
  il TILT lo azzera.
- **Luci**: gli inserti seguono `rules.lights` (fisso, lento, lampeggio, veloce); luci di stato per palline in
  cuccia, missioni e Zampa Salva; spettacoli `jackpot`, `multiball`, `mission`, `drain` (luci generali giù).

Banco col bot (1.500 palline, il bot non mira): tiro di precisione 19% dei lanci, multiball ~1 ogni 9 palline,
jackpot 0,21 per pallina, missioni avviate 0,39 e completate ~15%, durata media 52 s, 0 incastri.
