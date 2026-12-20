// @ts-check
// INTERMEZZO — LA FUGA. Fra i tetti e la centrale: l'eroina attraversa in auto la città sotto la pioggia, vista
// dall'alto. Strada a quattro corsie (le due di sinistra contromano), taxi e furgoni, lavori in corso con le transenne,
// droni che sparano; in fondo il cancello della centrale. Auto, traffico, droni e transenne sono SPRITE STACKING
// (tools/stack/veicoli.py): pre-calcolati a 16-32 angolazioni e disegnati nel G-buffer di pixelcore.
//
// Phase 1+2 upgrades: "TORNA AL MENU" pause menu (with pointer tap), ~0.7s oncoming lane warning chevrons,
// drone telegraph + strafe-velocity stack banking, puddle tire spray, kit/fx_manager + fx_blaster_centered +
// fx_boom_plasma + hit-spark, createFeelBridge hitstop/trauma/duck, gloss:0 on every formFlat(),
// 4-step low-alpha tapered headlights + longer wet-road streaks, non-hiding car i-frames.

import {
  STEP, withUrlEnv, mergeEnv, bakeScene, parseGrid, Z, hash1, clamp,
  shapeRect, shapeEllipse, shapePoly, formFlat, formPlane, formBevel, formRound, formRidged, patternOf, paintSurface, bakeOcclusion, keyLight,
  createParticles, createCamera, createWind, createLife, defineEmitters, createLamp, createWeather, createTilemap, createCollider,
  makeStyle, panel, uiText,
} from './engine/pixelcore.js';
import { createTelegraph } from './kit/actor_kit.js';
import { createFxManager, createFxRng, fxSeed, palettesForBiome } from './kit/fx_manager.js';
import { createFeelBridge } from './kit/feel_bridge.js';
import { MAT, MAT_SPEC } from './kit/surfaces.js';
import { drawCentered, drawHeartRow } from './kit/ui_chrome.js';
import * as fxBlasterCentered from './fx/fx_blaster_centered.js';
import * as fxBoomPlasma from './fx/fx_boom_plasma.js';
import * as hitSpark from './vendor/pixelfx/fx/impacts/hit-spark.js';
import STACKS from './assets/stack_data.js';

const WORLD_W = 480, WORLD_H = 6200;
const CAR_Y = 30;   // l'auto sta in basso, a CAR_Y px dal fondo dello schermo: davanti si vede quasi tutta la strada
const ROAD0 = 152, ROAD1 = 328;                       // la carreggiata (4 corsie da 44 px)
const LANES = [174, 218, 262, 306];                   // le due di sinistra contromano (scendono), le due di destra salgono
const CROSS = [1100, 2300, 3500, 4700];               // gli incroci (y del centro)
const GOAL_Y = 330;                                   // il cancello della centrale
const START_Y = WORLD_H - 140;
const HEADL = [1.0, 0.92, 0.78];                       // il bianco caldo dei fari
const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

