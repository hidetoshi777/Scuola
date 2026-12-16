// @ts-check
// INTERMEZZO — LA FUGA. Fra i tetti e la centrale: l'eroina attraversa in auto la città sotto la pioggia, vista
// dall'alto. Strada a quattro corsie (le due di sinistra contromano), taxi e furgoni, lavori in corso con le transenne,
// droni che sparano; in fondo il cancello della centrale. Auto, traffico, droni e transenne sono SPRITE STACKING (skill
// danielwh2/sprite-stacking, tools/stack/veicoli.py): pre-calcolati a 16-32 angolazioni e disegnati nel G-buffer di
// pixelcore, quindi li illuminano i lampioni, i fari e le esplosioni. La città è dipinta dal motore come i livelli.
//
// Comandi: sinistra / destra sterzano, su accelera, giù frena, sparo = blaster in avanti, P / Start pausa.

import {
  STEP, withUrlEnv, mergeEnv, bakeScene, parseGrid, Z, hash1, clamp,
  shapeRect, shapeEllipse, formFlat, formBevel, patternOf, paintSurface, bakeOcclusion, keyLight,
  createParticles, createCamera, createWind, createLife, defineEmitters, createLamp, createWeather, createTilemap, createCollider,
  makeStyle, panel, uiText,
} from './engine/pixelcore.js';
import STACKS from './assets/stack_data.js';

const WORLD_W = 480, WORLD_H = 6200;
const CAR_Y = 30;   // l'auto sta in basso, a CAR_Y px dal fondo dello schermo: davanti si vede quasi tutta la strada
const ROAD0 = 152, ROAD1 = 328;                       // la carreggiata (4 corsie da 44 px)
const LANES = [174, 218, 262, 306];                   // le due di sinistra contromano (scendono), le due di destra salgono
const CROSS = [1100, 2300, 3500, 4700];               // gli incroci (y del centro)
const GOAL_Y = 330;                                   // il cancello della centrale
const START_Y = WORLD_H - 140;
const HEADL = [1.0, 0.92, 0.78];                       // il bianco caldo dei fari

