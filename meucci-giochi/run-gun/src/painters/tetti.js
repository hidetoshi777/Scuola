// @ts-check
// Pittore del livello 2: I TETTI (palazzi in mattone rigati/smussati, vicoli, casotti, cartelloni, cisterne Blender).
// Phase 3 Wave 1: play normals 17% -> >=45%, calm mullioned windows (emis 78), canonical MAT_SPEC (zero flat gloss).

import {
  Z, OCC_CAST, hash1, shapeRect, shapePoly, shapeFn,
  formPlane, formRound, patternOf, paintSurface,
} from '../../engine/pixelcore.js';
import CISTERNA from '../../assets/cisterna_blender.js';
import { px, STONE, TEAL, WARM, CYAN, WOOD, BRICK } from '../palette.js';
import { MAT_SPEC, paintQuaySlab, paintMasonryWall } from '../../kit/surfaces.js';
import { stuff, paintBox, band, paintShared } from './shared.js';
import { BLENDER_MATS, paintBlender } from './blender.js';

/** @param {any} P @param {any} s @param {any} L @param {number} seed */
export function paintTetti(P, s, L, seed) {
  // Structured brick building facades beneath each roof segment (replaces low-normal formRelief, play normals >= 45%!)
  for (const [x0, w, r] of L.def.segs) {
    const X0 = x0 * 8, top = r * 8, W = w * 8, H = s.h - top;
    paintQuaySlab(P, { x: X0, y: top, w: W, h: H }, {
      ramp: BRICK,
      body: 5,
      capHeight: 4,
      capBody: 7,
      courseCell: [px(12), px(5)],
      facetCell: [px(14), px(10)],
      facetTilt: 0.38,
      wear: 0.08,
      occ: 255,
      z: Z.SURFACE,
      mat: 'PLAIN',
      seed: seed + x0 * 5,
    });
  }
  // Wet tar roof crust (sloped formPlane + canonical MAT_SPEC.WET_ASPHALT, gloss: 0!)
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, crust, formPlane({ pitch: 60 }), {
    ramp: STONE, body: 6, pattern: patternOf('grain', { cell: [6, 6], seed: seed + 2 }),
    occ: 255, light: MAT_SPEC.WET_ASPHALT,
  }, { z: Z.SURFACE, ztest: false });

  for (const [x0, w, r] of L.def.segs) {
    const X0 = x0 * 8, X1 = (x0 + w) * 8, top = r * 8;
    const zt = P.ztest; P.ztest = false;
    // Aligned mullioned apartment windows with bevelled lintels & sills (calm emis 78 — zero polka-dot halos!)
    for (let y = top + 14; y < s.h - 10; y += 16) for (let x = X0 + 6; x < X1 - 8; x += 14) {
      const hh = hash1(x * 7 + y * 3, seed), lit = hh < 0.28;
      band(P, x - 1, y - 1, 7, 1, STONE[2], 0, 0.6, Z.SURFACE - 0.006);
      if (lit) {
        P.brush({ z: Z.SURFACE - 0.006, occ: 255, emis: 78, nx: 0, ny: 0 });
        P.rect(x, y, 5, 7, hh < 0.20 ? WARM[1] : CYAN[0]);
      } else {
        P.brush({ z: Z.SURFACE - 0.006, occ: 255, emis: 0, nx: 0, ny: 0.2, mat: MAT_SPEC.GLASS_DARK });
        P.rect(x, y, 5, 7, STONE[1]);
        P.brush({ mat: MAT_SPEC.PLAIN });
      }
      // Crisp window cross-mullions & bevelled sill
      P.brush({ z: Z.SURFACE - 0.007, occ: 255, emis: 0, nx: 0, ny: 0 });
      P.rect(x + 2, y, 1, 7, STONE[2]);
      P.rect(x, y + 3, 5, 1, STONE[2]);
      band(P, x - 1, y + 7, 7, 1, STONE[7], 0, -0.75, Z.SURFACE - 0.007);
    }
    P.ztest = zt;
    band(P, X0, top + 3, X1 - X0, 1, STONE[5], 0, 0.6, Z.SURFACE - 0.008);
    if (x0 > 0) band(P, X0 + 1, top + 4, 2, s.h - top, STONE[4], -0.65, 0, Z.SURFACE - 0.008);
    if (x0 + w < L.cols) band(P, X1 - 3, top + 4, 2, s.h - top, STONE[3], 0.65, 0, Z.SURFACE - 0.008);
  }
  for (const gp of L.gaps) {
    const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8, ex = 7, ey = 4;
    paintSurface(P, shapePoly([X0, tl, X0 + ex, tl - ey, X0 + ex, s.h, X0, s.h]),
      formPlane({ origin: [X0, tl], axes: [ex / 8, -ey / 8, 0, 1], normal: [0.8, 0] }), stuff(BRICK, 2, 'courses', [px(14), px(5)], seed + gp.x0, { occ: 255 }), { z: Z.SURFACE });
    const zt = P.ztest; P.ztest = false;
    for (let y = tl + 16; y < s.h - 8; y += 16) {
      const hh = hash1(gp.x0 * 3 + y, seed + 5); if (hh > 0.55) continue;
      P.brush({ z: Z.SURFACE - 0.006, occ: 255, emis: hh < 0.15 ? 72 : 0 }); P.rect(X0 + 2, y - 2 * ((y >> 4) & 1), 3, 6, hh < 0.15 ? WARM[0] : STONE[0]);
    }
    P.brush({ z: Z.SURFACE - 0.009, occ: 255, emis: 0 });
    band(P, X0 - 1, tl + 4, 1, s.h - tl, STONE[7], 0.6, 0, Z.SURFACE - 0.009);
    band(P, X1, tr + 4, 1, s.h - tr, STONE[6], -0.6, 0, Z.SURFACE - 0.009);
    band(P, X0 - 6, tl + 1, 8, 2, STONE[10], 0, -0.7, Z.SURFACE - 0.009); band(P, X0 - 6, tl + 3, 8, 1, STONE[3], 0, 0.7, Z.SURFACE - 0.009);
    band(P, X1 - 2, tr + 1, 8, 2, STONE[10], 0, -0.7, Z.SURFACE - 0.009); band(P, X1 - 2, tr + 3, 8, 1, STONE[3], 0, 0.7, Z.SURFACE - 0.009);
    if (gp.deco.escape) {
      for (let y = tr + 16, k = 0; y < s.h - 12; y += 24, k++) {
        P.rect(X1 + 2, y, 34, 1, STONE[8]);
        for (let x = X1 + 2; x < X1 + 36; x += 3) P.rect(x, y - 6, 1, 6, STONE[5]);
        P.rect(X1 + 2, y - 6, 34, 1, STONE[6]);
        const a = k % 2 ? X1 + 6 : X1 + 32, b = k % 2 ? X1 + 32 : X1 + 6;
        P.line(a, y, b, y + 24, STONE[7], 1); P.line(a, y + 1, b, y + 25, STONE[4], 1);
      }
    }
    P.ztest = zt;
    P.brush({ z: Z.PROP, occ: 0, emis: 0 });
    if (gp.deco.plank) {
      const y = gp.rl * 8;
      band(P, X0 - 5, y, X1 - X0 + 10, 3, WOOD[4], 0, -0.6, Z.PROP);
      band(P, X0 - 5, y + 3, X1 - X0 + 10, 1, WOOD[1], 0, 0.6, Z.PROP);
      for (let x = X0; x < X1 + 4; x += 7) P.rect(x, y, 1, 3, WOOD[2]);
    }
  }
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const x = b0 * 8, y = top * 8, w = bw * 8, h = bh * 8;
    if (bh >= 3) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, i % 2 ? BRICK : STONE, seed + 50 + i, OCC_CAST, 'courses');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 }); P.rect(x + Math.round(w * 0.3), y + h - 15, 9, 15, STONE[1]); P.rect(x + Math.round(w * 0.3) + 7, y + h - 8, 1, 1, STONE[9]);
      P.brush({ z: Z.SURFACE - 0.02, occ: 255, emis: 170 }); P.rect(x + Math.round(w * 0.3) + 3, y + h - 19, 3, 2, WARM[3]); P.brush({ emis: 0 });
    } else if (bh === 1) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, TEAL, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      const fanW = Math.min(6, Math.max(4, h - 2)), fx0 = x + 2;
      if (w >= 16) {
        // Recessed rooftop AC exhaust fan louver housing + fins
        P.rect(fx0, y + 1, fanW, fanW, STONE[1]);
        P.rect(fx0 + 1, y + 1 + Math.floor(fanW / 2), fanW - 2, 1, TEAL[5]);
        P.rect(fx0 + Math.floor(fanW / 2), y + 2, 1, fanW - 2, TEAL[5]);
        P.rect(fx0 + Math.floor(fanW / 2), y + 1 + Math.floor(fanW / 2), 1, 1, STONE[9]);
        for (let k = fx0 + fanW + 2; k < x + w - 2; k += 2) P.rect(k, y + 2, 1, h - 3, TEAL[1]);
      } else {
        for (let k = x + 3; k < x + w - 2; k += 2) P.rect(k, y + 2, 1, h - 3, TEAL[1]);
      }
    } else {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, STONE, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      for (let k = y + 3; k < y + h; k += 4) P.rect(x + 1, k, w - 2, 1, STONE[5]);
    }
  });
  // Rooftop billboards: ridged corrugated metal backing + bevelled frame (replaces flat formFlat!)
  for (const [x, w, h] of L.def.walls) {
    const base = L.roofY(x + w / 2), by = base - 18 - h;
    P.brush({ z: Z.WALL - 0.005, occ: 0 });
    for (const lx of [x + 10, x + w - 12]) { P.rect(lx, by + h, 2, 18, STONE[4]); for (let y = by + h; y < base; y += 5) P.line(lx - 3, y, lx + 4, y + 5, STONE[3], 1); }
    paintMasonryWall(P, { x, y: by, w, h }, {
      ramp: STONE, body: 2, pattern: 'boards', cell: [px(6), px(40)], bevelWidth: 2,
      ridged: { along: 'v', period: 5, profile: 'round', tilt: 0.45, depth: 0 },
      wear: 0.08, occ: 0, z: Z.WALL, mat: 'METAL_MATTE', seed: seed + x,
    });
    band(P, x, by, w, 1, STONE[8], 0, -0.75, Z.WALL - 0.01);
    band(P, x, by + h - 1, w, 1, STONE[5], 0, 0.75, Z.WALL - 0.01);
  }
  if (new URLSearchParams(globalThis.location?.search ?? '').get('cisterna') !== 'vecchia') {
    for (const tx of L.def.towers || []) {
      const base = L.roofY(tx + 13); if (base < 0) continue;
      paintBlender(P, CISTERNA, tx + 13, base, Z.WALL - 0.006, BLENDER_MATS);
    }
  } else for (const tx of L.def.towers || []) {
    const base = L.roofY(tx + 13); if (base < 0) continue;
    const ty = base - 46;
    P.brush({ z: Z.WALL - 0.004, occ: 0 });
    for (const lx of [tx + 3, tx + 22]) P.rect(lx, ty + 24, 2, 22, STONE[3]);
    P.line(tx + 3, ty + 26, tx + 23, base - 2, STONE[3], 1); P.line(tx + 23, ty + 26, tx + 3, base - 2, STONE[3], 1);
    paintSurface(P, shapeRect(tx, ty, 26, 24), formRound({ of: 'cylinder', box: [tx, ty, 26, 24] }), stuff(WOOD, 4, 'boards', [px(3), px(40)], seed + tx, { occ: 0 }), { z: Z.WALL - 0.006 });
    P.brush({ z: Z.WALL - 0.008, occ: 0 }); P.rect(tx, ty + 6, 26, 1, STONE[2]); P.rect(tx, ty + 17, 26, 1, STONE[2]);
    paintSurface(P, shapePoly([tx - 2, ty, tx + 28, ty, tx + 13, ty - 9]), formPlane({ pitch: 45 }), stuff(STONE, 4, 'none', [8, 8], seed + tx, { occ: 0 }), { z: Z.WALL - 0.007 });
  }
  paintShared(P, L, seed);
}
