# La Colata (27/12/2026, cinque livelli)

Devia la lava dell'Etna prima che arrivi al paese. Si avvia con `GIOCA.bat` (server locale sulla porta 8668 + Chrome con Vulkan).

- Menu: mouse, frecce + `INVIO`, oppure `1`-`5`. Un livello si apre salvando almeno un edificio in quello prima. Record e case salvate restano nel browser.
- In partita: tieni premuto per usare l'attrezzo. `1` scava, `2` argine, `3` carica, `4` acqua (o la rotella). `INVIO` eruzione subito, `R` da capo, `M` menu, `ESC` esce, `F` schermo intero in una finestra normale.
- Si scava solo partendo da una parete. La terra per gli argini viene da quello che scavi. Un edificio è perso sotto il 60%.

## File
- `livello.js`: i cinque livelli (profilo, grotte, bocche, case, alberi, cielo, tempi e scorte; `gelo` sotto 1 = lava che va più lontano, `pioggia`). Un livello nuovo = una voce nell'elenco.
- `fisica.js`: la lava invecchia (`lava` → `rossa` → `pasta` → `nera`, roccia scavabile). Perde calore dalla superficie, meno sottoterra. L'acqua ferma si asciuga.
- `alberi.js`: alberi disegnati dietro la roccia, perché come celle facevano da diga. `prove.js`: le mani di prova. `main.js`: pittura, attrezzi, interfaccia.

## Prove
`bash shots/bilancia.sh` gioca da solo dieci partite in ~20 s: `niente` deve perdere almeno un edificio, `vinci` deve salvarli tutti.
`node shots/livelli.mjs nome tick "demo=vinci"` fotografa i livelli. `node shots/tasti.mjs` prova tasti e mouse veri.
Parametri: `?livello=1..5`, `?demo=niente|vinci|acqua|idrante|argine|ripeti`, `?svelto=1`, `?tutti=1` (livelli aperti), `?gelo=0.5`, `?menu=0`.

## Online e Direct3D 11
Pubblicato in `meucci-giochi/la-colata/` del repo Scuola (senza `shots/`). In Chrome di serie su Windows gli shader di pixelcore bloccavano l'avvio per oltre un minuto; ora parte in ~15 s la prima volta. Le correzioni, tutte in `engine/`:
- `gfx/snello.js`: rende costanti gli interruttori che il gioco non usa e taglia i rami spenti di `composite`, `fx` e `matter`. `?snello=0` = shader interi, per confronto (immagini identiche nei cinque livelli). Se un livello nuovo usa faretti, tubi, finestre di luce, lampade di sfondo o gli effetti fx spenti, va tolto dall'elenco lì.
- `rimPlaneOnly` e `noUnroll`, come nel Run & Gun; niente costruttori di array nel GLSL (telefoni con GPU Mali).
`node shots/avvio.mjs d3d11` misura l'avvio shader per shader con un profilo nuovo. `node shots/tocco.mjs [url]` gioca col dito in Direct3D 11, anche sulla pagina online.
Non provato: telefoni Android veri.
