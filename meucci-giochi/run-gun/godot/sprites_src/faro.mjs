// @ts-check
// Livello 4, IL FARO: la diga foranea sotto la tempesta, un mercantile incagliato sul fondo, il faro in fondo alla diga.
// Dipinto con le primitive di pixelcore e le funzioni del gioco (base_rungun.mjs), cotto senza browser; gli strati
// escono come PNG (colore con trasparenza, normali alla Godot, emissivo) e la geometria come JSON per Godot.
// Uso: node faro.mjs <cartella_uscita>
import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePNG } from '../../_vendor/pixelcore/skills/pixelcore/scripts/lib/png.mjs';
import { bakeScene, Z, OCC_CAST, hash1, shapeRect, shapePoly, shapeFn, shapeMask, shapeEdge, formFlat, formPlane, formRound,
  formRelief, patternOf, paintSurface } from '../../run_gun/engine/pixelcore.js';
import { FRAME, S, px, STONE, RUST, TEAL, WARM, CYAN, RED, YEL, GREEN, WOOD, STACK, stuff, paintBox, rope, paintSubsoil,
  makeLevel, WATER_D } from './base_rungun.mjs';

const DEF = {
  id: 'faro', name: 'IL FARO', cols: 200, rows: 34,
  // la diga: un tratto basso (riga 28) che le onde scavalcano, tre brecce sul mare
  segs: [[0, 38, 27], [43, 30, 26], [73, 22, 28], [101, 26, 26], [127, 20, 27], [152, 48, 26]],
  gaps: [{ sea: true }, { sea: true, ladder: 1 }, { sea: true }],
  // massi di cemento e container finiti sulla diga dal mercantile
  blocks: [[18, 4, 2], [56, 3, 3], [86, 4, 1], [112, 5, 3], [136, 3, 2], [166, 4, 2]],
  catwalks: [[60, 12, 20], [116, 14, 19]],
  lamps: [], goal: 188, walls: [], signs: [],
  /** lampioni al sodio sulla cresta [x px] */
  posts: [100, 470, 1010, 1330],
  /** il tratto basso dove passano le onde [col0, col1] */
  wash: [73, 95],
  troopers: [[200, 290], [480, 570], [940, 1040], [1230, 1320]],
  drones: [[380, 120], [760, 100], [1060, 120], [1400, 96]],
  crates: [[118, 2], [610, 3], [700, 1], [1060, 2], [1400, 2]],
  checkpoints: [40, 360, 820, 1236],
  hearts: [[64, 20], [120, 19]],
};
const L = makeLevel(DEF);
const SEED = 41;
const TOWER = { x: DEF.goal * 8, w0: 34, w1: 24, h: 156 };

