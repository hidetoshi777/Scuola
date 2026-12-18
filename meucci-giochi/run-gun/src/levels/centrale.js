// @ts-check
// Livello 3: LA CENTRALE — dati di livello.

import { YEL, YEL_L, RED, RED_L, SIGN } from '../palette.js';

export const CENTRALE = {
  // il blackout: la centrale elettrica sotto il temporale. Al buio i nemici non ti vedono; ti scoprono la luce dei
  // lampioni ancora accesi (si spengono a colpi), i lampi, la vampa dei tuoi spari, i razzi che lanci e il faro dei
  // droni vedetta. Nelle fosse i cavi scoperti fanno archi elettrici.
  id: 'centrale', name: 'LA CENTRALE', cols: 282, rows: 38, dark: true,
  segs: [[0, 32, 29], [37, 21, 27], [65, 23, 28], [93, 18, 26], [116, 27, 28], [148, 20, 27], [173, 24, 29], [202, 80, 27]],
  /** fosse dei cavi: cavi scoperti in fondo; sulla più larga un tubo da attraversare */
  gaps: [{ cables: true }, { pipe: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }],
  /** trasformatori (alti 2), casse (1), la cabina di controllo (3) */
  blocks: [[12, 4, 2], [44, 4, 2], [74, 3, 1], [100, 4, 2], [124, 5, 3], [156, 3, 1], [184, 4, 2], [214, 5, 3]],
  catwalks: [[20, 10, 22], [120, 12, 20], [206, 12, 20]],
  lamps: [6, 52, 84, 106, 136, 162, 190, 222, 240], goal: 276,
  /** lampioni già morti nel blackout e quelli che sfarfallano (generatore d'emergenza) */
  deadLamps: [84, 162], flickerLamps: [106, 222],
  /** capannoni sul fondo [x, w, h]; le scritte sono spente */
  walls: [[40, 200, 116], [560, 220, 124], [1010, 180, 104], [1400, 240, 120], [1800, 200, 112]],
  signs: [SIGN('CENTRALE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('ALTA TENSIONE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('CENTRALE', YEL, YEL_L)],
  drones: [[330, 90], [760, 100], [1100, 84], [1460, 100], [1720, 90]],
  turrets: [430, 1100, 1500],
  troopers: [[320, 420], [560, 650], [760, 860], [980, 1080], [1200, 1300], [1420, 1520], [1680, 1780], [1850, 1950]],
  /** droni vedetta col faro [x0, x1, quota sul suolo] */
  searchers: [[540, 900, 112], [1180, 1560, 118], [1600, 1730, 112]],
  hearts: [[24, 22], [126, 20], [212, 20]],
  /** scatole di razzi a terra [tile x] */
  flares: [14, 98, 152, 205],
  capsules: [[380, 70], [1300, 80]],
  /** il boss: nel piazzale in fondo un trasformatore si alza su due gambe (vedi mechStep) */
  boss: { kind: 'trasformatore', name: 'IL TRASFORMATORE', trigger: 1800, arena: [1776, 2256], x: 2160 },
};

