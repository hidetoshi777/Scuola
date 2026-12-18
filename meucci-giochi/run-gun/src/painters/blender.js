// @ts-check
// Pittura di oggetti Blender 3-pass (materiale, normale quantizzata, profondità, flipX) via kit/surfaces.js.

import { STONE, RUST, WOOD } from '../palette.js';
import { paintBlenderAsset } from '../../kit/surfaces.js';

/** i materiali dei passaggi di Blender: id → rampa del gioco e gradino di base (la tinta della doga si somma) */
export const BLENDER_MATS = /** @type {Record<number, { ramp: number[], body: number, wear?: number }>} */ ({
  1: { ramp: WOOD, body: 2, wear: 0.25 },                // doghe
  2: { ramp: RUST, body: 1 },                            // cerchi di ferro, bordo del tetto
  3: { ramp: STONE, body: 6 },                           // gambe, crociere, scale, tubo
  4: { ramp: STONE, body: 4, wear: 0.2 },                // tetto a cono
  5: { ramp: WOOD, body: 1 },                            // piano di legno
  6: { ramp: WOOD, body: 1 },                            // il riempimento fra le doghe
});

/**
 * Un oggetto modellato in Blender, consegnato come PASSAGGI (tools/blender/*.py).
 * @param {any} P @param {any} D @param {number} fx @param {number} fy @param {number} z
 * @param {Record<number, { ramp: number[], body: number, wear?: number }>} mats
 * @param {boolean} [flipX]
 */
export function paintBlender(P, D, fx, fy, z, mats, flipX = false) {
  paintBlenderAsset(P, D, fx, fy, { mats, z, flipX, occ: 0, seed: fx });
}
