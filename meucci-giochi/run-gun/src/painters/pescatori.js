// @ts-check
// Pittore del livello 5: IL PORTO DEI PESCATORI (schiera ligure modellata, banchi mercato, cassette, banchina in calcare).
// Phase 3 Wave 1: limestone masonry quay (>45% normals), bevelled/ridged Ligurian facades, deeper value contrast, canonical MAT_SPEC.

import {
  Z, OCC_CAST, hash1, clamp, shapeRect, shapeFn,
  formPlane, patternOf, paintSurface, buildRoof,
} from '../../engine/pixelcore.js';
import {
  px, STONE, RUST, RED, YEL, WOOD, GREEN,
  LIME, SEA, OCHRE, ROSE, ROSSO_LIG, ARANCIO_LIG, SALVIA, ARDESIA, VERDE_P,
} from '../palette.js';
import { MAT_SPEC, paintQuaySlab, paintMasonryWall } from '../../kit/surfaces.js';
import { stuff, paintBox, band, paintDarsene, paintShared } from './shared.js';

/** altezza del piano terra (botteghe, portici) e delle sue aperture, in px */
export const GH = 46, DOOR_H = 30;
/** l'intonaco delle case, nell'ordine dell'indice `ci` di schiera(): [rampa, passo del corpo] @returns {Array<[number[], number]>} */
export const LIG_MURI = () => [[ROSSO_LIG, 4], [OCHRE, 4], [ARANCIO_LIG, 4], [ROSE, 4], [SALVIA, 4], [LIME, 8]];

/** @typedef {{ x: number, w: number, h: number, k: number, ci: number, fh: number, floors: number, cols: number, cx: number[], r: (a: number) => number }} Casa */

/** La schiera ligure di un blocco [x, w, h]: funzione pura del blocco @param {number} x @param {number} w @param {number} h @param {number} i @returns {Casa[]} */
export function schiera(x, w, h, i) {
  /** @type {Casa[]} */ const out = [];
  let cx = x, k = 0, prev = -1;
  while (cx < x + w - 1) {
    const kk = k, r = (/** @type {number} */ a) => hash1(i * 97 + kk * 13 + a * 7, 811);
    const left = x + w - cx;
    let hw = 36 + Math.round(r(1) * 22);
    if (left <= 64) hw = left; else if (left - hw < 32) hw = Math.round(left / 2);
    const hh = Math.round(clamp(h + (r(2) - 0.4) * 44, 96, 150));
    let ci = Math.floor(r(3) * 6);
    if (ci === prev) ci = (ci + 1 + Math.floor(r(4) * 5)) % 6;
    prev = ci;
    const fh = 21 + Math.floor(r(5) * 4), floors = Math.max(2, Math.floor((hh - GH - 8) / fh)), cols = hw >= 52 ? 3 : 2;
    const m = Math.round(hw * 0.2), xs = [];
    for (let j = 0; j < cols; j++) xs.push(Math.round(cx + m + ((hw - 2 * m) * (j + 0.5)) / cols));
    out.push({ x: cx, w: hw, h: hh, k, ci, fh, floors, cols, cx: xs, r });
    cx += hw; k++;
  }
  return out;
}

/** dove stendere il bucato in una schiera @param {Casa[]} cs @param {number} floorY */
export function bucatoDi(cs, floorY) {
  const c = cs.find((q) => q.floors >= 3 && q.r(11) < 0.7) || cs.find((q) => q.floors >= 2) || cs[0];
  return { x0: c.cx[0] - 2, x1: c.cx[c.cols - 1] + 2, y: floorY - GH - c.fh - 2 };
}

/** le persiane chiuse in un vano [x, y, w, h] @param {any} P */
export function persiane(P, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ z, painted = false) {
  for (let j = 0; j < h; j++) {
    const slat = (j & 1) === 1;
    band(P, x, y + j, w, 1, VERDE_P[slat ? 1 : 3 + (painted ? 1 : 0)], 0, slat && !painted ? 0.5 : -0.2, z);
  }
  band(P, x + (w >> 1), y, 1, h, VERDE_P[0], 0, 0, z - 0.001);
}

