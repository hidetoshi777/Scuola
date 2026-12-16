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
3. ~~Rifare l'aspetto~~ FATTO il 16/12 (giro grafica): basalto cotto con le normali, `sprites_src/guardiano.mjs`.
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
- Giungla ricotta: muratura del tempio a blocchi veri, terra con strati, sassi e radici, riva della cascata in
  roccia bagnata, alberi dello sfondo a gruppi (`sprites_src/giungla.mjs`, copia `giungla_pre_grafica_backup.mjs`).
- Guardiano cotto: `node sprites_src/guardiano.mjs godot/assets/sprites`, poi `--import`.
- Metodo e regole: `G:/Scuola/meucci-giochi/MODELLO_GRAFICA_2D.md`; pagella in `../run_gun/tools/pagella.mjs`.
- Facoltativi: shader della cascata (schiuma, nebbia) e raggi fra le foglie.
