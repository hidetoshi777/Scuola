// @ts-check
// Helper comuni di pittura superfici (scatole, corde, fasce normali, insegne, sottosuolo, darsene, arredi comuni).
// Phase 3 Wave 1: canonical MAT registry, paintWaterDock reflections (zero flat gloss), daylight nav-light gating.

import {
  Z, hash1, shapeRect, shapePoly, formPlane, formBevel, formRidged,
  patternOf, paintSurface, bakeOcclusion,
} from '../../engine/pixelcore.js';
import {
  px, WATER_D, glyph, STONE, RUST, TEAL, WARM, RED, GREEN, WOOD, LIME,
} from '../palette.js';
import { MAT_SPEC, paintMasonryWall, paintWaterDock } from '../../kit/surfaces.js';

/** @param {number[]} ramp @param {number} body @param {string} kind @param {number[]} cell @param {number} seed @param {Record<string, any>} [more] */
export const stuff = (ramp, body, kind, cell, seed, more) => ({ ramp, body, pattern: patternOf(kind, { cell, seed }), wear: 0.12, seed, ...more });

/** Una scatola (container, casotto): fronte con le nervature, tetto e fianco come piani inclinati.
 * @param {any} pb @param {number} x @param {number} y @param {number} w @param {number} h @param {number | undefined} z
 * @param {number[]} ramp @param {number} seed @param {number} occ @param {string} [kind] */
export function paintBox(pb, x, y, w, h, z, ramp, seed, occ, kind = 'boards') {
  const ex = Math.max(2, Math.round(w * 0.12)), ey = Math.max(2, Math.round(w * 0.08)), front = shapeRect(x, y, w, h);
  const mat = kind === 'boards' ? MAT_SPEC.METAL_MATTE : MAT_SPEC.PLAIN;
  const frontForm = kind === 'boards'
    ? formRidged(formBevel(front, { width: 1 }), { along: 'v', period: 4, profile: 'round', tilt: 0.45, depth: 0 })
    : formBevel(front, { width: 1 });
  paintSurface(pb, front, frontForm, stuff(ramp, 4, kind, kind === 'boards' ? [px(3), px(60)] : [px(10), px(4)], seed, { occ, light: mat }), { z });
  paintSurface(pb, shapePoly([x, y, x + w, y, x + w + ex, y - ey, x + ex, y - ey]),
    formPlane({ origin: [x, y], axes: [1, 0, -ex / w, ey / w], normal: [0, -0.8] }), stuff(ramp, 6, 'none', [8, 8], seed, { occ, light: mat }), { z });
  paintSurface(pb, shapePoly([x + w, y, x + w + ex, y - ey, x + w + ex, y + h - ey, x + w, y + h]),
    formPlane({ origin: [x + w, y], axes: [ex / w, -ey / w, 0, 1], normal: [0.7, 0] }), stuff(ramp, 2, 'none', [8, 8], seed, { occ, light: mat }), { z });
}

/** una corda che pende fra due punti (catenaria approssimata con una parabola)
 * @param {any} P @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} sag @param {number} c */
export function rope(P, x0, y0, x1, y1, sag, c) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 3));
  let lx = x0, ly = y0;
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
    P.line(Math.round(lx), Math.round(ly), Math.round(x), Math.round(y), c, 1); lx = x; ly = y;
  }
}

/** una fascia con la sua normale (cornicione, marcapiano, davanzale, balcone) @param {any} P */
export function band(P, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ c, /** @type {number} */ nx, /** @type {number} */ ny, /** @type {number} */ z) {
  P.brush({ z, occ: 0, nx, ny }); P.rect(x, y, w, h, c); P.brush({ nx: 0, ny: 0 });
}

