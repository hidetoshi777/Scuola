// @ts-check
// Fondali sky (z:1.0), far (bg2) e mid (bg1) per giorno (pescatori) e notte (porto, tetti, centrale).
// Phase 3 Wave 1: dedicated skyGradient+cloudField+starField, sculpted 3-tone moon, bg1/bg2 normals >= 50%, calm emis.

import {
  hash1, shapeRect, shapeFn, formFlat, formPlane, formBevel, formRound, formRidged, formFacet, formRelief,
  patternOf, paintSurface, bakeOcclusion, bakeRim, discBody,
} from '../../engine/pixelcore.js';
import {
  px, STACK, STACK_DAY, STONE, RUST, TEAL, WARM, CYAN, RED, MAG, YEL, OLIVE, WOOD, BRICK,
  LIME, SEA, OCHRE, ROSE, ARDESIA, SKY_DAY, SKY_CITY, SKY_NIGHT, SKY_STORM,
} from '../palette.js';
import { MAT_SPEC, paintSkyLayer } from '../../kit/surfaces.js';
import { stuff, paintBox, rope } from './shared.js';

/** Dedicated z:1.0 sky layer — undulating banded gradient + clouds + stars/moon (kills largestFlat!).
 * @param {any} L @param {number} seed */
export function skyStage(L, seed) {
  return {
    name: 'sky',
    paint(/** @type {any} */ ctx) {
      const K = ctx.layers.sky;
      if (!K) return;
      const W = K.w, H = K.h;
      if (L.def.day) {
        paintSkyLayer(K, {
          tones: SKY_DAY,
          seed: seed + 101,
          seam: 2,
          warp: 9,
          curve: 0.82,
          glow: { x: Math.round(W * 0.82), y: Math.round(H * 0.56), r: Math.round(H * 0.58), ry: Math.round(H * 0.44), steps: 3 },
          clouds: {
            top: 0,
            bottom: Math.round(H * 0.68),
            palette: [SKY_DAY[5], SKY_DAY[8], SKY_DAY[11], SKY_DAY[13]],
            cover: 0.62,
            cell: [px(62), px(14)],
            light: [0.85, 0.35],
            belly: 3,
            soft: 0.35,
          },
        });
        return;
      }
      if (L.id === 'tetti') {
        paintSkyLayer(K, {
          tones: SKY_CITY,
          seed: seed + 202,
          seam: 2,
          warp: 11,
          curve: 0.78,
          glow: { x: Math.round(W * 0.52), y: Math.round(H * 0.78), r: Math.round(W * 0.62), ry: Math.round(H * 0.56), steps: 3 },
          stars: { colors: [STONE[9], STONE[12], STONE[14]], top: 2, bottom: Math.round(H * 0.44), density: 3, bright: 0.6, emis: 55 },
          clouds: {
            top: 0,
            bottom: Math.round(H * 0.76),
            palette: [SKY_CITY[2], SKY_CITY[4], SKY_CITY[6], SKY_CITY[7]],
            cover: 0.66,
            cell: [px(36), px(10)],
            light: [-0.8, -0.4],
            belly: 3,
            soft: 0.22,
          },
        });
        // Sculpted 3-tone moon (soft crescent/terminator, emis 95 — never a flat emis:170 bullseye disc)
        const cx = Math.round(W * 0.19), cy = Math.round(H * 0.18), R = px(12);
        K.brush({ z: 1.0, occ: 0, emis: 95, mat: MAT_SPEC.UNLIT });
        discBody(K, cx, cy, R, [SKY_CITY[2], STONE[9], STONE[13], STONE[16]], {
          light: [-0.7, -0.5], phase: 0.35, spots: 0.25, seed: seed + 77,
        });
        K.brush({ emis: 0 });
        return;
      }
      if (L.id === 'centrale') {
        paintSkyLayer(K, {
          tones: SKY_STORM,
          seed: seed + 303,
          seam: 2,
          warp: 10,
          curve: 0.8,
          glow: { x: Math.round(W * 0.38), y: Math.round(H * 0.82), r: Math.round(W * 0.62), ry: Math.round(H * 0.55), steps: 3 },
          clouds: {
            top: 0,
            bottom: Math.round(H * 0.78),
            palette: [SKY_STORM[2], SKY_STORM[4], SKY_STORM[6], SKY_STORM[7]],
            cover: 0.65,
            cell: [px(38), px(11)],
            light: [-0.7, -0.45],
            belly: 4,
            soft: 0.22,
          },
        });
        return;
      }
      // porto (rainy night harbor with warm sodium horizon bounce)
      paintSkyLayer(K, {
        tones: SKY_NIGHT,
        seed: seed + 404,
        seam: 2,
        warp: 11,
        curve: 0.78,
        glow: { x: Math.round(W * 0.52), y: Math.round(H * 0.82), r: Math.round(W * 0.62), ry: Math.round(H * 0.58), steps: 4 },
        stars: { colors: [STONE[9], STONE[11], STONE[13]], top: 2, bottom: Math.round(H * 0.32), density: 3, bright: 0.55, emis: 48 },
        clouds: {
          top: 0,
          bottom: Math.round(H * 0.76),
          palette: [SKY_NIGHT[3], SKY_NIGHT[6], SKY_NIGHT[9], SKY_NIGHT[11]],
          cover: 0.66,
          cell: [px(36), px(10)],
          light: [0.4, 0.85],
          belly: 3,
          soft: 0.22,
        },
      });
    },
  };
}

