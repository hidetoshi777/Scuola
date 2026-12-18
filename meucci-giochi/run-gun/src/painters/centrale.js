// @ts-check
// Pittore del livello 3: LA CENTRALE (capannoni a shed rigati/smussati, banchina in conci, fosse cavi, trasformatori).
// Phase 3 Wave 1: masonry concrete slabs (paintQuaySlab), ridged shed cladding (paintMasonryWall), canonical MAT_SPEC.

import {
  Z, OCC_CAST, hash1, shapeRect, shapePoly, shapeFn,
  formPlane, formRound, patternOf, paintSurface,
} from '../../engine/pixelcore.js';
import { px, STONE, RUST, TEAL, YEL, WOOD } from '../palette.js';
import { MAT_SPEC, paintQuaySlab, paintMasonryWall } from '../../kit/surfaces.js';
import { stuff, paintBox, rope, band, paintSubsoil, paintShared } from './shared.js';

/** Il capannone della centrale: pannelli di cemento rigati, tetto a shed, finestre a nastro spente
 * @param {any} P @param {any} s @param {number} x @param {number} w @param {number} h @param {number} base @param {number} seed */
export function paintCapannone(P, s, x, w, h, base, seed) {
  const y = base - h, ZW = Z.WALL, ZN = Z.WALL - 0.012;
  // Corrugated industrial concrete cladding (replaces flat formFlat shed wall!)
  paintMasonryWall(P, { x, y, w, h: s.h - y }, {
    ramp: STONE, body: 3, pattern: 'courses', cell: [px(22), px(14)], bevelWidth: 2,
    ridged: { along: 'v', period: 7, profile: 'step', tilt: 0.36, depth: 0 },
    wear: 0.08, occ: 0, z: ZW, mat: 'PLAIN', seed: seed + x,
  });
  const SW = 5;
  paintSurface(P, shapeRect(x - SW, y + 3, SW, s.h - y - 3), formPlane({ origin: [x - SW, y], axes: [1, 0, 0, 1], normal: [-0.85, 0] }),
    stuff(STONE, 2, 'courses', [px(22), px(14)], seed + x + 1, { occ: 0, light: MAT_SPEC.PLAIN }), { z: ZW });
  const tw = 22, th = 9;
  P.brush({ z: ZW, occ: 0 });
  for (let tx = x - 2; tx < x + w; tx += tw) {
    const tww = Math.min(tw, x + w + 2 - tx);
    for (let q = 0; q < th; q++) {
      const run = Math.round(tww * (q + 1) / th), yy = y - th + (th - 1 - q);
      band(P, tx + tww - run, yy, Math.max(0, run - 3), 1, STONE[q === th - 1 ? 8 : 5 + (q & 1)], 0.25, -0.75, ZW - 0.003);
    }
    band(P, tx + tww - 3, y - th, 3, th, STONE[1], 0, 0, ZW - 0.004);
    band(P, tx + tww - 3, y - th, 3, 1, STONE[6], 0, -0.6, ZW - 0.005);
  }
  band(P, x - 2, y, w + 4, 1, STONE[8], 0, -0.8, ZN); band(P, x - 2, y + 1, w + 4, 1, STONE[2], 0, 0.7, ZN);
  for (let k = x + 30; k < x + w - 6; k += 48) {
    band(P, k, y + 2, 4, s.h - y - 2, STONE[4], 0, 0, ZN + 0.004);
    band(P, k, y + 2, 1, s.h - y - 2, STONE[6], -0.7, 0, ZN + 0.004); band(P, k + 3, y + 2, 1, s.h - y - 2, STONE[2], 0.7, 0, ZN + 0.004);
  }
  for (let wy = y + 30; wy < base - 24; wy += 22) {
    band(P, x + 8, wy - 1, w - 16, 1, STONE[1], 0, 0.6, ZW - 0.002);
    P.brush({ z: ZW - 0.003, occ: 0, mat: MAT_SPEC.GLASS_DARK });
    P.rect(x + 8, wy, w - 16, 7, STONE[1]);
    P.brush({ mat: MAT_SPEC.PLAIN });
    for (let k = x + 8; k < x + w - 8; k += 10) P.rect(k, wy, 1, 7, STONE[4]);
    band(P, x + 7, wy + 7, w - 14, 1, STONE[7], 0, -0.75, ZN);
  }
}

