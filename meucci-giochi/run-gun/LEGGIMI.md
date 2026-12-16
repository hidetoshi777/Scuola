# Run & Gun (prototipo su pixelcore)

> **Nel repo Giochi Meucci.** Qui c'è la versione web (`index.html`, gioco nel browser col motore pixelcore in
> `engine/`) e in `godot/` i sorgenti della versione Godot 4.7 (livelli 4 «Il faro» e 6 «La giungla» col boss
> Guardiano): `godot/progetto` si apre con Godot, `godot/sprites_src` cuoce livelli e boss
> (`node sprites_src/giungla.mjs`, `node sprites_src/guardiano.mjs`; gli import puntano al motore in `../engine` e
> agli script di `pixelcore`, da sistemare se si cambia cartella). Il metodo grafico è in
> [`../MODELLO_GRAFICA_2D.md`](../MODELLO_GRAFICA_2D.md); le foto prima/dopo del giro grafico sono in `grafica/`.
> Funziona meglio in Chrome (in Windows col backend Vulkan, vedi sotto); senza il server locale la classifica resta
> nel browser e i livelli Godot non si aprono dal menu.

Doppio clic su `GIOCA.bat`. Apre Chrome a schermo intero (Esc o F per uscire) con il backend grafico Vulkan e un profilo separato:
con le impostazioni normali di Chrome (Direct3D 11) lo shader principale del motore non si avvia. Il lanciatore toglie anche
il blocco dell'audio, così i suoni partono anche se si gioca solo col pad.

Tre livelli: 1 IL PORTO (darsene allagate con zattere e scalette, container, gru), 2 I TETTI (vicoli fra i palazzi, assi
buttate di traverso, cartelloni al neon), 3 LA CENTRALE (blackout sotto il temporale). A fine livello si passa al
successivo; dopo il terzo si ricomincia.

Fra i tetti e la centrale c'è l'INTERMEZZO - LA FUGA (`fuga.js`): la città vista dall'alto sotto la pioggia, in auto,
fra taxi e furgoni (le due corsie di sinistra sono contromano), lavori in corso con le transenne (sfondarle costa una vita, ma vanno in pezzi; tre colpi le abbattono) e droni che sparano;
sinistra / destra sterzano, su accelera, giù frena, sparo = blaster in avanti. Si riparte dall'ultimo incrocio passato.
Auto, traffico, droni e transenne sono fatti con la skill sprite-stacking (vedi sotto).

La centrale si gioca con la luce. Al buio i nemici non ti vedono (in alto: NASCOSTA / VISTA!): ti scoprono i lampioni
ancora accesi, la vampa dei tuoi spari, i lampi del temporale, le esplosioni vicine e il faro dei droni vedetta, che se
ti prende nel cono dà l'allarme, ti tiene nel fascio e spara a raffiche. I lampioni si spengono sparando al vetro. I
razzi (E sulla tastiera, Y sul pad; se ne hanno al massimo 5, le scatole sono a terra e i nemici ne lasciano) si lanciano
avanti, rimbalzano e bruciano 12 secondi con una luce rossa: servono a vedere i nemici, ma se ci stai dentro vedono te.
Nelle fosse i cavi scoperti fanno archi elettrici (le fosse sono segnalate da nastro giallo e nero, lampeggianti ambra e il bagliore azzurro dei cavi), e cadere sul fondo vuol dire restare folgorata.

## Comandi

| | tastiera | pad Xbox |
|---|---|---|
| muoversi, mirare | frecce o WASD | stick sinistro o croce |
| saltare | Z, Spazio, K | A |
| sparare (tenuto = raffica) | X, J | X, RB, RT (anche B) |
| in ginocchio (i colpi dei soldati passano sopra) | giù da fermi | giù |
| scivolata (passa sotto i colpi, si spara in avanti) | giù mentre corri | giù mentre corri |
| mira in alto / diagonale | su, su + direzione | stick in alto / in diagonale |
| mira in basso (in aria) | giù mentre salti | giù mentre salti |
| fermo e mira libera (8 direzioni) | C, Shift | LB, LT |
| scendere da una passerella | giù + salto | giù + A |
| lanciare un razzo (livello 3) | E | Y |
| pausa | P | Start |
| avanti a fine livello | salto o sparo | A o Start |

Armi e cuori: le capsule volanti con la S, se abbattute, lasciano cadere il VENTAGLIO (cinque globi di plasma a raggiera,
corti ma larghi); si perde morendo, e in ogni livello ci sono due capsule. I cuori ridanno una vita (a vita piena valgono
100 punti): alcuni stanno fermi sulle passerelle e sui tetti, e ogni nemico abbattuto ha una probabilità su quattro di
lasciarne uno, che resta a terra 12 secondi.