/** il fondale del porto dei pescatori: promontorio con rilievo 3D + mare a creste (bg2 >= 55% normali!)
 * @param {any} L @param {number} seed */
export function farDay(L, seed) {
  return {
    name: 'far', paint(/** @type {any} */ ctx) {
      const F = ctx.layers.far, top = new Int16Array(F.w), sea = F.h - px(46);
      for (let x = 0; x < F.w; x++) {
        const u = x / F.w, hgt = 0.3 + 0.16 * Math.sin(u * 9.1 + 0.7) + 0.08 * Math.sin(u * 23.7 + 2.1) + 0.04 * Math.sin(u * 61 + (seed % 7));
        top[x] = Math.round(sea - F.h * Math.max(0.06, hgt) * 0.9);
      }
      const hill = shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top[x] && y < sea ? 1 : 0));
      // Faceted Ligurian coastal hillside (formFacet over formRelief -> >= 75% live bg2 normals everywhere!)
      const hillForm = formFacet(
        formRelief({ shape: hill, round: px(10), bumps: [[0.045, 3.8], [0.12, 1.5]], seed: seed + 11 }),
        { cell: [px(16), px(10)], tilt: 0.48, shear: 0.2, seed: seed + 11 }
      );
      paintSurface(F, hill, hillForm, {
        ramp: OLIVE, body: 3, pattern: patternOf('grain', { cell: [px(24), px(6)], small: 0, seed: seed + 11 }),
        detail: STACK_DAY.planes[1].detail, wear: 0.06, occ: 0, seed: seed + 11,
      });
      bakeRim(F, { dir: [-0.82, 0.57], color: 0xffd8a0, plane: true, width: 1, flank: 7, steps: 2, minThick: 6, amount: 0.55 });
      F.brush({ occ: 0, emis: 0, nx: 0, ny: 0 });
      for (let k = 0; k < 160; k++) {
        const x = Math.floor(hash1(k + 40, seed) * (F.w - 6));
        if (hash1(Math.floor(x / px(90)), seed + 3) < 0.45) continue;
        const y = top[x + 2] + 2 + Math.floor(hash1(k + 90, seed) * px(10)), w = 3 + Math.floor(hash1(k + 130, seed) * 3);
        if (y + 3 >= sea) continue;
        F.brush({ nx: 0.45, ny: -0.35 }); F.rect(x, y, w, 3, LIME[10]);
        F.brush({ nx: -0.6, ny: 0 }); F.rect(x, y, 1, 3, LIME[6]);
        if (hash1(k + 170, seed) < 0.3) { F.brush({ nx: 0, ny: 0 }); F.rect(x + 1, y + 1, 1, 1, LIME[3]); }
      }
      for (let fx = px(140); fx < F.w - 10; fx += px(620)) {
        const ty = top[fx] - px(14);
        // Subtle rigid baked golden lighthouse beam fanning seaward from lantern room
        F.brush({ occ: 0, emis: 48, nx: 0, ny: -0.3 });
        for (let step = 1; step <= px(22); step++) {
          const halfH = Math.max(1, Math.round(step * 0.22));
          if ((step & 1) === 0 || step < px(10)) {
            F.rect(fx + 3 + step, ty - 2 - Math.floor(halfH * 0.6), 1, halfH, step < px(9) ? WARM[3] : WARM[2]);
          }
        }
        F.brush({ occ: 0, emis: 0, nx: 0.4, ny: 0 }); F.rect(fx, ty, 3, px(14), LIME[11]); F.rect(fx, ty + 3, 3, 1, RED[1]); F.rect(fx, ty + 7, 3, 1, RED[1]);
        F.rect(fx - 1, ty - 2, 5, 2, STONE[3]);
        F.brush({ occ: 0, emis: 65, nx: 0, ny: 0 }); F.rect(fx, ty - 3, 3, 1, WARM[3]);
        F.brush({ emis: 0 });
      }
      // Horizon sea painted with ridged wave normals (eliminates flat horizontal stripes & adds bg2 live normals)
      const seaRect = shapeRect(0, sea, F.w, F.h - sea);
      const seaForm = formRidged(formFlat({ origin: [0, sea] }), {
        along: 'u', period: 4, profile: 'round', tilt: 0.42, depth: 0, jitter: 0.4, seed: seed + 19,
      });
      paintSurface(F, seaRect, seaForm, {
        ramp: SEA, body: 5, pattern: patternOf('streaks', { cell: [18, 3], seed: seed + 19 }), wear: 0.12, occ: 0, seed: seed + 19,
      });
      F.brush({ occ: 0, emis: 0, nx: 0, ny: -0.6 }); F.rect(0, sea, F.w, 1, SEA[9]);
      F.brush({ occ: 0, emis: 75, nx: 0, ny: -0.5 });
      for (let k = 0; k < 140; k++) {
        const rx = Math.floor(hash1(k + 810, seed) * (F.w - 8)), ry = sea + 2 + Math.floor(hash1(k + 850, seed) ** 1.6 * (F.h - sea - 4));
        F.rect(rx, ry, 2 + Math.floor(hash1(k + 870, seed) * 6), 1, k % 4 ? WARM[2] : WARM[3]);
      }
      F.brush({ occ: 0, emis: 0, nx: 0, ny: 0 });
      for (let k = 0; k < 9; k++) {
        const vx = Math.floor(hash1(k + 900, seed) * (F.w - 10)), vy = sea + 3 + Math.floor(hash1(k + 920, seed) * px(14));
        for (let r = 0; r < 6; r++) F.rect(vx + 2, vy - 6 + r, Math.max(1, Math.round(r * 0.6)), 1, LIME[11]);
        F.rect(vx, vy, 6, 1, WOOD[2]);
      }
    },
  };
}

