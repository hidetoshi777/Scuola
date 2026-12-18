// @ts-check
// Livello 1: IL PORTO — dati di livello.

import { MAG, MAG_L, CYAN, CYAN_L, YEL, YEL_L, SIGN } from '../palette.js';

/** tratti di suolo a una sola quota, tagliati dalle buche [x0, larghezza] */
export function segsFromPits(/** @type {number} */ cols, /** @type {number} */ row, /** @type {number[][]} */ pits) {
  const s = []; let x = 0;
  for (const [p0, pw] of [...pits].sort((a, b) => a[0] - b[0])) { if (p0 > x) s.push([x, p0 - x, row]); x = p0 + pw; }
  if (x < cols) s.push([x, cols - x, row]);
  return s;
}

export const PORTO = {
  id: 'porto', name: 'IL PORTO', cols: 240, rows: 34, water: true,
  segs: segsFromPits(240, 28, [[52, 6], [112, 6], [165, 5], [190, 5]]),
  /** cosa c'è in ogni vuoto, nell'ordine: zattera che galleggia (ci si salva) con la scaletta, o una boa */
  gaps: [{ raft: true, ladder: -1 }, { raft: true, ladder: 1 }, { buoy: 'red' }, { buoy: 'green' }],
  blocks: [[34, 8, 3], [90, 10, 2], [130, 9, 4], [178, 6, 3], [200, 12, 2]],
  catwalks: [[64, 16, 21], [140, 13, 18], [214, 10, 22]],
  lamps: [16, 60, 122, 176, 226], goal: 233,
  /** muri di magazzino sul fondo [x, w, h] in px; un'insegna al neon su ognuno */
  walls: [[60, 210, 96], [470, 230, 104], [880, 200, 90], [1180, 250, 110], [1560, 220, 100]],
  signs: [SIGN('BAR', MAG, MAG_L), SIGN('MOLO 7', CYAN, CYAN_L), SIGN('HOTEL', YEL, YEL_L), SIGN('SUSHI', MAG, MAG_L), SIGN('DOGANA', CYAN, CYAN_L)],
  /** l'insegna che ogni tanto sfarfalla (indice in signs) */
  flickerSign: 3,
  drones: [[300, 114], [640, 94], [980, 74], [1240, 114], [1500, 94], [1760, 74]],
  turrets: [300, 760, 1076, 1448],
  troopers: [[480, 700], [820, 890], [960, 1030], [1150, 1310], [1700, 1840]],
  hearts: [[72, 21], [146, 18], [134, 24]],
  capsules: [[380, 70], [1100, 80]],
};