/** le lettere al neon di un'insegna, su un pannello scuro @param {any} P @param {any} sg */
export function paintSign(P, sg, off = false, day = false) {
  if (day) {                                             // di giorno: lettere dipinte su un'asse chiara
    P.brush({ z: Z.WALL - 0.015, occ: 0, emis: 0 });
    P.rect(sg.x - 4, sg.y - 3, sg.w + 8, sg.h + 6, WOOD[2]); P.rect(sg.x - 3, sg.y - 2, sg.w + 6, sg.h + 4, LIME[11]);
    P.brush({ z: Z.WALL - 0.02, occ: 0, emis: 0 });
    let dx = sg.x;
    for (const ch of sg.text) {
      const rows = glyph(ch);
      for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(dx + c * 2, sg.y + r * 2, 2, 2, sg.ramp[1]);
      dx += rows[0].length * 2 + 2;
    }
    return;
  }
  P.brush({ z: Z.WALL - 0.015, occ: 0, emis: 0 });
  P.rect(sg.x - 4, sg.y - 3, sg.w + 8, sg.h + 6, STONE[1]);
  band(P, sg.x - 4, sg.y - 3, sg.w + 8, 1, STONE[6], 0, -0.7, Z.WALL - 0.016);
  P.brush({ z: Z.WALL - 0.02, occ: 0, emis: off ? 0 : 210 });
  let cx = sg.x;
  for (const ch of sg.text) {
    const rows = glyph(ch);
    for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, sg.y + r * 2, 2, 2, off ? sg.ramp[1] : sg.ramp[3]);
    cx += rows[0].length * 2 + 2;
  }
  P.brush({ emis: 0 });
}

/** pilastri, condotte e griglie in penombra nel sottosuolo (porto e centrale)
 * @param {any} P @param {any} s @param {any} L @param {number} seed */
export function paintSubsoil(P, s, L, seed) {
  P.brush({ z: Z.SURFACE - 0.002, occ: 255 });
  const surfaceY = (/** @type {number} */ x) => {
    for (let y = Math.max(0, L.roofMin - 8); y < s.h; y++) if (s.solid[y * s.w + x]) return y;
    return -1;
  };
  // Structural vertical piers & recessed bulkhead arch ribs every 28 px (breaks up dark cutaway flat slabs)
  for (let x = 8; x < s.w - 10; x += 28) {
    const fy = surfaceY(x);
    if (fy < 0 || fy + 10 >= s.h) continue;
    for (let y = fy + 8; y < s.h; y++) {
      if (!s.solid[y * s.w + x] || !s.solid[y * s.w + x + 5]) break;
      const bandTone = ((y - fy) % 10 < 2) ? STONE[5] : STONE[3];
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: ((y - fy) % 10 < 2) ? -0.45 : 0 }); P.rect(x, y, 6, 1, bandTone);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: -0.75, ny: 0 }); P.rect(x, y, 1, 1, STONE[7]);
      if (x + 6 < s.w && s.solid[y * s.w + x + 6]) { P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0.75, ny: 0 }); P.rect(x + 6, y, 1, 1, STONE[1]); }
    }
    // Recessed arched utility bay between adjacent piers
    const bx = x + 9, bw = 16;
    if (bx + bw < s.w - 4 && fy + 24 < s.h && s.solid[(fy + 22) * s.w + bx] && s.solid[(fy + 22) * s.w + bx + bw - 1]) {
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: 0.55 });
      P.rect(bx + 2, fy + 17, bw - 4, 1, STONE[7]);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: -0.5, ny: 0.35 });
      P.rect(bx + 1, fy + 18, 2, 1, STONE[6]);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0.5, ny: 0.35 });
      P.rect(bx + bw - 3, fy + 18, 2, 1, STONE[4]);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: -0.35 });
      for (let ry = fy + 22; ry < s.h - 4; ry += 12) {
        if (!s.solid[ry * s.w + bx] || !s.solid[ry * s.w + bx + bw - 1]) break;
        P.rect(bx + 1, ry, bw - 2, 2, STONE[2]);
        P.rect(bx + 1, ry + 2, bw - 2, 1, STONE[5]);
      }
    }
  }
  const pipeCol = L.id === 'centrale' ? RUST[3] : STONE[4];
  for (let x = 0; x < s.w; x++) {
    const fy = surfaceY(x);
    if (fy < 0) continue;
    for (const [yOff, col] of [[14, STONE[4]], [26, pipeCol], [38, STONE[4]], [52, pipeCol]]) {
      const py = fy + yOff;
      if (py + 2 >= s.h || !s.solid[py * s.w + x] || !s.solid[(py + 2) * s.w + x]) continue;
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: -0.7 }); P.rect(x, py, 1, 1, STONE[7]);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: 0.5 }); P.rect(x, py + 1, 1, 2, col);
      if (x % 18 === 0) { P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: -0.5, ny: -0.35 }); P.rect(x, py - 1, 2, 5, STONE[8]); }
    }
  }
  P.brush({ z: Z.SURFACE - 0.002, occ: 255, nx: 0, ny: 0 });
  for (let x = 18; x < s.w - 16; x += 56) {
    const fy = surfaceY(x);
    if (fy < 0 || fy + 16 >= s.h) continue;
    if (!s.solid[(fy + 8) * s.w + x] || !s.solid[(fy + 13) * s.w + x + 9]) continue;
    P.rect(x, fy + 8, 10, 5, STONE[0]);
    for (let k = 1; k < 10; k += 2) P.rect(x + k, fy + 8, 1, 5, STONE[5]);
    // Subterranean maintenance duct indicator (subtle low-emis amber LED in centrale, breaks up blackout flat floor)
    if (L.id === 'centrale' && fy + 22 < s.h && s.solid[(fy + 22) * s.w + x + 4]) {
      P.brush({ z: Z.SURFACE - 0.003, occ: 255, emis: 65 });
      P.rect(x + 3, fy + 21, 3, 2, WARM[1]);
      P.brush({ z: Z.SURFACE - 0.002, occ: 255, emis: 0 });
    }
  }
  void seed;
}