/** il paese che sale dietro il porto: case modellate con piani inclinati/bevel/tetto rigato (bg1 >= 55% normali!)
 * @param {any} L @param {number} seed */
export function midDay(L, seed) {
  return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK_DAY.planes[0].detail, RAMPS = [OCHRE, ROSE, LIME, ROSE, LIME];
      for (let row = 2; row >= 0; row--) {
        const base = M.h - row * px(34);
        for (let i = 0, x = -px(10) + row * px(23); x < M.w; i++) {
          const w = px(34) + Math.round(hash1(i * 3 + row * 97, seed) * px(30)), h = px(30) + Math.round(hash1(i * 5 + row * 31, seed) * px(26));
          const top = base - h, ramp = RAMPS[Math.floor(hash1(i * 7 + row * 13, seed) * RAMPS.length)];
          if (hash1(i * 11 + row, seed + 5) < 0.12) { x += w; continue; }
          const lit = ramp === LIME ? 8 : 5;
          const sh = shapeRect(x, top, w, h);
          const yaw = (i % 2 === 0 ? -16 : 12);
          const wallForm = formRidged(formPlane({ origin: [x, top], yaw, tilt: 0.42 }), {
            along: 'u', period: 7, profile: 'step', tilt: 0.28, depth: 0, seed: seed + i,
          });
          paintSurface(M, sh, wallForm, stuff(ramp, lit, 'grain', [px(20), px(6)], seed + i + row * 50, { detail, wear: 0.12 }));
          // Cool slate sloped roof catches sun edge cleanly
          const roofSh = shapeRect(x - 1, top - 3, w + 2, 4);
          paintSurface(M, roofSh, formPlane({ origin: [x - 1, top - 3], pitch: 52, tilt: 0.65 }), stuff(ARDESIA, 3, 'none', [8, 8], seed + i, { detail }));
          M.brush({ occ: 0, nx: -0.65, ny: 0 });
          M.rect(x, top, 2, h, ramp[lit - 2]);
          M.brush({ occ: 0, nx: 0, ny: 0.35 });
          for (let wy = top + px(10); wy < base - px(12); wy += px(16))
            for (let wx = x + px(8); wx < x + w - px(8); wx += px(14)) {
              if (hash1(wx * 13 + wy, seed) < 0.52) continue;
              M.rect(wx, wy, 2, 3, ramp[lit - 3]);
            }
          x += w + (hash1(i + row * 3, seed) < 0.3 ? px(6) : 0);
        }
      }
      for (let i = 0, x = px(260); x < M.w - px(40); i++, x += px(900) + Math.round(hash1(i, seed) * px(300))) {
        const w = px(20), h = Math.round(M.h * 0.62), top = M.h - h;
        const sh = shapeRect(x, top, w, h);
        paintSurface(M, sh, formBevel(sh, { width: 3 }), stuff(LIME, 6, 'courses', [px(10), px(6)], seed + i, { detail }));
        M.brush({ occ: 0, nx: 0, ny: 0 });
        M.rect(x + px(6), top + px(10), px(8), px(12), STONE[1]);
        M.rect(x + px(9), top + px(12), px(2), px(5), YEL[1]);
        const cx = x + w / 2, R = w / 2 + 2;
        for (let y = 0; y < R; y++) {
          const hw = Math.round(Math.sqrt(R * R - y * y));
          M.brush({ occ: 0, nx: 0.2, ny: -0.6 });
          M.rect(Math.round(cx - hw), top - y, hw * 2, 1, y % 3 === 0 ? YEL[2] : TEAL[4]);
        }
        M.brush({ occ: 0, nx: 0, ny: 0 });
        M.rect(Math.round(cx), top - R - px(6), 1, px(6), STONE[4]); M.rect(Math.round(cx) - 1, top - R - px(4), 3, 1, STONE[4]);
      }
      bakeRim(M, { dir: [-0.82, 0.57], color: 0xffe0b0, plane: true, width: 1, flank: 5, steps: 2, minThick: 6, amount: 0.45 });
      bakeOcclusion(M);
    },
  };
}