/** una pila di cassette del pesce (legno e plastica blu) sopra un blocco della griglia */
export function paintCrates(/** @type {any} */ P, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ seed) {
  paintBox(P, x, y, w, h, Z.SURFACE - 0.01, WOOD, seed, OCC_CAST);
  P.brush({ z: Z.SURFACE - 0.012, occ: OCC_CAST });
  for (let cy = y, r = 0; cy < y + h; cy += 8, r++)
    for (let cx = x + ((r & 1) ? 4 : 0), k = 0; cx < x + w - 2; cx += 16, k++) {
      const cw = Math.min(16, x + w - cx), blue = hash1(cx * 7 + cy, seed) < 0.4, ramp = blue ? SEA : WOOD;
      P.rect(cx, cy, cw, 8, ramp[blue ? 5 : 4]);
      P.rect(cx, cy, cw, 1, ramp[blue ? 8 : 6]); P.rect(cx, cy + 7, cw, 1, ramp[2]); P.rect(cx, cy, 1, 8, ramp[2]);
      if (cw > 8) P.rect(cx + Math.round(cw / 2) - 2, cy + 2, 4, 2, ramp[1]);
    }
}

/** Una casa della schiera ligure @param {any} P @param {Casa} c @param {Casa | null} prev @param {number} floorY @param {number} seed @param {number[] | null} shop */
export function paintCasaLigure(P, c, prev, floorY, seed, shop) {
  const [ramp, body] = LIG_MURI()[c.ci], top = floorY - c.h, x = c.x, w = c.w, ZW = Z.WALL, ZD = Z.WALL - 0.006, ZN = Z.WALL - 0.012;
  const CREAM = LIME, cr = ramp === LIME ? 6 : 10;
  // Bevelled + subtly banded stucco facade (replaces formFlat, lifting play normals >40% & value richness!)
  paintMasonryWall(P, { x, y: top, w, h: c.h }, {
    ramp, body, pattern: 'grain', cell: [px(20), px(5)], bevelWidth: 2,
    ridged: { along: 'u', period: 10, profile: 'step', tilt: 0.28, depth: 0 },
    wear: 0.06, occ: 0, z: ZW, mat: 'PLAIN', seed: seed + x,
  });
  const exp = prev ? c.h - prev.h : c.h;
  if (exp > 3) {
    const sw = 4, sy = top, sh = exp;
    paintSurface(P, shapeRect(x - sw, sy, sw, sh), formPlane({ origin: [x - sw, sy], axes: [1, 0, 0, 1], normal: [-0.8, 0] }),
      stuff(ramp, Math.max(1, body - 1), 'grain', [px(20), px(5)], seed + x + 1, { occ: 0, wear: 0.15 }), { z: ZW });
    band(P, x - sw, sy, sw, 1, ramp[body + 1], -0.5, -0.6, ZD);
  }
  P.brush({ z: ZD, occ: 0 });
  if (c.r(6) < 0.35) for (const lx of [x, x + w - 3]) { P.rect(lx, top + 4, 3, c.h - 4 - GH, CREAM[cr]); P.rect(lx + (lx === x ? 3 : -1), top + 4, 1, c.h - 4 - GH, ramp[body - 1]); }
  // Ground-floor dark stone plinth (anchors facades visually & deepens sunlit contrast >= 0.11!)
  P.brush({ z: ZW, occ: 0 });
  for (let i = 0; i < w; i++) {
    const zh = 6 + Math.round(hash1(x + i, seed + 3) * 2 + Math.sin((x + i) * 0.21) * 1.5);
    band(P, x + i, floorY - zh, 1, zh, ramp[Math.max(0, body - 2)], 0, 0.35, ZW);
    if (hash1(x + i, seed + 4) < 0.18) P.rect(x + i, floorY - zh - 2, 1, 2, ramp[body - 1]);
  }
  for (let q = 0; q < (c.r(12) < 0.5 ? 1 : 0); q++) {
    const pw = 5 + Math.floor(c.r(13 + q) * 7), ph = 3 + Math.floor(c.r(15 + q) * 4);
    const pxx = x + 4 + Math.floor(c.r(17 + q) * (w - pw - 8)), pyy = top + 10 + Math.floor(c.r(19 + q) * (c.h - GH - 20));
    for (let j = 0; j < ph; j++) {
      const a = Math.round(hash1(j + q * 9, seed + x) * 2), b = Math.round(hash1(j + q * 9 + 5, seed + x) * 2);
      band(P, pxx + a, pyy + j, pw - a - b, 1, LIME[j === 0 ? 3 : 5 + ((j + a) & 1)], 0, j === 0 ? 0.5 : 0, ZW);
    }
  }
  if (c.r(21) < 0.35) {
    let qx = c.cx[0] + 3, qy = floorY - GH - c.fh + 18;
    P.brush({ z: ZW, occ: 0 });
    for (let j = 0; j < 10 + Math.floor(c.r(22) * 8); j++) { P.rect(qx, qy + j, 1, 1, ramp[body - 2]); if (hash1(j, seed + x + 9) < 0.35) qx += hash1(j, seed + x + 10) < 0.5 ? -1 : 1; }
  }
  band(P, x - 1, top, w + 2, 1, CREAM[cr + 1], 0, -0.8, ZN);
  band(P, x - 1, top + 1, w + 2, 1, CREAM[cr], 0, 0, ZN);
  band(P, x, top + 2, w, 1, CREAM[cr - 3], 0, 0.7, ZN);
  for (let i = 1; i < w - 1; i += 3) band(P, x + i, top + 3, 2, 1, CREAM[cr - 1], 0, 0.3, ZN);
  band(P, x, top + 4, w, 1, ramp[Math.max(0, body - 2)], 0, 0.6, ZD);
  band(P, x, floorY - GH - 2, w, 1, CREAM[cr + 1], 0, -0.7, ZN);
  band(P, x, floorY - GH - 1, w, 1, CREAM[cr - 3], 0, 0.6, ZN);
  for (let f = 1; f <= c.floors; f++) {
    const yb = floorY - GH - (f - 1) * c.fh, wy = yb - c.fh + 5, ww = 7, wh = 12;
    if (wy < top + 7) break;
    for (let j = 0; j < c.cols; j++) {
      const wx = c.cx[j] - (ww >> 1), v = hash1(c.k * 31 + f * 7 + j, seed + x + 77);
      const kind = v < 0.1 ? 'finta' : v < 0.14 ? 'murata' : v < 0.44 ? 'chiusa' : v < 0.64 ? 'socchiusa' : 'aperta';
      P.brush({ z: ZD, occ: 0 });
      P.rect(wx - 2, wy - 2, ww + 4, 2, CREAM[cr]); P.rect(wx - 2, wy, 2, wh, CREAM[cr]); P.rect(wx + ww, wy, 2, wh, CREAM[cr]);
      P.rect(wx - 2, wy - 2, ww + 4, 1, CREAM[cr - 2]);
      if (f === 1) { band(P, wx - 3, wy - 4, ww + 6, 1, CREAM[cr + 1], 0, -0.7, ZN); band(P, wx - 2, wy - 3, ww + 4, 1, CREAM[cr - 3], 0, 0.6, ZN); }
      if (kind === 'murata') { P.rect(wx, wy, ww, wh, ramp[body]); P.rect(wx + 1, wy + 1, ww - 2, wh - 2, ramp[body - 1]); continue; }
      if (kind === 'finta') {
        persiane(P, wx, wy, ww, wh, ZD - 0.001, true);
        P.brush({ z: ZD - 0.001, occ: 0 }); P.rect(wx, wy, ww, 1, VERDE_P[1]); P.rect(wx + ww, wy + 1, 1, wh, ramp[body - 2]);
      } else if (kind === 'chiusa') persiane(P, wx, wy, ww, wh, ZW - 0.002);
      else {
        for (let q = 0; q < wh; q++) band(P, wx, wy + q, ww, 1, q === 0 ? STONE[0] : STONE[1 + (q > wh / 2 ? 1 : 0)], 0, q === 0 ? 0.5 : 0, ZW - 0.002);
        band(P, wx + (ww >> 1), wy + 1, 1, wh - 1, STONE[4], 0, 0, ZW - 0.003); band(P, wx, wy + (wh >> 1), ww, 1, STONE[4], 0, 0, ZW - 0.003);
        if (kind === 'aperta') {
          for (const sx of [wx - 3, wx + ww]) for (let q = 0; q < wh; q++) band(P, sx, wy + q, 3, 1, VERDE_P[(q & 1) ? 1 : 3], sx < wx ? -0.35 : 0.35, 0, ZN);
        } else {
          persiane(P, wx, wy, ww >> 1, wh, ZW - 0.004);
          for (let q = 0; q < wh; q++) band(P, wx + ww, wy + q, 2, 1, VERDE_P[(q & 1) ? 2 : 4], 0.6, 0, ZN);
        }
      }
      band(P, wx - 1, wy + wh, ww + 2, 1, CREAM[cr + 1], 0, -0.7, ZN);
      if ((f === 1 && hash1(j + c.k * 5, seed + x + 88) < 0.5) || (f === 2 && hash1(j + c.k * 3, seed + x + 89) < 0.2)) {
        const by = wy + wh + 1, bx = wx - 5, bw = ww + 10;
        band(P, bx, by, bw, 1, CREAM[cr + 1], 0, -0.85, ZN - 0.002);
        band(P, bx, by + 1, bw, 1, CREAM[cr - 3], 0, 0.7, ZN - 0.002);
        band(P, bx + 2, by + 2, 2, 2, CREAM[cr - 2], 0, 0.6, ZN - 0.002); band(P, bx + bw - 4, by + 2, 2, 2, CREAM[cr - 2], 0, 0.6, ZN - 0.002);
        P.brush({ z: ZN - 0.004, occ: 0 });
        P.rect(bx, by - 7, bw, 1, STONE[1]);
        for (let rx = bx; rx < bx + bw; rx += 2) P.rect(rx, by - 6, 1, 6, STONE[(rx >> 1) % 3 ? 1 : 3]);
        if (hash1(j + f, seed + x + 90) < 0.6) for (let fx = bx + 1; fx < bx + bw - 3; fx += 5) {
          P.rect(fx, by - 10, 3, 3, RUST[4]); P.rect(fx - 1, by - 13, 5, 3, hash1(fx, seed) < 0.6 ? RED[2] : GREEN[1]);
          if (hash1(fx, seed + 1) < 0.5) P.rect(fx + 1, by - 14, 2, 1, RED[3]);
        }
      }
    }
  }
  const attic = floorY - GH - c.floors * c.fh;
  if (attic - top >= 12) for (const ax of c.cx) { band(P, ax - 2, top + 6, 4, 4, STONE[1], 0, 0, ZW - 0.002); band(P, ax - 2, top + 6, 4, 1, STONE[0], 0, 0.5, ZW - 0.003); band(P, ax - 3, top + 10, 6, 1, CREAM[cr + 1], 0, -0.7, ZN); }
  if (c.r(23) < 0.5) {
    const dx = x + w - 3;
    band(P, dx, top + 3, 1, c.h - 3, STONE[5], -0.6, 0, ZN); band(P, dx + 1, top + 3, 1, c.h - 3, STONE[8], 0.6, 0, ZN);
    for (let by = top + 12; by < floorY - 4; by += 22) band(P, dx - 1, by, 4, 1, STONE[4], 0, -0.5, ZN);
  }
  const g = shop && c.x < shop[1] && c.x + c.w > shop[0] ? -1 : c.r(7), fy = floorY;
  if (g < 0) { /* la bottega */ } else if (g < 0.45) {
    const n = w >= 50 ? 2 : 1, aw = Math.min(16, Math.floor((w - 8) / n) - 4);
    for (let a = 0; a < n; a++) {
      const ax = Math.round(x + ((w - n * aw) / (n + 1)) * (a + 1) + a * aw), R = aw / 2;
      for (let yy = 0; yy < DOOR_H; yy++) {
        const dy = DOOR_H - yy, half = dy > DOOR_H - R ? Math.round(Math.sqrt(Math.max(0, R * R - (dy - (DOOR_H - R)) ** 2))) : R;
        const x0 = Math.round(ax + R - half), x1 = Math.round(ax + R + half), y = fy - dy;
        if (x1 <= x0) continue;
        band(P, x0, y, x1 - x0, 1, STONE[yy < 6 ? 0 : 1], 0, yy < 3 ? 0.4 : 0, ZW - 0.002);
      }
      band(P, Math.round(ax + R) - 1, fy - DOOR_H - 1, 3, 2, CREAM[cr + 1], 0, -0.4, ZN);
    }
  } else if (g < 0.8) {
    const dw = 12, dx = x + Math.round(w * 0.22), R = dw / 2, dh = DOOR_H - 2;
    for (let yy = 0; yy < dh; yy++) {
      const dy = dh - yy, half = dy > dh - R ? Math.round(Math.sqrt(Math.max(0, R * R - (dy - (dh - R)) ** 2))) : R;
      const x0 = dx + R - half, x1 = dx + R + half;
      for (let xx = x0; xx < x1; xx++) band(P, xx, fy - dy, 1, 1, WOOD[(xx - dx) % 4 === 0 ? 1 : yy < 3 ? 1 : 2], 0, 0, ZW - 0.002);
    }
    band(P, dx - 1, fy - dh - 1, dw + 2, 1, CREAM[cr + 1], 0, -0.5, ZN);
    band(P, dx + 3, fy - 14, 1, 1, YEL[2], 0, 0, ZN);
    const wx = dx + dw + 6;
    if (wx + 8 < x + w - 3) { band(P, wx, fy - 24, 8, 8, STONE[1], 0, 0, ZW - 0.002); P.brush({ z: ZN, occ: 0 }); for (let q = wx + 1; q < wx + 8; q += 2) P.rect(q, fy - 24, 1, 8, STONE[4]); band(P, wx - 1, fy - 16, 10, 1, CREAM[cr + 1], 0, -0.7, ZN); }
  } else {
    const sx = x + 5, sw = w - 10;
    for (let yy = 0; yy < DOOR_H - 4; yy++) band(P, sx, fy - DOOR_H + 4 + yy, sw, 1, STONE[(yy % 3) === 0 ? 4 : 6], 0, (yy % 3) === 0 ? 0.45 : -0.25, ZW - 0.002);
    band(P, sx - 1, fy - DOOR_H + 3, sw + 2, 1, STONE[2], 0, 0.5, ZN);
  }
  const rh = 6 + Math.floor(c.r(24) * 4);
  P.brush({ z: ZW, occ: 0 });
  buildRoof(P, { x: x - 2, y: top - rh, w: w + 4, h: rh, kind: exp > 3 && c.r(25) < 0.6 ? 'hip' : 'slope', top: [2, 1], ramp: ARDESIA, rows: 'shingle', pitch: 2, tab: 3, seed: seed + x, eave: 1, cap: 1 });
  if (c.r(26) < 0.7) {
    const kx = x + 6 + Math.floor(c.r(27) * (w - 16)), kh = 7 + Math.floor(c.r(28) * 5);
    paintBox(P, kx, top - rh - kh + 3, 5, kh, ZW - 0.02, ramp, seed + x + 5, 0, 'grain');
    band(P, kx - 1, top - rh - kh + 2, 7, 1, ARDESIA[6], 0, -0.7, ZW - 0.025); band(P, kx - 1, top - rh - kh + 3, 7, 1, ARDESIA[3], 0, 0.5, ZW - 0.025);
  }
  P.brush({ z: ZW, occ: 0, nx: 0, ny: 0, mat: MAT_SPEC.PLAIN });
}

