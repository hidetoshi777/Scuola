# Mondo dipinto

Piccoli luoghi vivi dipinti a pennellate 3D su carta nuda, da cambiare con un gesto della mano. WebGL2 puro, nessuna libreria, nessuna immagine esterna, tutto offline.
I 6 quadri ci sono tutti (29/12/2026). Pubblicati su Giochi del Meucci il 29/12/2026 (PR #199, interattività cortile PR #200): https://hidetoshi777.github.io/Scuola/meucci-giochi/mondo-dipinto/ (repo Scuola, `meucci-giochi/mondo-dipinto`). Per aggiornare: `build.py`, `build_start.py`, `publish.py <cartella mondo-dipinto del repo>`, poi PR e merge. Niente film: si consegna solo il gioco.

| File | Cosa è |
|---|---|
| `quadri.html` | Menu iniziale con tutti i quadri dentro (un solo file, è quello da dare o pubblicare) |
| `stagno.html` | Quadro 1: stagno sotto la neve |
| `agrumeto.html` | Quadro 2: agrumeto ai piedi dell'Etna sotto la cenere |
| `scogliera.html` | Quadro 3: pozza fra i faraglioni di lava, la mano scosta l'acqua e poi torna l'onda |
| `castagneto.html` | Quadro 4: castagneto d'autunno sotto le foglie, il vento ne fa cadere altre |
| `spiaggia.html` | Quadro 5: nido di tartarughe a Isola Bella all'alba, cinque onde lisciano la sabbia |
| `cortile.html` | Quadro 6: cortile siciliano di sera al crepuscolo — **seconda grammatica (cerniere e luce)**: persiane verdi (tocco o trascinamento), interruttore lampada nella porta, gatto rosso da accarezzare (fusa e salto sui gradini), lucciole che seguono la mano, geco siciliano (`tarentola`), gelsomino/gerani/ulivo e giara reattivi |

## Comandi
Mouse. Sinistro: spazza e piega le piante. Destro: rimette quello che copriva. Tocco secco di destro: folata, o sbuffo dell'Etna.
Telefono. Un dito: spazza; arrivando al bordo la vista lo segue. Due dita: ingrandisce e sposta. Un tocco e poi trascina: rimette quello che copriva. Tocco secco con due dita: folata.
In verticale il quadro si vede prima intero, poi la vista si avvicina di circa due volte: l'altezza del quadro riempie lo schermo (`HOME` in `page.html`; il terzo numero di `FRAME` sposta il punto di partenza, usato in castagneto e spiaggia). Il cerchietto d'invito resta sempre dentro lo schermo.
Stagno: il dito fermo sull'acqua chiama le carpe, un colpo le fa scappare; il pettirosso vola via se ci si avvicina.
Agrumeto: arance e limoni si staccano toccandoli, rotolano e si spingono; i ramarri fuggono nel muro; le farfalle vanno sui fiori scoperti.
Scogliera: granchi che scappano, paguri che si chiudono, il gabbiano vola via.
Castagneto: il porcospino annusa, cammina e si chiude a palla se lo si tocca; i ricci cadono dall'albero e si aprono; ghiandaia e lumache.
Spiaggia: scoperto il nido, le tartarughine escono e corrono al mare, evitando la mano; la marea aspetta l'ultima; un fratino corre sulla riva.
Targa in alto a sinistra (solo nel menu): è coperta come il quadro, basta un tocco (si pulisce da sola e riporta ai quadri); spazzolandola si pulisce soltanto. Anche Esc e il tasto indietro.
Indirizzo: `?fast` dipinge subito, `?low` profilo telefono, `?mute` senza suono.

## Com'è fatto
Motore comune in `src/`: `util` (vettori, rumore, colori), `paint` (pennellate, forme, steli), `shaders`, `render` (Painter), `sim` (strato che la mano sposta: neve o cenere), `reeds` (molle degli steli), `scene` (polvere e parti mobili), `sound` (voci di base), `page.html` (gesti e ciclo).
Quadro 1: `world`, `stage`, `life`. Gli altri: `etna/`, `scoglio/`, `bosco/`, `spiaggia/`, ognuno con `world`, `stage`, `sound`.
Parti riusabili: `place` (classe `Place`: gesto, polvere, ritorno, frutti che cadono; `Surf` velo d'acqua), `critters` (`Housed` paguro o lumaca, `Flyer` uccello), `trees` (`tree stem fern part boatAt`).

Tipi di pennellata (`K` in `paint.js`): 0 ferma, 1 sullo strato, 2 brina, 3 fondo e 4 alghe sott'acqua, 5 stelo, 6 pesce, 7 granelli, 8 ghiaccio, 9 punto, 10 mobile, 11 filo d'erba e 12 fiore che si alzano quando lo strato se ne va, 13 foglia su ramo a molla, 14 frutto.

## Ricetta per un quadro nuovo
1. Cartella `src/<nome>/` con `world.js`, `stage.js`, `sound.js`; una riga in `PAGES` di `tools/build.py` e una in `Q` di `tools/build_start.py`.
2. `world.js` deve definire: `SUN EYE AIM BOX LOWLAND FRAME`, `isleSD ground baseSnow surf snowTint`, `CAN` (dove si può scoprire), `FRONT` (ordine in cui lo strato torna), `PRINTS`, `ROBIN`, `packParts takeParts`, `STEPS`. `PRINTS` si valorizza SOLO nell'ultimo passo: segnala la fine.
3. `stage.js` deve definire: classe che estende `Place` (ganci `rim drizzle shed picked during live show heard beasts`), più `HINT newShow newSound`.
4. Prima un'immagine ferma (`still.py`), poi il gesto, poi gli animali, poi il suono. Guardare intero, miniatura e ritagli.
5. Rifare la miniatura in `src/miniature/`, `build.py`, `build_start.py`, prove.

Idea che regge ogni quadro: qualcosa copre un luogo, la mano lo scopre, sotto c'è vita, una causa naturale lo ricopre.

## Prove (da lanciare insieme, tranne `perf`, che vuole la macchina libera)
- `python tools/build.py [pagina]` poi `python tools/build_start.py`
- `still.py pagina.html uscita.png [largh alt] [js]`: immagine ferma, si interrompe al primo errore
- Stagno: `play.py desk|phone|phone_land`, `play2.py desk|phone` (canne, neve), `play3.py desk|phone a|b` (carpe, pettirosso)
- Agrumeto: `play_e.py desk|phone|phone_land a|b`, `close.py` (animali da vicino), `ear3.py` (livelli del suono)
- `onda.py desk|phone work/nome.png`: tutto il ritorno della spiaggia in 12 immagini e quanta sabbia resta mossa; `costo_onda.py spiaggia.html`: millisecondi per passo
- `start.py` con tutti e cinque i quadri dura 65 s: dargli almeno 110 s, o un numero di quadri (`phone 3,4`). Se scade, il browser chiuso a metà sembra un «Page crashed»
- Scogliera, castagneto, spiaggia: `all_p.sh pagina.html` (tutte le prove di gioco e i fogli di immagini), `play_p.py pagina.html desk|phone|phone_land a|b`
- `seq.py pagina uscita n dt [js] [x,y,z,zoom]`: sequenza da vicino; `cycle.py pagina`: ciclo intero due volte senza disegnare; `ear3.py pagina`: livelli del suono facendo girare la scena vera; `open.js`: js che scopre tutto
- Menu: `start.py desk|phone|land [quadri]`; `boxed.py`: menu dentro una scatola come quella delle app, con la cronologia bloccata
- Telefono: `blink.py pagina` (fotogrammi neri), `hands.py pagina` (due dita, bordo, tocco e trascina, memoria grafica persa), `shots.py largh alt densità nome quadri...`
- `voice.py [pagine]` (l'audio parte davvero sul telefono), `site.py indirizzo nome` (copia pubblicata: elenco, menu, quadro, ritorno), `silent.py pagina.html` (muto prima del tocco), `perf.py pagina.html` (telefono con processore 4 volte più lento)

Riferimento 28/12/2026: 60 fps in tutti; CPU mediana 3-4 ms ferma, 10 ms mentre si spazza; 233.000 e 284.000 pennellate. In emulazione, non su un telefono vero.

## Diario del 28/12/2026
1. Stagno sotto la neve («Mi piace molto»), poi canne che si piegano e tasto destro che rimette la neve, carpe e pettirosso.
2. Agrumeto con l'Etna, poi il menu iniziale.
3. Targa da pulire per tornare al menu (idea di Rossano), filmati cancellati: si consegna solo il gioco.
4. Scogliera, castagneto e spiaggia: cinque quadri, il numero voluto.
5. Prova di Rossano sul suo telefono: lampi neri, immagine poco nitida e piccola, targa incerta. Corretti.
6. Audio muto sul telefono: corretto. Pubblicazione su Giochi del Meucci (PR 194).
7. Vista di partenza ancora più vicina sul telefono, chiesta da lui («Perfetto, l'unica cosa...»).

Lezione di metodo: le prove al computer erano tutte verdi, ma i difetti veri li ha trovati il telefono vero. Ora ci sono prove che li riproducono (`blink`, `hands`, `boxed`, `voice`).

### Onda della spiaggia, rifatta
L'utente: «l'onda non molto credibile che rifà la spiaggia». Ora (classe `Swash` in `spiaggia/stage.js`):
- cinque onde, ognuna più lunga (`during`), più quelle piccole di tutti i giorni con le stesse regole;
- moto del bagnasciuga vero: corre su, rallenta, si ferma, scivola indietro (`reach`); la riva è divisa in 96 colonne, ognuna col suo ritardo e la sua portata, e l'acqua gira attorno ai mucchi ed entra nelle buche;
- l'acqua sottile non è fatta di pennellate in più: una piccola mappa (`tex`: bagnato, acqua sopra, lucido, quota) tinge le pennellate della sabbia che ci sono già (`uWet` in `shaders.js`). Sopra viaggiano solo schiuma e filamenti;
- sabbia bagnata scura e lucida che asciuga in 13 s, una pennellata alla volta; filo di schiuma dove l'onda si ferma;
- la sabbia si spiana solo sotto l'acqua che passa (`smooth`); in alto, dove il mare non arriva (massimo 3,25), la riporta la brezza dalla duna.
Tecniche studiate, non copiate, in `glsl-studies` (battigia, merletto di schiuma).

### Suoni più veri
L'onda è stata approvata («Ora l'onda mi convince»). I rumori sintetici sono stati sostituiti da suoni calcolati da *earshot* (modelli imparati da registrazioni di pubblico dominio, liberi da usare, nessun file scaricato).
- `tools/bank.py takes` calcola le prove in `suoni/`; `tools/bank.py` ne fa cicli e gruppi di suoni singoli in `src/bank/<pagina>.js` (MP3 a 32 kHz dentro la pagina). Va lanciato col Python di *earshot* (`G:/Progetti_Giochi/_vendor/earshot/.venv/Scripts/python.exe`). Poi `build.py` e `build_start.py`.
- Il livello di ogni ciclo segue la scena: mano, vento, onda. Per questo i cicli di mare e vento vengono prima «spianati» (`flat`). La mano è fatta di tanti pezzetti di passi veri (`rubbed`): neve fresca, ghiaia, foglie secche, scopa e mani per la sabbia.
- Da registrazioni: vento, neve, pettirosso, gocce, bolle, ghiaccio, ali, uccelli del mattino, api, tuono per l'Etna, frutto che cade, rametto, foglie, risacca, schiuma, schizzi.
- Ancora fatti in codice, perché nel catalogo non ci sono: gabbiano, fratino, naso del porcospino, zampette dei granchi, verso d'allarme del pettirosso. La sabbia sotto la mano è composta con scopa e mani sfregate.
- `bank_check.py`: giunte dei cicli e attesa dopo il primo tocco (circa 0,15 s con la CPU rallentata 4 volte). `ear3.py pagina file.wav` salva anche il suono.
- Peso: il menu con tutti i quadri passa da 1,2 a 3,3 MB.

### Sorprese rare (28/12)

Una per quadro. La prima volta dopo 70-130 secondi, poi ogni 200-360, a caso (`Scene.rarely` in `src/rare.js`). Per vederla subito: `#raro` in fondo all'indirizzo, anche del menu (`quadri.html#raro`): arriva dopo 4 secondi e poi ogni 20. Nelle prove: `__s.show.visit(()=>new Fox(__s.show))`.

- Stagno, `src/fox.js`: la volpe annusa le tracce della lepre, ascolta, salta di testa nella neve, si scrolla e se ne va. Le impronte restano finché la mano o la neve nuova non le coprono.
- Agrumeto, `src/etna/rare.js`: piccola fontana di lava sulla cima e una lingua che scende sulla neve e si raffredda. Nessun bagliore, solo colori caldi.
- Scogliera, `src/scoglio/rare.js`: un delfino salta fra i faraglioni, poi ripassano in due, uno piccolo.
- Castagneto, `src/bosco/rare.js`: il gatto selvatico passa dietro il tronco, salta sul muretto, si siede e guarda chi guarda.
- Spiaggia, `src/spiaggia/rare.js`: la tartaruga madre sale, scava, copre il nido e torna in mare, lasciando la doppia traccia.

Volpe e gatto hanno lo stesso scheletro (`Beast`: il piede appoggiato arretra quanto avanza il corpo, quindi non scivola). Gli animali scappano se la mano si avvicina; la tartaruga ritira la testa e aspetta (al più 6 secondi). Con la vista avvicinata del telefono lo sguardo si sposta piano verso l'ospite (`eye` in `page.html`, `get look()` di ogni ospite) e poi torna; mai mentre la mano lavora, e non per 8 secondi dopo che l'utente ha scelto l'inquadratura con due dita.

Prove: `raro.py pagina desk|phone|phone_land`, `ear_raro.py pagina`.

## Problemi risolti
- `sampler2DShadow` nel vertex shader non compila su Windows (D3D11): ombra letta a mano da una texture normale.
- Una variabile globale chiamata `top` blocca tutto: è un nome riservato del browser (anche `name`, `status`, `parent`). `new Function` in Node non se ne accorge, serve il browser.
- Pennellate mobili oltre 6.000: «bufferSubData: buffer overflow» e animali spariti. Ora il buffer cresce da solo (`render.js`).
- Pennellate nere = colore non valido. La funzione colore di `layMesh` deve restituire la coppia [luce, ombra], non un colore solo.
- Parti mobili: una matrice per arto, non una funzione per pennellata (il pettirosso raddoppiava il costo del fotogramma).
- `emit` scala le posizioni ma non le pennellate: passare `size`.
- Strato: assestamento un passo su due, misura dell'apertura uno su quattro, invio alla scheda video solo se è cambiato.
- Animali che rientrano nel muro: tenere la quota del terreno basso, altrimenti risalgono sul terrazzo dietro.
- Due animali uguali finiscono nello stesso punto: ognuno evita la meta dell'altro.
- Il ramarro sembrava un cetriolo: servono collo stretto, testa a cuneo, zampe larghe di lato e corpo che segue la traccia della testa. Verde spento, mai acceso.
- L'Etna sembrava il Fuji: scudo largo, cono giovane spostato, seconda bocca, morso della Valle del Bove, conetti laterali.
- Cenere color fango: prugna e viola freddo, con pochi tocchi caldi.
- Schermo largo: l'isola veniva tagliata in basso; ogni quadro ha la sua `FRAME` [zoom massimo, spostamento verticale].
- Boato troppo forte: +18 dB sulla quiete, portato a +10. Misurare con `ear3.py`.
- Menu: didascalie sbiadite, perché la maschera dell'immagine crea un livello sopra il testo: `position:relative` sulla didascalia. Miniature senza il cerchietto del dito.
- Prove: attendere un minuto una pagina già rotta è tempo perso, `still.py` esce al primo errore. Se si congela l'attesa del ritorno con `show.wait`, usare 9999.
- Profilo telefono: `Q` valeva solo dentro il Worker, la scena viva girava a pieno carico. Ora lo imposta anche `page.html`.
- `emit` copiava ogni pennellata con `subarray`: lento con tante bestie. Copia numero per numero.
- Marea a coriandoli: pennellate troppo piccole e rade. Servono grandi, circa tre volte l'area, chiare sul bordo e turchesi verso il mare.
- Tartarughine come coleotteri: pinne lunghe quasi quanto il guscio, bordo chiaro, testa grande.
- Barca rovesciata = tavola da surf. Meglio dritta e inclinata, col fianco dipinto in vista.
- Ombra dell'albero grande e piatta: buchi di luce `DAPPLE` solo nel passo delle ombre.
- Sassi come bolle di vetro: un colore per sasso, non per pennellata.
- Animale sotto lo strato: deve stare più basso dello spessore, altrimenti spuntano gli occhi.
- `TAU` è già in `scene.js`: non ridichiararla nei `world.js`.

- Lampi neri sul telefono: cambiare misura a un canvas lo azzera al nero, e succedeva dopo aver disegnato. Ora si cambia solo dentro `loop`, un istante prima del disegno (`stale`). Se il telefono toglie la memoria grafica si vede la carta, non il nero, e il quadro si ridipinge. Chiudendo un quadro si libera la sua memoria (`bye`).
- Audio muto sul telefono: il browser lo concede quando il dito si alza, non quando si appoggia. `voice()` ora riprova a ogni gesto finché suona. Le vecchie prove non lo vedevano perché `evaluate` di Playwright conta come gesto: in `voice.py` è la pagina a scrivere il proprio stato.
- Risoluzione bassa sul telefono: limite a 1,6 e poi solo discesa, fino a 0,88. La faceva crollare anche il risparmio batteria (30 fps fissi). Ora `govern` prova a scendere, tiene la modifica solo se serve, e risale. Minimo 1,25, massimo 2,3 milioni di pixel.
- Schermi a 90 Hz: si saltava un fotogramma su due (45 fps). Ora si disegna solo quando la scena è avanzata.
- Quadro piccolo in verticale: vista avvicinata e che segue la mano. Prima 1,5 volte, poi circa 2 su richiesta: su un telefono è meglio riempire lo schermo e tagliare i lati che mostrare tutto in piccolo.
- Targa che non torna: dipendeva da `history.back()`, e un tocco che si muoveva di 5 pixel contava come spazzolata. Ora chiude da sola, la cronologia si aggiorna solo se si può. Menu e quadro si parlano con `postMessage` (in certe app sono origini diverse).
- Prove: con la vista avvicinata alcune coordinate cadono fuori dallo schermo e il tocco si perde; `IN()` le riporta dentro.

- Onda come un'inondazione: un solo telo dritto e uniforme. Vedi «Onda della spiaggia, rifatta».
- Schiuma a bastoncini sparsi: vanno messi lungo le pareti di una rete di celle (`web`) e fatti sparire a chiazze, non uno alla volta a caso.
- Telo d'acqua piatto accanto al mare vivo: deve portare la stessa ondulazione (`roll` in `paint`).
- Mappa del bagnato lenta sul telefono: si saltano le celle asciutte e lontane, un aggiornamento ogni due fotogrammi. Da 2 a 0,2 ms a riposo.

- Ciclo MP3: il decodificatore aggiunge silenzio all'inizio e la compressione cambia i campioni, quindi la giunta schiocca. Rimedio: margine di 0,25 s su entrambi i lati e gli ultimi 60 ms fusi con ciò che precede l'inizio (`close`).
- Banca dei suoni in uno `<script>` a parte: il primo script viene copiato nel Worker che dipinge, e non deve portarsi dietro centinaia di KB.
- Ciclo degli uccelli riconoscibile: cantano 7-16 secondi e tacciono 4-12, a caso (`sing`).
- `twigs/snap`, prova 3: *earshot* la segnala come non pulita, scartata.

- Animali blu per un istante: i colori sono quattro byte dentro un float. Copiati come float, alcuni diventano «non un numero» e il browser ne cambia un bit. `Scene.emit` ora li copia come interi.
- Farfalla dell'agrumeto che spariva dopo una ventina di secondi: sceglieva il fiore su cui era già posata, distanza zero, divisione per zero. Trovata da `raro.py`, che conta i valori non validi.
- Animale in posa da furetto: testa più grande, collo più corto, seduta quasi verticale, zampe davanti dritte sotto le spalle, occhi verso chi guarda.

## Note tecniche single-pass WebGL2 (da `painted-places`, 29/12/2026)
- **Riflessi planari leggeri (`uRef`)**: renderizzare nell'FBO (`512×512` desktop / `256×256` telefono) **solo** il sottofondo a triangoli `UN` con `RVP = VP * reflectY(wy)`. Scollegare `TEXTURE5` (`null`) prima di scrivere nell'FBO per evitare feedback loop WebGL; tenere attiva `TEXTURE1` (`uShadow`) perché `VS_UNDER` campiona le ombre.
- **Contact AO nel Worker (`aoCol`)**: precalcolare l'oscuramento violaceo vicino a terra (`p.y - ground(x,z)`) durante `layMesh` a costo GPU zero, **mai** dentro `record()` (coordinate locali `[0,0,0]`) e solo per geometria statica (`k === 0`).
- **Sweep direzionale (`uBorn`)**: mantenere identità esatta per `uBorn >= 0.999` e ritardare `VS_UNDER` dietro `VS_STROKE` (`sw*0.68+0.16..0.38` vs `sw*0.68..0.30`) così il bordo poligonale del sottofondo non sporge davanti alle pennellate morbide.
- **Luce locale calda (`uGlow`) e porta con cerniere (`uDoor`/`uShut`)**: su coni nevosi/ripidi spostare `uGlow` leggermente avanti/sopra e usare un bias morbido (`0.55 + 0.45 * max(dot(n, dir), 0.)`) senza bloom. Per `cortile.html`, `uDoor.w = 1` attiva il crepuscolo blu-ora, interno caldo, fascio dalla porta vincolato alle ante `uShut`, e lucciole emissive (`k === 10 && aux.z > 0.5`); negli altri quadri `uDoor.w` resta `0`.
- **Verifica di frame esatti di sweep e miniature**: per fotografare un frame esatto senza che `requestAnimationFrame` avanzi `uBorn` (o per togliere il cerchietto del dito in `src/miniature/`), eseguire `P.draw(st)` e `canvas.toDataURL('image/png')` nello stesso `page.evaluate(...)` sincrono.
- **`cortile.html` senza `place.js`**: dichiarare `wrapA` localmente in `cortile/stage.js` (non sta in `util.js` né in `scene.js`).

## Da fare
- Telefono vero e audio: confermati dall'utente il 28/12.
- 29/12/2026: aggiunti upgrade ispirati a `painted-places-skill` (riflessi planari `uRef` su `UN`, sweep direzionale `uBorn`, pennelli `taper`/`solid` + bordi `dry`, contact AO nel Worker, `#sera` luce dorata e `uGlow` della lava dell'Etna) e **6° quadro `cortile.html`** (*Il cortile di sera*, cerniere e luce dalla porta, assiolo raro sul comignolo). Pubblicato su Giochi del Meucci (`Scuola`, PR #199).
- **Serbatoio idee (seconda grammatica di interazione per altri quadri)**:
  - *Condensa sul vetro* con gocce che colano lungo la scia del dito (es. serra o vetrata d'inverno);
  - *Corde / carrucole / ponti levatoi* con due parti accoppiate (es. vecchio mulino o chiusa);
  - *Tela / vela che si gonfia d'aria* con pieghe prima del riempimento (es. mongolfiera o barca a vela siciliana).

## Galleria delle isole (`isole.html`, transizioni "Painted Island")
Aggiunta una galleria offline in WebGL2 puro (`isole.html`, apribile anche dal pulsante **"Sfoglia le isole"** in alto a destra nel menu `quadri.html`) che trasforma i 6 quadri in isole dipinte e li collega con due transizioni animate interamente nel vertex shader:
1. **Stampa dalle nuvole**: le pennellate si raccolgono in un mucchietto arrotondato mentre due nuvole-testina soffici scorrono avanti e indietro in alto facendo piovere le pennellate del nuovo quadro dall'alto verso il basso, con suono procedurale di pioggia morbida.
2. **Vortice di colore**: le pennellate si allungano in scie dense di colore a olio che girano attorno al centro con curl noise (2 ottave su PC, 1 su telefono) e colore che non ingrigisce, per poi scattare pulite al loro posto nel nuovo quadro, con suono procedurale di pittura spalmata.

- **Comandi**: `←` / `→` precedente e successivo, `▶`/`❚❚` riproduzione automatica (`Spazio`), vista obliqua / dall'alto (`◎`/`⬡`, tasto `V`), pannello **"Tutte le isole"** (`▦`), **"Entra nel quadro"** (`Invio`, apre il quadro vero giocabile sopra il palcoscenico con targa di ritorno `← Isole` / `Esc`), schermo intero e **"Menu"** (quando aperta dentro `quadri.html`).
- **Movimento ridotto e audio**: con `prefers-reduced-motion: reduce` usa una dissolvenza pulita sulla carta (`~0,8 s`) senza volo di pennellate né suoni forti; l'audio parte solo dopo il primo gesto dell'utente e rispetta `?mute`.
- **Profili**: `60.000` pennellate campionate su PC, `24.000` su telefono (`?low`), lettura sequenziale di un solo iframe nascosto alla volta.
- **Come si ricostruisce**: `python tools/build_isole.py` (genera `isole.html`), poi `python tools/build_start.py` (aggiorna `quadri.html` riusando i 6 quadri già inclusi senza duplicarli). I sei quadri originali (`stagno.html` … `cortile.html`) restano invariati.