/** le darsene: il muro che scende in acqua, acqua con riflessi bakeReflection (zero gloss piatto), parabordi, bitte, luci nav
 * @param {any} P @param {any} s @param {any} L @param {number} seed @param {number[]} wallRamp @param {number[]} waterRamp
 * @param {number} waterBody @param {number} waterLine */
export function paintDarsene(P, s, L, seed, wallRamp, waterRamp, waterBody, waterLine) {
  const day = !!L.def.day;
  for (const gp of L.gaps) {
    const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8, top = gp.rl * 8, water = top + WATER_D;
    // Vertical quay wall inside dock slip: bevelled masonry courses instead of formFlat
    paintMasonryWall(P, { x: x0, y: top + 2, w: x1 - x0, h: water - top - 1 }, {
      ramp: wallRamp, body: 3, pattern: 'courses', cell: [px(10), px(5)], bevelWidth: 1, occ: 0, z: Z.WALL, seed: seed + gp.x0,
    });
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    P.rect(x0, water - 4, x1 - x0, 4, TEAL[1]); P.rect(x0, water - 5, x1 - x0, 1, TEAL[2]);
    for (let k = x0 + 5; k < x1 - 3; k += 11) P.rect(k, water - 8 - Math.floor(hash1(k, seed) * 6), 1, 4 + Math.floor(hash1(k + 1, seed) * 4), TEAL[2]);

    // Rippled dock water with baked reflections from the walls/props above waterline (MAT.WATER_DOCK, wave normals)
    paintWaterDock(P, P, { x: x0, y: water, w: x1 - x0, h: s.h - water }, {
      ramp: waterRamp,
      body: waterBody,
      srcY: water,
      gap: day ? 0.52 : 0.44,
      jitter: 2,
      stretch: 0.85,
      emis: day ? 0.2 : 0.45,
      z: Z.SURFACE,
      seed: seed + gp.x0 * 13,
    });
    P.brush({ z: Z.SURFACE - 0.001, occ: 255, mat: MAT_SPEC.WATER_DOCK });
    P.rect(x0, water, x1 - x0, 1, waterRamp[waterLine]);

    P.brush({ z: Z.SURFACE - 0.004, occ: 255, mat: MAT_SPEC.PLAIN });
    const zt = P.ztest; P.ztest = false;
    for (const [ex, dir] of [[x0, -1], [x1, 1]]) {
      P.rect(ex + (dir < 0 ? -px(12) : 0), water - 4, px(12), 4, TEAL[1]);
      P.rect(ex + (dir < 0 ? -px(12) : 0), water - 5, px(12), 1, TEAL[2]);
      const tx = ex + dir * 6;
      P.line(tx, top + 1, tx, top + 4, STONE[6], 1);
      for (let a = 0; a < 24; a++) {
        const t = (a / 24) * Math.PI * 2, rx = Math.round(tx + Math.cos(t) * 4), ry = Math.round(top + 9 + Math.sin(t) * 4);
        P.rect(rx, ry, 1, 1, a < 12 ? STONE[2] : STONE[1]);
      }
      P.rect(tx - 2, top + 8, 4, 2, STONE[0]);
      for (let k = 0; k < 2; k++) {
        const ry = top + 2 + k * 3, len = 3 + Math.floor(hash1(gp.x0 * 3 + k + (dir > 0 ? 9 : 0), seed) * 4);
        P.line(ex, ry, ex + dir * len, ry - 1 - k, RUST[4], 1);
      }
    }
    P.ztest = zt;
    P.brush({ z: Z.PROP, occ: 0 });
    const bl = x0 - px(14), br = x1 + px(10);
    for (const bx of [bl, br]) {
      band(P, bx, top - 6, 5, 6, STONE[7], 0, 0, Z.PROP);
      band(P, bx - 1, top - 7, 7, 2, STONE[9], 0, -0.7, Z.PROP);
      band(P, bx, top - 6, 1, 6, STONE[11], -0.7, 0, Z.PROP);
    }
    rope(P, bl + 3, top - 6, br + 2, top - 6, Math.min(12, 4 + gp.w), WOOD[5]);
    // Harbor nav markers: emissive at night ONLY (daylight pescatori gets unlit painted beacons, zero neon green/red blotches!)
    for (const [nx, ramp] of /** @type {Array<[number, ArrayLike<number>]>} */ ([[x0 - 4, RED], [x1 + 2, GREEN]])) {
      P.brush({ z: Z.PROP, occ: 0, emis: 0 }); P.rect(nx, top - 16, 2, 16, STONE[5]); P.rect(nx - 1, top - 18, 4, 1, STONE[7]);
      P.brush({ z: Z.PROP - 0.01, occ: 0, emis: day ? 0 : 145 }); P.rect(nx - 1, top - 21, 4, 3, ramp[day ? 1 : 2]);
      P.brush({ emis: 0 });
    }
    if (gp.deco.ladder) {
      const lx = gp.deco.ladder < 0 ? x0 : x1 - 8;
      P.brush({ z: Z.PROP - 0.002, occ: 0 });
      P.rect(lx + 1, top - 3, 1, water - top + 6, RUST[4]); P.rect(lx + 6, top - 3, 1, water - top + 6, RUST[4]);
      for (let y = top; y < water + 4; y += 4) P.rect(lx + 1, y, 6, 1, RUST[5]);
      P.brush({ z: Z.PROP, occ: 0 });
    }
  }
}