/** il mare aperto: cielo pulito sopra, la città da cui si viene sulla sinistra, il mare in fondo */
const farStage = {
  name: 'far', paint(/** @type {any} */ ctx) {
    const F = ctx.layers.far, sea = Math.round(F.h * 0.6), top = new Int16Array(F.w).fill(F.h);
    let x = 0, i = 0;
    while (x < F.w * 0.42) {
      const w = px(14) + Math.round(hash1(i, SEED) * px(30)), h = Math.round(F.h * (0.06 + 0.22 * hash1(i + 70, SEED) * (1 - x / (F.w * 0.42))));
      for (let k = x; k < Math.min(F.w, x + w); k++) top[k] = sea - h;
      x += w; i++;
    }
    const city = shapeFn(0, 0, F.w, F.h, (xx, yy) => (yy >= top[xx] && yy < sea ? 1 : 0));
    paintSurface(F, city, formFlat(), { ramp: STONE, body: 2, pattern: patternOf('grain', { cell: [px(30), px(4)], small: 0, seed: SEED }), seed: SEED });
    F.brush({ occ: 0, emis: 120 });
    for (let k = 0; k < 70; k++) {
      const wx = Math.floor(hash1(k + 300, SEED) * F.w * 0.42), t = top[wx];
      if (t >= sea - 4) continue;
      const wy = t + 2 + Math.floor(hash1(k + 600, SEED) * (sea - t - 4));
      F.rect(wx, wy, 1 + (k % 2), 1, hash1(k + 900, SEED) < 0.7 ? WARM[1] : CYAN[0]);
    }
    // il mare: fasce scure, creste chiare rade, i riflessi della città
    F.brush({ occ: 0, emis: 0 });
    paintSurface(F, shapeRect(0, sea, F.w, F.h - sea), formFlat(), { ramp: TEAL, body: 0, pattern: patternOf('streaks', { cell: [px(40), px(3)], seed: SEED + 2 }), seed: SEED + 2 });
    F.rect(0, sea, F.w, 1, STONE[3]);
    F.brush({ occ: 0, emis: 60 });
    for (let k = 0; k < 90; k++) {
      const rx = Math.floor(hash1(k + 810, SEED) * (F.w - 8)), ry = sea + 2 + Math.floor(hash1(k + 850, SEED) * (F.h - sea - 3));
      F.rect(rx, ry, 2 + Math.floor(hash1(k + 870, SEED) * 6), 1, rx < F.w * 0.42 && k % 2 ? WARM[1] : STONE[6]);
    }
    // un altro faro lontanissimo, all'orizzonte a destra
    F.brush({ occ: 0, emis: 0 }); F.rect(Math.round(F.w * 0.86), sea - 12, 2, 12, STONE[4]);
    F.brush({ occ: 0, emis: 255 }); F.rect(Math.round(F.w * 0.86) - 1, sea - 14, 4, 2, WARM[2]);
    F.brush({ emis: 0 });
  },
};

/** il mercantile incagliato, inclinato, con le luci di posizione ancora accese, e il mare mosso davanti */
const midStage = {
  name: 'mid', paint(/** @type {any} */ ctx) {
    const M = ctx.layers.mid, detail = STACK.planes[0].detail, wl = M.h - px(78);
    const x0 = Math.round(M.w * 0.42), len = px(210), hh = px(62), tilt = px(16);
    // lo scafo: prua alta a destra, poppa piu' bassa, la chiglia che sparisce in acqua
    const hull = shapePoly([x0, wl - hh + tilt, x0 + len - px(40), wl - hh, x0 + len, wl - hh - px(10), x0 + len - px(26), wl, x0 + px(10), wl + tilt * 0.4]);
    paintSurface(M, hull, formPlane({ pitch: 0, normal: [0, 0.2] }), stuff(RUST, 3, 'panels', [px(24), px(12)], SEED + 5, { detail, wear: 0.6 }));
    // la linea di galleggiamento e la ruggine che cola
    M.brush({ occ: 0 });
    for (let k = 0; k < len - px(40); k += 3) {
      const yy = Math.round(wl - hh + tilt - (tilt * k) / (len - px(40)));
      M.rect(x0 + k, yy, 3, 2, RUST[6]);
      if (hash1(k, SEED + 6) < 0.3) M.rect(x0 + k, yy + 2, 1, 4 + Math.floor(hash1(k + 1, SEED) * 10), RUST[1]);
    }
    // il castello di poppa: un blocco con le finestre, poche ancora accese
    const cx = x0 + px(22), cw = px(48), ch = px(36), cy = wl - hh + tilt - ch + px(4);
    paintSurface(M, shapeRect(cx, cy, cw, ch), formFlat({ origin: [cx, cy] }), stuff(STONE, 8, 'panels', [px(14), px(9)], SEED + 7, { detail }));
    M.rect(cx - 4, cy - 2, cw + 8, 2, STONE[10]);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const lit = hash1(r * 7 + c, SEED + 8) < 0.3;
      M.brush({ occ: 0, emis: lit ? 200 : 0 });
      M.rect(cx + 6 + c * px(10), cy + 8 + r * px(12), 4, 3, lit ? WARM[1] : STONE[2]);
    }
    M.brush({ occ: 0, emis: 0 });
    // fumaiolo, albero e una gru di bordo piegata
    M.rect(cx + cw - px(16), cy - px(18), px(10), px(18), RED[1]); M.rect(cx + cw - px(16), cy - px(18), px(10), 3, STONE[1]);
    const mx = x0 + Math.round(len * 0.62), my = wl - hh + Math.round(tilt * 0.3);
    M.line(mx, my, mx + 3, my - px(50), STONE[5], 1);
    M.line(mx + 2, my - px(30), mx + px(40), my - px(38), STONE[5], 1);
    M.line(mx + px(40), my - px(38), mx + px(41), my - px(14), STONE[4], 1);
    M.brush({ occ: 0, emis: 255 });
    M.rect(mx + 2, my - px(52), 2, 2, RED[2]); M.rect(x0 + len - 3, wl - hh - px(12), 3, 3, GREEN[2]);
    M.brush({ occ: 0, emis: 0 });
    // il mare davanti: onde a cresta, schiuma rada
    const sea = shapeFn(0, wl - 4, M.w, M.h - wl + 4, (xx, yy) => (yy >= wl - 2 + Math.round(2 * Math.sin(xx * 0.08) + 2 * Math.sin(xx * 0.031 + 1)) ? 1 : 0));
    paintSurface(M, sea, formFlat(), { ramp: TEAL, body: 1, pattern: patternOf('streaks', { cell: [px(30), px(4)], seed: SEED + 9 }), seed: SEED + 9 }, { z: undefined });
    M.brush({ occ: 0, emis: 40 });
    for (let k = 0; k < 120; k++) {
      const fx = Math.floor(hash1(k + 1200, SEED) * M.w), fy = wl + Math.floor(hash1(k + 1300, SEED) * (M.h - wl - 2));
      M.rect(fx, fy, 2 + Math.floor(hash1(k + 1400, SEED) * 5), 1, STONE[9]);
    }
    M.brush({ emis: 0 });
  },
};

