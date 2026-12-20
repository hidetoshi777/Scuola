// @ts-check
// Pittura di oggetti Blender 3-pass (materiale, normale quantizzata, profondità, flipX) via kit/surfaces.js.
// Esporta anche bakeBlenderRuns() per disegnare boss mobili in r.batch.nrect() con 0 allocazioni per frame.

import { PixelBuf } from '../../engine/gfx/pixelbuf.js';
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

/**
 * Pre-bake a 3-pass Blender asset via `paintBlenderAsset` into compressed horizontal G-buffer runs
 * `[dx, dy, len, color, nx, ny, ...]` relative to anchor `(0, 0)`, ready for zero-alloc `r.batch.nrect()`.
 * Supports `flipX: true` (exact mirrored X + negated `nx` from `paintBlenderAsset`).
 * @param {any} asset
 * @param {Record<number, { ramp: number[], body: number, wear?: number, mat?: any }>} mats
 * @param {{ flipX?: boolean, seed?: number }} [opts]
 * @returns {number[]} flat 6-stride array [dx, dy, len, color, nx, ny, ...]
 */
export function bakeBlenderRuns(asset, mats, opts = {}) {
  const W = asset.w | 0, H = asset.h | 0;
  const flipX = !!opts.flipX;
  const axEff = flipX ? (W - 1 - asset.ax) : asset.ax;
  const ay = asset.ay | 0;
  const pb = new PixelBuf(W, H);
  paintBlenderAsset(pb, asset, axEff, ay, { mats, flipX, occ: 0, seed: opts.seed ?? 7 });

  /** @type {number[]} */
  const runs = [];
  const a = pb.albedo, u = pb.aux;
  for (let j = 0; j < H; j++) {
    let runX = -1, runLen = 0, runCol = -1, runNx = 0, runNy = 0;
    const row = j * W;
    for (let i = 0; i <= W; i++) {
      let col = -1, nx = 0, ny = 0;
      if (i < W) {
        const idx = (row + i) * 4;
        if (u[idx] > 0) {
          col = (a[idx] << 16) | (a[idx + 1] << 8) | a[idx + 2];
          nx = Math.round(((u[idx + 2] - 128) / 127) * 100) / 100;
          ny = Math.round(((u[idx + 3] - 128) / 127) * 100) / 100;
        }
      }
      if (runLen > 0 && (col !== runCol || nx !== runNx || ny !== runNy)) {
        runs.push(runX - axEff, j - ay, runLen, runCol, runNx, runNy);
        runLen = 0;
      }
      if (col >= 0) {
        if (runLen === 0) { runX = i; runCol = col; runNx = nx; runNy = ny; }
        runLen++;
      }
    }
  }
  return runs;
}
