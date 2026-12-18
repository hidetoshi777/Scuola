// @ts-check
// Registro livelli e compilatore della griglia di collisione (`makeLevel`).

import { parseGrid, clamp } from '../../engine/pixelcore.js';
import { px, textW } from '../palette.js';
import { PORTO, segsFromPits } from './porto.js';
import { TETTI } from './tetti.js';
import { CENTRALE } from './centrale.js';
import { PESCATORI } from './pescatori.js';

export { segsFromPits, PORTO, TETTI, CENTRALE, PESCATORI };

export const LEVELS = [PORTO, TETTI, CENTRALE, PESCATORI];

/** @param {any} def */
export function makeLevel(def) {
  const { cols, rows } = def;
  const roof = new Int16Array(cols).fill(-1);
  for (const [x0, w, r] of def.segs) for (let x = x0; x < x0 + w; x++) roof[x] = r;
  // i vuoti fra i tratti: [x0, w, riga a sinistra, riga a destra] + le decorazioni del livello
  /** @type {{ x0: number, w: number, rl: number, rr: number, deco: any }[]} */
  const gaps = [];
  for (let x = 0, k = 0; x < cols; x++) {
    if (roof[x] >= 0) continue;
    let e = x; while (e < cols && roof[e] < 0) e++;
    gaps.push({ x0: x, w: e - x, rl: roof[Math.max(0, x - 1)], rr: roof[Math.min(cols - 1, e)], deco: def.gaps[k++] || {} });
    x = e;
  }
  /** blocchi [x0, w, h, riga in cima] appoggiati sul tetto sotto di loro */
  const blocks = def.blocks.map(([x0, w, h]) => [x0, w, h, roof[x0] - h]);
  const g = [];
  for (let y = 0; y < rows; y++) {
    let s = '';
    for (let x = 0; x < cols; x++) {
      let c = roof[x] >= 0 && y >= roof[x] ? '#' : '.';
      for (const [b0, bw, , top] of blocks) if (x >= b0 && x < b0 + bw && y >= top && y < roof[b0]) c = '#';
      for (const [w0, ww, wr] of def.catwalks) if (x >= w0 && x < w0 + ww && y === wr) c = '-';
      for (const [s0, sw] of def.stalls || []) if (x >= s0 && x < s0 + sw && y === roof[s0] - 3) c = '-';
      for (const gp of gaps) {
        if (gp.deco.plank && x >= gp.x0 && x < gp.x0 + gp.w && y === gp.rl) c = '-';     // l'asse fra i due tetti
        if (gp.deco.ladder) {                                                         // la scaletta della darsena
          const lx = gp.deco.ladder < 0 ? gp.x0 : gp.x0 + gp.w - 1;
          if (x === lx && y >= gp.rl && y <= gp.rl + 2) c = 'H';
        }
      }
      s += c;
    }
    g.push(s);
  }
  const roofY = (/** @type {number} */ wx) => { const r = roof[clamp(Math.floor(wx / 8), 0, cols - 1)]; return r < 0 ? -1 : r * 8; };
  /** la superficie su cui si sta a quella x (blocchi compresi; -1 nel vuoto) */
  const topY = (/** @type {number} */ wx) => {
    const t = Math.floor(wx / 8); let y = roofY(wx);
    for (const [b0, bw, , top] of blocks) if (t >= b0 && t < b0 + bw) y = top * 8;
    return y;
  };
  const roofMin = Math.min(...def.segs.map((s) => s[2])) * 8;
  // dove sta ogni insegna (in px di mondo): sul muro del magazzino al porto, sul cartellone sui tetti
  const signs = def.walls.map(([x, w, h], i) => {
    const sg = def.signs[i % def.signs.length], tw = textW(sg.text), base = roofY(x + w / 2);
    const y = def.day ? base - px(58) : def.id !== 'tetti' ? base - h + 14 : base - 18 - h + Math.round((h - 10) / 2);
    return { ...sg, x: x + Math.round((w - tw) / 2), y, w: tw, h: 10 };
  });
  return {
    def, id: def.id, name: def.name, rows: g, grid: parseGrid(g), worldW: cols * 8, worldH: rows * 8, cols, roof, gaps, blocks,
    catwalks: def.catwalks, lamps: def.lamps, goalX: def.goal * 8, roofY, topY, roofMin, signs,
    /** i banchi del mercato in px: [x0, x1, y della tenda] */
    stalls: (def.stalls || []).map(([s0, sw]) => [s0 * 8, (s0 + sw) * 8, (roof[s0] - 3) * 8]),
    /** le luci rosse d'ostacolo sul piano medio (gru, antenne, ciminiere) [x, y] in px del piano: lampeggiano */
    blinks: /** @type {number[][]} */ ([]),
  };
}
/** @typedef {ReturnType<typeof makeLevel>} Level */