/** @param {any} L @param {number} seed */
export function farStage(L, seed) {
  if (L.def.day) return farDay(L, seed);
  const city = L.id === 'tetti', dark = !!L.def.dark;
  return {
    name: 'far', paint(/** @type {any} */ ctx) {
      const F = ctx.layers.far, top = new Int16Array(F.w);
      let x = 0, i = 0;
      /** @type {number[][]} */ const segs = [];
      while (x < F.w) {
        const w = px(18) + Math.round(hash1(i, seed) * px(40)), h = Math.round(F.h * (city ? 0.35 + 0.45 * hash1(i + 70, seed) : 0.25 + 0.4 * hash1(i + 70, seed)));
        for (let k = x; k < Math.min(F.w, x + w); k++) top[k] = F.h - h;
        segs.push([x, Math.min(w, F.w - x), F.h - h]);
        x += w; i++;
      }
      if (L.id === 'porto') {                           // silos cilindrici (formRound) e gru lontane
        for (let idx = 0, sx = px(28); sx < F.w - px(30); idx++) {
          const sw = px(16) + Math.round(hash1(idx + 110, seed) * px(10)), sh = Math.round(F.h * (0.3 + 0.12 * hash1(idx + 120, seed))), sy = F.h - sh;
          paintSurface(F, shapeRect(sx, sy + px(3), sw, sh), formRound({ of: 'cylinder', box: [sx, sy + px(3), sw, sh] }),
            stuff(STONE, 3, 'none', [8, 8], seed + idx, { detail: STACK.planes[1].detail }));
          F.brush({ occ: 0, nx: 0, ny: -0.7 });
          F.rect(sx + 2, sy + 1, sw - 4, px(2), STONE[4]);
          if (idx % 2 === 0) {
            const gx = sx + sw + px(18), gh = Math.round(F.h * 0.46), gy = F.h - gh;
            F.brush({ occ: 0, nx: -0.5, ny: 0 }); F.rect(gx, gy, 2, gh, STONE[3]);
            F.brush({ occ: 0, nx: 0, ny: -0.6 }); F.rect(gx - px(12), gy + 2, px(36), 2, STONE[3]);
          }
          sx += sw + px(85) + Math.round(hash1(idx + 130, seed) * px(70));
        }
      }
      // Paint each far skyline building with angled plane + vertical ridges (bg2 jumps from 0% -> >= 60% live normals!)
      const detail = STACK.planes[1].detail;
      segs.forEach(([x0, w, ty], j) => {
        if (ty >= F.h - 4 || w <= 0) return;
        const sh = shapeRect(x0, ty, w, F.h - ty);
        const yaw = (j % 3 === 0) ? -22 : (j % 3 === 1 ? 18 : -10);
        const bForm = formRidged(formPlane({ origin: [x0, ty], yaw, tilt: 0.48 }), {
          along: 'v', period: Math.max(4, px(5)), profile: 'step', tilt: 0.32, depth: 0, seed: seed + j,
        });
        paintSurface(F, sh, bForm, {
          ramp: STONE, body: 3, pattern: patternOf('grain', { cell: [px(24), px(4)], small: 0, seed: seed + j }), detail, seed: seed + j,
        });
      });

      if (city) {
        // Calm gridded distant windows (emis 65, down from 90 — zero polka-dot halos)
        F.brush({ occ: 0, emis: 65, nx: 0, ny: 0 });
        for (let wx = 4; wx < F.w - 4; wx += 4) {
          const t = top[wx] + px(6);
          for (let wy = t; wy < F.h - 6; wy += 5) {
            const hh = hash1(wx * 17 + wy * 31, seed);
            if (hh < 0.22) F.rect(wx, wy, 2, 2, hh < 0.15 ? WARM[1] : hh < 0.19 ? CYAN[0] : MAG[0]);
          }
        }
      } else {
        F.brush({ occ: 0, emis: 0 });
        segs.forEach(([x0, w, ty], j) => {
          if (ty >= F.h - 4) return;
          const prev = j > 0 ? segs[j - 1][2] : F.h;
          F.brush({ nx: 0, ny: -0.75 }); F.rect(x0, ty, w, 1, STONE[6]);
          if (prev > ty + 2) { F.brush({ nx: -0.7, ny: 0 }); F.rect(x0, ty + 1, Math.min(3, w), F.h - ty - 1, STONE[1]); }
          F.brush({ nx: 0, ny: 0.3 });
          const fl = 4 + Math.floor(hash1(j + 400, seed) * 2), col = 3 + Math.floor(hash1(j + 410, seed) * 2);
          for (let wy = ty + px(5); wy < F.h - 6; wy += fl + 1) {
            if (hash1(j * 31 + wy, seed + 5) < 0.12) continue;
            for (let wx = x0 + 4; wx < x0 + w - 3; wx += col + 1) if (hash1(wx * 7 + wy * 3, seed + 6) < 0.7) F.rect(wx, wy, 2, 2, STONE[1]);
          }
          if (w > px(22) && hash1(j + 420, seed) < 0.45) {
            const tx = x0 + Math.round(w * (0.2 + 0.5 * hash1(j + 430, seed)));
            F.brush({ nx: 0, ny: -0.5 });
            if (hash1(j + 440, seed) < 0.5) { F.rect(tx, ty - 5, 6, 4, STONE[3]); F.rect(tx + 1, ty - 1, 1, 1, STONE[2]); F.rect(tx + 4, ty - 1, 1, 1, STONE[2]); F.rect(tx, ty - 5, 6, 1, STONE[5]); }
            else { F.rect(tx, ty - 3, 7, 3, STONE[3]); F.rect(tx, ty - 3, 7, 1, STONE[4]); }
          }
        });
        // Calm distant windows (emis 60-75, down from 110-120)
        F.brush({ occ: 0, emis: dark ? 60 : 75, nx: 0, ny: 0 });
        for (let k = 0; k < (dark ? 42 : 105); k++) {
          const wx = Math.floor(hash1(k + 300, seed) * F.w), t = top[wx];
          const wy = t + px(6) + Math.floor(hash1(k + 600, seed) * (F.h - t - px(14)));
          if (wy < F.h - 14) F.rect(wx, wy, 2, 2, hash1(k + 900, seed) < 0.7 ? WARM[1] : hash1(k + 950, seed) < 0.6 ? CYAN[0] : MAG[0]);
        }
      }
      if (L.id === 'porto') {
        const wRect = shapeRect(0, F.h - 14, F.w, 14);
        paintSurface(F, wRect, formRidged(formFlat({ origin: [0, F.h - 14] }), { along: 'u', period: 3, tilt: 0.4, depth: 0 }),
          { ramp: STONE, body: 1, occ: 0, seed: seed + 51 });
        F.brush({ occ: 0, emis: 70, nx: 0, ny: -0.4 });
        for (let k = 0; k < 28; k++) {
          const rx = Math.floor(hash1(k + 810, seed) * (F.w - 8)), ry = F.h - 12 + Math.floor(hash1(k + 850, seed) * 10);
          F.rect(rx, ry, 4 + Math.floor(hash1(k + 870, seed) * 5), 1, k % 3 ? WARM[1] : TEAL[3]);
        }
      }
      F.brush({ emis: 0, nx: 0, ny: 0 });
      bakeRim(F, {
        dir: city ? [0.5, 0.85] : [-0.45, 0.88],
        color: city ? 0x9070b0 : 0x6a7ea8,
        plane: true, width: 1, flank: 4, steps: 2, minThick: 6, amount: 0.45,
      });
    },
  };
}