/** la diga: granito a grossi corsi, la cresta bagnata, il tratto basso, le brecce sul mare, i massi, il faro */
function paintFaro(/** @type {any} */ P, /** @type {any} */ s) {
  const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: px(10), bumps: [[0.02 / S.k, S.len(8)], [0.07 / S.k, S.len(3)]], seed: SEED }),
    { ramp: STONE, body: 4, pattern: patternOf('courses', { cell: [px(30), px(14)], seed: SEED + 1 }), occ: 255, seed: SEED + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: STONE, body: 8, occ: 255, light: { reflect: 0.6, receive: 0.7, gloss: 0.7 } }, { z: Z.SURFACE, ztest: false });
  paintSubsoil(P, s, L, SEED);
  // il tratto basso: alghe e pozze sulla cresta, la pietra piu' scura perche' l'onda la bagna sempre
  const [w0, w1] = DEF.wash, wy = L.roofY(w0 * 8 + 4);
  P.brush({ z: Z.SURFACE - 0.004, occ: 255 });
  for (let x = w0 * 8; x < w1 * 8; x++) {
    if (hash1(x >> 3, SEED + 20) < 0.5) P.rect(x, wy, 1, 1, TEAL[2]);
    P.rect(x, wy + 1, 1, 2 + Math.floor(hash1(x, SEED + 21) * 3), TEAL[1]);
  }
  for (let x = w0 * 8 + 10; x < w1 * 8 - 20; x += 34 + Math.floor(hash1(x, SEED) * 30)) {
    paintSurface(P, shapeRect(x, wy, 12 + Math.floor(hash1(x, SEED + 3) * 14), 1), formFlat(), { ramp: TEAL, body: 3, occ: 255, light: { reflect: 0.9, receive: 0.4, gloss: 1 } }, { z: Z.SURFACE - 0.006, ztest: false });
  }
  // massi di cemento (grigi, a pannelli) e container caduti dal mercantile
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const kind = i % 3 === 1 ? 'boards' : 'panels', ramp = i % 3 === 1 ? (i % 2 ? TEAL : RUST) : STONE;
    paintBox(P, b0 * 8, top * 8, bw * 8, bh * 8, Z.SURFACE - 0.01, ramp, SEED + 50 + i, OCC_CAST, kind);
  });
  // le brecce: il mare in fondo, la pietra rotta ai lati, una luce di navigazione per parte
  for (const gp of L.gaps) {
    const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8, top = gp.rl * 8, water = top + WATER_D;
    paintSurface(P, shapeRect(x0, top + 2, x1 - x0, water - top - 1), formFlat({ origin: [x0, top] }), stuff(STONE, 2, 'courses', [px(12), px(6)], SEED + gp.x0, { occ: 0 }), { z: Z.WALL });
    paintSurface(P, shapeRect(x0, water, x1 - x0, s.h - water), formFlat(),
      { ramp: TEAL, body: 1, occ: 255, light: { reflect: 0.7, receive: 0.4, gloss: 0.9 } }, { z: Z.SURFACE });
    P.brush({ z: Z.SURFACE, occ: 255, emis: 60 }); P.rect(x0, water, x1 - x0, 1, STONE[12]);
    P.brush({ emis: 0 });
    for (const [nx, ramp] of [[x0 - 5, RED], [x1 + 3, GREEN]]) {
      P.brush({ z: Z.PROP, occ: 0, emis: 0 }); P.rect(nx, top - 18, 2, 18, STONE[5]); P.rect(nx - 1, top - 20, 4, 1, STONE[7]);
      P.brush({ z: Z.PROP - 0.01, occ: 0, emis: 255 }); P.rect(nx - 1, top - 23, 4, 3, /** @type {number[]} */ (ramp)[2]);
      P.brush({ emis: 0 });
    }
    if (gp.deco.ladder) {
      const lx = gp.deco.ladder < 0 ? x0 : x1 - 8;
      P.brush({ z: Z.PROP - 0.002, occ: 0 });
      P.rect(lx + 1, top - 3, 1, water - top + 6, RUST[4]); P.rect(lx + 6, top - 3, 1, water - top + 6, RUST[4]);
      for (let y = top; y < water + 4; y += 4) P.rect(lx + 1, y, 6, 1, RUST[5]);
    }
  }
  // la catena lungo la cresta, su paletti, che si interrompe alle brecce
  P.brush({ z: Z.PROP + 0.004, occ: 0 });
  let prev = null;
  for (let x = 6; x < TOWER.x - 20; x += 40) {
    const y = L.topY(x), ry = L.roofY(x);
    if (y < 0 || y !== ry) { prev = null; continue; }
    P.rect(x, y - 12, 2, 12, STONE[6]); P.rect(x - 1, y - 13, 4, 1, STONE[8]);
    if (prev && prev[1] === y) rope(P, prev[0] + 1, y - 11, x + 1, y - 11, 4, STONE[4]);
    prev = [x, y];
  }
  // i lampioni al sodio: palo, braccio, la lampada accesa (la luce la mette Godot)
  for (const x of DEF.posts) {
    const y = L.topY(x);
    P.brush({ z: Z.PROP + 0.006, occ: 0, emis: 0 });
    P.rect(x, y - 44, 2, 44, STONE[6]); P.rect(x - 1, y - 3, 4, 3, STONE[4]); P.rect(x + 2, y - 44, 8, 2, STONE[6]);
    P.rect(x + 7, y - 42, 5, 2, STONE[3]);
    P.brush({ z: Z.PROP + 0.005, occ: 0, emis: 255 }); P.rect(x + 8, y - 40, 3, 1, WARM[2]);
    P.brush({ emis: 0 });
  }
  // il faro: torre a bande bianche e rosse, ballatoio, la lanterna accesa, la porta in basso (il traguardo)
  const base = L.topY(TOWER.x + 4), cx = TOWER.x + 12, top = base - TOWER.h;
  const half = (/** @type {number} */ y) => TOWER.w1 / 2 + (TOWER.w0 - TOWER.w1) / 2 * ((y - top) / TOWER.h);
  const tower = shapeFn(cx - TOWER.w0, top, TOWER.w0 * 2, TOWER.h, (xx, yy) => (Math.abs(xx + 0.5 - cx) <= half(yy) ? 1 : 0));
  const box = [cx - TOWER.w0 / 2, top, TOWER.w0, TOWER.h];
  paintSurface(P, tower, formRound({ of: 'cylinder', box }), stuff(STONE, 13, 'courses', [px(12), px(6)], SEED + 70, { occ: 0, wear: 0.25 }), { z: Z.WALL - 0.03 });
  const bands = shapeFn(cx - TOWER.w0, top, TOWER.w0 * 2, TOWER.h, (xx, yy) => (Math.abs(xx + 0.5 - cx) <= half(yy) && Math.floor((yy - top) / 26) % 2 === 1 ? 1 : 0));
  paintSurface(P, bands, formRound({ of: 'cylinder', box }), stuff(RED, 2, 'none', [8, 8], SEED + 71, { occ: 0, wear: 0.3 }), { z: Z.WALL - 0.031, ztest: false });
  P.brush({ z: Z.WALL - 0.04, occ: 0 });
  P.rect(cx - 17, top - 3, 34, 3, STONE[5]);                         // il ballatoio
  for (let k = -16; k <= 16; k += 4) P.rect(cx + k, top - 9, 1, 6, STONE[7]);
  P.rect(cx - 17, top - 10, 34, 1, STONE[8]);
  P.rect(cx - 10, top - 26, 20, 2, STONE[3]);                        // la lanterna: telaio, vetri accesi, cupola
  P.brush({ z: Z.WALL - 0.045, occ: 0, emis: 255 });
  P.rect(cx - 9, top - 24, 18, 14, WARM[2]); P.rect(cx - 3, top - 22, 6, 10, WARM[3]);
  P.brush({ z: Z.WALL - 0.046, occ: 0, emis: 0 });
  for (let k = -9; k <= 9; k += 6) P.rect(cx + k, top - 24, 1, 14, STONE[2]);
  for (let r = 0; r < 7; r++) P.rect(cx - 10 + r, top - 27 - r, 20 - r * 2, 1, RED[1 + (r > 3 ? 1 : 0)]);
  P.rect(cx, top - 36, 1, 3, STONE[6]);
  P.brush({ z: Z.WALL - 0.04, occ: 0, emis: 0 });
  P.rect(cx - 6, base - 22, 12, 22, STONE[1]); P.rect(cx - 7, base - 24, 14, 2, STONE[7]);   // la porta
  P.brush({ z: Z.WALL - 0.041, occ: 0, emis: 160 }); P.rect(cx - 5, base - 2, 10, 1, WARM[1]); P.rect(cx + 3, base - 13, 1, 2, WARM[2]);
  P.brush({ emis: 0 });
  for (let w = 0; w < 3; w++) { P.brush({ z: Z.WALL - 0.04, occ: 0, emis: w === 1 ? 140 : 0 }); P.rect(cx - 2, top + 30 + w * 36, 4, 6, w === 1 ? WARM[1] : STONE[1]); }
  P.brush({ emis: 0 });
}