/** @param {any} P @param {any} s @param {any} L @param {number} seed */
export function paintCentrale(P, s, L, seed) {
  // Slab-aligned industrial concrete ground cutaway (replaces noisy Voronoi formRelief!)
  for (const [x0, w, r] of L.def.segs) {
    paintQuaySlab(P, { x: x0 * 8, y: r * 8, w: w * 8, h: s.h - r * 8 }, {
      ramp: STONE,
      body: 7,
      capHeight: 5,
      capBody: 10,
      courseCell: [px(18), px(8)],
      facetCell: [px(12), px(8)],
      facetTilt: 0.48,
      wear: 0.08,
      occ: 255,
      z: Z.SURFACE,
      mat: 'PLAIN',
      seed: seed + x0 * 9,
    });
  }
  // Wet storm-slick concrete surface (sloped formPlane + canonical MAT_SPEC.WET_ASPHALT, gloss: 0!)
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 4 ? 1 : 0));
  paintSurface(P, crust, formPlane({ pitch: 60 }), {
    ramp: STONE, body: 8, pattern: patternOf('courses', { cell: [px(16), px(5)], seed: seed + 2 }),
    occ: 255, light: MAT_SPEC.WET_ASPHALT,
  }, { z: Z.SURFACE, ztest: false });

  paintSubsoil(P, s, L, seed);
  P.brush({ z: Z.SURFACE - 0.005, occ: 255 });
  for (let x = 0; x < s.w; x++) {
    const fy = L.roofY(x);
    if (fy < 0 || !s.solid[(fy + 3) * s.w + x]) continue;
    const h = hash1(x >> 3, seed + 21);
    if (h < 0.3 || hash1(x, seed + 22) < 0.12) continue;
    P.rect(x, fy + 2, 1, 1, h < 0.75 ? YEL[1] : YEL[2]);
  }
  for (const [x, w, h] of L.def.walls) {
    let base = L.roofY(x + w / 2); if (base < 0) base = L.roofMin;
    const y = base - h;
    paintCapannone(P, s, x, w, h, base, seed);
    const py = y + 40;
    paintSurface(P, shapeRect(x - 6, py, w + 12, 6), formRound({ of: 'cylinderX', box: [x - 6, py, w + 12, 6] }), stuff(STONE, 4, 'none', [8, 8], seed + x, { occ: 0, light: MAT_SPEC.METAL_MATTE }), { z: Z.WALL - 0.012 });
    P.brush({ z: Z.WALL - 0.014, occ: 0 });
    for (let k = x; k < x + w; k += 24) { P.rect(k, py - 1, 2, 8, STONE[7]); P.rect(k, py + 7, 2, 4, STONE[4]); }
    P.rect(x + w - 14, y, 3, s.h - y, STONE[5]);
  }
  for (const gp of L.gaps) {
    const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8, top = Math.min(tl, tr);
    paintMasonryWall(P, { x: X0, y: top + 4, w: X1 - X0, h: s.h - top - 4 }, {
      ramp: STONE, body: 2, pattern: 'courses', cell: [px(16), px(10)], bevelWidth: 1, occ: 0, z: Z.WALL - 0.02, seed: seed + gp.x0,
    });
    paintSurface(P, shapePoly([X0, tl, X0 + 7, tl - 4, X0 + 7, s.h, X0, s.h]),
      formPlane({ origin: [X0, tl], axes: [7 / 8, -4 / 8, 0, 1], normal: [0.8, 0] }), stuff(STONE, 2, 'courses', [px(26), px(12)], seed + gp.x0, { occ: 255 }), { z: Z.SURFACE });
    P.brush({ z: Z.WALL - 0.025, occ: 0 });
    for (let k = 0; k < 3; k++) {
      const cy = top + 22 + k * 20;
      if (cy > s.h - 24) break;
      P.rect(X0 + 7, cy, X1 - X0 - 7, 2, STONE[5]);
      rope(P, X0 + 8, cy + 2, X1 - 2, cy + 2, 5 + k * 2, k === 1 ? RUST[2] : STONE[1]);
      rope(P, X0 + 8, cy + 3, X1 - 2, cy + 3, 8 + k, STONE[0]);
    }
    for (let k = 0; k < 4; k++) rope(P, X0 + 4 + k * 6, s.h - 12 - (k & 1) * 3, X1 - 6 - k * 5, s.h - 10 - k, 4, k & 1 ? RUST[3] : STONE[2]);
    P.rect(X0 + 6, s.h - 6, X1 - X0 - 10, 6, STONE[1]);
    P.brush({ z: Z.SURFACE - 0.009, occ: 255 });
    for (const [ex, ey] of [[X0 - 12, tl], [X1, tr]]) for (let k = 0; k < 12; k++) P.rect(ex + k, ey + 2, 1, 2, ((k >> 1) & 1) ? YEL[2] : STONE[1]);
    band(P, X0 - 1, tl + 4, 1, s.h - tl, STONE[7], 0.6, 0, Z.SURFACE - 0.009);
    band(P, X1, tr + 4, 1, s.h - tr, STONE[6], -0.6, 0, Z.SURFACE - 0.009);
    if (gp.deco.pipe) {
      const y = gp.rl * 8;
      paintSurface(P, shapeRect(X0 - 8, y, X1 - X0 + 16, 6), formRound({ of: 'cylinderX', box: [X0 - 8, y, X1 - X0 + 16, 6] }), stuff(RUST, 4, 'none', [8, 8], seed + gp.x0, { occ: 0, light: MAT_SPEC.METAL_MATTE }), { z: Z.PROP });
      P.brush({ z: Z.PROP - 0.002, occ: 0 });
      for (let k = X0 - 4; k < X1 + 6; k += 14) { P.rect(k, y - 1, 2, 8, STONE[9]); P.rect(k, y + 6, 2, 1, STONE[3]); }
    }
  }
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const x = b0 * 8, y = top * 8, w = bw * 8, h = bh * 8;
    if (bh === 2) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, TEAL, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      for (let k = x + 2; k < x + w - 1; k += 2) P.rect(k, y + 3, 1, h - 5, TEAL[1]);
      for (let k = 0; k < 3; k++) {
        const ix = x + 5 + Math.round(k * (w - 10) / 2);
        for (let d = 0; d < 4; d++) P.rect(ix - 2 + (d & 1 ? 1 : 0), y - 2 - d * 2, 5 - (d & 1 ? 2 : 0), 1, STONE[d & 1 ? 10 : 14]);
        P.rect(ix, y - 10, 1, 2, STONE[8]);
      }
      P.rect(x + Math.round(w / 2) - 3, y + 5, 7, 6, YEL[2]);
      P.rect(x + Math.round(w / 2), y + 6, 1, 3, STONE[0]); P.rect(x + Math.round(w / 2), y + 10, 1, 1, STONE[0]);
    } else if (bh === 1) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, WOOD, seed + 50 + i, OCC_CAST, 'boards');
    } else {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, STONE, seed + 50 + i, OCC_CAST, 'courses');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      P.rect(x + 6, y + h - 16, 9, 16, STONE[1]); P.rect(x + 13, y + h - 9, 1, 1, STONE[9]);
      P.rect(x + w - 18, y + 6, 12, 7, STONE[1]); P.rect(x + w - 18, y + 13, 12, 1, STONE[7]);
    }
  });
  paintShared(P, L, seed);
}