/** Una schiera intera @param {any} P @param {number} x @param {number} w @param {number} h @param {number} i @param {number} floorY @param {number} seed @param {any} sign */
export function paintSchiera(P, x, w, h, i, floorY, seed, sign) {
  const cs = schiera(x, w, h, i), bx0 = sign ? sign.x - 4 : 0, bx1 = sign ? sign.x + sign.w + 4 : 0;
  cs.forEach((c, k) => paintCasaLigure(P, c, k ? cs[k - 1] : null, floorY, seed, sign ? [bx0, bx1] : null));
  if (!sign) return;
  const ZW = Z.WALL - 0.003;
  for (let yy = 0; yy < DOOR_H; yy++) band(P, bx0, floorY - DOOR_H + yy, bx1 - bx0, 1, STONE[yy < 2 ? 0 : yy < 12 ? 1 : 2], 0, yy < 2 ? 0.5 : 0, ZW);
  const mid = Math.round((bx0 + bx1) / 2);
  band(P, mid - 5, floorY - DOOR_H + 3, 10, DOOR_H - 3, STONE[4], 0, 0, ZW - 0.001); band(P, mid - 4, floorY - DOOR_H + 4, 8, DOOR_H - 4, STONE[1], 0, 0, ZW - 0.002);
  band(P, mid, floorY - DOOR_H + 4, 1, DOOR_H - 4, STONE[4], 0, 0, ZW - 0.003);
  for (const c of cs) for (const bx of [c.x, c.x + c.w - 3]) if (bx > bx0 + 2 && bx < bx1 - 4) band(P, bx, floorY - DOOR_H, 3, DOOR_H, LIG_MURI()[c.ci][0][LIG_MURI()[c.ci][1]], 0, 0, ZW - 0.004);
  band(P, bx0 - 1, floorY - DOOR_H - 1, bx1 - bx0 + 2, 1, LIME[11], 0, -0.5, Z.WALL - 0.012);
}