/** i frangiflutti in primo piano: tetrapodi scuri ammucchiati sul bordo basso, con l'orlo bagnato */
const foreStage = {
  name: 'fore', paint(/** @type {any} */ ctx) {
    const N = ctx.layers.fore;
    for (let i = 0, x = px(20); x < N.w - 20; i++) {
      const cx = x, cy = N.h - 6 - Math.floor(hash1(i, SEED + 30) * 10), r = 1, rot = hash1(i + 5, SEED + 30) * Math.PI;
      for (let l = 0; l < 3; l++) {
        const a = rot + l * (Math.PI * 2 / 3), ex = cx + Math.cos(a) * 15, ey = cy + Math.sin(a) * 11;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const leg = shapePoly([cx + nx * 5, cy + ny * 5, ex + nx * 3, ey + ny * 3, ex - nx * 3, ey - ny * 3, cx - nx * 5, cy - ny * 5]);
        paintSurface(N, leg, formFlat(), { ramp: STONE, body: 1, occ: 0, seed: SEED + i }, { z: Z.FRONT });
        N.brush({ z: Z.FRONT - 0.001, occ: 0 }); N.rect(Math.round(ex) - 3, Math.round(ey) - 3, 6, 1, STONE[3]);
      }
      void r;
      x += px(40) + Math.floor(hash1(i + 9, SEED + 30) * px(90));
    }
  },
};

