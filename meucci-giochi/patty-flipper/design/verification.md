# Verification Plan

1. `openmotion_game_validate` -> 0 diagnostics / 0 errori su ESM e asset.
2. `openmotion_game_playtest` -> `window.__omGame.runSelfTests()` tutti verdi, avvio partita, lancio pallina, uso flipper, 0 errori console/WebGL.
3. `openmotion_game_capture_cover` -> verifica visiva di Patty 3D, playfield illustrato, HUD e controlli 9:16.
4. Fase A: `window.__omGame.runSelfTests()` comprende `rampFastMadeSlowFails` e `scoopCapturesAndEjects`;
   l'azione `sendAction({ type: 'place', x, z, vx, vz })` mette la pallina in un punto (collaudi visivi delle rampe).
5. Fase B: `runSelfTests()` comprende `skillShotOnLitLane`, `lockStartsMultiball`, `missionStartsAndCompletes`
   (10 in tutto); `sendAction({ type: 'qaRules', set: {...} })` imposta lo stato delle regole per i collaudi.