Il pad vibra alle esplosioni vicine e quando ti colpiscono. Se cadi in acqua affondi e riparti dall'ultimo lampione: le
zattere nelle prime due darsene ti salvano, e da lì si risale con la scaletta.

Animazioni: i soldati abbattuti sussultano, cadono in ginocchio e crollano a faccia in giù (il fucile vola via); le
macchine a metà vita fumano e fanno scintille. L'eroina colpita si piega all'indietro, alla morte viene sbalzata, cade in
ginocchio e si accascia in avanti; nella centrale i cavi la folgorano. Girandosi passa per un istante di fronte a noi; ferma a lungo si
scrolla la pioggia o si guarda intorno. Sulla scena: schizzi di pioggia (dove c'è luce), riflessi sul bagnato e
nell'acqua delle darsene, un'insegna per livello che sfarfalla, luci rosse di gru, antenne e ciminiere che lampeggiano,
biancheria sui vicoli che ondeggia col vento.

Indirizzi utili: `index.html?demo=1` (gioca da solo), `?fuga=1` (parte dall'intermezzo), `?level=2` (parte dai tetti), `?level=3` (dalla centrale), `?weather=` (senza pioggia), `?mute=1`, `?nemici=0` (senza nemici, per provare movimenti e animazioni).

## Suoni

Generati con ElevenLabs (effetti sonori, chiave del progetto trading): `tools/genera_suoni.py <id>` (o `--tutti`) scrive
gli originali in `audio-src/`, `tools/elabora_suoni.py` li ripulisce con ffmpeg (taglio del silenzio, livelli per classe)
in `audio/` e riscrive `audio/manifest.json`. Per rifare un suono che non piace: cambiare il testo in `genera_suoni.py`,
poi `python tools/genera_suoni.py <id> --forza` e `python tools/elabora_suoni.py`. La prima generazione completa è
costata circa 190 crediti su 10.000 al mese. La musica (`music`) è un loop di 22 secondi fatto con lo stesso
generatore di effetti: è la prima cosa da rifare se stanca.

## Oggetti da Blender (prova)

Le cisterne dei tetti sono modellate in Blender (`tools/blender/cisterna.py`) ma non entrano come immagini: lo script
rende a 4x tre passaggi (normale, materiale, profondità), li riduce ai pixel del gioco e scrive `assets/cisterna_blender.js`.
Nel gioco `paintBlender` li dipinge come una superficie del motore, quindi la luce (lampioni, spari, esplosioni) la
calcola pixelcore. Per rifarla: `"C:\Program Files\Blender Foundation\Blender 5.2lender.exe" -b -P tools/blender/cisterna.py`.
I colori si regolano in `BLENDER_MATS` dentro `main.js`. `?cisterna=vecchia` rimette quella dipinta a mano.

## Sprite stacking (l'intermezzo)

I veicoli sono fatti con la skill github.com/danielwh2/sprite-stacking (MIT, copia in `G:\Progetti_Giochi\_vendor\sprite-stacking`):
`tools/stack/veicoli.py` disegna le quattro viste di ogni oggetto, la skill le intaglia in fette, lo script le pre-calcola a
16-32 angolazioni e scrive `assets/stack_data.js`; `fuga.js` le disegna nel G-buffer del motore, così le illumina la scena.
Per rifarli: `python tools/stack/veicoli.py` (in `tools/stack/out/` i fogli delle viste e i controlli da guardare).

## File

- Il gioco sta tutto in `main.js` (i livelli sono dati in `LEVELS`). `main_v1_backup.js` è la versione a un livello.
  `starter_main.js` è la scena d'esempio del motore.
- Il motore in `engine/` è una copia di pixelcore 0.2.0 (MIT, github.com/xikhar/pixelcore); `engine_0.1.0/` è la versione
  di prima, per tornare indietro se servisse. La skill completa,
  con documentazione e script, è in `G:\Progetti_Giochi\_vendor\pixelcore`.
- `clips/demo4.mp4`: la demo dei primi due livelli con l'audio; `clips/centrale.mp4`: il livello 3; `clips/demo5.mp4`: i tre livelli con le animazioni nuove; `clips/fuga.mp4`: l'intermezzo. `tools/input/*.json`: input scritti per le foto di prova.
- `diag.html` e `diag2.html` servono solo alla diagnosi del guasto Direct3D 11.