/** un banco del mercato del pesce @param {any} P @param {number} x0 @param {number} x1 @param {number} ty @param {number} floorY @param {number} k */
export function paintStall(P, x0, x1, ty, floorY, k) {
  const w = x1 - x0, cy = floorY - px(18), A = k % 2 ? RED : SEA;
  P.brush({ z: Z.PROP + 0.004, occ: 0 });
  band(P, x0 + 1, ty, 2, floorY - ty, WOOD[2], -0.4, 0, Z.PROP + 0.004);
  band(P, x1 - 3, ty, 2, floorY - ty, WOOD[2], 0.4, 0, Z.PROP + 0.004);
  band(P, x0, cy, w, 3, WOOD[5], 0, -0.65, Z.PROP + 0.004);
  P.brush({ z: Z.PROP + 0.004, occ: 0, nx: 0, ny: 0 });
  P.rect(x0 + 2, cy + 3, w - 4, floorY - cy - 3, WOOD[3]);
  for (let bx = x0 + 6; bx < x1 - 4; bx += 7) P.rect(bx, cy + 3, 1, floorY - cy - 3, WOOD[1]);
  P.rect(x0 + 2, cy - 2, w - 4, 2, SEA[9]);
  for (let fx = x0 + 4; fx < x1 - 8; fx += 7) {
    const red = hash1(fx + k, 77) < 0.3, c = red ? RED[2] : STONE[12];
    P.rect(fx, cy - 4, 5, 2, c); P.rect(fx + 5, cy - 5, 1, 1, c); P.rect(fx + 5, cy - 3, 1, 1, c); P.rect(fx + 1, cy - 4, 1, 1, STONE[1]);
  }
  // Striped canvas awning with translucent MAT_SPEC.CANVAS_TRANSL + sloped normal
  P.brush({ z: Z.PROP + 0.003, occ: 0, nx: 0, ny: -0.55, mat: MAT_SPEC.CANVAS_TRANSL });
  for (let x = x0 - 2; x < x1 + 2; x++) {
    const c = ((x - x0 + 64) >> 2) & 1 ? A[A === RED ? 2 : 6] : LIME[11];
    P.rect(x, ty, 1, 3, c);
  }
  P.brush({ z: Z.PROP + 0.003, occ: 0, nx: 0, ny: 0.45, mat: MAT_SPEC.PLAIN });
  P.rect(x0 - 2, ty + 3, x1 - x0 + 4, 1, LIME[4]);
  P.brush({ nx: 0, ny: 0 });
}

