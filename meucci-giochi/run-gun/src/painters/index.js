// @ts-check
// Entry point bake() dei livelli: orchestra sky (z:1.0), far, mid, surface e fore (inchiostro multi-tono).
// Phase 3 Wave 1: dedicated sky layer, multi-tone foreground framing (paintForeFrame).

import { bakeScene } from '../../engine/pixelcore.js';
import { px, STONE, WOOD, stackOf } from '../palette.js';
import { paintForeFrame } from '../../kit/surfaces.js';
import { skyStage, farStage, midStage } from './backdrops.js';
import { paintPorto } from './porto.js';
import { paintTetti } from './tetti.js';
import { paintCentrale } from './centrale.js';
import { paintPescatori, schiera, bucatoDi } from './pescatori.js';

export { schiera, bucatoDi };

/** Multi-tone foreground framing silhouettes (2-3 unlit ink tones, zero gameplay obstruction).
 * @param {any} N @param {any} L @param {number} seed */
function paintForeLayer(N, L, seed) {
  const inks = L.def.day ? [WOOD[0], WOOD[1], WOOD[2]] : [STONE[0], STONE[1], STONE[2]];
  const items = [];
  const step = px(440);
  for (let x0 = px(18), k = 0; x0 < N.w - px(24); x0 += step, k++) {
    if (L.id === 'porto' || L.id === 'pescatori') {
      // Dock bollards with coiled mooring line + low sagging hawser at screen bottom corners
      const ph = px(28) + ((k * 7) % 10);
      items.push({ kind: 'post', x: x0, y: N.h, w: px(11), h: ph, cap: 3, rope: 8, light: -1 });
      items.push({ kind: 'rope', x0: x0 + 4, y0: N.h - ph + 7, x1: Math.min(N.w - 4, x0 + px(78)), y1: N.h + 4, width: 3, sag: 12, light: -1 });
      if (k % 2 === 1) {
        items.push({ kind: 'coil', x: x0 + px(14), y: N.h - px(10), w: px(16), h: px(10), turns: 3, light: -1 });
      }
    } else if (L.id === 'tetti') {
      // Rooftop gantry struts + overhead utility wire silhouette
      const ph = px(30) + ((k * 9) % 12);
      items.push({ kind: 'post', x: x0, y: N.h, w: px(8), h: ph, cap: 2, rope: 0, light: -1 });
      items.push({ kind: 'member', x0: x0 - px(10), y0: N.h, x1: x0 + px(22), y1: N.h - px(14), width: px(5), joints: 16 });
      items.push({ kind: 'rope', x0: x0, y0: N.h - ph + 3, x1: Math.min(N.w - 4, x0 + px(90)), y1: N.h + 2, width: 2, sag: 14, light: -1 });
    } else {
      // Centrale heavy conduit post + thick high-voltage cable sag + dark riveted beam
      const ph = px(32) + ((k * 5) % 10);
      items.push({ kind: 'post', x: x0, y: N.h, w: px(10), h: ph, cap: 3, rope: 0, light: -1 });
      items.push({ kind: 'member', x0: x0 - px(8), y0: N.h - px(6), x1: x0 + px(30), y1: N.h - px(6), width: px(6), joints: 14, bolts: 10 });
      items.push({ kind: 'rope', x0: x0 + 3, y0: N.h - ph + 6, x1: Math.min(N.w - 4, x0 + px(84)), y1: N.h + 3, width: 3, sag: 14, light: -1 });
    }
  }
  paintForeFrame(N, /** @type {any} */ (items), { inks, ramp: inks, unlit: true, seed: seed + 91 });
}

/** @param {any} L @param {number} seed @param {[number, number]} view */
export function bake(L, seed, view) {
  return bakeScene({
    seed, view, grid: L.grid,
    layers: stackOf(L.id).layers,
    stages: [
      skyStage(L, seed),
      farStage(L, seed),
      midStage(L, seed),
      {
        name: 'surface', paint(ctx) {
          const P = ctx.layers.surface, s = /** @type {NonNullable<typeof ctx.surface>} */ (ctx.surface);
          if (L.id === 'porto') paintPorto(P, s, L, seed); else if (L.id === 'pescatori') paintPescatori(P, s, L, seed);
          else if (L.id === 'tetti') paintTetti(P, s, L, seed); else paintCentrale(P, s, L, seed);
        },
      },
      {
        name: 'fore', paint(ctx) {
          paintForeLayer(ctx.layers.fore, L, seed);
        },
      },
    ],
  });
}
