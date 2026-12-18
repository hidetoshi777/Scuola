// @ts-check
// Livello 2: I TETTI — dati di livello.

import { YEL, YEL_L, MAG, MAG_L, CYAN, CYAN_L, SIGN } from '../palette.js';

export const TETTI = {
  id: 'tetti', name: 'I TETTI', cols: 262, rows: 40,
  segs: [[0, 30, 29], [35, 21, 27], [63, 23, 28], [91, 17, 26], [113, 29, 27], [147, 19, 25], [173, 21, 27], [199, 21, 26], [225, 37, 25]],
  /** vicoli: un'asse buttata di traverso fra due tetti, o fili della biancheria e una scala antincendio */
  gaps: [{ wash: true }, { plank: true }, { wash: true }, { escape: true }, { wash: true }, { plank: true }, { escape: true }, { wash: true }],
  /** sui tetti: casotti delle scale (alti 3), condizionatori (1), un condotto (2) */
  blocks: [[12, 5, 3], [40, 3, 1], [76, 3, 1], [118, 5, 3], [152, 3, 1], [180, 3, 2], [204, 5, 3], [232, 4, 1]],
  catwalks: [[8, 12, 22], [114, 14, 18], [200, 14, 19]],
  lamps: [6, 46, 100, 160, 214, 244], goal: 254,
  /** cartelloni sui tetti [x, w, h] in px, su due gambe; le cisterne d'acqua [x] in px */
  walls: [[60, 120, 44], [520, 140, 48], [905, 110, 40], [1180, 130, 50], [1610, 120, 44]],
  signs: [SIGN('CASINO', YEL, YEL_L), SIGN('RAMEN', MAG, MAG_L), SIGN('KARAOKE', CYAN, CYAN_L), SIGN('PIZZA', YEL, YEL_L), SIGN('HOTEL', MAG, MAG_L)],
  flickerSign: 2,
  towers: [190, 740, 1060, 1480, 1960],
  drones: [[280, 90], [600, 110], [880, 80], [1120, 100], [1380, 90], [1620, 110], [1880, 90], [2010, 100]],
  turrets: [116, 964, 1228, 1652],
  troopers: [[352, 440], [520, 600], [990, 1130], [1470, 1545], [1680, 1755], [1895, 2000]],
  /** cuori fermi [tile x, riga su cui galleggiano]; capsule volanti [x px, quota sul tetto] che lasciano l'arma */
  hearts: [[14, 22], [121, 18], [207, 19], [160, 25]],
  capsules: [[420, 80], [1240, 90]],
};

