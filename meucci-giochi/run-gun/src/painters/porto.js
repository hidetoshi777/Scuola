// @ts-check
// Pittore del livello 1: IL PORTO (banchina in conci paintQuaySlab, container, magazzini rigati/smussati, darsene).
// Phase 3 Wave 1: masonry-aligned quay (zero Voronoi blobs), canonical MAT_SPEC, ridged/bevelled facades, calm window emis.

import {
  Z, OCC_CAST, hash1, shapeRect, shapeFn,
  formPlane, patternOf, paintSurface, buildRoof,
} from '../../engine/pixelcore.js';
import { px, STONE, RUST, TEAL, WARM, YEL } from '../palette.js';
import { MAT_SPEC, paintQuaySlab, paintMasonryWall } from '../../kit/surfaces.js';
import { stuff, paintBox, band, paintSubsoil, paintDarsene, paintShared } from './shared.js';

/** Il magazzino del porto, di notte @param {any} P @param {number} x @param {number} w @param {number} h
 * @param {number} floorY @param {number} seed @param {number} i */
export function paintMagazzino(P, x, w, h, floorY, seed, i) {
  const y = floorY - h, ZW = Z.WALL, ZN = Z.WALL - 0.012, r = (/** @type {number} */ a) => hash1(i * 53 + a * 11, seed + 707);
  // Bevelled + corrugated masonry warehouse facade (replaces flat formFlat wall)
  paintMasonryWall(P, { x, y, w, h }, {
    ramp: STONE, body: 4, pattern: 'courses', cell: [px(16), px(6)], bevelWidth: 2,
    ridged: { along: 'u', period: 8, profile: 'step', tilt: 0.34, depth: 0 },
    wear: 0.08, occ: 0, z: ZW, mat: 'PLAIN', seed: seed + x,
  });
  const SW = 5;
  paintSurface(P, shapeRect(x - SW, y + 4, SW, h - 4), formPlane({ origin: [x - SW, y], axes: [1, 0, 0, 1], normal: [-0.85, 0] }),
    stuff(STONE, 3, 'courses', [px(16), px(6)], seed + x + 1, { occ: 0, light: MAT_SPEC.PLAIN }), { z: ZW });
  const rh = Math.max(8, Math.round(w * 0.07));
  P.brush({ z: ZW, occ: 0 });
  buildRoof(P, { x: x - 3, y: y - rh, w: w + 6, h: rh, kind: 'pitched', ramp: STONE.slice(2, 12), rows: 'plank', pitch: 3, seed: seed + x, eave: 1, cap: 1 });
  band(P, x - 2, y, w + 4, 1, STONE[9], 0, -0.8, ZN); band(P, x - 2, y + 1, w + 4, 2, STONE[6], 0, 0, ZN);
  band(P, x - 1, y + 3, w + 2, 1, STONE[2], 0, 0.7, ZN);
  const n = Math.max(2, Math.round(w / 56)), d0 = x + Math.round(w * 0.3) - 4, d1 = d0 + px(30) + 8;
  for (let k = 0; k <= n; k++) {
    const px0 = Math.round(x + (w - 6) * k / n);
    if (px0 + 6 > d0 && px0 < d1) continue;
    band(P, px0, y + 4, 6, h - 4, STONE[5], 0, 0, ZN + 0.004);
    band(P, px0, y + 4, 1, h - 4, STONE[7], -0.7, 0, ZN + 0.004); band(P, px0 + 5, y + 4, 1, h - 4, STONE[3], 0.7, 0, ZN + 0.004);
    for (let cy = y + 8; cy < floorY - 2; cy += 6) band(P, px0, cy, 6, 1, STONE[3], 0, 0.4, ZN + 0.003);
  }
  const wy = y + 10, ww = 10, wh = 7;
  for (let k = 0; k < n; k++) {
    const cx = Math.round(x + (w - 6) * (k + 0.5) / n) + 3;
    for (const dx of [-12, 2]) {
      const wx = cx + dx, v = r(k * 2 + (dx > 0 ? 1 : 0));
      if (wx < x + 8 || wx + ww > x + w - 8) continue;
      band(P, wx - 1, wy - 1, ww + 2, 1, STONE[2], 0, 0.6, ZW - 0.002);
      // Calm warm interior window glow (emis 90, down from 160)
      if (v < 0.14) { P.brush({ z: ZW - 0.003, occ: 0, emis: 90 }); P.rect(wx, wy, ww, wh, WARM[1]); P.rect(wx + 1, wy + 1, ww - 2, 2, WARM[2]); P.brush({ emis: 0 }); }
      else { P.brush({ z: ZW - 0.003, occ: 0, mat: MAT_SPEC.GLASS_DARK }); P.rect(wx, wy, ww, wh, STONE[v < 0.3 ? 0 : 1]); P.brush({ mat: MAT_SPEC.PLAIN }); }
      P.brush({ z: ZW - 0.004, occ: 0 });
      for (let q = wx + 3; q < wx + ww; q += 3) P.rect(q, wy, 1, wh, STONE[3]);
      P.rect(wx, wy + 3, ww, 1, STONE[3]);
      if (v >= 0.14 && v < 0.3) { P.rect(wx + 4, wy + 1, 2, 3, STONE[0]); }
      band(P, wx - 1, wy + wh, ww + 2, 1, STONE[8], 0, -0.7, ZN);
    }
  }
  const dx = x + Math.round(w * 0.3), dw = px(30), dh = px(42);
  P.brush({ z: ZW - 0.002, occ: 0 });
  P.rect(dx, floorY - dh, dw, dh, STONE[1]);
  const sh = Math.round(dh * (0.35 + r(9) * 0.25));
  for (let q = 0; q < sh; q++) band(P, dx, floorY - dh + q, dw, 1, STONE[q % 3 === 0 ? 4 : 6], 0, q % 3 === 0 ? 0.45 : -0.25, ZW - 0.004);
  band(P, dx, floorY - dh + sh, dw, 1, STONE[8], 0, 0.3, ZW - 0.004);
  band(P, dx - 3, floorY - dh - 3, dw + 6, 1, RUST[5], 0, -0.8, ZN); band(P, dx - 3, floorY - dh - 2, dw + 6, 2, RUST[3], 0, 0, ZN);
  band(P, dx - 3, floorY - dh, dw + 6, 1, RUST[1], 0, 0.7, ZN);
  band(P, dx - 2, floorY - dh, 2, dh, STONE[7], -0.6, 0, ZN); band(P, dx + dw, floorY - dh, 2, dh, STONE[3], 0.6, 0, ZN);
  band(P, x + w - 4, y + 2, 1, h - 2, STONE[8], -0.6, 0, ZN - 0.002); band(P, x + w - 3, y + 2, 1, h - 2, STONE[4], 0.6, 0, ZN - 0.002);
  P.brush({ z: ZW, occ: 0, nx: 0, ny: 0, emis: 0, mat: MAT_SPEC.PLAIN });
}

