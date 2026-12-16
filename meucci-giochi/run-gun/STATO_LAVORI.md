# Stato dei lavori (14/12/2026): lavoro sospeso

Giro di miglioramenti del Run & Gun, fermato a metà della Fase 5 (boss).

## Fatto
- Comandi migliori (web e Godot).
- Menu con classifica (`run_gun/tools/serve_rungun.mjs`).
- Livello 5 «Porto dei pescatori» (web).
- Livello 6 «La giungla» (Godot).
- Boss web:
  - Peschereccio corazzato: video `run_gun/clips/boss_pescatori.mp4`.
  - Trasformatore della Centrale: video `run_gun/clips/boss_centrale.mp4`.

## In corso: IL GUARDIANO DELLE ROVINE (`godot/scripts/livelli/guardiano.gd`)
- File toccati:
  - `livelli/giungla.gd`: `boss`, `_boss_pilot`, `_eye_spot`;
  - `main.gd`: pietra che ferma i colpi, porta chiusa, camera ferma;
  - `hud.gd`: barra del boss.
- Copie di prima: `*_pre_boss_backup.gd.txt`.
- La fase 1 (pugni) funziona.

Da fare:
1. Fase 2: i colpi dell'occhio prendono la demo in piedi (`kneel=false`). Forse correndo il «giù» diventa scivolata.
2. Dopo una morte la demo rinasce a x 1440 e si incastra contro il muro della torretta (x 1488): farla rinascere
   a ~1520.
3. Rifare l'aspetto: basalto scuro con una faccia vera. Ora ha il colore del tempio.
4. Provare la fase 3 (raggio radente) e la morte; poi il video `clips/boss_giungla.mp4`.
5. Togliere le stampe di debug della demo:
   - «ferita» in `hero.gd`;
   - «proiettile» e stato del boss in `main.gd`;
   - «colpo:» in `guardiano.gd`.

Prova rapida: `Godot_v4.7.2-stable_win64_console.exe --path godot --headless --quit-after 9000 -- --demo --livello=giungla --x=1500`

## Dopo
- Fase 6: suoni ElevenLabs (nessuna voce nei suoni di danno).
- LEGGIMI dei due progetti.
- Push su Giochi Meucci (repo Scuola, cartella `meucci-giochi/`).

## Giro grafica del 16/12 (modello 2D)
- Livello 5 «Porto dei pescatori»: case liguri a schiera (`schiera`, `paintCasaLigure`, `paintSchiera`), tetti
  d'ardesia, paese di fondo pallido, foschia lilla, cielo a 14 passi con veli, gabbiani abbattuti a piume.
- Porto: magazzini in mattone (`paintMagazzino`); Centrale: capannoni a shed (`paintCapannone`).
- Pagella: `node tools/pagella.mjs --nome <nome> --confronta prima` (foto e metriche in `shots/pagella/`).
- Demo identiche (livelli 1-3); pescatori con nuovo riferimento 4412/7400/0 (i gabbiani non chiamano più `explode`).
- Copia di prima: `main_pre_grafica_backup.js`. Metodo: `G:/Scuola/meucci-giochi/MODELLO_GRAFICA_2D.md`.