// ---- cottura ed esportazione
const OUTDIR = process.argv[2] || '../godot/assets/livello';
mkdirSync(OUTDIR, { recursive: true });
const B = bakeScene({ seed: SEED, view: [FRAME.width, FRAME.height], grid: L.grid, layers: STACK.layers,
  stages: [farStage, midStage, { name: 'surface', paint(/** @type {any} */ ctx) { paintFaro(ctx.layers.surface, ctx.surface); } }, foreStage] });
const info = { level: L.id, name: DEF.name, worldW: L.worldW, worldH: L.worldH, view: [FRAME.width, FRAME.height], grid: L.rows,
  layers: /** @type {any[]} */ ([]), gaps: L.gaps, blocks: L.blocks, catwalks: L.catwalks, def: DEF, waterD: WATER_D,
  tower: { cx: TOWER.x + 12, base: L.topY(TOWER.x + 4), top: L.topY(TOWER.x + 4) - TOWER.h, lantern: [TOWER.x + 12, L.topY(TOWER.x + 4) - TOWER.h - 17] },
  posts: DEF.posts.map((x) => [x + 9, L.topY(x) - 39]),
  navLights: L.gaps.flatMap((gp) => [[gp.x0 * 8 - 4, gp.rl * 8 - 22, 'red'], [(gp.x0 + gp.w) * 8 + 4, gp.rl * 8 - 22, 'green']]) };