/** @param {any} D le cose di main.js: rampe, luci, STACK, tema, glyph, rumble */
export function createFuga(D) {
  const { STONE, RUST, TEAL, WARM, CYAN, RED, YEL, MAG, GREEN, BRICK, SODIUM, RED_L, BOOM_L, BLUE_L, YEL_L, MAG_L, CYAN_L, GREEN_L, STACK, theme, glyph, rumble } = D;
  const stuff = (/** @type {number[]} */ ramp, /** @type {number} */ body, /** @type {string} */ kind, /** @type {number[]} */ cell, /** @type {number} */ seed, /** @type {any} */ more) =>
    ({ ramp, body, pattern: patternOf(kind, { cell, seed }), wear: 0.3, seed, ...more });
  const ST_CAR = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
  const ST_CARL = makeStyle({ z: Z.ACTOR, occ: 0, emis: 200, emisGI: 0, outline: null, shade: 'flat' });
  const ST_AIR = makeStyle({ z: Z.FRONT + 0.02, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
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
  /** lampioni [x della testa, y], insegne [x, y, testo, rampa, luce] */
  const lamps = [], signs = [];
  for (let y = WORLD_H - 120, k = 0; y > 200; y -= 200, k++) {
    if (CROSS.some((c) => Math.abs(c - y) < 70)) continue;
    lamps.push([k % 2 ? ROAD1 - 10 : ROAD0 + 10, y]);
  }

  function paintCity(/** @type {any} */ P, /** @type {number} */ seed) {
    // la strada: asfalto bagnato che rimanda le luci
    paintSurface(P, shapeRect(0, 0, WORLD_W, WORLD_H), formFlat({ origin: [0, 0] }),
      { ramp: STONE, body: 2, pattern: patternOf('grain', { cell: [6, 6], seed }), occ: 0, seed, light: { reflect: 0.55, receive: 0.75, gloss: 0 } }, { z: Z.SURFACE });
    P.brush({ z: Z.SURFACE - 0.004, occ: 0 });
    // corsie: tratteggi bianchi, la doppia linea gialla in mezzo
    for (let y = 0; y < WORLD_H; y += 30) {
      if (CROSS.some((c) => Math.abs(c - y) < 52)) continue;
      for (const x of [196, 284]) P.rect(x - 1, y, 2, 14, STONE[11]);
    }
    for (let y = 0; y < WORLD_H; y++) if (!CROSS.some((c) => Math.abs(c - y) < 52)) { P.rect(237, y, 2, 1, YEL[1]); P.rect(241, y, 2, 1, YEL[1]); }
    // marciapiedi a mattonelle col cordolo chiaro e l'ombra dei palazzi
    for (const [x0, x1] of [[ROAD0 - 18, ROAD0], [ROAD1, ROAD1 + 18]]) for (let i = 0; i + 1 < edges.length; i += 2) {
      const y0 = edges[i], y1 = edges[i + 1];
      paintSurface(P, shapeRect(x0, y0, x1 - x0, y1 - y0), formFlat({ origin: [x0, y0] }), stuff(STONE, 6, 'courses', [8, 8], seed + x0, { occ: 0 }), { z: Z.SURFACE - 0.006 });
      P.brush({ z: Z.SURFACE - 0.007, occ: 0 });
      P.rect(x0 === ROAD0 - 18 ? ROAD0 - 2 : ROAD1, y0, 2, y1 - y0, STONE[11]);
      P.rect(x0 === ROAD0 - 18 ? x0 : x1 - 4, y0, 4, y1 - y0, STONE[1]);
    }
    // incroci: le strisce pedonali e la strada che attraversa
    for (const c of CROSS) {
      P.brush({ z: Z.SURFACE - 0.005, occ: 0 });
      for (const yy of [c - 50, c + 40]) for (let x = ROAD0 + 4; x < ROAD1 - 4; x += 10) P.rect(x, yy, 6, 10, STONE[12]);
      for (let x = 0; x < WORLD_W; x += 30) if (x < ROAD0 - 20 || x > ROAD1 + 20) { P.rect(x, c - 1, 14, 2, STONE[11]); }
    }
    // i tetti: catrame o mattone, il parapetto, condizionatori, cisterne, tubi, lucernari accesi, le porte delle scale;
    // un'insegna al neon distesa sul bordo verso la strada
    blocks.forEach(([x0, x1, y0, y1], bi) => {
      for (let y = y0 + 4; y < y1 - 4;) {
        const h = 90 + Math.round(hash1(y + bi * 7, seed) * 110), yb = Math.min(y1 - 4, y + h);
        const isBrick = hash1(y + bi * 19, seed) < 0.35;
        const sh = shapeRect(x0 + 2, y, x1 - x0 - 4, yb - y);
        paintSurface(P, sh, formFlat({ origin: [x0, y] }),
          stuff(isBrick ? BRICK : STONE, isBrick ? 2 : 2 + Math.floor(hash1(y + 3, seed + bi) * 2), 'courses', [18, 7], seed + y + bi, { occ: 0 }),
          { z: Z.SURFACE - 0.01 });
        P.brush({ z: Z.SURFACE - 0.011, occ: 0 });
        P.rect(x0 + 2, y, x1 - x0 - 4, 2, STONE[8]); P.rect(x0 + 2, yb - 2, x1 - x0 - 4, 2, STONE[5]);
        P.rect(x0 + 2, y, 2, yb - y, STONE[7]); P.rect(x1 - 4, y, 2, yb - y, STONE[6]);
        P.brush({ z: Z.SURFACE - 0.012, occ: 0 });
        const n = 3 + Math.floor(hash1(y * 3 + bi, seed) * 3);
        for (let k = 0; k < n; k++) {
          const ax = x0 + 12 + Math.floor(hash1(y + k * 31 + bi, seed) * (x1 - x0 - 40)), ay = y + 10 + Math.floor(hash1(y + k * 17, seed + 2) * Math.max(1, yb - y - 30));
          const kind = Math.floor(hash1(ax * 3 + ay, seed) * 5);
          if (kind === 0) { P.rect(ax, ay, 12, 9, STONE[8]); for (let q = 1; q < 11; q += 2) P.rect(ax + q, ay + 2, 1, 5, STONE[4]); }          // condizionatore
          else if (kind === 1) {                                                                                                               // cisterna
            for (let q = 0; q < 6; q++) P.rect(ax + 6 - q, ay + q, q * 2 + 1, 1, RUST[4]);
            for (let q = 0; q < 6; q++) P.rect(ax + 1 + q, ay + 6 + q, 11 - q * 2, 1, RUST[3]);
            P.rect(ax + 5, ay + 5, 3, 2, STONE[6]);
          } else if (kind === 2) { P.brush({ z: Z.SURFACE - 0.013, occ: 0, emis: 120 }); P.rect(ax, ay, 10, 6, WARM[1]); P.brush({ z: Z.SURFACE - 0.014, occ: 0, emis: 0 }); P.rect(ax + 4, ay, 1, 6, STONE[3]); }   // lucernario acceso
          else if (kind === 3) { P.rect(ax, ay, 10, 10, STONE[6]); P.rect(ax + 3, ay + 6, 4, 4, STONE[1]); }                                   // la porta delle scale
          else { P.rect(ax, ay, 18, 2, RUST[3]); for (let q = 0; q <= 18; q += 6) P.rect(ax + q, ay - 1, 1, 4, STONE[6]); }                   // tubazione
        }
        y = yb + 6;
      }
      // l'insegna distesa sul bordo del tetto verso la strada
      if (bi % 2 === 1) {
        const [txt, ramp, light] = SIGNS[bi % SIGNS.length], tw = textW(txt), right = x0 > ROAD1;
        const sx = right ? x0 + 6 : x1 - 6 - tw, sy = Math.round((y0 + y1) / 2);
        P.brush({ z: Z.SURFACE - 0.015, occ: 0, emis: 0 }); P.rect(sx - 3, sy - 3, tw + 6, 16, STONE[1]);
        P.brush({ z: Z.SURFACE - 0.016, occ: 0, emis: 255 });
        let cx = sx;
        for (const ch of txt) { const rows = glyph(ch); for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, sy + r * 2, 2, 2, ramp[3]); cx += rows[0].length * 2 + 2; }
        signs.push([right ? ROAD1 + 6 : ROAD0 - 6, sy + 5, light]);
      }
    });
    // i lampioni: la base sul marciapiede, il braccio sopra la strada, il vetro acceso
    P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0 });
    for (const [x, y] of lamps) {
      const left = x < 240, bx = left ? ROAD0 - 10 : ROAD1 + 10;
      P.rect(bx - 2, y - 2, 4, 4, STONE[3]); P.rect(Math.min(bx, x), y - 1, Math.abs(x - bx), 2, STONE[5]);
      P.brush({ z: Z.SURFACE - 0.021, occ: 0, emis: 230 }); P.rect(x - 2, y - 2, 4, 4, WARM[3]); P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0 });
    }
    // tombini
    for (let y = WORLD_H - 300; y > 400; y -= 470) {
      const x = LANES[Math.floor(hash1(y, seed) * 4)];
      paintSurface(P, shapeEllipse(x, y, 6, 5), formFlat(), stuff(STONE, 3, 'none', [4, 4], seed + y, { occ: 0 }), { z: Z.SURFACE - 0.004 });
      P.brush({ z: Z.SURFACE - 0.005, occ: 0 }); for (let q = -4; q <= 4; q += 2) P.rect(x + q, y - 3, 1, 7, STONE[1]);
    }
    // il cancello della centrale: muro di cemento, la sbarra a strisce, la scritta
    P.brush({ z: Z.SURFACE - 0.02, occ: 0, emis: 0 });
    paintSurface(P, shapeRect(0, 0, WORLD_W, GOAL_Y - 30), formFlat({ origin: [0, 0] }), stuff(STONE, 3, 'courses', [26, 12], seed + 9, { occ: 0 }), { z: Z.SURFACE - 0.02 });
    P.brush({ z: Z.SURFACE - 0.022, occ: 0 });
    P.rect(0, GOAL_Y - 34, ROAD0 - 4, 6, STONE[7]); P.rect(ROAD1 + 4, GOAL_Y - 34, WORLD_W, 6, STONE[7]);
    for (let x = ROAD0; x < ROAD1; x += 8) P.rect(x, GOAL_Y - 32, 4, 3, ((x >> 3) & 1) ? YEL[2] : STONE[1]);
    const txt = 'CENTRALE', tw = textW(txt);
    P.brush({ z: Z.SURFACE - 0.023, occ: 0, emis: 0 }); P.rect(240 - tw / 2 - 4, GOAL_Y - 70, tw + 8, 16, STONE[1]);
    P.brush({ z: Z.SURFACE - 0.024, occ: 0, emis: 255 });
    let cx = 240 - tw / 2;
    for (const ch of txt) { const rows = glyph(ch); for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, GOAL_Y - 67 + r * 2, 2, 2, GREEN[2]); cx += rows[0].length * 2 + 2; }
    bakeOcclusion(P);
  }

  /** gli ostacoli fissi: lavori in corso (transenne di traverso su una o due corsie, con le lampade gialle) */
  const WORKS = [[5400, [2]], [4950, [0, 1]], [4200, [3]], [3850, [1]], [3100, [2, 3]], [2750, [0]], [1900, [1, 2]], [1500, [3]], [800, [0, 1]]];
  const DRONES = [[5000, 200], [4300, 300], [3700, 180], [3300, 260], [2600, 300], [2000, 200], [1300, 280], [700, 220]];

  /** @param {any} app @param {{ score?: number }} [data] */
  return function fugaScene(app, data) {
    const W = app.width, H = app.height, seed = app.seed, demo = !!app.param('demo', false);
    const env = withUrlEnv(STACK.apply(mergeEnv({
      palette: 'porto',
      sky: { top: [0.01, 0.01, 0.02], bottom: [0.02, 0.02, 0.04] },
      ambient: { near: [0.05, 0.055, 0.08], far: [0.05, 0.055, 0.08] },
      sun: { color: [0.45, 0.55, 0.85], intensity: 0.35, cast: { floor: 0.3, floorFar: 0.5 } },
      gi: { sky: [0.03, 0.035, 0.06], skyBelow: 0.15, emissiveGain: 2.4 },
      rim: { plane: true, width: 1, color: [0.45, 0.55, 0.9], gain: 0.5 },
      areas: [],
      bloom: { threshold: 0.75, intensity: 1.8, radius: 6, halo: 0.02, sky: 0, quant: 0.05, glow: { gain: 1.4, radius: 5, window: 7 } },
      lights: { wobble: 0.36, dither: 0.02, budget: 16, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.04, ditherFar: 0.03 },
      frame: [0.01, 0.012, 0.02], toe: [0.012, 0.014, 0.022, 5], actorLight: [0.2, 0.21, 0.25],
      litClamp: 0.75, emissiveGain: 0.6,
    }, keyLight({ azimuth: 120, elevation: 55 }))));
    const rows = Math.ceil(WORLD_H / 8), cols = WORLD_W / 8;
    const grid = parseGrid(Array.from({ length: rows }, () => '.'.repeat(cols)));
    const B = bakeScene({ seed, view: [W, H], grid, layers: STACK.layers, stages: [{ name: 'surface', paint(ctx) { paintCity(ctx.layers.surface, seed); } }] });
    const map = createTilemap(grid, { walls: false }), col = createCollider({ tilemap: map });
    const cam = createCamera({ viewW: W, viewH: H, seed });
    cam.setScene({ pxW: WORLD_W, pxH: WORLD_H });
    const play = (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, o);
    const rng = (() => { let s = seed * 9301 + 49297; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();

    const g = {
      car: { x: LANES[2], y: START_Y, vx: 0, speed: 150, ang: 180, hp: 5, inv: 1, spin: 0, dead: -1 },
      traffic: /** @type {any[]} */ ([]), works: /** @type {any[]} */ ([]), drones: /** @type {any[]} */ ([]),
      shots: /** @type {any[]} */ ([]), booms: /** @type {any[]} */ ([]), items: /** @type {any[]} */ ([]),
      score: (data && data.score) || 0, t: 0, tick: 0, cool: 0, flash: 0, spawnT: 0.5, checkY: START_Y, won: false, wonT: 0,
      paused: false, titleT: 3, msg: '', msgT: 0, next: false, deaths: 0, steamT: 0,
      ps: /** @type {any} */ (null), em: /** @type {any} */ (null), life: /** @type {any} */ (null), wind: /** @type {any} */ (null),
    };

    function reset(full = true) {
      const c = g.car;
      if (full) { g.checkY = START_Y; g.deaths = 0; g.won = false; }
      c.x = LANES[2]; c.y = g.checkY; c.vx = 0; c.speed = 150; c.ang = 180; c.hp = 5; c.inv = 1.2; c.spin = 0; c.dead = -1;
      g.traffic.length = 0; g.shots.length = 0; g.booms.length = 0; g.items.length = 0;
      g.works = WORKS.filter(([y]) => y < c.y - 60).flatMap(([y, lanes]) => lanes.map((l) => ({ x: LANES[l], y, lamp: rng() * 2, hp: 3, hitT: 0 })));
      g.drones = DRONES.filter(([y]) => y < c.y - 60).map(([y, x]) => ({ x, y, by: y, hp: 2, t: rng() * 6, cd: 1.5, wake: false, hitT: 0 }));
      g.wind = createWind({ x: 14, gust: 22, seed });
      g.ps = createParticles({ capacity: 512, seed });
      g.em = defineEmitters(g.ps, {
        sparks: { colors: [CYAN[3], CYAN[2], WARM[3]] },
        fire: { preset: 'sparks', colors: [WARM[3], YEL[3], WARM[1], RUST[5]], life: [0.3, 0.9], speed: [60, 190] },
        smoke: { preset: 'steam', colors: [STONE[5], STONE[3]], life: [1.0, 1.8], speed: [10, 22], size: [2, 4] },
        steam: { preset: 'steam', colors: [STONE[11], STONE[9]], life: [1.6, 2.6], speed: [10, 18], size: [3, 5] },
        spray: { preset: 'sparks', colors: [STONE[12], STONE[10]], life: [0.2, 0.4], speed: [30, 70] },
      });
      g.life = createLife({ wind: g.wind, particles: g.ps, events: app.events, collider: col, emit: g.em, view: [W, H], seed });
      for (const [x, y] of lamps) g.life.add(createLamp({ x, y, color: SODIUM, intensity: 0.78, radius: 74, model: 'steady', soft: true }));
      for (const [x, y, light] of signs) g.life.add(createLamp({ x, y, color: light, intensity: 0.6, radius: 50, model: 'steady', soft: true }));
      g.life.add(createLamp({ x: 240, y: GOAL_Y - 60, color: GREEN_L, intensity: 1.0, radius: 80, model: 'pulse', soft: true }));
      g.life.add(createWeather(g.ps, { kind: 'rain', view: [W, H], colors: [STONE[13], STONE[10]], seed }));
      cam.place(0, c.y - H + CAR_Y);
    }

    const frameOf = (/** @type {any} */ S, /** @type {number} */ ang) => S.frames[((Math.round(ang / 360 * S.angoli) % S.angoli) + S.angoli) % S.angoli];
    /** il box a terra di un veicolo (mezza larghezza, mezza lunghezza) */
    const HALF = { auto: [7, 14], taxi: [7, 14], furgone: [8, 16], transenna: [11, 3] };
    function hitCar(/** @type {number} */ fromX) {
      const c = g.car;
      if (c.inv > 0 || c.dead >= 0 || g.won) return;
      c.hp--; c.inv = 1.4; c.spin = 0.55; c.speed *= 0.45; c.vx = (c.x < fromX ? -1 : 1) * 170;
      g.ps.burst(g.em.sparks, c.x, c.y - 8, 14); play('crash', { x: c.x, y: c.y }); rumble(1, 0.7, 300); cam.addTrauma(0.45);
      if (c.hp <= 0) { c.dead = 0; boom(c.x, c.y - 6, 1); g.deaths++; }
    }
    /** una transenna in pezzi: schegge, scintille e la sua lampada che si spegne */
    function smashWork(/** @type {number} */ i) {
      const w = g.works[i]; g.works.splice(i, 1);
      g.ps.burst(g.em.sparks, w.x, w.y - 4, 12); g.ps.burst(g.em.smoke, w.x, w.y - 4, 2);
      play('crash', { x: w.x, y: w.y, gain: 0.6 }); cam.addTrauma(0.2);
    }
    function boom(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ big) {
      g.booms.push({ x, y, t: 0, big }); g.ps.burst(g.em.fire, x, y, big ? 26 : 12);
      for (let k = 0; k < (big ? 10 : 5); k++) g.ps.burst(g.em.smoke, x + (rng() - 0.5) * 10, y + (rng() - 0.5) * 8, 1);
      play('explosion', { x, y, gain: big ? 1 : 0.7 }); cam.addTrauma(big ? 0.5 : 0.25);
      const near = 1 - clamp(Math.abs(y - g.car.y) / 250, 0, 1); if (near > 0) rumble(0.6 * near, 0.4 * near, 200);
    }

    function step(/** @type {number} */ dt, /** @type {any} */ input) {
      if (input && input.pressed('pause') && !g.won) { g.paused = !g.paused; app.audio?.setLowpass?.(g.paused ? 'pause' : 'off'); }
      if (g.paused) return;
      g.t += dt; g.tick++; g.titleT = Math.max(0, g.titleT - dt); g.msgT = Math.max(0, g.msgT - dt);
      const c = g.car;
      c.inv = Math.max(0, c.inv - dt);
      // la morte: l'auto brucia un momento, poi si riparte dall'ultimo incrocio passato
      if (c.dead >= 0) {
        c.dead += dt;
        if (g.tick % 5 === 0) { g.ps.burst(g.em.fire, c.x + (rng() - 0.5) * 8, c.y - 6, 2); g.ps.burst(g.em.smoke, c.x, c.y - 10, 1); }
        if (c.dead > 1.8) reset(false);
      } else if (!g.won) {
        // comandi (o il pilota della demo: sceglie la corsia libera più avanti e spara ai droni davanti)
        let ix = 0, iy = 0, fire = false;
        if (demo) {
          let best = -1, bestScore = -1e9;
          LANES.forEach((lx, li) => {
            let free = 400;
            for (const o of [...g.traffic, ...g.works]) {
              if (Math.abs(o.x - lx) > 16) continue;
              const ahead = c.y - o.y; if (ahead < -20) continue;
              const close = o.v > 0 ? ahead / 2 : ahead;         // chi viene incontro si avvicina il doppio
              free = Math.min(free, close);
            }
            const sc = free - Math.abs(lx - c.x) * 0.4 + (li >= 2 ? 30 : 0);
            if (sc > bestScore) { bestScore = sc; best = li; }
          });
          const dx = LANES[best] - c.x; ix = Math.abs(dx) > 4 ? Math.sign(dx) : 0;
          iy = bestScore > 200 ? -1 : bestScore < 90 ? 1 : 0;
          for (const d of g.drones) if (d.wake && d.hp > 0 && Math.abs(d.x - c.x) < 22 && d.y < c.y) fire = true;
          for (const w of g.works) if (Math.abs(w.x - c.x) < 14 && c.y - w.y > 0 && c.y - w.y < 170) fire = true;
        } else if (input) { ix = input.axisX(); iy = input.axisY(); fire = input.down('attack'); }
        const target = iy < 0 ? 235 : iy > 0 ? 75 : 150;
        c.speed += clamp(target - c.speed, -220 * dt, 120 * dt);
        if (c.spin <= 0) c.vx += clamp(ix * 160 - c.vx, -700 * dt, 700 * dt); else c.vx *= 1 - 3 * dt;
        c.x += c.vx * dt; c.y -= c.speed * dt;
        if (c.x < ROAD0 + 8 || c.x > ROAD1 - 8) {                 // il cordolo: rimbalza e rallenta
          c.x = clamp(c.x, ROAD0 + 8, ROAD1 - 8); c.vx *= -0.4; c.speed *= 0.97;
          if (g.tick % 6 === 0) { g.ps.burst(g.em.sparks, c.x + (c.x < 240 ? -7 : 7), c.y - 4, 3); play('hit_metal', { x: c.x, y: c.y, gain: 0.4 }); }
        }
        if (c.spin > 0) { c.spin -= dt; c.ang += 900 * dt; } else c.ang = 180 + c.vx * 0.13;
        // lo sparo: dal muso, in avanti
        g.cool -= dt;
        if (fire && g.cool <= 0) {
          const a = c.ang * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
          g.shots.push({ x: c.x + nx * 16, y: c.y - 6 + ny * 16, vx: nx * 380, vy: ny * 380 - c.speed, t: 0, own: 0 });
          g.cool = 0.13; g.flash = 3; play('shot', { x: c.x, y: c.y });
        }
        // le scie d'acqua dietro le ruote
        if (g.tick % 3 === 0 && c.speed > 120) g.ps.burst(g.em.spray, c.x + (rng() - 0.5) * 12, c.y + 10, 1);
        // gli incroci passati fanno da punto di ripartenza
        for (const cy of CROSS) if (c.y < cy && cy < g.checkY) g.checkY = cy;
        if (c.y < GOAL_Y + 40) { g.won = true; g.wonT = 0; g.score += Math.max(0, 500 - g.deaths * 100); app.audio?.stinger?.('win'); }
      } else { g.wonT += dt; c.speed = Math.max(0, c.speed - 420 * dt); c.y = Math.max(GOAL_Y + 8, c.y - c.speed * dt); c.ang += (180 - c.ang) * Math.min(1, 6 * dt); }
      if (g.flash > 0) g.flash--;
      // il traffico: taxi e furgoni nascono fuori dalla vista; contromano scendono, gli altri salgono più piano
      g.spawnT -= dt;
      if (g.spawnT <= 0 && !g.won && c.y > GOAL_Y + 400) {
        g.spawnT = 0.55 + rng() * 0.7;
        const li = Math.floor(rng() * 4), down = li < 2, kind = rng() < 0.65 ? 'taxi' : 'furgone';
        const y = cam.y - 50 - rng() * 60;                       // tutti davanti: chi sale va più piano di te, lo raggiungi
        const v = down ? 110 + rng() * 40 : -(60 + rng() * 30);
        const free = g.traffic.every((o) => Math.abs(o.x - LANES[li]) > 10 || Math.abs(o.y - y) > 70) && g.works.every((o) => Math.abs(o.x - LANES[li]) > 10 || Math.abs(o.y - y) > 120);
        if (free) g.traffic.push({ kind, x: LANES[li], y, v, ang: down ? 0 : 180, lane: li });
      }
      for (let i = g.traffic.length - 1; i >= 0; i--) {
        const o = g.traffic[i];
        // davanti ai lavori si ferma (chi sale) o li scansa piano verso la corsia accanto
        const block = g.works.find((w) => Math.abs(w.x - o.x) < 12 && (o.v < 0 ? (o.y - w.y > 0 && o.y - w.y < 60) : (w.y - o.y > 0 && w.y - o.y < 60)));
        o.y += (block ? o.v * 0.2 : o.v) * dt;
        if (o.y > cam.y + H + 120 || o.y < cam.y - 200) { g.traffic.splice(i, 1); continue; }
        const [hw, hh] = HALF[o.kind];
        if (Math.abs(o.x - c.x) < hw + 6 && Math.abs(o.y - c.y) < hh + 12) { hitCar(o.x); o.v *= 0.5; }
      }
      // le transenne: sfondarle costa una vita, ma vanno in pezzi e si passa
      for (let i = g.works.length - 1; i >= 0; i--) {
        const w = g.works[i]; w.hitT = Math.max(0, w.hitT - dt);
        if (Math.abs(w.x - c.x) < 11 + 6 && Math.abs(w.y - c.y) < 3 + 12) { hitCar(w.x); smashWork(i); }
      }
      // i droni: si svegliano quando arrivi, ti stanno davanti, scendono di lato e sparano verso il basso
      for (const d of g.drones) {
        if (d.hp <= 0) continue;
        d.t += dt; d.hitT = Math.max(0, d.hitT - dt);
        if (!d.wake && d.y > cam.y - 20) d.wake = true;
        if (!d.wake) continue;
        const want = c.y - 150;
        d.y += clamp(want - d.y, -c.speed * dt - 40 * dt, 60 * dt);
        d.x += clamp(c.x + Math.sin(d.t * 0.9) * 60 - d.x, -70 * dt, 70 * dt);
        d.cd -= dt;
        if (d.cd <= 0 && c.dead < 0 && !g.won) {
          const dx = c.x - d.x, dy = c.y - 8 - d.y, l = Math.hypot(dx, dy) || 1;
          g.shots.push({ x: d.x, y: d.y + 4, vx: dx / l * 150, vy: dy / l * 150 - c.speed * 0.6, t: 0, own: 1 });
          d.cd = 1.4; play('enemy_shot', { x: d.x, y: d.y });
        }
      }
      // i colpi
      for (let i = g.shots.length - 1; i >= 0; i--) {
        const s = g.shots[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.t > 1.4 || s.y < cam.y - 30 || s.y > cam.y + H + 30) { g.shots.splice(i, 1); continue; }
        if (s.own === 0) {
          let hit = false;
          for (const d of g.drones) if (d.hp > 0 && Math.abs(d.x - s.x) < 10 && Math.abs(d.y - 14 - s.y) < 10) {
            d.hp--; d.hitT = 0.08; hit = true; g.ps.burst(g.em.sparks, s.x, s.y, 4); play('hit_metal', { x: s.x, y: s.y });
            if (d.hp <= 0) { boom(d.x, d.y - 14, 0); g.score += 150; if (rng() < 0.3) g.items.push({ x: d.x, y: d.y, t: 0 }); }
            break;
          }
          if (!hit) for (let k = g.works.length - 1; k >= 0; k--) {
            const w = g.works[k];
            if (Math.abs(w.x - s.x) < 12 && Math.abs(w.y - 4 - s.y) < 8) {
              hit = true; w.hp--; w.hitT = 0.08; g.ps.burst(g.em.sparks, s.x, s.y, 3); play('hit_metal', { x: s.x, y: s.y, gain: 0.6 });
              if (w.hp <= 0) { smashWork(k); g.score += 50; }
              break;
            }
          }
          if (hit) { g.shots.splice(i, 1); continue; }
        } else if (Math.abs(s.x - c.x) < 8 && Math.abs(s.y - (c.y - 8)) < 14) { g.shots.splice(i, 1); hitCar(s.x); }
      }
      // i cuori lasciati dai droni: restano sull'asfalto, si prendono passandoci sopra
      for (let i = g.items.length - 1; i >= 0; i--) {
        const it = g.items[i]; it.t += dt;
        if (it.y > cam.y + H + 40) { g.items.splice(i, 1); continue; }
        if (Math.abs(it.x - c.x) < 12 && Math.abs(it.y - c.y) < 16 && c.dead < 0) {
          g.items.splice(i, 1); if (c.hp < 5) { c.hp++; g.msg = '+1 VITA'; } else { g.score += 100; g.msg = '+100'; } g.msgT = 1.5; play('pickup_heart', { x: it.x, y: it.y });
        }
      }
      for (let i = g.booms.length - 1; i >= 0; i--) if ((g.booms[i].t += dt) > 0.7) g.booms.splice(i, 1);
      // il vapore che esce dai tombini in vista
      if (g.tick % 9 === 0) for (let y = WORLD_H - 300; y > 400; y -= 470) if (y > cam.y && y < cam.y + H) g.ps.burst(g.em.steam, LANES[Math.floor(hash1(y, seed) * 4)] + (rng() - 0.5) * 6, y, 1);
      // la telecamera: l'auto in basso, la strada davanti; solo la scossa dei colpi
      cam.place(0, clamp(c.y - H + CAR_Y, 0, WORLD_H - H)); cam.shake(dt);
      g.life.update(dt, cam); g.ps.update(dt, col, g.wind.sample);
    }

    /** uno stack pre-calcolato: tratti nel G-buffer (le luci a parte, emissive), l'ombra dopo la luce */
    function drawStack(/** @type {any} */ r, /** @type {string} */ name, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ ang, /** @type {number} */ lift, /** @type {boolean} */ flash) {
      const S = STACKS[name], f = frameOf(S, ang), pal = S.pal, b = r.batch, X = Math.round(x), Y = Math.round(y - lift);
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.ACTOR + 0.01 });
      const sx = lift ? 6 : 3, sy = lift ? 10 : 2;
      for (let k = 0; k < f.length; k += 4) r.fx.rect(X + f[k] + sx, Y + lift + f[k + 1] + sy, f[k + 2], 1, STONE[0], lift ? 0.3 : 0.45);
      b.style(lift ? ST_AIR : ST_CAR);
      for (let k = 0; k < f.length; k += 4) if (f[k + 3] < 256) b.rect(X + f[k], Y + f[k + 1], f[k + 2], 1, flash ? 0xffffff : pal[f[k + 3]]);
      b.style(lift ? ST_AIRL : ST_CARL);
      for (let k = 0; k < f.length; k += 4) if (f[k + 3] >= 256) b.rect(X + f[k], Y + f[k + 1], f[k + 2], 1, pal[f[k + 3] - 256]);
    }
    /** i fari: fasci stratificati dal paraurti, riflessi sul bagnato e fanalini rossi */
    function carLights(/** @type {any} */ r, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ ang, /** @type {boolean} */ hero) {
      const a = ang * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
      const len = hero ? 54 : 40, fx0 = x + nx * 10, fy0 = y - 4 + ny * 10;
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      for (const side of [-4, 4]) {
        const ox = -ny * side, oy = nx * side, hx = fx0 + ox, hy = fy0 + oy;
        r.fx.glow(hx, hy, 4, WARM[4], hero ? 0.45 : 0.3);
        r.fx.band(hx, hy, hx + nx * (len * 0.52), hy + ny * (len * 0.52), 2, hero ? 10 : 8, WARM[3], hero ? 0.085 : 0.055);
        r.fx.band(hx, hy, hx + nx * len, hy + ny * len, 2, hero ? 17 : 13, WARM[3], hero ? 0.045 : 0.03);
      }
      r.fx.streakStyle({ gap: 0.55, jitter: 1, taper: 0.65, row: 1, dir: 'down' });
      const ph = Math.floor(g.t * 8);
      if (ny < 0) {
        for (const side of [-4, 4]) r.fx.streak(x + side, y + 10, hero ? 20 : 14, 2, RED[2], hero ? 0.45 : 0.32, ((x | 0) * 7) + side, ph);
      } else {
        for (const side of [-4, 4]) r.fx.streak(x + side, y + 12, 14, 2, WARM[3], 0.28, ((x | 0) * 11) + side, ph);
      }
      r.addLight({ x: x + nx * (len * 0.7), y: y - 4 + ny * (len * 0.7), color: HEADL, intensity: hero ? 0.38 : 0.25, radius: hero ? 22 : 16, kind: 'point', soft: true, gi: 0, important: hero, name: hero ? 'fari' : '' });
      if (hero) r.addLight({ x: x - nx * 16, y: y - 4 - ny * 16, color: RED_L, intensity: 0.38, radius: 14, kind: 'spark', gi: 0 });
    }

    function draw(/** @type {any} */ r) {
      const c = g.car, b = r.batch;
      g.life.draw(b, 0, r.camera);
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      r.fx.streakStyle({ gap: 0.55, jitter: 1, taper: 0.65, row: 1, dir: 'down' });
      const lampPh = Math.floor(g.t * 6);
      for (const [lx, ly] of lamps) if (ly > r.camera.y - 30 && ly < r.camera.y + H + 30) r.fx.streak(lx, ly + 4, 22, 3, WARM[2], 0.24, ly | 0, lampPh);
      // tutto ciò che sta a terra, in ordine dall'alto in basso (chi è più in basso copre)
      /** @type {any[]} */ const list = [];
      for (const w of g.works) list.push([w.y, 'transenna', w.x, 90, w]);
      for (const o of g.traffic) list.push([o.y, o.kind, o.x, o.ang, o]);
      if (!(c.dead > 0.9)) list.push([c.y, 'auto', c.x, c.ang, null]);
      list.sort((p, q) => p[0] - q[0]);
      for (const [y, name, x, ang, o] of list) {
        if (y < r.camera.y - 40 || y > r.camera.y + H + 40) continue;
        if (name === 'auto' && c.inv > 0 && c.dead < 0 && ((g.tick >> 2) & 1)) continue;
        drawStack(r, name, x, y, ang, 0, name === 'transenna' && o.hitT > 0);
        if (name === 'auto') carLights(r, x, y, ang, true);
        else if (name !== 'transenna') carLights(r, x, y, ang, false);
        else if ((g.t + o.lamp) % 1.2 < 0.6) r.addLight({ x, y: y - 8, color: YEL_L, intensity: 0.9, radius: 30, kind: 'point', soft: true, gi: 0 });
      }
      // i droni in volo: più in alto (ombra lontana), l'occhio rosso
      for (const d of g.drones) {
        if (d.hp <= 0 || d.y < r.camera.y - 40 || d.y > r.camera.y + H + 40) continue;
        drawStack(r, 'drone', d.x, d.y, 0, 14 + Math.round(Math.sin(d.t * 2.2) * 2), d.hitT > 0);
        r.addLight({ x: d.x, y: d.y - 12, color: RED_L, intensity: 0.5, radius: 18, kind: 'spark' });
      }
      // i colpi: tracce dopo la luce
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (const s of g.shots) {
        const x = Math.round(s.x), y = Math.round(s.y);
        if (s.own === 0) { r.fx.rect(x, y, 1, 6, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); if ((s.t * 60 | 0) % 2 === 0) r.addLight({ x, y, color: BLUE_L, intensity: 0.45, radius: 13, kind: 'spark' }); }
        else { b.style(ST_BOLT); b.rect(x - 1, y - 1, 3, 3, RED[3]); r.addLight({ x, y, color: RED_L, intensity: 0.8, radius: 22, kind: 'spark' }); }
      }
      if (g.flash > 0) {
        const a = c.ang * Math.PI / 180, mx = c.x - Math.sin(a) * 18, my = c.y - 6 + Math.cos(a) * 18;
        r.addLight({ x: mx, y: my, color: BLUE_L, intensity: 0.75, radius: 24, kind: 'spark', gi: 0 });
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 });
        r.fx.glow(mx, my, 9, CYAN[3], 0.8); r.fx.star(mx, my, 5, CYAN[4], 0.9, 1);
      }
      // i cuori sull'asfalto
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
      for (const it of g.items) {
        const x = Math.round(it.x), y = Math.round(it.y);
        for (let rr = 0; rr < 6; rr++) for (let cc = 0; cc < 7; cc++) if (HEART[rr][cc] === '#') r.fx.pixel(x - 3 + cc, y - 3 + rr, rr > 3 ? RED[1] : RED[2], 1);
        r.addLight({ x, y, color: RED_L, intensity: 0.8, radius: 28, kind: 'point', gi: 0 });
      }
      // esplosioni
      for (const bm of g.booms) {
        const t = bm.t, k = Math.max(0, 1 - t / 0.7), s = bm.big ? 1 : 0.6;
        r.addLight({ x: bm.x, y: bm.y, color: BOOM_L, intensity: 4 * k * k, radius: 170 * s * (0.5 + 0.5 * k), kind: 'point', gi: 0.7 });
        if (t < 0.06) {
          r.fx.style({ blend: 'add', lit: false, gain: 2.4, z: 0 });
          r.fx.star(bm.x, bm.y, Math.round(13 * s), WARM[4], 0.95, 2);
        }
        if (t < 0.30) {
          const stp = Math.min(3, Math.floor(t / 0.075)), rad = Math.round((4 + stp * 2.5) * s);
          if (t < 0.16) { b.style(ST_HOT); b.circle(bm.x, bm.y, rad, [WARM[4], YEL[3], WARM[2]][Math.min(2, stp)]); }
          r.fx.style({ blend: 'add', lit: false, gain: 2.2, z: 0 });
          r.fx.veilStyle({ levels: 3, cell: 10, grain: 0.78, edge: 0.65, dither: 0.25, seed: (bm.x | 0) * 13 });
          r.fx.veil(bm.x, bm.y, rad * 1.45, rad * 1.35, [WARM[4], YEL[3], WARM[2], RUST[6]][stp], 0.95 * (1 - t / 0.30), 0, -t * 18);
          r.fx.glow(bm.x, bm.y, rad * 1.7, WARM[3], 0.65 * (1 - t / 0.30));
        }
        if (t < 0.25) { r.fx.style({ blend: 'add', lit: false, gain: 1.5, z: 0 }); r.fx.ring(bm.x, bm.y, 6 + t * 260 * s, 1, WARM[2], 0.7 * (1 - t / 0.25), 1); }
      }
      g.ps.drawInto(b, r.fx);
      g.life.drawFx(r.fx); g.life.lights(r); g.life.areas(env);
      r.setScreenShake?.(cam.shakeX, cam.shakeY);
    }

    reset(true);
    return {
      camera: cam,
      enter() { app.renderer?.setEnvironment(env); app.renderer?.preloadPalette('porto'); app.setLayers(B); app.audio?.setScene?.('fuga'); },
      update(/** @type {number} */ dt) {
        if (g.won && g.wonT > 2.5 && !g.next && (demo ? g.wonT > 3.5 : app.input.pressed('jump') || app.input.pressed('attack') || app.input.pressed('pause'))) {
          g.next = true;
          const mode = data && /** @type {any} */ (data).mode;
          if (mode === 'single') app.switchTo('menu', { page: 'nome', livello: 'fuga', punti: g.score, nomeLivello: 'LA FUGA' });
          else app.switchTo('game', { level: 2, score: g.score, mode });
        }
        step(dt, app.input);
      },
      time(/** @type {number} */ t) { reset(true); for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP, null); },
      render(/** @type {any} */ r) { draw(r); },
      drawUi(/** @type {any} */ ui) {
        panel(ui, 4, 4, 128, 15, theme.panels.tag);
        uiText(ui, 'VITA', 8, 8, theme);
        for (let i = 0; i < 5; i++) ui.rect(34 + i * 7, 8, 5, 6, i < g.car.hp ? RED[2] : STONE[3], 1);
        uiText(ui, String(g.score).padStart(5, '0'), 92, 8, theme);
        // quanto manca alla centrale
        const u = clamp((START_Y - g.car.y) / (START_Y - GOAL_Y), 0, 1);
        panel(ui, 136, 4, 150, 15, theme.panels.tag);
        uiText(ui, 'CENTRALE', 140, 8, theme);
        ui.rect(186, 9, 94, 4, STONE[3], 1); ui.rect(186, 9, Math.round(94 * u), 4, GREEN[2], 1);
        if (g.msgT > 0) uiText(ui, g.msg, W / 2 - g.msg.length * 2.5, 62, theme);
        if (g.titleT > 0 && !g.won) {
          const lbl = 'INTERMEZZO - LA FUGA';
          panel(ui, W / 2 - 70, 40, 140, 17, theme.panels.window); uiText(ui, lbl, W / 2 - lbl.length * 2.5, 45, theme);
        }
        if (g.paused) { panel(ui, W / 2 - 40, H / 2 - 12, 80, 20, theme.panels.window); uiText(ui, 'PAUSA', W / 2 - 13, H / 2 - 6, theme); }
        if (g.won) {
          panel(ui, W / 2 - 90, H / 2 - 20, 180, 36, theme.panels.window);
          uiText(ui, 'ALLA CENTRALE', W / 2 - 33, H / 2 - 14, theme);
          uiText(ui, 'PUNTI ' + g.score + '   SALTA = AVANTI', W / 2 - 82, H / 2, theme);
        }
      },
      inspect() {
        const c = g.car;
        return { level: 'fuga', x: Math.round(c.x), y: Math.round(c.y), hp: c.hp, speed: Math.round(c.speed), score: g.score, deaths: g.deaths, won: g.won, traffic: g.traffic.length, drones: g.drones.filter((d) => d.hp > 0).length, droneVis: g.drones.filter((d) => d.hp > 0 && d.wake && d.y > cam.y && d.y < cam.y + H).length };
      },
    };
  };
}