/** la banchina del porto dei pescatori @param {any} P @param {any} s @param {any} L @param {number} seed */
export function paintPescatori(P, s, L, seed) {
  // Masonry limestone quay slabs (replaces low-normal formRelief, quay normals > 45% + deeper calm ground tone!)
  for (const [x0, w, r] of L.def.segs) {
    paintQuaySlab(P, { x: x0 * 8, y: r * 8, w: w * 8, h: s.h - r * 8 }, {
      ramp: LIME,
      body: 4,
      capHeight: 4,
      capBody: 8,
      courseCell: [px(20), px(9)],
      facetCell: [px(14), px(10)],
      facetTilt: 0.4,
      wear: 0.08,
      occ: 255,
      z: Z.SURFACE,
      mat: 'PLAIN',
      seed: seed + x0 * 7,
    });
  }
  // Sun-warmed limestone top lip (canonical MAT_SPEC.PLAIN, zero ad-hoc material rows!)
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, crust, formPlane({ pitch: 58 }), {
    ramp: LIME, body: 9, pattern: patternOf('courses', { cell: [px(12), px(3)], seed: seed + 2 }),
    occ: 255, light: MAT_SPEC.PLAIN,
  }, { z: Z.SURFACE, ztest: false });

  const floorY = L.roofMin;
  P.brush({ z: Z.SURFACE - 0.005, occ: 255 });
  for (let x = 20; x < s.w - 4; x += 64) {
    if (!s.solid[(floorY + 8) * s.w + x] || s.solid[(floorY - 1) * s.w + x]) continue;
    P.rect(x, floorY + 3, 4, 1, RUST[3]); P.rect(x, floorY + 4, 1, 3, RUST[3]); P.rect(x + 3, floorY + 4, 1, 3, RUST[3]); P.rect(x, floorY + 7, 4, 1, RUST[3]);
  }
  L.def.walls.forEach(([x, w, h], i) => paintSchiera(P, x, w, h, i, floorY, seed, L.signs[i]));
  L.blocks.forEach(([b0, bw, bh, top], i) => paintCrates(P, b0 * 8, top * 8, bw * 8, bh * 8, seed + 50 + i));
  paintDarsene(P, s, L, seed, LIME, SEA, 5, 9);
  L.stalls.forEach(([x0, x1, ty], i) => paintStall(P, x0, x1, ty, floorY, i));
  P.brush({ z: Z.PROP, occ: 0 });
  for (const [n0, nw] of L.def.nets || []) for (const x of [n0 * 8 + 1, (n0 + nw) * 8 - 3]) {
    band(P, x, floorY - px(46), 2, px(46), WOOD[3], -0.45, 0, Z.PROP);
    band(P, x - 1, floorY - px(46), 4, 1, WOOD[5], 0, -0.6, Z.PROP);
  }
  paintShared(P, L, seed);
}