for (const Ly of B.layers) {
  const w = Ly.width, h = Ly.height, n = w * h;
  const alb = new Uint8Array(n * 4), nor = new Uint8Array(n * 4), emi = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const zb = Ly.aux[i * 4];
    if (!zb) { nor[i * 4] = 128; nor[i * 4 + 1] = 128; nor[i * 4 + 2] = 255; continue; }
    alb[i * 4] = Ly.albedo[i * 4]; alb[i * 4 + 1] = Ly.albedo[i * 4 + 1]; alb[i * 4 + 2] = Ly.albedo[i * 4 + 2]; alb[i * 4 + 3] = 255;
    const nx = (Ly.aux[i * 4 + 2] - 128) / 127, ny = -(Ly.aux[i * 4 + 3] - 128) / 127;   // Godot: verde = su
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    nor[i * 4] = Math.round((nx * 0.5 + 0.5) * 255); nor[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    nor[i * 4 + 2] = Math.round((nz * 0.5 + 0.5) * 255); nor[i * 4 + 3] = 255;
    const e = Ly.aux[i * 4 + 1];
    if (e > 8) {
      const k = Math.min(1, (e / 255) * 2);
      emi[i * 4] = Ly.albedo[i * 4] * k; emi[i * 4 + 1] = Ly.albedo[i * 4 + 1] * k; emi[i * 4 + 2] = Ly.albedo[i * 4 + 2] * k; emi[i * 4 + 3] = 255;
    }
  }
  for (const [suf, buf] of /** @type {[string, Uint8Array][]} */ ([['albedo', alb], ['normal', nor], ['emissive', emi]])) {
    writeFileSync(`${OUTDIR}/${L.id}_${Ly.name}_${suf}.png`, encodePNG({ width: w, height: h, data: buf }, { alpha: true }));
  }
  info.layers.push({ name: Ly.name, z: Ly.z, parallax: Ly.parallax, x: Ly.x, y: Ly.y, w, h });
}
writeFileSync(`${OUTDIR}/${L.id}.json`, JSON.stringify(info, null, 1));
console.log('livello', L.id, info.layers.map((l) => `${l.name} ${l.w}x${l.h} p=${l.parallax}`).join(' | '));
for (const wmsg of B.stats.warnings) console.log('avviso:', wmsg);