/** @param {any} D le cose di main.js: rampe, luci, STACK, tema, glyph, rumble */
export function createFuga(D) {
  const { STONE, RUST, TEAL, WARM, CYAN, RED, YEL, MAG, GREEN, BRICK, SODIUM, RED_L, BOOM_L, BLUE_L, YEL_L, MAG_L, CYAN_L, GREEN_L, STACK, theme, glyph, rumble } = D;
  const stuff = (/** @type {number[]} */ ramp, /** @type {number} */ body, /** @type {string} */ kind, /** @type {number[]} */ cell, /** @type {number} */ seed, /** @type {any} */ more) =>
    ({ ramp, body, pattern: patternOf(kind, { cell, seed }), wear: 0.3, seed, ...more });
  const ST_CAR = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: MAT.METAL_MATTE });
  const ST_CARL = makeStyle({ z: Z.ACTOR, occ: 0, emis: 200, emisGI: 0, outline: null, shade: 'flat' });
  const ST_AIR = makeStyle({ z: Z.FRONT + 0.02, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: MAT.METAL_MATTE });
  const ST_AIRL = makeStyle({ z: Z.FRONT + 0.02, occ: 0, emis: 220, emisGI: 0, outline: null, shade: 'flat' });
  const ST_HOT = makeStyle({ z: Z.FRONT, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
  const ST_BOLT = makeStyle({ z: Z.FRONT, occ: 0, emis: 170, emisGI: 0, outline: null, shade: 'flat' });

  // ---- la città vista dall'alto: tetti a sinistra e a destra, marciapiedi, la strada bagnata, gli incroci
  /** isolati di palazzi [x0, x1, y0, y1] fra un incrocio e l'altro, su ogni lato */
  const blocks = [];
  const edges = [0, ...CROSS.map((c) => c - 40), ...CROSS.map((c) => c + 40), WORLD_H].sort((a, b) => a - b);
  for (let i = 0; i + 1 < edges.length; i += 2) for (const [x0, x1] of [[0, ROAD0 - 18], [ROAD1 + 18, WORLD_W]]) blocks.push([x0, x1, edges[i], edges[i + 1]]);
  const SIGNS = [['HOTEL', MAG, MAG_L], ['RAMEN', CYAN, CYAN_L], ['BAR', YEL, YEL_L], ['PIZZA', MAG, MAG_L], ['KARAOKE', CYAN, CYAN_L], ['SUSHI', YEL, YEL_L]];
  const textW = (/** @type {string} */ t) => [...t].reduce((w, ch) => w + glyph(ch)[0].length * 2 + 2, -2);
  /** lampioni [x della testa, y], insegne [x, y, luce], pozzanghere stradali [x, y, rx, ry] */
  const lamps = [], signs = [];
  /** @type {Array<[number, number, number, number]>} */
  const roadPuddles = [];
  for (let y = WORLD_H - 120, k = 0; y > 200; y -= 200, k++) {
    if (CROSS.some((c) => Math.abs(c - y) < 70)) continue;
    lamps.push([k % 2 ? ROAD1 - 10 : ROAD0 + 10, y]);
  }

  function paintCity(/** @type {any} */ P, /** @type {number} */ seed) {
    roadPuddles.length = 0;
    // la strada: asfalto bagnato (gloss: 0 su ogni formFlat via canonical MAT_SPEC per evitare dischi speculari duri)
    paintSurface(P, shapeRect(0, 0, WORLD_W, WORLD_H), formFlat({ origin: [0, 0] }),
      { ramp: STONE, body: 3, pattern: patternOf('grain', { cell: [4, 6], seed }), wear: 0.22, occ: 0, seed, light: MAT_SPEC.WET_ASPHALT }, { z: Z.SURFACE });
    // tracce ruote umide per corsia + cunette laterali con tombini (spezza i blocchi piatti e alza il contrasto dell'asfalto)
    for (let li = 0; li < LANES.length; li++) {
      const lx = LANES[li];
      for (const side of [-7, 5]) {
        paintSurface(P, shapeRect(lx + side, 0, 3, WORLD_H), formFlat({ origin: [lx + side, 0] }),
          { ramp: STONE, body: 2, pattern: patternOf('grain', { cell: [3, 8], seed: seed + li * 7 + side }), wear: 0.26, occ: 0, seed: seed + li + side, light: MAT_SPEC.WET_PATCH }, { z: Z.SURFACE - 0.001 });
      }
    }
    P.brush({ z: Z.SURFACE - 0.002, occ: 0, mat: MAT_SPEC.WET_PATCH });
    P.rect(ROAD0, 0, 5, WORLD_H, STONE[1]);
    P.rect(ROAD1 - 5, 0, 5, WORLD_H, STONE[1]);
    P.rect(ROAD0 + 5, 0, 1, WORLD_H, STONE[4]);
    P.rect(ROAD1 - 6, 0, 1, WORLD_H, STONE[4]);
    // griglie di scolo ai bordi strada
    for (let y = 44; y < WORLD_H - 44; y += 96) {
      if (CROSS.some((c) => Math.abs(c - y) < 58)) continue;
      for (const gx of [ROAD0 + 1, ROAD1 - 5]) {
        P.rect(gx, y, 4, 8, STONE[0]);
        for (let gy = y + 1; gy < y + 8; gy += 2) P.rect(gx + 1, gy, 2, 1, STONE[6]);
      }
    }
    P.brush({ z: Z.SURFACE - 0.004, occ: 0, mat: MAT_SPEC.PLAIN });
    // corsie: tratteggi bianchi brillanti, frecce direzionali e doppia linea gialla centrale
    for (let y = 0; y < WORLD_H; y += 28) {
      if (CROSS.some((c) => Math.abs(c - y) < 52)) continue;
      for (const x of [196, 284]) {
        P.rect(x - 1, y, 2, 15, STONE[14]);
        P.rect(x + 1, y + 1, 1, 14, STONE[1]);
      }
    }
    for (let y = 0; y < WORLD_H; y++) if (!CROSS.some((c) => Math.abs(c - y) < 52)) {
      P.rect(236, y, 1, 1, STONE[0]);
      P.rect(237, y, 2, 1, YEL[2]);
      P.rect(239, y, 2, 1, STONE[1]);
      P.rect(241, y, 2, 1, YEL[2]);
      P.rect(243, y, 1, 1, STONE[0]);
    }
    // frecce di direzione sulle corsie (sinistra scende, destra sale)
    for (let y = 260; y < WORLD_H - 220; y += 340) {
      if (CROSS.some((c) => Math.abs(c - y) < 90)) continue;
      for (let li = 0; li < LANES.length; li++) {
        const ax = LANES[li], dir = li < 2 ? 1 : -1;
        P.rect(ax - 1, y - 5, 2, 11, STONE[11]);
        P.rect(ax - 3, y + dir * 2, 6, 2, STONE[12]);
        P.rect(ax - 2, y + dir * 4, 4, 2, STONE[12]);
      }
    }
    // marciapiedi a mattonelle con cordolo inclinato (formBevel + formPlane, gloss: 0)
    for (const [x0, x1] of [[ROAD0 - 18, ROAD0], [ROAD1, ROAD1 + 18]]) for (let i = 0; i + 1 < edges.length; i += 2) {
      const y0 = edges[i], y1 = edges[i + 1], left = x0 === ROAD0 - 18;
      const swSh = shapeRect(x0, y0, x1 - x0, y1 - y0);
      paintSurface(P, swSh, formBevel(swSh, { width: 2 }),
        stuff(STONE, 7, 'courses', [8, 8], seed + x0, { occ: 0, wear: 0.16, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.006 });
      // cordolo rialzato smussato verso la carreggiata (cattura la luce dei lampioni e dei fari)
      const cx0 = left ? ROAD0 - 3 : ROAD1;
      paintSurface(P, shapeRect(cx0, y0, 3, y1 - y0), formPlane({ origin: [cx0, y0], normal: [left ? 0.72 : -0.72, -0.25] }),
        stuff(STONE, 11, 'courses', [3, 12], seed + x0 + 3, { occ: 0, wear: 0.12, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.007 });
      P.brush({ z: Z.SURFACE - 0.0075, occ: 0, mat: MAT_SPEC.PLAIN });
      P.rect(left ? x0 : x1 - 4, y0, 4, y1 - y0, STONE[1]);
      // dissuasori / cassette lungo il bordo marciapiede
      for (let by = y0 + 28; by < y1 - 24; by += 72) {
        const bx = left ? ROAD0 - 7 : ROAD1 + 4;
        P.rect(bx + 1, by + 1, 3, 3, STONE[0]);
        P.rect(bx, by, 3, 3, STONE[12]);
      }
    }
    // incroci: strisce pedonali ad alto contrasto e segnaletica trasversale
    for (const c of CROSS) {
      P.brush({ z: Z.SURFACE - 0.005, occ: 0, mat: MAT_SPEC.PLAIN });
      P.rect(ROAD0, c - 54, ROAD1 - ROAD0, 2, STONE[12]);
      P.rect(ROAD0, c + 52, ROAD1 - ROAD0, 2, STONE[12]);
      for (const yy of [c - 50, c + 40]) for (let x = ROAD0 + 4; x < ROAD1 - 4; x += 10) {
        P.rect(x, yy, 6, 10, STONE[14]);
        P.rect(x + 2, yy + 2, 2, 6, STONE[11]);
      }
      for (let x = 0; x < WORLD_W; x += 26) if (x < ROAD0 - 20 || x > ROAD1 + 20) { P.rect(x, c - 1, 14, 2, STONE[13]); }
    }
    // i tetti: 4 archetipi (ardesia a padiglione, capannone industriale a shed rigato, capanna in mattoni, terrazzo in ghiaia/catrame)
    blocks.forEach(([x0, x1, y0, y1], bi) => {
      for (let y = y0 + 4; y < y1 - 4;) {
        const h = 84 + Math.round(hash1(y + bi * 7, seed) * 104), yb = Math.min(y1 - 4, y + h);
        const rx = x0 + 2, rw = x1 - x0 - 4, rh = yb - y;
        const sh = shapeRect(rx, y, rw, rh);
        const rPick = hash1(y + bi * 19, seed);
        if (rPick < 0.25) {
          // 1) Tetto a padiglione in ardesia fredda (4 falde formPlane + abbaini/camini)
          const hw = Math.floor(Math.min(rw, rh) / 2), X1 = rx + rw, Y1 = yb;
          const A = [rx + hw, y + hw], B = rw >= rh ? [X1 - hw, y + hw] : [rx + hw, Y1 - hw];
          /** @type {Array<[number[], [number, number], number, [number, number, number, number]]>} */
          const falde = [
            [[rx, y, X1, y, B[0], B[1], A[0], A[1]], [0, -0.78], 7, [1, 0, 0, 1]],
            [[rx, Y1, X1, Y1, B[0], B[1], A[0], A[1]], [0, 0.78], 3, [1, 0, 0, 1]],
            [[rx, y, rx, Y1, rw >= rh ? A[0] : B[0], rw >= rh ? A[1] : B[1], A[0], A[1]], [-0.78, 0], 6, [0, 1, 1, 0]],
            [[X1, y, X1, Y1, B[0], B[1], rw >= rh ? B[0] : A[0], rw >= rh ? B[1] : A[1]], [0.78, 0], 4, [0, 1, 1, 0]],
          ];
          for (const [pts, nrm, body, axes] of falde) {
            paintSurface(P, shapePoly(pts), formPlane({ origin: [rx, y], axes, normal: nrm }),
              stuff(STONE, body, 'courses', [6, 3], seed + y + bi + body, { occ: 0, wear: 0.16, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.01 });
          }
          P.brush({ z: Z.SURFACE - 0.011, occ: 0, mat: MAT_SPEC.PLAIN });
          P.rect(A[0], A[1], Math.max(1, B[0] - A[0] + 1), Math.max(1, B[1] - A[1] + 1), STONE[10]);
          for (let q = 0; q < hw; q++) { P.rect(rx + q, y + q, 1, 1, STONE[9]); P.rect(X1 - 1 - q, y + q, 1, 1, STONE[9]); P.rect(rx + q, Y1 - 1 - q, 1, 1, STONE[7]); P.rect(X1 - 1 - q, Y1 - 1 - q, 1, 1, STONE[7]); }
          P.rect(rx, Y1 - 1, rw, 1, STONE[0]); P.rect(X1 - 1, y, 1, rh, STONE[0]);
          const n = 1 + Math.floor(hash1(y * 3 + bi, seed) * 2);
          for (let k = 0; k < n; k++) {
            const ax = rx + 8 + Math.floor(hash1(y + k * 31 + bi, seed) * Math.max(1, rw - 24)), ay = y + 8 + Math.floor(hash1(y + k * 17, seed + 2) * Math.max(1, rh - 24));
            P.brush({ z: Z.SURFACE - 0.012, occ: 0 }); P.rect(ax + 2, ay + 2, 7, 6, STONE[0]);
            const cs = shapeRect(ax, ay, 7, 6);
            paintSurface(P, cs, formBevel(cs, { width: 1 }), stuff(STONE, 8, 'none', [4, 4], seed + ax, { occ: 0, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.013 });
            if (hash1(ax + ay, seed + 5) < 0.6) { P.brush({ z: Z.SURFACE - 0.014, occ: 0, emis: 115 }); P.rect(ax + 1, ay + 4, 5, 2, WARM[2]); P.brush({ emis: 0 }); }
            else { P.brush({ z: Z.SURFACE - 0.014, occ: 0 }); P.rect(ax + 2, ay + 2, 3, 2, STONE[1]); }
          }
        } else if (rPick < 0.50) {
          // 2) Tetto industriale a shed in lamiera grecata (formRidged + MAT_SPEC.METAL_MATTE + lucernari a nastro)
          const metalRamp = hash1(y * 5 + bi, seed + 13) < 0.5 ? TEAL : STONE;
          const shedForm = formRidged(formBevel(sh, { width: 2 }), {
            along: 'u', period: 6, profile: 'round', tilt: 0.55, depth: 0, seed: seed + y + bi,
          });
          paintSurface(P, sh, shedForm,
            stuff(metalRamp, metalRamp === TEAL ? 4 : 5, 'boards', [16, 4], seed + y + bi, { occ: 0, wear: 0.14, light: MAT_SPEC.METAL_MATTE }),
            { z: Z.SURFACE - 0.01 });
          P.brush({ z: Z.SURFACE - 0.011, occ: 0, mat: MAT_SPEC.PLAIN });
          P.rect(rx, y, rw, 2, STONE[9]); P.rect(rx, y, 2, rh, STONE[8]); P.rect(rx, yb - 2, rw, 2, STONE[1]); P.rect(rx + rw - 2, y, 2, rh, STONE[2]);
          // lucernari a dente di sega (clerestory)
          const bays = Math.max(2, Math.floor((rh - 12) / 22));
          for (let bIdx = 0; bIdx < bays; bIdx++) {
            const sy = y + 8 + bIdx * 22;
            if (sy + 10 >= yb - 4) break;
            P.brush({ z: Z.SURFACE - 0.012, occ: 0, emis: 0 });
            P.rect(rx + 6, sy, rw - 12, 2, STONE[1]);
            P.rect(rx + 6, sy + 2, rw - 12, 2, STONE[9]);
            const litBay = hash1(sy + bi * 11, seed + 7) < 0.72;
            P.brush({ z: Z.SURFACE - 0.013, occ: 0, emis: litBay ? 95 : 0 });
            P.rect(rx + 7, sy + 4, rw - 14, 3, litBay ? (bIdx % 2 ? WARM[2] : CYAN[1]) : STONE[2]);
            P.brush({ z: Z.SURFACE - 0.014, occ: 0, emis: 0 });
            for (let mx = rx + 14; mx < rx + rw - 10; mx += 12) P.rect(mx, sy + 4, 1, 3, STONE[3]);
          }
          // condotto di scarico cilindrico sul tetto industriale
          const dx = rx + 10, dy = yb - 12, dw = Math.max(14, rw - 24);
          paintSurface(P, shapeRect(dx, dy, dw, 4), formRound({ of: 'cylinderX', box: [dx, dy, dw, 4] }),
            stuff(RUST, 5, 'none', [4, 4], seed + y, { occ: 0, light: MAT_SPEC.METAL_MATTE }), { z: Z.SURFACE - 0.013 });
        } else if (rPick < 0.72) {
          // 3) Tetto a doppia falda in tegole laterizie con timpani in pietra
          const X1 = rx + rw, Y1 = yb, midX = rx + Math.floor(rw / 2);
          paintSurface(P, shapeRect(rx, y, midX - rx, rh), formPlane({ origin: [rx, y], axes: [0, 1, 1, 0], normal: [-0.72, -0.22] }),
            stuff(BRICK, 6, 'courses', [5, 3], seed + y + bi, { occ: 0, wear: 0.18, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.01 });
          paintSurface(P, shapeRect(midX, y, X1 - midX, rh), formPlane({ origin: [midX, y], axes: [0, 1, 1, 0], normal: [0.72, 0.22] }),
            stuff(BRICK, 3, 'courses', [5, 3], seed + y + bi + 1, { occ: 0, wear: 0.18, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.01 });
          P.brush({ z: Z.SURFACE - 0.011, occ: 0, mat: MAT_SPEC.PLAIN });
          P.rect(midX - 1, y, 2, rh, BRICK[8]);
          P.rect(rx, y, rw, 2, STONE[9]); P.rect(rx, Y1 - 2, rw, 2, STONE[4]);
          P.rect(rx, Y1 - 1, rw, 1, BRICK[0]); P.rect(X1 - 1, y, 1, rh, BRICK[0]);
          const n = 1 + Math.floor(hash1(y * 3 + bi, seed) * 2);
          for (let k = 0; k < n; k++) {
            const ax = rx + 8 + Math.floor(hash1(y + k * 31 + bi, seed) * Math.max(1, rw - 24)), ay = y + 8 + Math.floor(hash1(y + k * 17, seed + 2) * Math.max(1, rh - 24));
            P.brush({ z: Z.SURFACE - 0.012, occ: 0 }); P.rect(ax + 2, ay + 2, 6, 6, BRICK[0]);
            const cs = shapeRect(ax, ay, 6, 6);
            paintSurface(P, cs, formBevel(cs, { width: 1 }), stuff(STONE, 6, 'none', [4, 4], seed + ax, { occ: 0, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.013 });
            if (hash1(ax + ay, seed + 5) < 0.5) { P.brush({ z: Z.SURFACE - 0.014, occ: 0, emis: 110 }); P.rect(ax + 1, ay + 4, 4, 2, WARM[1]); P.brush({ emis: 0 }); }
            else { P.brush({ z: Z.SURFACE - 0.014, occ: 0 }); P.rect(ax + 2, ay + 2, 2, 2, STONE[0]); }
          }
        } else {
          // 4) Terrazzo in ghiaia/catrame con parapetto smussato (MAT_SPEC.WET_PATCH gloss: 0!)
          paintSurface(P, sh, formBevel(sh, { width: 3, profile: 'round', tilt: 0.8 }),
            stuff(STONE, 4 + Math.floor(hash1(y + 3, seed + bi) * 2), 'courses', [14, 7], seed + y + bi, { occ: 0, wear: 0.22, light: MAT_SPEC.WET_PATCH }),
            { z: Z.SURFACE - 0.01 });
          P.brush({ z: Z.SURFACE - 0.0102, occ: 0, mat: MAT_SPEC.PLAIN });
          P.rect(rx, y, rw, 2, STONE[9]); P.rect(rx, y, 2, rh, STONE[8]); P.rect(rx, yb - 2, rw, 2, STONE[3]); P.rect(rx + rw - 2, y, 2, rh, STONE[4]);
          P.rect(rx + 2, y + 2, rw - 4, 1, STONE[1]); P.rect(rx + 2, y + 2, 1, rh - 4, STONE[1]);
          // pozze d'acqua piovana sul catrame (gloss: 0 su formFlat via MAT_SPEC.PUDDLE!)
          for (let k = 0; k < 2; k++) if (hash1(y + k * 53 + bi, seed + 8) < 0.6) {
            const px0 = rx + 10 + Math.floor(hash1(y + k * 7 + bi, seed + 9) * Math.max(1, rw - 30)), py0 = y + 10 + Math.floor(hash1(y + k * 11 + bi, seed + 10) * Math.max(1, rh - 24));
            paintSurface(P, shapeEllipse(px0, py0, 6 + Math.floor(hash1(px0, seed) * 6), 3 + Math.floor(hash1(py0, seed) * 3)), formFlat(),
              { ramp: STONE, body: 1, occ: 0, light: MAT_SPEC.PUDDLE }, { z: Z.SURFACE - 0.0105 });
          }
          const n = 3 + Math.floor(hash1(y * 3 + bi, seed) * 3);
          for (let k = 0; k < n; k++) {
            const ax = x0 + 12 + Math.floor(hash1(y + k * 31 + bi, seed) * (x1 - x0 - 40)), ay = y + 10 + Math.floor(hash1(y + k * 17, seed + 2) * Math.max(1, rh - 30));
            const kind = [0, 1, 2, 2, 3, 4][Math.floor(hash1(ax * 3 + ay, seed) * 6)];
            const shadow = (/** @type {number} */ w, /** @type {number} */ hh) => { P.brush({ z: Z.SURFACE - 0.0115, occ: 0 }); P.rect(ax + 3, ay + 2, w, hh, STONE[0]); };
            if (kind === 0) {
              shadow(12, 9); const cs = shapeRect(ax, ay, 12, 9);
              paintSurface(P, cs, formBevel(cs, { width: 1 }), stuff(STONE, 9, 'none', [4, 4], seed + ax, { occ: 0, light: MAT_SPEC.METAL_MATTE }), { z: Z.SURFACE - 0.012 });
              P.brush({ z: Z.SURFACE - 0.013, occ: 0 }); for (let q = 2; q < 10; q += 2) P.rect(ax + q, ay + 2, 1, 5, STONE[4]);
              P.rect(ax + 7, ay + 3, 3, 3, STONE[3]);
            } else if (kind === 1) {
              shadow(13, 13); const cs = shapeEllipse(ax + 6, ay + 6, 6, 6);
              paintSurface(P, cs, formRound({ of: 'dome', box: [ax, ay, 13, 13] }), stuff(RUST, 5, 'none', [4, 4], seed + ax, { occ: 0, wear: 0.25, light: MAT_SPEC.METAL_MATTE }), { z: Z.SURFACE - 0.012 });
              P.brush({ z: Z.SURFACE - 0.013, occ: 0 }); P.rect(ax + 5, ay + 5, 3, 3, STONE[8]);
            } else if (kind === 2) {
              P.brush({ z: Z.SURFACE - 0.012, occ: 0 }); P.rect(ax - 1, ay - 1, 12, 8, STONE[8]);
              P.brush({ z: Z.SURFACE - 0.013, occ: 0, emis: 125 }); P.rect(ax, ay, 10, 6, WARM[2]); P.brush({ z: Z.SURFACE - 0.014, occ: 0, emis: 0 }); P.rect(ax + 4, ay, 1, 6, STONE[3]);
            } else if (kind === 3) {
              shadow(11, 11); const cs = shapeRect(ax, ay, 11, 11);
              paintSurface(P, cs, formBevel(cs, { width: 2, profile: 'ridge' }), stuff(STONE, 7, 'none', [4, 4], seed + ax, { occ: 0, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.012 });
              P.brush({ z: Z.SURFACE - 0.013, occ: 0 }); P.rect(ax + 3, ay + 9, 5, 2, STONE[1]);
            } else {
              shadow(19, 3); const cs = shapeRect(ax, ay, 19, 3);
              paintSurface(P, cs, formRound({ of: 'cylinderX', box: [ax, ay, 19, 3] }), stuff(RUST, 5, 'none', [4, 4], seed + ax, { occ: 0, light: MAT_SPEC.METAL_MATTE }), { z: Z.SURFACE - 0.012 });
              P.brush({ z: Z.SURFACE - 0.013, occ: 0 }); for (let q = 0; q <= 18; q += 6) P.rect(ax + q, ay - 1, 1, 5, STONE[8]);
            }
          }
        }
        // vicolo scuro fra due palazzi
        P.brush({ z: Z.SURFACE - 0.008, occ: 0, mat: MAT_SPEC.PLAIN });
        if (yb + 6 <= y1) P.rect(rx, yb, rw, 6, STONE[0]);
        y = yb + 6;
      }
      if (bi % 2 === 1) {
        const [txt, ramp, light] = SIGNS[bi % SIGNS.length], tw = textW(txt), right = x0 > ROAD1;
        const sx = right ? x0 + 6 : x1 - 6 - tw, sy = Math.round((y0 + y1) / 2);
        P.brush({ z: Z.SURFACE - 0.015, occ: 0, emis: 0, mat: MAT_SPEC.PLAIN }); P.rect(sx - 3, sy - 3, tw + 6, 16, STONE[1]);
        P.brush({ z: Z.SURFACE - 0.016, occ: 0, emis: 255 });
        let cx = sx;
        for (const ch of txt) { const rows = glyph(ch); for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, sy + r * 2, 2, 2, ramp[3]); cx += rows[0].length * 2 + 2; }
        signs.push([right ? ROAD1 + 6 : ROAD0 - 6, sy + 5, light, ramp[2]]);
      }
    });
    // i lampioni
    P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0, mat: MAT_SPEC.METAL_MATTE });
    for (const [x, y] of lamps) {
      const left = x < 240, bx = left ? ROAD0 - 10 : ROAD1 + 10;
      P.rect(bx - 2, y - 2, 4, 4, STONE[4]); P.rect(Math.min(bx, x), y - 1, Math.abs(x - bx), 2, STONE[7]);
      P.brush({ z: Z.SURFACE - 0.021, occ: 0, emis: 230, mat: MAT_SPEC.PLAIN }); P.rect(x - 2, y - 2, 4, 4, WARM[3]); P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0, mat: MAT_SPEC.METAL_MATTE });
    }
    // pozzanghere stradali (gloss: 0 su formFlat via MAT_SPEC.PUDDLE + tracciate per gli schizzi delle ruote), olio, rattoppi
    for (let y = 60, k = 0; y < WORLD_H - 40; y += 64 + Math.floor(hash1(y, seed + 30) * 76), k++) {
      if (CROSS.some((c) => Math.abs(c - y) < 60)) continue;
      const kind = hash1(k, seed + 31);
      if (kind < 0.45) {
        const left = hash1(k, seed + 32) < 0.5;
        const x = left ? ROAD0 + 10 + Math.floor(hash1(k, seed + 33) * 14) : ROAD1 - 18 - Math.floor(hash1(k, seed + 33) * 14);
        const rx = 5 + Math.floor(hash1(k, seed + 34) * 5), ry = 8 + Math.floor(hash1(k, seed + 35) * 10);
        roadPuddles.push([x, y, rx, ry]);
        paintSurface(P, shapeEllipse(x, y, rx, ry), formFlat(),
          { ramp: STONE, body: 1, occ: 0, light: MAT_SPEC.PUDDLE }, { z: Z.SURFACE - 0.003 });
      } else if (kind < 0.78) {
        const x = LANES[Math.floor(hash1(k, seed + 36) * 4)] + Math.floor((hash1(k, seed + 37) - 0.5) * 6);
        P.brush({ z: Z.SURFACE - 0.003, occ: 0, mat: MAT_SPEC.WET_PATCH });
        for (let q = 0; q < 14; q++) { const ox = Math.floor((hash1(k * 31 + q, seed + 38) - 0.5) * 8), oy = Math.floor((hash1(k * 37 + q, seed + 39) - 0.5) * 14); P.rect(x + ox, y + oy, 2, 2, STONE[0]); }
      } else {
        const x = ROAD0 + 10 + Math.floor(hash1(k, seed + 40) * (ROAD1 - ROAD0 - 40)), w = 16 + Math.floor(hash1(k, seed + 41) * 20), hh = 10 + Math.floor(hash1(k, seed + 42) * 12);
        paintSurface(P, shapeRect(x, y, w, hh), formFlat({ origin: [x, y] }),
          { ramp: STONE, body: 2, pattern: patternOf('grain', { cell: [4, 4], seed: seed + k }), wear: 0.2, occ: 0, seed: seed + k, light: MAT_SPEC.WET_PATCH }, { z: Z.SURFACE - 0.002 });
      }
    }
    // tombini (gloss: 0 via MAT_SPEC.WET_PATCH)
    for (let y = WORLD_H - 300; y > 400; y -= 470) {
      const x = LANES[Math.floor(hash1(y, seed) * 4)];
      paintSurface(P, shapeEllipse(x, y, 6, 5), formFlat(),
        stuff(STONE, 5, 'none', [4, 4], seed + y, { occ: 0, light: MAT_SPEC.WET_PATCH }), { z: Z.SURFACE - 0.004 });
      P.brush({ z: Z.SURFACE - 0.005, occ: 0, mat: MAT_SPEC.PLAIN }); for (let q = -4; q <= 4; q += 2) P.rect(x + q, y - 3, 1, 7, STONE[1]);
    }
    // il cancello della centrale (gloss: 0 via MAT_SPEC.PLAIN)
    P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0, mat: MAT_SPEC.PLAIN });
    paintSurface(P, shapeRect(0, 0, WORLD_W, GOAL_Y - 30), formFlat({ origin: [0, 0] }),
      stuff(STONE, 4, 'courses', [26, 12], seed + 9, { occ: 0, light: MAT_SPEC.PLAIN }), { z: Z.SURFACE - 0.02 });
    P.brush({ z: Z.SURFACE - 0.022, occ: 0 });
    P.rect(0, GOAL_Y - 34, ROAD0 - 4, 6, STONE[8]); P.rect(ROAD1 + 4, GOAL_Y - 34, WORLD_W, 6, STONE[8]);
    for (let x = ROAD0; x < ROAD1; x += 8) P.rect(x, GOAL_Y - 32, 4, 3, ((x >> 3) & 1) ? YEL[2] : STONE[1]);
    const txt = 'CENTRALE', tw = textW(txt);
    P.brush({ z: Z.SURFACE - 0.023, occ: 0, emis: 0 }); P.rect(240 - tw / 2 - 4, GOAL_Y - 70, tw + 8, 16, STONE[1]);
    P.brush({ z: Z.SURFACE - 0.024, occ: 0, emis: 255 });
    let cx = 240 - tw / 2;
    for (const ch of txt) { const rows = glyph(ch); for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, GOAL_Y - 67 + r * 2, 2, 2, GREEN[2]); cx += rows[0].length * 2 + 2; }
    bakeOcclusion(P);
  }

  /** gli ostacoli fissi: lavori in corso */
  /** @type {Array<[number, number[]]>} [y, lanes] */
  const WORKS = [[5400, [2]], [4950, [0, 1]], [4200, [3]], [3850, [1]], [3100, [2, 3]], [2750, [0]], [1900, [1, 2]], [1500, [3]], [800, [0, 1]]];
  const DRONES = [[5000, 200], [4300, 300], [3700, 180], [3300, 260], [2600, 300], [2000, 200], [1300, 280], [700, 220]];

  /** @param {any} app @param {{ score?: number, mode?: string }} [data] */
  return function fugaScene(app, data) {
    const W = app.width, H = app.height, seed = app.seed, demo = !!app.param('demo', false);
    const mode = (data && data.mode) || '';
    const env = withUrlEnv(STACK.apply(mergeEnv({
      palette: 'porto',
      sky: { top: [0.01, 0.01, 0.02], bottom: [0.02, 0.02, 0.04] },
      ambient: { near: [0.072, 0.08, 0.115], far: [0.072, 0.08, 0.115] },
      sun: { color: [0.54, 0.66, 0.98], intensity: 0.50, cast: { floor: 0.3, floorFar: 0.5 } },
      gi: { sky: [0.04, 0.048, 0.08], skyBelow: 0.18, emissiveGain: 2.4 },
      rim: { plane: true, width: 1, color: [0.58, 0.72, 1.0], gain: 0.68 },
      areas: [],
      bloom: { threshold: 0.72, intensity: 1.85, radius: 6, halo: 0.02, sky: 0, quant: 0.05, glow: { gain: 1.4, radius: 5, window: 7 } },
      lights: { wobble: 0.36, dither: 0.02, budget: 16, penumbra: isMobile ? 0 : 0.15, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.04, ditherFar: 0 },
      frame: [0.01, 0.012, 0.02], toe: [0.012, 0.014, 0.022, 5], actorLight: [0.24, 0.26, 0.30],
      litClamp: 0.86, emissiveGain: 0.68,
    }, keyLight({ azimuth: 120, elevation: 55 }))));
    const rows = Math.ceil(WORLD_H / 8), cols = WORLD_W / 8;
    const grid = parseGrid(Array.from({ length: rows }, () => '.'.repeat(cols)));
    const B = bakeScene({ seed, view: [W, H], grid, layers: STACK.layers, stages: [{ name: 'surface', paint(ctx) { paintCity(ctx.layers.surface, seed); } }] });
    const map = createTilemap(grid, { walls: false }), col = createCollider({ tilemap: map });
    const cam = createCamera({ viewW: W, viewH: H, seed });
    cam.setScene({ pxW: WORLD_W, pxH: WORLD_H });
    const play = (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, o);
    // Isolated gameplay RNG vs VFX RNG (VFX spawns never disturb gameplay determinism)
    const rng = (() => { let s = seed * 9301 + 49297; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
    const rngFx = createFxRng(seed * 31 + 7);

    const pfxPal = palettesForBiome('fuga');
    const pfxKill = String(app.param('pfx', '1')) === '0';
    const pfx = createFxManager({
      mobile: isMobile,
      max: pfxKill ? 0 : (isMobile ? 6 : 12),
    });
    if (!pfxKill) pfx.prewarm([[64, 64, 4], [112, 96, 4], [64, 48, 4]]);

    const feel = createFeelBridge({
      app,
      cam,
      audio: app.audio,
      rumble: (spec) => rumble(spec.weak, spec.strong, spec.ms),
    });

    const g = {
      car: { x: LANES[2], y: START_Y, vx: 0, speed: 150, ang: 180, hp: 5, inv: 1, spin: 0, dead: -1 },
      traffic: /** @type {any[]} */ ([]), works: /** @type {any[]} */ ([]), drones: /** @type {any[]} */ ([]),
      shots: /** @type {any[]} */ ([]), booms: /** @type {any[]} */ ([]), items: /** @type {any[]} */ ([]),
      score: (data && data.score) || 0, t: 0, tick: 0, cool: 0, flash: 0, spawnT: 0.5, checkY: START_Y, won: false, wonT: 0,
      paused: false, pauseSel: 0, titleT: 3, msg: '', msgT: 0, next: false, deaths: 0, steamT: 0, puddleSfxCd: 0,
      ps: /** @type {any} */ (null), em: /** @type {any} */ (null), life: /** @type {any} */ (null), wind: /** @type {any} */ (null),
      pfx,
    };

    function reset(full = true) {
      const c = g.car;
      if (full) { g.checkY = START_Y; g.deaths = 0; g.won = false; }
      c.x = LANES[2]; c.y = g.checkY; c.vx = 0; c.speed = 150; c.ang = 180; c.hp = 5; c.inv = 1.2; c.spin = 0; c.dead = -1;
      g.traffic.length = 0; g.shots.length = 0; g.booms.length = 0; g.items.length = 0;
      g.pfx.clear();
      g.puddleSfxCd = 0;
      g.works = WORKS.filter(([y]) => y < c.y - 60).flatMap(([y, lanes]) => lanes.map((l) => ({ x: LANES[l], y, lamp: rng() * 2, hp: 3, hitT: 0 })));
      g.drones = DRONES.filter(([y]) => y < c.y - 60).map(([y, x]) => ({
        x, y, by: y, hp: 2, t: rng() * 6, cd: 1.5, wake: false, hitT: 0, vx: 0, ang: 0,
        tg: createTelegraph({ windup: 0.34, active: 0.06, recovery: 0.16 }),
      }));
      g.wind = createWind({ x: 14, gust: 22, seed });
      g.ps = createParticles({ capacity: 512, seed });
      g.em = defineEmitters(g.ps, {
        sparks: { colors: [CYAN[3], CYAN[2], WARM[3]] },
        fire: { preset: 'sparks', colors: [WARM[3], YEL[3], WARM[1], RUST[5]], life: [0.3, 0.9], speed: [60, 190] },
        smoke: { preset: 'steam', colors: [STONE[5], STONE[3]], life: [1.0, 1.8], speed: [10, 22], size: [2, 4] },
        steam: { preset: 'steam', colors: [STONE[11], STONE[9]], life: [1.6, 2.6], speed: [10, 18], size: [3, 5] },
        spray: { preset: 'sparks', colors: [STONE[12], STONE[10], CYAN[2]], life: [0.2, 0.42], speed: [32, 78] },
      });
      g.life = createLife({ wind: g.wind, particles: g.ps, events: app.events, collider: col, emit: g.em, view: [W, H], seed });
      for (const [x, y] of lamps) g.life.add(createLamp({ x, y, color: SODIUM, intensity: 0.95, radius: 84, model: 'steady', soft: true }));
      for (const [x, y, light] of signs) g.life.add(createLamp({ x, y, color: light, intensity: 0.78, radius: 60, model: 'steady', soft: true }));
      g.life.add(createLamp({ x: 240, y: GOAL_Y - 60, color: GREEN_L, intensity: 1.0, radius: 80, model: 'pulse', soft: true }));
      g.life.add(createWeather(g.ps, { kind: 'rain', view: [W, H], colors: [STONE[13], STONE[10]], seed }));
      cam.place(0, c.y - H + CAR_Y);
    }

    const frameOf = (/** @type {any} */ S, /** @type {number} */ ang) => S.frames[((Math.round(ang / 360 * S.angoli) % S.angoli) + S.angoli) % S.angoli];
    const HALF = { auto: [7, 14], taxi: [7, 14], furgone: [8, 16], transenna: [11, 3] };

    function hitCar(/** @type {number} */ fromX) {
      const c = g.car;
      if (c.inv > 0 || c.dead >= 0 || g.won) return;
      c.hp--; c.inv = 1.4; c.spin = 0.55; c.speed *= 0.45; c.vx = (c.x < fromX ? -1 : 1) * 170;
      g.ps.burst(g.em.sparks, c.x, c.y - 8, 14);
      g.pfx.spawn(hitSpark, c.x, c.y - 8, { seed: fxSeed(g.tick, 901) }, 0.9);
      play('crash', { x: c.x, y: c.y });
      feel.trigger('playerHurt', { dir: c.x < fromX ? -1 : 1 });
      if (c.hp <= 0) { c.dead = 0; boom(c.x, c.y - 6, 1); g.deaths++; }
    }

    function smashWork(/** @type {number} */ i) {
      const w = g.works[i]; g.works.splice(i, 1);
      g.ps.burst(g.em.sparks, w.x, w.y - 4, 12); g.ps.burst(g.em.smoke, w.x, w.y - 4, 2);
      g.pfx.spawn(hitSpark, w.x, w.y - 4, { seed: fxSeed(g.tick, 907 + i) }, 1.0);
      play('crash', { x: w.x, y: w.y, gain: 0.6 });
      feel.trigger('spreadKill', { scale: 0.8 });
    }

    function boom(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ big) {
      g.booms.push({ x, y, t: 0, big });
      g.ps.burst(g.em.fire, x, y, big ? 26 : 12);
      for (let k = 0; k < (big ? 10 : 5); k++) g.ps.burst(g.em.smoke, x + (rngFx() - 0.5) * 10, y + (rngFx() - 0.5) * 8, 1);
      g.pfx.spawn(fxBoomPlasma, x, y, {
        palette: pfxPal.plasma,
        accent: pfxPal.plasmaAccent,
        seed: fxSeed(g.tick, (Math.round(x) * 17) ^ Math.round(y)),
      }, big ? 0.95 : 0.72);
      play('explosion', { x, y, gain: big ? 1 : 0.7 });
      const near = 1 - clamp(Math.abs(y - g.car.y) / 250, 0, 1);
      feel.trigger(big ? 'bossPart' : 'blasterKill', { scale: Math.max(0.4, near) });
    }

    /** Emit twin rear-wheel water spray whenever a moving vehicle crosses a painted road puddle. */
    function checkPuddleSpray(/** @type {number} */ vx, /** @type {number} */ vy, /** @type {number} */ speedAbs, /** @type {boolean} */ isHero) {
      if (speedAbs < 40 || (g.tick & 1) !== 0) return;
      for (let i = 0; i < roadPuddles.length; i++) {
        const pd = roadPuddles[i];
        const dy = vy - pd[1];
        if (dy < -pd[3] - 12 || dy > pd[3] + 12) continue;
        if (Math.abs(vx - pd[0]) > pd[2] + 7) continue;
        g.ps.burst(g.em.spray, vx - 6, vy + 9, isHero ? 3 : 2);
        g.ps.burst(g.em.spray, vx + 6, vy + 9, isHero ? 3 : 2);
        if (isHero && g.puddleSfxCd <= 0) {
          play('splash', { x: vx, y: vy, gain: 0.28 });
          g.puddleSfxCd = 0.35;
        }
        break;
      }
    }

    const isFireDown = (/** @type {any} */ input) => !!(input && (input.down('attack') || (input.has?.('primary') && input.down('primary'))));
    const isConfirmPressed = (/** @type {any} */ input) => !!(input && (
      input.pressed('confirm') || input.pressed('jump') || input.pressed('attack')
      || (input.has?.('primary') && input.pressed('primary'))
    ));

    function stepPause(/** @type {any} */ input) {
      if (!input) return;
      if (input.pressed('pause') || input.pressed('cancel')) {
        g.paused = false; app.audio?.setLowpass?.('off'); return;
      }
      if (input.pressed('up') || input.pressed('down')) {
        g.pauseSel ^= 1;
        play('step', { gain: 0.45 });
      }
      // Pointer tap support for RIPRENDI / TORNA AL MENU
      const ptr = input.pointer;
      if (ptr && ptr.pressed && ptr.inside) {
        const bx = W / 2 - 54, bw = 108;
        if (ptr.x >= bx && ptr.x <= bx + bw) {
          if (ptr.y >= H / 2 - 8 && ptr.y <= H / 2 + 4) { g.paused = false; app.audio?.setLowpass?.('off'); return; }
          if (ptr.y >= H / 2 + 5 && ptr.y <= H / 2 + 19) { g.paused = false; app.audio?.setLowpass?.('off'); app.switchTo('menu'); return; }
        }
      }
      if (isConfirmPressed(input)) {
        g.paused = false; app.audio?.setLowpass?.('off');
        if (g.pauseSel === 1) app.switchTo('menu');
      }
    }

    function step(/** @type {number} */ dt, /** @type {any} */ input) {
      if (g.paused) { stepPause(input); return; }
      if (input && input.pressed('pause') && !g.won) {
        g.paused = true; g.pauseSel = 0; app.audio?.setLowpass?.('pause'); return;
      }
      g.t += dt; g.tick++; g.titleT = Math.max(0, g.titleT - dt); g.msgT = Math.max(0, g.msgT - dt);
      g.puddleSfxCd = Math.max(0, g.puddleSfxCd - dt);
      g.pfx.update(dt);
      const c = g.car;
      c.inv = Math.max(0, c.inv - dt);

      if (c.dead >= 0) {
        c.dead += dt;
        if (g.tick % 5 === 0) { g.ps.burst(g.em.fire, c.x + (rngFx() - 0.5) * 8, c.y - 6, 2); g.ps.burst(g.em.smoke, c.x, c.y - 10, 1); }
        if (c.dead > 1.8) reset(false);
      } else if (!g.won) {
        let ix = 0, iy = 0, fire = false;
        if (demo) {
          let best = -1, bestScore = -1e9;
          LANES.forEach((lx, li) => {
            let free = 400;
            for (const o of [...g.traffic, ...g.works]) {
              if (Math.abs(o.x - lx) > 16) continue;
              const ahead = c.y - o.y; if (ahead < -20) continue;
              const close = o.v > 0 ? ahead / 2 : ahead;
              free = Math.min(free, close);
            }
            const sc = free - Math.abs(lx - c.x) * 0.4 + (li >= 2 ? 30 : 0);
            if (sc > bestScore) { bestScore = sc; best = li; }
          });
          const dx = LANES[best] - c.x; ix = Math.abs(dx) > 4 ? Math.sign(dx) : 0;
          iy = bestScore > 200 ? -1 : bestScore < 90 ? 1 : 0;
          for (const d of g.drones) if (d.wake && d.hp > 0 && Math.abs(d.x - c.x) < 22 && d.y < c.y) fire = true;
          for (const w of g.works) if (Math.abs(w.x - c.x) < 14 && c.y - w.y > 0 && c.y - w.y < 170) fire = true;
        } else if (input) { ix = input.axisX(); iy = input.axisY(); fire = isFireDown(input); }
        const target = iy < 0 ? 235 : iy > 0 ? 75 : 150;
        c.speed += clamp(target - c.speed, -220 * dt, 120 * dt);
        if (c.spin <= 0) c.vx += clamp(ix * 160 - c.vx, -700 * dt, 700 * dt); else c.vx *= 1 - 3 * dt;
        c.x += c.vx * dt; c.y -= c.speed * dt;
        if (c.x < ROAD0 + 8 || c.x > ROAD1 - 8) {
          c.x = clamp(c.x, ROAD0 + 8, ROAD1 - 8); c.vx *= -0.4; c.speed *= 0.97;
          if (g.tick % 6 === 0) { g.ps.burst(g.em.sparks, c.x + (c.x < 240 ? -7 : 7), c.y - 4, 3); play('hit_metal', { x: c.x, y: c.y, gain: 0.4 }); }
        }
        if (c.spin > 0) { c.spin -= dt; c.ang += 900 * dt; } else c.ang = 180 + c.vx * 0.13;
        g.cool -= dt;
        if (fire && g.cool <= 0) {
          const a = c.ang * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
          const mx = c.x + nx * 16, my = c.y - 6 + ny * 16;
          g.shots.push({ x: mx, y: my, vx: nx * 380, vy: ny * 380 - c.speed, t: 0, own: 0 });
          g.pfx.spawn(fxBlasterCentered, mx, my, {
            angle: Math.atan2(ny, nx),
            mode: 'blaster',
            palette: pfxPal.blaster,
            seed: fxSeed(g.tick, 811),
          }, 0.72);
          g.cool = 0.13; g.flash = 3; play('shot', { x: c.x, y: c.y });
        }
        if (g.tick % 3 === 0 && c.speed > 120) g.ps.burst(g.em.spray, c.x + (rngFx() - 0.5) * 12, c.y + 10, 1);
        checkPuddleSpray(c.x, c.y, c.speed, true);
        for (const cy of CROSS) if (c.y < cy && cy < g.checkY) g.checkY = cy;
        if (c.y < GOAL_Y + 40) { g.won = true; g.wonT = 0; g.score += Math.max(0, 500 - g.deaths * 100); app.audio?.stinger?.('win'); }
      } else { g.wonT += dt; c.speed = Math.max(0, c.speed - 420 * dt); c.y = Math.max(GOAL_Y + 8, c.y - c.speed * dt); c.ang += (180 - c.ang) * Math.min(1, 6 * dt); }
      if (g.flash > 0) g.flash--;

      // Traffic: oncoming cars (li < 2) spawn ~0.7 s above the top edge so lane warnings read clearly!
      g.spawnT -= dt;
      if (g.spawnT <= 0 && !g.won && c.y > GOAL_Y + 400) {
        g.spawnT = 0.55 + rng() * 0.7;
        const li = Math.floor(rng() * 4), down = li < 2, kind = rng() < 0.65 ? 'taxi' : 'furgone';
        const v = down ? 110 + rng() * 40 : -(60 + rng() * 30);
        const y = down ? cam.y - 185 - rng() * 25 : cam.y - 50 - rng() * 60;
        const free = g.traffic.every((o) => Math.abs(o.x - LANES[li]) > 10 || Math.abs(o.y - y) > 70) && g.works.every((o) => Math.abs(o.x - LANES[li]) > 10 || Math.abs(o.y - y) > 120);
        if (free) g.traffic.push({ kind, x: LANES[li], y, v, ang: down ? 0 : 180, lane: li });
      }
      for (let i = g.traffic.length - 1; i >= 0; i--) {
        const o = g.traffic[i];
        const block = g.works.find((w) => Math.abs(w.x - o.x) < 12 && (o.v < 0 ? (o.y - w.y > 0 && o.y - w.y < 60) : (w.y - o.y > 0 && w.y - o.y < 60)));
        o.y += (block ? o.v * 0.2 : o.v) * dt;
        if (o.y > cam.y + H + 120 || o.y < cam.y - 260) { g.traffic.splice(i, 1); continue; }
        if (o.y > cam.y - 20 && o.y < cam.y + H + 20) checkPuddleSpray(o.x, o.y, Math.abs(o.v), false);
        const [hw, hh] = HALF[o.kind];
        if (Math.abs(o.x - c.x) < hw + 6 && Math.abs(o.y - c.y) < hh + 12) { hitCar(o.x); o.v *= 0.5; }
      }
      for (let i = g.works.length - 1; i >= 0; i--) {
        const w = g.works[i]; w.hitT = Math.max(0, w.hitT - dt);
        if (Math.abs(w.x - c.x) < 11 + 6 && Math.abs(w.y - c.y) < 3 + 12) { hitCar(w.x); smashWork(i); }
      }
      // Drones: strafe-velocity stack-angle banking + 0.34 s telegraph wind-up before firing
      for (const d of g.drones) {
        if (d.hp <= 0) continue;
        d.t += dt; d.hitT = Math.max(0, d.hitT - dt);
        if (!d.wake && d.y > cam.y - 20) d.wake = true;
        if (!d.wake) continue;
        const prevX = d.x;
        const want = c.y - 150;
        d.y += clamp(want - d.y, -c.speed * dt - 40 * dt, 60 * dt);
        d.x += clamp(c.x + Math.sin(d.t * 0.9) * 60 - d.x, -70 * dt, 70 * dt);
        d.vx = dt > 0 ? (d.x - prevX) / dt : 0;
        const targetAng = clamp(d.vx * 0.45, -32, 32);
        d.ang += (targetAng - d.ang) * Math.min(1, dt * 10);
        d.tg.update(dt);
        d.cd -= dt;
        if (d.cd <= 0 && c.dead < 0 && !g.won && !d.tg.busy) {
          d.tg.trigger('shot');
        }
        if (d.tg.entered && d.tg.isActive && c.dead < 0 && !g.won) {
          const dx = c.x - d.x, dy = c.y - 8 - d.y, l = Math.hypot(dx, dy) || 1;
          g.shots.push({ x: d.x, y: d.y + 4, vx: dx / l * 150, vy: dy / l * 150 - c.speed * 0.6, t: 0, own: 1 });
          d.cd = 1.15; play('enemy_shot', { x: d.x, y: d.y });
        }
      }
      // Bullets
      for (let i = g.shots.length - 1; i >= 0; i--) {
        const s = g.shots[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.t > 1.4 || s.y < cam.y - 30 || s.y > cam.y + H + 30) { g.shots.splice(i, 1); continue; }
        if (s.own === 0) {
          let hit = false;
          for (const d of g.drones) if (d.hp > 0 && Math.abs(d.x - s.x) < 10 && Math.abs(d.y - 14 - s.y) < 10) {
            d.hp--; d.hitT = 0.08; hit = true;
            g.ps.burst(g.em.sparks, s.x, s.y, 4);
            g.pfx.spawn(hitSpark, s.x, s.y, { seed: fxSeed(g.tick, 613 + i) }, 0.7);
            play('hit_metal', { x: s.x, y: s.y });
            if (d.hp <= 0) {
              d.tg.cancel();
              boom(d.x, d.y - 14, 0); g.score += 150;
              if (rng() < 0.3) g.items.push({ x: d.x, y: d.y, t: 0 });
            } else {
              feel.trigger('blasterHit');
            }
            break;
          }
          if (!hit) for (let k = g.works.length - 1; k >= 0; k--) {
            const w = g.works[k];
            if (Math.abs(w.x - s.x) < 12 && Math.abs(w.y - 4 - s.y) < 8) {
              hit = true; w.hp--; w.hitT = 0.08;
              g.ps.burst(g.em.sparks, s.x, s.y, 3);
              g.pfx.spawn(hitSpark, s.x, s.y, { seed: fxSeed(g.tick, 701 + i) }, 0.65);
              play('hit_metal', { x: s.x, y: s.y, gain: 0.6 });
              if (w.hp <= 0) { smashWork(k); g.score += 50; }
              else feel.trigger('blasterHit');
              break;
            }
          }
          if (hit) { g.shots.splice(i, 1); continue; }
        } else if (Math.abs(s.x - c.x) < 8 && Math.abs(s.y - (c.y - 8)) < 14) { g.shots.splice(i, 1); hitCar(s.x); }
      }
      for (let i = g.items.length - 1; i >= 0; i--) {
        const it = g.items[i]; it.t += dt;
        if (it.y > cam.y + H + 40) { g.items.splice(i, 1); continue; }
        if (Math.abs(it.x - c.x) < 12 && Math.abs(it.y - c.y) < 16 && c.dead < 0) {
          g.items.splice(i, 1); if (c.hp < 5) { c.hp++; g.msg = '+1 VITA'; } else { g.score += 100; g.msg = '+100'; } g.msgT = 1.5; play('pickup_heart', { x: it.x, y: it.y });
        }
      }
      for (let i = g.booms.length - 1; i >= 0; i--) if ((g.booms[i].t += dt) > 0.7) g.booms.splice(i, 1);
      if (g.tick % 9 === 0) for (let y = WORLD_H - 300; y > 400; y -= 470) if (y > cam.y && y < cam.y + H) g.ps.burst(g.em.steam, LANES[Math.floor(hash1(y, seed) * 4)] + (rngFx() - 0.5) * 6, y, 1);

      feel.tick();
      cam.place(0, clamp(c.y - H + CAR_Y, 0, WORLD_H - H)); cam.shake(dt);
      g.life.update(dt, cam); g.ps.update(dt, col, g.wind.sample);
    }

    const NRM = new Map();
    /**
     * Synthesizes per-run G-buffer normals for sprite-stacked vehicles:
     * - Sloped windshield/glass normals on cool cyan/blue glass tones
     * - Rounded crown/hood dome normals across bodywork interiors
     * - Matte subdued bevels on dark rubber tires/outlines
     * @param {number[]} f @param {number[]} pal
     */
    function normalRuns(f, pal) {
      let r = NRM.get(f); if (r) return r;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < f.length; k += 4) if (f[k + 3] < 256) { x0 = Math.min(x0, f[k]); x1 = Math.max(x1, f[k] + f[k + 2]); y0 = Math.min(y0, f[k + 1]); y1 = Math.max(y1, f[k + 1] + 1); }
      r = [];
      if (x1 <= x0) { NRM.set(f, r); return r; }
      const W2 = x1 - x0 + 2, H2 = y1 - y0 + 2, col2 = new Int32Array(W2 * H2).fill(-1), dist = new Int8Array(W2 * H2).fill(-1);
      for (let k = 0; k < f.length; k += 4) for (let i = 0; i < f[k + 2]; i++) { const q = (f[k + 1] - y0 + 1) * W2 + f[k] - x0 + 1 + i; if (q >= 0 && q < col2.length && (f[k + 3] < 256 || col2[q] < 0)) col2[q] = f[k + 3] < 256 ? f[k + 3] : -2; }
      for (let lv = 0; lv < 3; lv++) for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) {
        const q = y * W2 + x; if (col2[q] === -1 || dist[q] >= 0) continue;
        const nb = [q - 1, q + 1, q - W2, q + W2];
        if (nb.some((n) => (lv === 0 ? col2[n] === -1 : dist[n] === lv - 1))) dist[q] = lv;
      }
      const D2 = (/** @type {number} */ x, /** @type {number} */ y) => { if (x < 0 || y < 0 || x >= W2 || y >= H2) return -1; const q = y * W2 + x; return col2[q] === -1 ? -1 : dist[q] < 0 ? 3 : dist[q]; };
      const cx = (W2 - 1) * 0.5, cy = (H2 - 1) * 0.5, rxInv = 1 / Math.max(2, (W2 - 2) * 0.5), ryInv = 1 / Math.max(2, (H2 - 2) * 0.5);
      for (let y = 1; y < H2 - 1; y++) {
        let run = null;
        for (let x = 1; x < W2; x++) {
          const q = y * W2 + x, c2 = x < W2 - 1 ? col2[q] : -1;
          let nx = 0, ny = 0;
          if (c2 >= 0) {
            const rgb = pal ? (pal[c2] | 0) : 0;
            const cr = (rgb >> 16) & 255, cg = (rgb >> 8) & 255, cb = rgb & 255;
            const lum = (cr * 3 + cg * 6 + cb) * 0.1;
            const isTire = lum < 38;
            const isGlass = !isTire && ((cb > cr + 20 && cb > 82) || (cb > cr + 12 && cg > cr + 6 && lum > 50 && lum < 170));
            const d = D2(x, y);
            const ux = clamp((x - cx) * rxInv, -1, 1);
            const uy = clamp((y - cy) * ryInv, -1, 1);
            if (isGlass) {
              // Sloped windshield/glass face catches overhead streetlamp glints cleanly
              nx = Math.round(ux * 0.3 * 4) / 4;
              ny = -0.68;
            } else if (d <= 1) {
              const gx = D2(x + 1, y) - D2(x - 1, y), gy = D2(x, y + 1) - D2(x, y - 1);
              const a = Math.atan2(-gy, -gx), oct = Math.round(a / (Math.PI / 4));
              const m = isTire ? (d === 0 ? 0.42 : 0.16) : (d === 0 ? 0.85 : 0.52);
              if (gx || gy) { nx = Math.round(Math.cos(oct * Math.PI / 4) * m * 100) / 100; ny = Math.round(Math.sin(oct * Math.PI / 4) * m * 100) / 100; }
            } else if (!isTire) {
              // Rounded hood/roof bodywork crown (quantized to 4-step octants)
              nx = Math.round(ux * 0.44 * 4) / 4;
              ny = Math.round((uy * 0.38 - 0.15) * 4) / 4;
            }
          }
          if (run && (c2 !== run[3] || nx !== run[4] || ny !== run[5])) { if (run[3] >= 0) r.push(...run); run = null; }
          if (!run && c2 >= 0) run = [x - 1 + x0, y - 1 + y0, 0, c2, nx, ny];
          if (run) run[2]++;
        }
      }
      NRM.set(f, r); return r;
    }

    function drawStack(/** @type {any} */ r, /** @type {string} */ name, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ ang, /** @type {number} */ lift, /** @type {boolean} */ flash) {
      const S = STACKS[name], f = frameOf(S, ang), pal = S.pal, b = r.batch, X = Math.round(x), Y = Math.round(y - lift);
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.ACTOR + 0.01 });
      const sx = lift ? 6 : 3, sy = lift ? 10 : 2;
      for (let k = 0; k < f.length; k += 4) r.fx.rect(X + f[k] + sx, Y + lift + f[k + 1] + sy, f[k + 2], 1, STONE[0], lift ? 0.3 : 0.45);
      b.style(lift ? ST_AIR : ST_CAR);
      const nr = normalRuns(f, pal);
      for (let k = 0; k < nr.length; k += 6) b.nrect(X + nr[k], Y + nr[k + 1], nr[k + 2], 1, flash ? WARM[4] : pal[nr[k + 3]], nr[k + 4], nr[k + 5]);
      b.style(lift ? ST_AIRL : ST_CARL);
      for (let k = 0; k < f.length; k += 4) if (f[k + 3] >= 256) b.rect(X + f[k], Y + f[k + 1], f[k + 2], 1, pal[f[k + 3] - 256]);
    }

    /** Soft 4-step nested low-alpha tapered headlight beams (0.016-0.030) + longer wet-asphalt reflections */
    function carLights(/** @type {any} */ r, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ ang, /** @type {boolean} */ hero) {
      const a = ang * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
      const len = hero ? 58 : 44, fx0 = x + nx * 10, fy0 = y - 4 + ny * 10;
      const steps = hero
        ? [[0.32, 6, 0.030], [0.58, 10, 0.024], [0.82, 15, 0.020], [1.08, 20, 0.016]]
        : [[0.32, 5, 0.024], [0.58, 8, 0.020], [0.82, 12, 0.018], [1.04, 16, 0.016]];
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      for (const side of [-4, 4]) {
        const ox = -ny * side, oy = nx * side, hx = fx0 + ox, hy = fy0 + oy;
        r.fx.glow(hx, hy, 4, WARM[4], hero ? 0.36 : 0.25);
        for (const [frac, w1, al] of steps) {
          r.fx.band(hx, hy, hx + nx * (len * frac), hy + ny * (len * frac), 2, w1, WARM[3], al);
        }
      }
      r.fx.streakStyle({ gap: 0.52, jitter: 1, taper: 0.72, row: 1, dir: 'down' });
      const ph = Math.floor(g.t * 8);
      if (ny < 0) {
        for (const side of [-4, 4]) r.fx.streak(x + side, y + 10, hero ? 34 : 24, 2, RED[2], hero ? 0.44 : 0.30, ((x | 0) * 7) + side, ph);
      } else {
        for (const side of [-4, 4]) r.fx.streak(x + side, y + 12, 24, 2, WARM[3], 0.26, ((x | 0) * 11) + side, ph);
      }
      r.addLight({ x: x + nx * (len * 0.7), y: y - 4 + ny * (len * 0.7), color: HEADL, intensity: hero ? 0.38 : 0.25, radius: hero ? 22 : 16, kind: 'point', soft: true, gi: 0, important: hero, name: hero ? 'fari' : '' });
      if (hero) r.addLight({ x: x - nx * 16, y: y - 4 - ny * 16, color: RED_L, intensity: 0.38, radius: 14, kind: 'spark', gi: 0 });
    }

    function draw(/** @type {any} */ r) {
      const c = g.car, b = r.batch;
      g.life.draw(b, 0, r.camera);
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      r.fx.streakStyle({ gap: 0.52, jitter: 1, taper: 0.72, row: 1, dir: 'down' });
      const lampPh = Math.floor(g.t * 6);
      for (const [lx, ly] of lamps) if (ly > r.camera.y - 40 && ly < r.camera.y + H + 40) {
        r.fx.streak(lx, ly + 4, 44, 4, WARM[2], 0.34, ly | 0, lampPh);
      }
      for (const [sx, sy, , scol] of signs) if (sy > r.camera.y - 40 && sy < r.camera.y + H + 40) {
        const rx = sx < ROAD0 ? ROAD0 + 8 : ROAD1 - 12;
        r.fx.streak(rx, sy + 2, 36, 5, scol || MAG[2], 0.28, sy | 0, lampPh);
      }
      // PixelFX back pass (scorch & behind-actor smoke/shockwaves)
      g.pfx.draw(r.fx, 'back');

      /** @type {any[]} */ const list = [];
      for (const w of g.works) list.push([w.y, 'transenna', w.x, 90, w]);
      for (const o of g.traffic) list.push([o.y, o.kind, o.x, o.ang, o]);
      if (!(c.dead > 0.9)) list.push([c.y, 'auto', c.x, c.ang, null]);
      list.sort((p, q) => p[0] - q[0]);
      for (const [y, name, x, ang, o] of list) {
        if (y < r.camera.y - 40 || y > r.camera.y + H + 40) continue;
        // Non-hiding invulnerability flash on hero car (never hides sprite)
        const carPulse = name === 'auto' && c.inv > 0 && c.dead < 0 && ((g.tick >> 2) & 1) === 1;
        drawStack(r, name, x, y, ang, 0, carPulse || (name === 'transenna' && o.hitT > 0));
        if (name === 'auto') carLights(r, x, y, ang, true);
        else if (name !== 'transenna') carLights(r, x, y, ang, false);
        else if ((g.t + o.lamp) % 1.2 < 0.6) r.addLight({ x, y: y - 8, color: YEL_L, intensity: 0.9, radius: 30, kind: 'point', soft: true, gi: 0 });
      }
      // Drones: strafe-velocity stack angle + telegraph wind-up ring/glow
      for (const d of g.drones) {
        if (d.hp <= 0 || d.y < r.camera.y - 40 || d.y > r.camera.y + H + 40) continue;
        const windup = d.tg && d.tg.isWindup ? d.tg.progress : 0;
        const lift = 14 + Math.round(Math.sin(d.t * 2.2) * 2) - Math.round(2 * Math.sin(windup * Math.PI));
        drawStack(r, 'drone', d.x, d.y, d.ang, lift, d.hitT > 0);
        if (windup > 0) {
          r.fx.style({ blend: 'add', lit: false, gain: 1.9, z: 0 });
          r.fx.ring(d.x, d.y - lift + 2, Math.max(2, 9 * (1 - windup)), 1, RED[3], 0.35 + 0.55 * windup, 1);
          r.fx.glow(d.x, d.y - lift + 2, 3 + 4 * windup, windup > 0.7 ? WARM[4] : RED[3], 0.5 + 0.4 * windup);
        }
        r.addLight({ x: d.x, y: d.y - lift + 2, color: RED_L, intensity: 0.5 + 0.7 * windup, radius: 18 + 12 * windup, kind: 'spark' });
      }
      // Shots
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (const s of g.shots) {
        const x = Math.round(s.x), y = Math.round(s.y);
        if (s.own === 0) { r.fx.rect(x, y, 1, 6, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); if ((s.t * 60 | 0) % 2 === 0) r.addLight({ x, y, color: BLUE_L, intensity: 0.45, radius: 13, kind: 'spark' }); }
        else { b.style(ST_BOLT); b.rect(x - 1, y - 1, 3, 3, RED[3]); r.addLight({ x, y, color: RED_L, intensity: 0.8, radius: 22, kind: 'spark' }); }
      }
      if (g.flash > 0) {
        const a = c.ang * Math.PI / 180, mx = c.x - Math.sin(a) * 18, my = c.y - 6 + Math.cos(a) * 18;
        r.addLight({ x: mx, y: my, color: BLUE_L, intensity: 0.75, radius: 24, kind: 'spark', gi: 0 });
      }
      // Hearts on asphalt
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
      for (const it of g.items) {
        const x = Math.round(it.x), y = Math.round(it.y);
        for (let rr = 0; rr < 6; rr++) for (let cc = 0; cc < 7; cc++) if (HEART[rr][cc] === '#') r.fx.pixel(x - 3 + cc, y - 3 + rr, rr > 3 ? RED[1] : RED[2], 1);
        r.addLight({ x, y, color: RED_L, intensity: 0.8, radius: 28, kind: 'point', gi: 0 });
      }
      // Boom light flash + shock ring (main fireball handled cleanly by fx_boom_plasma)
      for (const bm of g.booms) {
        const t = bm.t, k = Math.max(0, 1 - t / 0.7), s = bm.big ? 1 : 0.6;
        r.addLight({ x: bm.x, y: bm.y, color: BOOM_L, intensity: 2.2 * k * k, radius: 140 * s * (0.5 + 0.5 * k), kind: 'point', gi: 0.5 });
        if (t < 0.06) {
          r.fx.style({ blend: 'add', lit: false, gain: 2.2, z: 0 });
          r.fx.star(bm.x, bm.y, Math.round(11 * s), WARM[4], 0.9, 2);
        }
        if (t < 0.22) { r.fx.style({ blend: 'add', lit: false, gain: 1.4, z: 0 }); r.fx.ring(bm.x, bm.y, 6 + t * 220 * s, 1, WARM[2], 0.6 * (1 - t / 0.22), 1); }
      }
      g.ps.drawInto(b, r.fx);
      // PixelFX front pass (muzzle flashes, hit sparks, plasma booms)
      g.pfx.draw(r.fx, 'front');
      g.life.drawFx(r.fx); g.life.lights(r); g.life.areas(env);
      r.setScreenShake?.(cam.shakeX, cam.shakeY);
    }

    reset(true);
    return {
      camera: cam,
      enter() { app.renderer?.setEnvironment(env); app.renderer?.preloadPalette(env.palette || 'porto'); app.setLayers(B); app.audio?.setScene?.('fuga'); },
      update(/** @type {number} */ dt) {
        if (g.won && g.wonT > 2.5 && !g.next && (demo ? g.wonT > 3.5 : isConfirmPressed(app.input) || app.input.pressed('pause'))) {
          g.next = true;
          if (mode === 'single') app.switchTo('menu', { page: 'nome', livello: 'fuga', punti: g.score, nomeLivello: 'LA FUGA' });
          else app.switchTo('game', { level: 2, score: g.score, mode });
        }
        step(dt, app.input);
      },
      frozenUpdate(/** @type {number} */ dt) {
        cam.shake(dt);
        g.pfx.update(dt);
        g.ps.update(dt, col, g.wind.sample);
      },
      time(/** @type {number} */ t) { reset(true); for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP, null); },
      render(/** @type {any} */ r) { draw(r); },
      drawUi(/** @type {any} */ ui) {
        panel(ui, 4, 4, 128, 15, theme.panels.tag);
        uiText(ui, 'VITA', 8, 8, theme);
        drawHeartRow(ui, 32, 8, g.car.hp, 5, { fill: RED[2], shade: RED[1], glint: WARM[4], empty: STONE[3], gap: 1, tick: g.tick });
        uiText(ui, String(g.score).padStart(5, '0'), 92, 8, theme);
        const u = clamp((START_Y - g.car.y) / (START_Y - GOAL_Y), 0, 1);
        panel(ui, 136, 4, 150, 15, theme.panels.tag);
        uiText(ui, 'CENTRALE', 140, 8, theme);
        ui.rect(186, 9, 94, 4, STONE[3], 1); ui.rect(186, 9, Math.round(94 * u), 4, GREEN[2], 1);

        // Top-of-screen oncoming lane warning chevrons (~0.7s advance notice before entering view)
        if (!g.won && !g.paused) {
          for (const o of g.traffic) {
            if (o.v <= 0 || o.y >= cam.y - 2 || o.y < cam.y - 240) continue;
            const urg = clamp(1 - (cam.y - o.y) / 220, 0, 1);
            const blink = ((g.tick >> (urg > 0.55 ? 2 : 3)) & 1) === 0;
            if (!blink) continue;
            const wx = Math.round(o.x), wy = 23;
            const colW = urg > 0.55 ? RED[3] : YEL[3];
            ui.rect(wx - 7, wy, 14, 11, STONE[0], 0.72);
            ui.rect(wx - 7, wy, 14, 1, colW, 0.9);
            // Downward warning chevron
            ui.rect(wx - 4, wy + 3, 9, 1, colW, 1);
            ui.rect(wx - 3, wy + 4, 7, 1, colW, 1);
            ui.rect(wx - 2, wy + 5, 5, 1, colW, 1);
            ui.rect(wx - 1, wy + 6, 3, 1, colW, 1);
            ui.rect(wx, wy + 7, 1, 2, WARM[4], 1);
          }
        }

        const uiFont = theme.font;
        if (g.msgT > 0) drawCentered(ui, g.msg, W / 2, 62, uiFont, WARM[4]);
        if (g.titleT > 0 && !g.won) {
          const lbl = 'INTERMEZZO - LA FUGA';
          panel(ui, W / 2 - 76, 40, 152, 17, theme.panels.window);
          drawCentered(ui, lbl, W / 2, 45, uiFont, WARM[3]);
        }
        if (g.paused) {
          panel(ui, W / 2 - 60, H / 2 - 24, 120, 46, theme.panels.window);
          drawCentered(ui, 'PAUSA', W / 2, H / 2 - 18, uiFont, CYAN[2]);
          uiText(ui, (g.pauseSel === 0 ? '> ' : '  ') + 'RIPRENDI', W / 2 - 44, H / 2 - 4, theme, { color: g.pauseSel === 0 ? WARM[3] : STONE[12] });
          uiText(ui, (g.pauseSel === 1 ? '> ' : '  ') + 'TORNA AL MENU', W / 2 - 44, H / 2 + 8, theme, { color: g.pauseSel === 1 ? WARM[3] : STONE[12] });
        }
        if (g.won) {
          panel(ui, W / 2 - 94, H / 2 - 20, 188, 36, theme.panels.window);
          drawCentered(ui, 'ALLA CENTRALE', W / 2, H / 2 - 14, uiFont, WARM[3]);
          drawCentered(ui, 'PUNTI ' + g.score + '   SALTA = AVANTI', W / 2, H / 2, uiFont, STONE[14]);
        }
      },
      inspect() {
        const c = g.car;
        return { level: 'fuga', x: Math.round(c.x), y: Math.round(c.y), hp: c.hp, speed: Math.round(c.speed), score: g.score, deaths: g.deaths, won: g.won, traffic: g.traffic.length, drones: g.drones.filter((d) => d.hp > 0).length, droneVis: g.drones.filter((d) => d.hp > 0 && d.wake && d.y > cam.y && d.y < cam.y + H).length, paused: g.paused, pauseSel: g.pauseSel };
      },
    };
  };
}
