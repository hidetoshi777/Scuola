// @ts-check
// Livello 5: IL PORTO DEI PESCATORI — dati di livello.

import { SEA, RED, OCHRE, ROSE, SUN_L, SIGN } from '../palette.js';
import { segsFromPits } from './porto.js';

export const PESCATORI = {
  // il porto dei pescatori del sud, un pomeriggio di libeccio che scivola verso il tramonto: banchina di calcare,
  // case a pastello col bucato, il mercato del pesce con le tende a strisce (ci si rimbalza sopra), reti stese,
  // gozzi ormeggiati nelle darsene. Il vento arriva a raffiche: le bandierine si tendono un attimo prima, poi
  // spinge l'eroina in aria, ora contro ora a favore. Gabbiani-drone in picchiata, sommozzatori dall'acqua.
  id: 'pescatori', name: 'IL PORTO DEI PESCATORI', cols: 274, rows: 34, water: true, day: true,
  segs: segsFromPits(274, 28, [[46, 6], [98, 7], [150, 6], [196, 7], [246, 24]]),
  /** nei vuoti: un gozzo ormeggiato (galleggia, ci si sale) con la scaletta, o una boa; e chi c'è sott'acqua */
  gaps: [{ boat: true, ladder: -1 }, { boat: true, ladder: 1, diver: true }, { buoy: 'red', diver: true }, { boat: true, ladder: 1, diver: true }, { boss: true }],
  /** cassette del pesce e nasse impilate */
  blocks: [[30, 4, 2], [74, 5, 3], [124, 6, 2], [178, 4, 3], [222, 6, 2]],
  /** balconi e pergolati, in alto: ci si arriva rimbalzando sulle tende */
  catwalks: [[9, 12, 19], [82, 12, 19], [136, 12, 19], [226, 10, 20]],
  /** i banchi del mercato [tile x, larghezza]: la tenda a strisce è un trampolino a 3 tile dal suolo */
  stalls: [[12, 6], [86, 6], [140, 6], [229, 6]],
  /** reti stese ad asciugare fra due pali [tile x, larghezza] */
  nets: [[56, 5], [108, 5], [160, 6], [210, 5]],
  lamps: [6, 56, 110, 160, 214], goal: 244,
  /** le case [x, w, h] in px: facciate a pastello, balconi, persiane, il bucato steso e le bandierine della festa */
  walls: [[20, 150, 110], [430, 160, 120], [600, 150, 100], [860, 170, 116], [1040, 130, 104], [1262, 160, 118], [1430, 120, 100], [1650, 160, 112], [1830, 140, 106]],
  signs: [SIGN('PESCHERIA', SEA, SUN_L), SIGN('BAR', RED, SUN_L), SIGN('TRATTORIA', OCHRE, SUN_L), SIGN('TABACCHI', SEA, SUN_L), SIGN('GELATI', ROSE, SUN_L)],
  /** il vento: ogni `period` s una raffica di `len` s, annunciata `warn` s prima; `push` = spinta in aria (px/s²) */
  gusts: { period: 8, len: 2.6, warn: 1.4, push: 300 },
  gulls: [[300, 110], [700, 100], [1000, 112], [1350, 100], [1720, 110], [1900, 104]],
  drones: [[560, 100], [1480, 94]],
  turrets: [256, 1780],
  troopers: [[470, 560], [860, 980], [1290, 1400], [1640, 1760]],
  hearts: [[86, 19], [140, 19], [229, 20]],
  /** il boss: il peschereccio corazzato entra nella bocca del porto quando si passa `trigger`; la camera si chiude
   * sull'arena [x0, x1] e un muro invisibile alle spalle impedisce di tornare indietro */
  boss: { kind: 'peschereccio', name: 'IL PESCHERECCIO CORAZZATO', trigger: 1760, arena: [1712, 2192], x: 2076 },
  capsules: [[640, 80], [1500, 90]],
};