/** @param {any} P @param {any} s @param {any} L @param {number} seed */
export function paintPorto(P, s, L, seed) {
  // Masonry-aligned stone quay slabs (replaces noisy Voronoi formRelief blobs!)
  for (const [x0, w, r] of L.def.segs) {
    paintQuaySlab(P, { x: x0 * 8, y: r * 8, w: w * 8, h: s.h - r * 8 }, {
      ramp: STONE,
      body: 7,
      capHeight: 5,
      capBody: 10,
      courseCell: [px(16), px(6)],
      facetCell: [px(12), px(8)],
      facetTilt: 0.50,
      wear: 0.14,
      occ: 255,
      z: Z.SURFACE,
      mat: 'PLAIN',
      seed: seed + x0 * 7,
    });
  }
  // Wet reflective quay top lip (sloped formPlane with canonical MAT_SPEC.WET_ASPHALT — gloss: 0!)
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 4 ? 1 : 0));
  paintSurface(P, crust, formPlane({ pitch: 58 }), {
    ramp: STONE, body: 9, pattern: patternOf('courses', { cell: [px(10), px(3)], seed: seed + 2 }),
    occ: 255, light: MAT_SPEC.WET_ASPHALT,
  }, { z: Z.SURFACE, ztest: false });

  paintSubsoil(P, s, L, seed);
  const floorY = L.roofMin;
  P.brush({ z: Z.SURFACE - 0.005, occ: 255 });
  for (let x = 0; x < s.w; x++) {
    if (!s.solid[floorY * s.w + x] || s.solid[(floorY - 1) * s.w + x]) continue;
    if (hash1(x >> 4, seed + 11) < 0.25) continue;
    P.rect(x, floorY + 2, 1, 2, ((x >> 2) & 1) ? YEL[2] : STONE[1]);
  }
  L.blocks.forEach(([b0, bw, bh, top], i) => paintBox(P, b0 * 8, top * 8, bw * 8, bh * 8, Z.SURFACE - 0.01, i % 2 ? TEAL : RUST, seed + 50 + i, OCC_CAST));
  L.def.walls.forEach(([x, w, h], i) => paintMagazzino(P, x, w, h, floorY, seed, i));
  paintDarsene(P, s, L, seed, STONE, TEAL, 1, 4);
  paintShared(P, L, seed);
}