/** @param {any} L @param {number} seed */
export function midStage(L, seed) {
  if (L.def.day) return midDay(L, seed);
  if (L.id === 'centrale') return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      for (let i = 0, x = px(60); x < M.w - px(120); i++) {
        const w = px(110) + Math.round(hash1(i, seed) * px(40)), h = Math.round(M.h * (0.42 + 0.1 * hash1(i + 5, seed))), top = M.h - h, cx = x + w / 2;
        const half = (/** @type {number} */ y) => { const u = (y - top) / h; return w / 2 * (0.62 + 0.38 * ((u - 0.62) / 0.62) ** 2) + (u > 0.62 ? (u - 0.62) * w * 0.1 : 0); };
        const tower = shapeFn(Math.round(cx - w), top, w * 2, h, (xx, yy) => (Math.abs(xx + 0.5 - cx) <= half(yy) ? 1 : 0));
        paintSurface(M, tower, formRound({ of: 'cylinder', box: [Math.round(cx - w / 2), top, w, h] }), stuff(STONE, 4, 'courses', [px(30), px(8)], seed + i, { detail }));
        M.brush({ occ: 0, nx: 0, ny: -0.7 }); M.rect(Math.round(cx - half(top)), top, Math.round(half(top) * 2), 2, STONE[7]);
        // Subtle rigid baked steam plume wisps drifting up from each cooling tower
        const rimW = Math.round(half(top) * 1.4);
        for (let p = 0; p < 5; p++) {
          const py = top - 3 - p * px(5);
          if (py < 4) break;
          const pw = Math.max(8, Math.round(rimW * (0.72 + p * 0.14)));
          const drift = Math.round(p * px(3) + (hash1(i * 19 + p, seed) - 0.3) * 4);
          const col = p < 2 ? STONE[6] : p < 4 ? STONE[5] : STONE[4];
          M.brush({ occ: 0, nx: -0.25, ny: -0.55 });
          M.rect(Math.round(cx - pw * 0.5 + drift), py, pw, px(3), col);
          M.brush({ occ: 0, nx: 0.25, ny: 0.35 });
          M.rect(Math.round(cx - pw * 0.42 + drift + 2), py + px(3), Math.max(4, Math.round(pw * 0.84)), 1, STONE[3]);
        }
        x += w + px(260) + Math.round(hash1(i + 9, seed) * px(200));
      }
      for (let i = 0, x = px(240); x < M.w - px(40); i++) {
        const w = px(14), h = Math.round(M.h * (0.6 + 0.18 * hash1(i + 30, seed))), top = M.h - h;
        paintSurface(M, shapeRect(x, top, w, h), formRound({ of: 'cylinder', box: [x, top, w, h] }), stuff(STONE, 5, 'none', [8, 8], seed + i, { detail }));
        M.brush({ occ: 0 });
        for (let y = top + px(8); y < top + px(60); y += px(16)) M.rect(x, y, w, px(6), RED[1]);
        M.brush({ occ: 0, emis: 65 }); M.rect(x + Math.round(w / 2) - 1, top - 2, 2, 2, RED[2]); M.brush({ emis: 0 }); L.blinks.push([x + Math.round(w / 2) - 1, top - 2]);
        x += px(380) + Math.round(hash1(i + 40, seed) * px(260));
      }
      /** @type {number[][]} */ const tips = [];
      for (let i = 0, x = px(30); x < M.w; i++) {
        const h = Math.round(M.h * 0.55), top = M.h - h, b = px(18), t = px(4), cx = x;
        M.brush({ occ: 0, nx: -0.5, ny: 0 }); M.line(cx - b, M.h, cx - t, top, STONE[4], 1);
        M.brush({ occ: 0, nx: 0.5, ny: 0 }); M.line(cx + b, M.h, cx + t, top, STONE[4], 1);
        M.brush({ occ: 0, nx: 0, ny: -0.4 });
        for (let y = top + px(8), k = 0; y < M.h; y += px(14), k++) {
          const u0 = (y - top) / h, u1 = Math.min(1, (y + px(14) - top) / h), w0 = t + (b - t) * u0, w1 = t + (b - t) * u1;
          M.line(Math.round(cx - w0), y, Math.round(cx + w1), Math.min(M.h, y + px(14)), STONE[3], 1);
          M.line(Math.round(cx + w0), y, Math.round(cx - w1), Math.min(M.h, y + px(14)), STONE[3], 1);
        }
        for (const [ay, aw] of [[top + px(4), px(26)], [top + px(22), px(34)]]) {
          M.brush({ occ: 0, nx: 0, ny: -0.7 }); M.rect(cx - aw, ay, aw * 2, 2, STONE[4]);
          tips.push([cx - aw, ay + px(6), i], [cx + aw, ay + px(6), i]);
          M.brush({ occ: 0, nx: -0.5, ny: 0 }); M.line(cx - aw, ay + 2, cx - aw, ay + px(6), STONE[6], 1); M.line(cx + aw, ay + 2, cx + aw, ay + px(6), STONE[6], 1);
        }
        x += px(340) + Math.round(hash1(i + 60, seed) * px(120));
      }
      M.brush({ occ: 0, nx: 0, ny: -0.35 });
      for (let k = 0; k + 4 < tips.length; k++) if (tips[k + 4][2] === tips[k][2] + 1) rope(M, tips[k][0], tips[k][1], tips[k + 4][0], tips[k + 4][1], px(26), STONE[2]);
      M.brush({ nx: 0, ny: 0 });
      bakeRim(M, { dir: [-0.3, 0.92], color: 0x7a90b8, plane: true, width: 1, flank: 4, steps: 2, minThick: 6, amount: 0.45 });
      bakeOcclusion(M);
    },
  };
  if (L.id === 'porto') return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      // Harbor industrial sheds & cylindrical tanks behind cranes for solid bg1 normal coverage (>= 55%!)
      for (let i = 0, tx = px(70); tx < M.w - px(40); i++) {
        const tw = px(28) + Math.round(hash1(i + 310, seed) * px(18)), th = Math.round(M.h * (0.34 + 0.14 * hash1(i + 320, seed))), ty = M.h - th;
        paintSurface(M, shapeRect(tx, ty, tw, th), formRound({ of: 'cylinder', box: [tx, ty, tw, th] }),
          stuff(STONE, 3, 'courses', [px(18), px(7)], seed + i + 300, { detail }));
        M.brush({ occ: 0, nx: 0, ny: -0.7 }); M.rect(tx + 2, ty - 2, tw - 4, 2, STONE[5]);
        tx += tw + px(140) + Math.round(hash1(i + 330, seed) * px(120));
      }
      for (let i = 0, x = px(30); x < M.w - px(80); i++) {
        const h = Math.round(M.h * (0.52 + 0.2 * hash1(i, seed))), top = M.h - h, bw = px(9), tw = px(4);
        M.brush({ occ: 0, nx: -0.6, ny: 0 }); M.line(x - bw, M.h, x - tw, top, STONE[4], 1);
        M.brush({ occ: 0, nx: 0.6, ny: 0 }); M.line(x + bw, M.h, x + tw, top, STONE[4], 1);
        M.brush({ occ: 0, nx: 0, ny: -0.4 });
        for (let y = top + px(8); y < M.h; y += px(12)) {
          const u0 = (y - top) / h, u1 = Math.min(1, (y + px(12) - top) / h), w0 = tw + (bw - tw) * u0, w1 = tw + (bw - tw) * u1;
          M.line(Math.round(x - w0), y, Math.round(x + w1), Math.min(M.h, y + px(12)), STONE[3], 1);
          M.line(Math.round(x + w0), y, Math.round(x - w1), Math.min(M.h, y + px(12)), STONE[3], 1);
        }
        const arm = px(90) + Math.round(hash1(i + 40, seed) * px(50));
        const armSh = shapeRect(x - px(24), top + px(6), arm + px(4), px(4));
        paintSurface(M, armSh, formBevel(armSh, { width: 1 }), stuff(STONE, 4, 'none', [8, 8], seed + i, { detail }));
        const cabSh = shapeRect(x - px(24), top + px(4), px(12), px(6));
        paintSurface(M, cabSh, formBevel(cabSh, { width: 1 }), stuff(STONE, 5, 'none', [8, 8], seed + i, { detail }));
        M.brush({ occ: 0, nx: 0, ny: -0.4 });
        for (let k = 0; k < arm; k += px(8)) M.line(x - px(20) + k, top + px(6), x - px(20) + k + px(4), top + px(10), STONE[3], 1);
        M.rect(x + px(4), top + px(10), px(7), px(5), STONE[5]);
        M.brush({ occ: 0, emis: 75, nx: 0, ny: 0 }); M.rect(x + px(7), top + px(11), 2, 2, WARM[2]); M.brush({ occ: 0, emis: 0, nx: -0.4, ny: 0 });
        M.line(x + arm - px(30), top + px(10), x + arm - px(30), top + px(10) + px(30) + Math.round(hash1(i + 9, seed) * px(40)), STONE[2], 1);
        M.brush({ occ: 0, emis: 60, nx: 0, ny: 0 });
        M.rect(x + 1, top - 2, 2, 2, RED[2]); L.blinks.push([x + 1, top - 2]);
        M.brush({ emis: 0 });
        x += px(220) + Math.round(hash1(i + 3, seed) * px(160));
      }
      for (let i = 0, x = px(10); x < M.w; i++) {
        const n = 1 + Math.floor(hash1(i + 200, seed) * 3), w = px(40) + Math.round(hash1(i + 210, seed) * px(20)), h = px(16);
        for (let k = 0; k < n; k++) paintBox(M, x + k * px(4), M.h - h * (k + 1), w, h, undefined, hash1(i * 7 + k, seed) < 0.5 ? RUST : TEAL, seed + i * 3 + k, 0);
        x += w + px(30) + Math.round(hash1(i + 230, seed) * px(90));
      }
      bakeRim(M, { dir: [-0.45, 0.88], color: 0x7c90b8, plane: true, width: 1, flank: 4, steps: 2, minThick: 6, amount: 0.4 });
      bakeOcclusion(M);
    },
  };
  // tetti (neon rooftops mid skyline: formPlane + formRidged fluted facades -> bg1 >= 60% live normals!)
  return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      for (let i = 0, x = 0; x < M.w; i++) {
        const w = px(46) + Math.round(hash1(i + 10, seed) * px(50)), h = Math.round(M.h * (0.42 + 0.4 * hash1(i + 20, seed))), top = M.h - h;
        const ramp = hash1(i + 30, seed) < 0.4 ? BRICK : STONE;
        const sh = shapeRect(x, top, w, h);
        const yaw = (i % 2 === 0 ? -16 : 14);
        const midForm = formRidged(formPlane({ origin: [x, top], yaw, tilt: 0.44 }), {
          along: 'v', period: 6, profile: 'step', tilt: 0.36, depth: 0, seed: seed + i,
        });
        paintSurface(M, sh, midForm, stuff(ramp, 3, 'courses', [px(12), px(5)], seed + i, { detail }));
        // Bevelled roof cornice
        M.brush({ occ: 0, nx: 0, ny: -0.75 }); M.rect(x, top, w, 2, ramp[6]);
        // Aligned office window grid (calm emis 72, no polka-dot bloom)
        M.brush({ occ: 0, emis: 72, nx: 0, ny: 0 });
        for (let wy = top + px(6); wy < M.h - px(4); wy += px(7)) {
          const floorOn = hash1(wy * 7 + i, seed) < 0.45;
          if (!floorOn) continue;
          for (let wx = x + px(4); wx < x + w - px(5); wx += px(6)) {
            const hh = hash1(wx * 13 + wy, seed + i);
            if (hh < 0.46) M.rect(wx, wy, hh < 0.2 ? px(3) : px(2), px(2), hh < 0.34 ? WARM[0] : CYAN[0]);
          }
        }
        M.brush({ occ: 0, emis: 0, nx: 0, ny: 0 });
        if (hash1(i + 40, seed) < 0.6) {
          const ax = x + Math.round(w * (0.3 + 0.4 * hash1(i + 50, seed))), ah = px(20) + Math.round(hash1(i + 60, seed) * px(30));
          M.brush({ nx: -0.5, ny: 0 }); M.line(ax, top, ax, top - ah, STONE[4], 1);
          M.brush({ occ: 0, emis: 60, nx: 0, ny: 0 }); M.rect(ax - 1, top - ah - 2, 2, 2, RED[2]); M.brush({ emis: 0 }); L.blinks.push([ax - 1, top - ah - 2]);
        }
        x += w + px(6) + Math.round(hash1(i + 70, seed) * px(40));
      }
      bakeRim(M, { dir: [0.5, 0.85], color: 0xa088c8, plane: true, width: 1, flank: 4, steps: 2, minThick: 6, amount: 0.45 });
      bakeOcclusion(M);
    },
  };
}