/** pezzi comuni ai livelli: insegne, passerelle, lampioni, il faro dell'uscita @param {any} P @param {any} L @param {number} seed */
export function paintShared(P, L, seed) {
  const dark = !!L.def.dark, day = !!L.def.day;
  for (const sg of L.signs) paintSign(P, sg, dark, day);
  for (const [w0, ww, wr] of L.catwalks) {
    const x = w0 * 8, y = wr * 8;
    band(P, x, y, ww * 8, 1, STONE[9], 0, -0.7, Z.PROP);
    band(P, x, y + 1, ww * 8, 2, STONE[6], 0, 0.5, Z.PROP);
    P.brush({ z: Z.PROP, occ: 0, nx: 0, ny: 0 });
    P.rect(x, y - px(10), ww * 8, 1, STONE[5]);
    for (let k = 0; k <= ww * 8; k += 12) P.rect(Math.min(x + k, x + ww * 8 - 1), y - px(10), 1, px(10), STONE[5]);
  }
  for (const t of L.lamps) {
    const x = t * 8 + 4, y = L.roofY(x);
    P.brush({ z: Z.PROP, occ: 0, emis: 0, mat: MAT_SPEC.METAL_MATTE });
    band(P, x - 1, y - px(56), 1, px(56), STONE[5], -0.6, 0, Z.PROP);
    band(P, x, y - px(56), 1, px(56), STONE[3], 0.6, 0, Z.PROP);
    band(P, x - 1, y - px(58), px(10), 2, STONE[5], 0, -0.6, Z.PROP);
    P.brush({ z: Z.PROP, occ: 0, emis: dark || day ? 0 : 175, mat: MAT_SPEC.PLAIN });
    P.rect(x + px(6), y - px(57), 3, 3, dark ? STONE[3] : day ? LIME[9] : WARM[3]);
  }
  const gy = L.roofY(L.goalX);
  P.brush({ z: Z.PROP, occ: 0, emis: 0 });
  band(P, L.goalX, gy - px(40), 2, px(40), STONE[6], -0.5, 0, Z.PROP);
  band(P, L.goalX + 2, gy - px(40), 1, px(40), STONE[4], 0.5, 0, Z.PROP);
  P.brush({ z: Z.PROP, occ: 0, emis: day ? 90 : 190 });
  P.rect(L.goalX - 1, gy - px(44), 5, 4, TEAL[7]);
  P.brush({ z: Z.SURFACE, occ: 255, emis: 0, nx: 0, ny: 0, mat: MAT_SPEC.PLAIN });
  bakeOcclusion(P);
  void seed;
}
