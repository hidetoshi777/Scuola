// @ts-check
// LA COLATA: devia la lava prima che arrivi al paese. Cinque livelli (livello.js), fisica in fisica.js, alberi in alberi.js, mani di prova in prove.js.
// La montagna e' un layer dipinto; createMatter ne prende i px pieni come celle: si scavano, si fondono, bruciano.
//   ?livello=1..5   ?demo=niente | vinci | acqua | argine | ripeti   ?svelto=1 salta l'attesa   ?menu=0 parte senza menu
import { createApp, STEP, setFrame, setStyle, layerStack, bakeScene, buildPalette, registerPalette, hexToLinear, rampFrom, mixRamps, hash2, Z, shapeFn, shapePoly, shapeRect,
  formRelief, formFlat, formPlane, formBevel, patternOf, paintSurface, skyGradient, starField, bakeOcclusion, createWind, createLife, withUrlEnv } from './engine/pixelcore.js';
import { createParticles } from './engine/particles.js';
import { createMatter, MATTER, MATTER_PRESETS } from './engine/fxkit/matter.js';
import { draw as testo, FONT_UI, FONT_BOLD, FONT_TINY, scaleFont } from './engine/ui/font.js';
import { MATERIE, REAZIONI, REAZIONI_PIOGGIA, creaFreddo } from './fisica.js';
import { MATTER_COLORS } from './rows/matter.js';
import { SPARKS } from './rows/marks.js';
import { PALETTE } from './palette.js';
import { createLobes, paintLobes } from './engine/lobes.js';
import { rise } from './engine/lobes/rise.js';
import { heaped } from './engine/lobes/heaped.js';
import { createMarks } from './engine/marks.js';
import { falling } from './engine/marks/falling.js';
import { createLightning } from './engine/fxkit/lightning.js';
import { W, H, MARE, LIVELLI } from './livello.js';
import { creaAlberi } from './alberi.js';
import { MANO } from './prove.js';

const SEED = 7; setFrame(W, H); setStyle({ seed: SEED });

// ---- colori: basalto freddo, terra calda, crepuscolo
const BASALTO = rampFrom([0x17151c, 0x2c2831, 0x474049, 0x685e62, 0x8d8078], 8), TERRA = rampFrom([0x2e1c16, 0x56351f, 0x83562f, 0xb48248], 6), PRATO = rampFrom([0x1c2a1e, 0x37502c, 0x66793a, 0xa3a34e], 6);
const INTONACO = rampFrom([0x5a4038, 0x9a7460, 0xd2ab86, 0xf2dcb4], 7), ROSSO = rampFrom([0x431c1c, 0x7e3326, 0xb5563a, 0xdb8a5c], 6), CHIOMA = [0x1b3122, 0x2b4d2c, 0x4a7037, 0x7f9548, 0xb9b75e];
/** i cieli: rampa dall'alto all'orizzonte, monti lontani, nubi [luce, corpo, ombra], sole, ombra ambiente, quante stelle, fumo [luce, corpo, ombra] */
const CIELI = /** @type {any} */ ({
  tramonto: { rampa: [0x141a38, 0x2a2f5c, 0x5a4676, 0x9c5c78, 0xdc8468, 0xf6b878], monti: [0x2a2a48, 0x43405e, 0x685878, 0x927088], nubi: [0xe08c78, 0xa8647c, 0x74507a], sole: 0xffb890, forza: 1.05, dir: [-0.8, 0.5], vicino: [0.34, 0.33, 0.46], lontano: [0.4, 0.38, 0.52], stelle: 8, luci: true, fumo: [0x8a6878, 0x584862, 0x352f4a], velo: 0x9c6c80, coperto: 0.4 },
  notte: { rampa: [0x070a1a, 0x0e1530, 0x18254a, 0x263a62, 0x3a5478, 0x587490], monti: [0x0e1428, 0x16203a, 0x22304c, 0x34465e], nubi: [0x40587c, 0x2a3c60, 0x1c2a4a], sole: 0x90b0e8, forza: 0.62, dir: [-0.5, 0.8], vicino: [0.24, 0.28, 0.44], lontano: [0.3, 0.34, 0.5], stelle: 22, luna: [520, 66, 13], luci: true, fumo: [0x4a5068, 0x2e3450, 0x1a2036], velo: 0x2a3c60, coperto: 0.3 },
  alba: { rampa: [0x2c3a68, 0x4c5a8c, 0x8078a4, 0xc494a0, 0xf0b898, 0xfce0ac], monti: [0x4a507c, 0x686a90, 0x9080a0, 0xb89aa4], nubi: [0xfcd4b0, 0xd8a0a4, 0xa08098], sole: 0xffd8a8, forza: 1.15, dir: [0.8, 0.45], vicino: [0.42, 0.4, 0.5], lontano: [0.5, 0.46, 0.56], stelle: 1.5, luci: true, fumo: [0xb494a0, 0x807088, 0x545274], velo: 0xc094a0, coperto: 0.55 },
  tempesta: { rampa: [0x11151c, 0x1c232c, 0x2a343e, 0x3c4850, 0x546064, 0x74807c], monti: [0x1a2028, 0x262e38, 0x36404a, 0x4a565c], nubi: [0x5c686c, 0x3c464e, 0x262e36], sole: 0xb8c8d0, forza: 0.6, dir: [-0.3, 0.9], vicino: [0.32, 0.36, 0.42], lontano: [0.38, 0.42, 0.46], stelle: 0, luci: true, fumo: [0x505860, 0x363c46, 0x20262e], velo: 0x4a565c, coperto: 1.1 },
  giorno: { rampa: [0x2c62a4, 0x4680bc, 0x6ca0cc, 0x98c0d8, 0xc4dce0, 0xf0ecd4], monti: [0x5a7ca4, 0x7494b4, 0x94b0c4, 0xb4c8d0], nubi: [0xfcf8ec, 0xd4dce4, 0xa0b4cc], sole: 0xfff0d0, forza: 1.3, dir: [-0.6, 0.8], vicino: [0.46, 0.5, 0.58], lontano: [0.54, 0.58, 0.64], stelle: 0, luci: false, fumo: [0xb8b4b4, 0x88868e, 0x5c5e6c], velo: 0xb0c8d4, coperto: 0.45 },
});
const STELLE = [0x5a6490, 0xa0a8d0, 0xf0ecff];
const LAVA = [0x2e0c10, 0x661812, 0xa83012, 0xe06018, 0xf89028, 0xfcb848, 0xfcdc78, 0xfff6cc], ACQUA = MATTER_COLORS.water, FINESTRA = [0xb06a28, 0xf0a848, 0xffdc90];
const ROSSA = rampFrom([0x24100f, 0x561912, 0x9c2c10, 0xd8501a, 0xf08a2c, 0xfcc050], 8), PASTA = rampFrom([0x1c1216, 0x35191a, 0x6a2018, 0xb04018, 0xe07828], 6);
const COL = { ...MATTER_COLORS, stone: BASALTO.slice(1, 6), gravel: BASALTO.slice(2, 7), terra: TERRA, lava: LAVA, rossa: ROSSA, pasta: PASTA, nera: BASALTO.slice(0, 6), wood: ROSSO.slice(0, 5), plant: CHIOMA };
const UI = { buio: 0x0d0c14, fondo: 0x1c1a26, riga: 0x6a5e66, carta: 0xf4e4c4, spento: 0x9a8c88, oro: 0xfcb848, rosso: 0xe05030, verde: 0xa8c060, acqua: 0x7cc8e0 };

const NEVISCHIO = [0x9cb8c8, 0x7894a8, 0x54707f];
for (const [nome, C] of Object.entries(CIELI)) { C.rampa = rampFrom(C.rampa, 12); C.monti = rampFrom(C.monti, 6);
  registerPalette(`colata_${nome}`, PALETTE?.[nome] ?? buildPalette({ ramps: [BASALTO, TERRA, PRATO, INTONACO, ROSSO, CHIOMA, STELLE, LAVA, ROSSA, PASTA, ACQUA, FINESTRA, MATTER_COLORS.steam, MATTER_COLORS.smoke, MATTER_COLORS.ash, NEVISCHIO, C.rampa, C.monti, C.nubi, C.fumo] })); }

const stack = layerStack({ planes: [{ name: 'lontano', z: 0.9, parallax: 0.5, haze: 0.25 }], near: 0, sky: true, haze: { color: 0x9c6c80, from: 0, to: 0.25 } });
/** il muro in fondo alle grotte sta nel piano di gioco, subito dietro la roccia: scorre con lei, come vuole createMatter */
const DIETRO = Z.WALL + 0.02, STRATI = [...stack.layers]; STRATI.splice(STRATI.findIndex((l) => l.name === 'surface'), 0, { name: 'dietro', z: DIETRO, parallax: 1 });
const ambiente = (/** @type {string} */ nome) => { const C = CIELI[nome]; return withUrlEnv(stack.apply({ palette: `colata_${nome}`, sky: { top: hexToLinear(C.rampa[0]), bottom: hexToLinear(C.rampa[11]) },
  ambient: { near: C.vicino, far: C.lontano }, gi: { sky: C.vicino.map((/** @type {number} */ v) => v * 0.36) },
  sun: { dir: C.dir, color: hexToLinear(C.sole), intensity: C.forza }, lights: { dither: 0.02, budget: 24 }, rim: { plane: true } })); };

const ATTREZZI = [
  { id: 'scava', nome: 'SCAVA', tasto: '1', aiuto: 'TIENI PREMUTO E SCENDI NELLA ROCCIA' },
  { id: 'argine', nome: 'ARGINE', tasto: '2', aiuto: 'AMMUCCHIA LA TERRA CHE HAI SCAVATO' },
  { id: 'carica', nome: 'CARICA', tasto: '3', aiuto: 'ESPLODE DOPO DUE SECONDI' },
  { id: 'acqua', nome: 'ACQUA', tasto: '4', aiuto: 'BAGNA IL FRONTE: DIVENTA ROCCIA' },
];
const TITOLO = scaleFont(FONT_BOLD, 3), CASELLA = { x: 8, y: 334, w: 74, h: 20, passo: 78 };

/** ?mat={"lava":{...}} ritocca le materie per le prove */
const prova = () => { const q = /** @type {any} */ ({ ...MATERIE }); for (const [k, v] of Object.entries(JSON.parse(globalThis.__APP?.param('mat', '') || '{}'))) q[k] = { ...q[k], ...v }; return q; };

const disco = (/** @type {any} */ b, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ q, /** @type {number} */ c) => { for (let d = -q; d <= q; d++) { const l = Math.round(Math.sqrt(q * q + q * 0.7 - d * d)); b.rect(x - l, y + d, l * 2 + 1, 1, c); } };

/** @param {any} app */
const scena = (app, dati) => {
  const N = Math.max(0, Math.min(LIVELLI.length - 1, dati?.livello ?? Number(app.param('livello', 1)) - 1)), LV = LIVELLI[N], { suolo, roccia, case: CASE, alberi: ALBERI, regole: REGOLE, condotto: CONDOTTO } = LV, C = CIELI[LV.cielo], CX = CONDOTTO.x + 3;
  /** @type {any} */ let life, ps, vento, m, bocche, g, intatto, freddo, alberi, pennacchio, getto, fumi, fulmine; /** @type {any} */ (globalThis).__APP = app;
  const memoria = leggi();
  const suona = (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play(id, o);

  /** le celle di legno di un edificio ancora in piedi */
  const resta = (/** @type {any} */ c) => { let n = 0; for (let y = c.y - c.alto; y < c.y; y += 2) for (let x = c.x - 2; x < c.x + c.w + 2; x += 2) if (m.at(x, y) === MATTER.WOOD) n++; return n; };


  function dipingi() {
    return bakeScene({ seed: SEED, view: [W, H], size: [W, H], layers: STRATI, stages: [
      { name: 'cielo', paint(/** @type {any} */ { layers: L }) {
        L.sky.brush({ mat: { unlit: true } });
        skyGradient(L.sky, 0, 0, W, H, C.rampa, { seam: 4, warp: 7, glow: LV.cielo === 'tempesta' ? undefined : { x: LV.cielo === 'alba' ? 600 : 560, y: 290, r: 260, ry: 130, steps: 2.5 }, seed: SEED + N });
        if (C.stelle) starField(L.sky, 0, 0, W, 150, STELLE, { density: C.stelle, seed: SEED + N });
        if (C.luna) { const [x, y, q] = C.luna; disco(L.sky, x, y, q, 0xf0ecff); disco(L.sky, x - 3, y + 2, 3, 0xc8cce4); disco(L.sky, x + 5, y - 3, 2, 0xc8cce4); disco(L.sky, x + 3, y + 6, 2, 0xc8cce4); }
        const s0 = { dir: C.dir };
        paintLobes(L.sky.brush({ mat: { unlit: true }, z: 1 }), { laid: heaped({ cover: C.coperto, size: [1.2, 3], rows: 2, puff: 4 }), box: LV.cielo === 'tempesta' ? [0, 6, W, 84] : [0, 150, W, 56], colors: C.nubi, sun: s0, seed: SEED + N * 3 });
        const V = L.sky.aux; for (let q = 0; q < V.length; q += 4) V[q] = 255;                    // il cielo non prende luce: nubi del loro colore
      } },
      { name: 'lontano', paint(/** @type {any} */ { layers: L }) {
        const costa = shapeFn(0, 0, W, H, (/** @type {number} */ x, /** @type {number} */ y) => y > 262 - 26 * Math.exp(-(((x - 470 + N * 60) / 90) ** 2)) - 44 * Math.exp(-(((x - 330 - N * 45) / 120) ** 2)) - 3 * Math.sin(x * 0.09) - 2 * Math.sin(x * 0.23) && y < 292 ? 1 : 0);
        paintSurface(L.lontano, costa, formRelief({ shape: costa, round: 8, bumps: [[0.06, 5]], seed: 3 }), { ramp: C.monti, body: 2, occ: 0 }, { z: 0.9 });
        const mare = shapeRect(0, 288, W, H - 288); paintSurface(L.lontano, mare, formFlat(), { ramp: [C.rampa[3], C.rampa[4], C.rampa[5], C.rampa[6]], body: 1, pattern: patternOf('ripples', { cell: [26, 5], seed: 5 }), occ: 0 }, { z: 0.89 });
        if (C.luci) L.lontano.brush({ z: 0.88, occ: 0, emis: 60 }); if (C.luci) for (let i = 0; i < 12; i++) L.lontano.rect(560 + Math.round(hash2(i, 2, 1) * 76), 270 + Math.round(hash2(i, 3, 1) * 14), 2, 1, FINESTRA[1]);
      } },
      { name: 'dietro', paint(/** @type {any} */ { layers: L }) {
        const fondo = shapeFn(0, 0, W, H, (/** @type {number} */ x, /** @type {number} */ y) => (y >= suolo(x) + 3 && suolo(x) < MARE ? 1 : 0));
        paintSurface(L.dietro, fondo, formRelief({ shape: fondo, round: 6, bumps: [[0.05, 5], [0.13, 2]], seed: 11 }), { ramp: BASALTO, body: 1, pattern: patternOf('courses', { bond: 'rubble', cell: [22, 12], seed: 4 }), occ: 0 }, { z: DIETRO });
        for (const c of CASE) if (c.ponte) { const pile = shapeFn(0, 0, W, H, (/** @type {number} */ x, /** @type {number} */ y) => { if (x < c.x || x >= c.x + c.w || y < c.y || y > suolo(x) + 2) return 0; const u = ((x - c.x) % 34) - 17, v = y - c.y - 3; return v < 12 ? (Math.hypot(u / 13, (12 - v) / 11) < 1 ? 0 : 1) : Math.abs(u) > 13 ? 1 : 0; });
          paintSurface(L.dietro, pile, formRelief({ shape: pile, round: 3, bumps: [[0.1, 1.5]], seed: 6 }), { ramp: INTONACO.slice(0, 5), body: 2, pattern: patternOf('courses', { bond: 'running', cell: [7, 4], seed: 8 }), occ: 0 }, { z: DIETRO - 0.004 }); }
      } },
      { name: 'monte', paint(/** @type {any} */ { layers: L }) {
        const S = L.surface, monte = shapeFn(0, 0, W, H, (/** @type {number} */ x, /** @type {number} */ y) => (roccia(x, y) ? 1 : 0));
        paintSurface(S, monte, formRelief({ shape: monte, round: 9, bumps: [[0.035, 8], [0.1, 2.4]], seed: 5 }), { ramp: BASALTO, body: 3, pattern: patternOf('courses', { bond: 'cyclops', cell: [34, 17], seed: 9, tones: 'drift' }), wear: 0.25, seed: 2, occ: 255 }, { z: Z.SURFACE });
        // una pelle di terra sul pendio, erba dal mezzo in giu'
        for (let x = 0; x < W; x++) {
          if (Math.abs(x - CX) < 32 || suolo(x) > MARE - 34 || !roccia(x, suolo(x) + 5)) continue;
          const y = suolo(x), piazza = LV.piazza(x), erba = y > 142 && hash2(Math.floor(x / 9), 1, 3) > 0.12 && !piazza, spesso = 3 + Math.round(2 * hash2(Math.floor(x / 5), 4, 2));
          S.brush({ z: Z.SURFACE, occ: 255, nx: 0, ny: -0.7 }); S.rect(x, y, 1, spesso, TERRA[2 + (hash2(x >> 2, 6, 1) > 0.6 ? 1 : 0)]);
          if (erba) S.rect(x, y, 1, 2, PRATO[2 + (hash2(x >> 2, 8, 1) > 0.5 ? 1 : 0)]);
          if (piazza) S.rect(x, y, 1, 2, INTONACO[(x >> 3) % 2 ? 1 : 2]);
        }
      } },
      { name: 'paese', paint(/** @type {any} */ { layers: L }) {
        const S = L.surface;
        for (const c of CASE) {
          if (c.ponte) { S.brush({ z: Z.SURFACE, occ: 255, nx: 0, ny: -0.5 }); S.rect(c.x, c.ponte, c.w, 5, ROSSO[2]); S.rect(c.x, c.ponte, c.w, 1, INTONACO[5]); S.rect(c.x, c.ponte + 1, c.w, 1, BASALTO[5]); for (let x = c.x + 2; x < c.x + c.w; x += 5) S.rect(x, c.ponte + 2, 2, 3, ROSSO[1]); continue; }
          const y = c.y, muro = c.campanile ? INTONACO : c === CASE[0] ? ROSSO.slice(1).concat(INTONACO[5]) : INTONACO;
          const corpo = shapeRect(c.x, y - c.muro, c.w, c.muro); paintSurface(S, corpo, formBevel(corpo, { width: 2 }), { ramp: muro, body: 3, occ: 255 }, { z: Z.SURFACE });
          const tetto = shapePoly([[c.x - 3, y - c.muro], [c.x + c.w / 2, y - c.muro - c.tetto], [c.x + c.w + 3, y - c.muro]]); paintSurface(S, tetto, formPlane({ pitch: 45 }), { ramp: ROSSO, body: 3, pattern: patternOf('scales', { cell: [4, 3], seed: 2 }), occ: 255 }, { z: Z.SURFACE });
          if (c.campanile) { const t = shapeRect(c.x + c.w - 8, y - 44, 9, 44), p = shapePoly([[c.x + c.w - 9, y - 44], [c.x + c.w - 3.5, y - 54], [c.x + c.w + 2, y - 44]]);
            paintSurface(S, t, formBevel(t, { width: 2 }), { ramp: INTONACO, body: 4, occ: 255 }, { z: Z.SURFACE }); paintSurface(S, p, formPlane({ pitch: 45 }), { ramp: ROSSO, body: 3, occ: 255 }, { z: Z.SURFACE }); }
          S.brush({ z: Z.SURFACE - 0.004, occ: 255 }); S.rect(c.x + (c.w >> 1) - 3, y - 8, 6, 8, ROSSO[1]);
          S.brush({ z: Z.SURFACE - 0.004, occ: 255, emis: 105 }); for (const fx of [4, c.w - 9]) S.rect(c.x + fx, y - c.muro + 4, 4, 5, FINESTRA[1]);
          if (c.campanile) S.rect(c.x + c.w - 6, y - 40, 4, 6, FINESTRA[0]);
        }
      } },
      { name: 'ombra', paint(/** @type {any} */ { layers: L }) { bakeOcclusion(L.dietro, { from: L.surface, reach: 5, contact: 1, crevice: 0.6, levels: 2 }); } },
    ] });
  }
  const dentroCasa = (/** @type {number} */ x, /** @type {number} */ y) => CASE.some((/** @type {any} */ c) => x >= c.x - (c.ponte ? 0 : 3) && x < c.x + c.w + (c.ponte ? 0 : 3) && y < c.y && y >= c.y - c.alto);

  const aria = [0, 0];
  const S = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = dipingi(), r = app.renderer;
      r.preloadPalette(`colata_${LV.cielo}`); app.setLayers(baked);
      vento = createWind({ x: LV.pioggia ? 26 : 12, gust: LV.pioggia ? 22 : 10, seed: SEED });
      ps = createParticles({ capacity: 600, seed: SEED, types: { scintille: { row: SPARKS, colors: [LAVA[7], LAVA[5], LAVA[3]], collide: 'none' },
        lapilli: { row: { burst: 3, angle: -90, spread: 70, speed: [70, 150], life: [0.9, 1.7], gravity: 170, drag: 0.2, wind: 0.2, size: [2, 1], alpha: [1, 0.6] }, colors: [LAVA[6], LAVA[4], ROSSA[3]], emissive: 0.6 },
        polvere: { row: { burst: 5, angle: -90, spread: 150, speed: [12, 46], life: [0.2, 0.5], gravity: 120, drag: 3, wind: 1, size: [2, 1], alpha: [0.9, 0] }, colors: [BASALTO[5], TERRA[3]] } } });
      life = createLife({ wind: vento, particles: ps, events: app.events, emit: ps.types, view: [W, H], seed: SEED });
      m = life.add(createMatter({ x: 0, y: 0, w: W, h: H, layer: baked.buffers.surface, name: 'surface', renderer: r, colors: { ...COL, smoke: C.fumo.slice().reverse() }, seed: SEED,
        reactions: LV.pioggia ? REAZIONI_PIOGGIA : REAZIONI,
        materials: { ...prova(), ...(LV.pioggia ? { water: { ...MATTER_PRESETS.water, hot: null } } : {}), terra: { like: 'gravel', reacts: 'gravel', heat: 0.05, hot: [222, 'around'], colors: TERRA } },
        as: (/** @type {number} */ x, /** @type {number} */ y) => (dentroCasa(x, y) ? 'wood' : 'stone'),
        cut: { rim: 2, ramps: [BASALTO, TERRA, PRATO, ROSSO, INTONACO], behind: baked.buffers.dietro, shade: { reach: 5, contact: 1, crevice: 0.6, levels: 2 } },
        glow: { power: 11, radius: 22, max: 14 }, onBlast: (/** @type {number} */ x, /** @type {number} */ y) => { suona('explosion', { x, y }); g.scossa = 1; } }));
      // il mare davanti alla costa, il magma nel condotto
      for (const [a, b] of LV.mare) m.fill(a, MARE, b - a, H - MARE, 'water', 'empty');
      m.fill(CONDOTTO.x, CONDOTTO.y, 7, H - CONDOTTO.y, 'lava', 'empty');
      bocche = LV.bocche.map((/** @type {any} */ b) => { const f = m.source({ x: b.x, y: b.y, w: b.w, h: b.h, put: 'lava', rate: b.portata * app.param('forza', 1), vx: b.vx, vy: b.vy, spread: b.spread }); f.on = false; return f; });
      getto = m.source({ x: 0, y: 0, w: 3, h: 2, put: 'water', rate: 0.6, vx: 0, vy: 70, spread: 26 }); getto.on = false;
      if (LV.pioggia) { m.source({ x: 0, y: 1, w: W, h: 1, put: 'water', rate: LV.pioggia, vx: 0, vy: 0, spread: 0 });
        life.add(createMarks({ go: falling({ density: 1.5, speed: [300, 380], angle: 98, len: [6, 10], splash: true }), look: 'streak', colors: NEVISCHIO })); }
      m.drain({ x: 0, y: 0, w: 2, h: MARE - 4, only: ['water', 'lava', 'rossa', 'pasta'] });       // il retro del vulcano non e' un muro
      const inMare = new Int16Array(W).fill(-1); for (const [a, b] of LV.mare) for (let x = a; x < b; x++) inMare[x] = MARE;
      freddo = creaFreddo(m, { w: W, h: H, mare: (x) => (inMare[x] < 0 ? H : MARE), calda: LV.calda, coperta: (x, y) => y > suolo(x) + 3, seme: SEED, gelo: app.param('gelo', LV.gelo ?? 1), regole: JSON.parse(app.param('freddo', '') || '{}') });
      alberi = creaAlberi(ALBERI, { z: DIETRO - 0.012, tronco: TERRA, chioma: CHIOMA.slice(1), brace: [BASALTO[1], BASALTO[3], ROSSA[2], LAVA[4], LAVA[6]], frutti: LAVA[5] });
      // il pennacchio del cratere, il fumo dei camini, la fumarola dove si aprira' un'altra bocca
      const fumo = (/** @type {any} */ via) => life.add(createLobes({ moves: rise(via), colors: C.fumo, sun: { dir: C.dir }, z: DIETRO + 0.01 }));
      pennacchio = fumo({ from: [CX, LV.bocche[0].y + 14], to: [[CX + 4, 42], [CX + 22, 20], [CX + 62, -4]], speed: 15, size: [5, 8, 11], spread: 0.1 }); pennacchio.level = 0.35;
      fumi = LV.bocche.slice(1).map((/** @type {any} */ b) => fumo({ from: [b.x + 3, suolo(b.x + 3)], len: 44, size: [2, 3, 5], speed: 15 }));
      if (C.luci) for (const c of CASE) if (!c.ponte && !c.campanile) fumi.push(fumo({ from: [c.x + 7, c.y - c.muro - 5], len: 34, size: [1, 2, 3, 4], speed: 9 }));
      if (LV.cielo === 'tempesta') fulmine = life.add(createLightning({ env: ambiente(LV.cielo), plane: STRATI[0], from: [330, 600, 30], to: 250, every: [6, 12], distance: 700, colors: [0xf0ecff, 0xa0a8d0], flash: 0.6, audio: app.audio }));
      r.setEnvironment(fulmine ? fulmine.env : ambiente(LV.cielo));
      intatto = new Uint8Array(m.stateBytes); m.save(intatto); partita(); if (app.param('menu', !app.param('demo', '')) && !dati?.via) g.fase = 'menu';
    },
    /** @param {number} dt */
    update(dt) {
      g.tick++;
      if (app.param('demo', '') && app.input.script.timelineDone && !g.demo) { g.demo = true; app.input.script.timeline(MANO(String(app.param('demo', '')), LV, N)); }
      tempo(dt); mano(dt); bombe(dt); freddo.passo(); if (g.fase !== 'menu') alberi.passo(dt, scotta, (/** @type {any} */ a) => { if (g.tick % 5 === 0) { ps.burst(ps.types.scintille, a.x + ((g.tick * 7) % 17) - 8, a.y - a.r - 8, 2); m.fill(a.x + ((g.tick * 5) % 15) - 7, a.y - a.r - 10 + (g.tick % 9), 1, 1, 'fire', 'empty'); } });
      if (g.tick % 10 === 0) for (let i = 0; i < CASE.length; i++) {
        g.vita[i] = resta(CASE[i]) / g.pieno[i];
        if (!g.perse[i] && g.vita[i] < 0.6 && g.fase !== 'fine') { g.perse[i] = true; avvisa(`${CASE[i].nome} PERDUTA`); suona('hurt'); }
      }
      g.scossa *= 0.9; g.avvisoT -= dt;
      S.camera.x = Math.round(Math.sin(g.tick * 1.9) * g.scossa * 2.4); S.camera.y = Math.round(Math.cos(g.tick * 2.3) * g.scossa * 1.8);
      const attiva = bocche[0].on; pennacchio.level += ((attiva ? 1.35 : 0.35) - pennacchio.level) * 0.01;
      if (attiva && g.tick % 70 === 0) suona('explosion', { x: CX, y: 80, gain: 0.14, pitch: 0.45 });
      bocche.forEach((/** @type {any} */ b) => { if (b.on && g.tick % 7 === 0) ps.burst(ps.types.scintille, b.x + 4, b.y + 12, 2); if (b.on && (g.tick % 46 === 0 || g.tick % 73 === 0)) ps.burst(ps.types.lapilli, b.x + 4, b.y + 8, 3); });
      life.update(dt, S.camera); ps.update(dt, null, vento.sample);
    },
    /** @param {any} r */
    render(r) {
      life.draw(r.batch, 0, r.camera); life.draw(r.batch, 1); alberi.disegna(r, (/** @type {number} */ x, /** @type {number} */ y) => { vento.sample(x, y, aria); return Math.max(-2, Math.min(2, aria[0] / 14)); }, g.tick / 60); if (fulmine) life.areas(fulmine.env);
      for (const b of g.bombe) { const on = Math.floor(b.t * 8) % 2 === 0; r.batch.style({ z: Z.HERO, occ: 0 }); r.batch.rect(b.x - 4, b.y - 2, 8, 5, ROSSO[2]); r.batch.rect(b.x - 4, b.y, 8, 1, INTONACO[5]); if (on) { r.batch.style({ z: Z.HERO, emis: 120, occ: 0 }); r.batch.rect(b.x - 1, b.y - 4, 2, 2, LAVA[6]); r.addLight({ x: b.x, y: b.y - 3, color: hexToLinear(0xffb040), radius: 26, intensity: 0.6, kind: 'point' }); } }
      ps.drawInto(r.batch, r.fx); life.drawFx(r.fx); life.lights(r);
      CASE.forEach((c, i) => { if (!g.perse[i] && !c.ponte && C.luci) r.addLight({ x: c.x + c.w / 2, y: c.y - 6, color: hexToLinear(0xffb060), radius: 34, intensity: 0.32, soft: true, kind: 'point' }); });
      for (const b of bocche) if (b.on) r.addLight({ x: b.x + 4, y: b.y + 4, color: hexToLinear(0xff7020), radius: 120, intensity: 0.9, soft: true, important: true, kind: 'point' });
    },
    drawUi: disegnaUi,
    inspect: () => ({ livello: N + 1, fase: g.fase, attrezzo: ATTREZZI[g.attrezzo].id, t: +g.t.toFixed(1), salve: g.perse.filter((/** @type {boolean} */ p) => !p).length, vita: g.vita.map((/** @type {number} */ v) => +v.toFixed(2)).join('/'), alberi: alberi.vivi(), scavo: g.scavo, terra: g.terra, cariche: g.cariche, acqua: g.acqua, lava: freddo.conta.lava, rossa: freddo.conta.rossa, pasta: freddo.conta.pasta, nera: freddo.conta.nera, punti: g.punti, warnings: life.warnings }),
    boxes: () => CASE.map((/** @type {any} */ c) => ({ name: c.nome, x: c.x, y: c.y - c.alto, w: c.w, h: c.alto, kind: 'prop' })),
  };
  /** una partita nuova sulla montagna com'e' adesso */
  function partita() {
    g = { fase: 'attesa', t: app.param('svelto', false) ? 2 : REGOLE.attesa, attrezzo: 0, scavo: REGOLE.scavo, terra: REGOLE.terra, cariche: REGOLE.cariche, acqua: REGOLE.acqua,
        bombe: [], credito: 0, avviso: '', avvisoT: 0, scossa: 0, punti: 0, tick: 0, corsa: 0, scelto: N, pieno: CASE.map(resta), vita: CASE.map(() => 1), perse: CASE.map(() => false), mano: { x: 320, y: 120 } };
  }
  /** la montagna torna intera: lo stato salvato all'inizio, senza ridipingere nulla */
  function daCapo() { m.load(intatto); for (const b of bocche) b.on = false; getto.on = false; freddo.celle.fill(0); alberi.riparti(); ps.clear?.(); partita(); }
  const scotta = (/** @type {number} */ x, /** @type {number} */ y) => freddo.FUSA[freddo.celle[y * W + x] & 31] === 1 || m.at(x, y) === MATTER.FIRE;
  const salvate = () => g.perse.filter((/** @type {boolean} */ p) => !p).length, aperto = (/** @type {number} */ i) => i === 0 || (memoria.salve[i - 1] ?? 0) > 0 || app.param('tutti', false);
  const vai = (/** @type {number} */ i) => { suona('blip'); app.switchTo('gioco', { livello: i, via: true }); };
  const avvisa = (/** @type {string} */ t) => { g.avviso = t; g.avvisoT = 2.2; };

  /** i bottoni in fondo al pannello finale e le schede del menu: [x, y, w, h, scritta, cosa fa] */
  const BOTTONI = [[118, 146, 90, 16, 'R  RIPROVA', () => daCapo()], [217, 146, 90, 16, 'INVIO  AVANTI', () => { if (N + 1 < LIVELLI.length && aperto(N + 1)) vai(N + 1); }], [316, 146, 90, 16, 'M  MENU', () => { g.fase = 'menu'; }]];
  const scheda = (/** @type {number} */ i) => [16 + i * 123, 226, 116, 78];
  const dentro = (/** @type {any} */ P, /** @type {any} */ b) => P.x >= b[0] && P.x < b[0] + b[2] && P.y >= b[1] && P.y < b[1] + b[3];
  function menu() {
    const P = app.input.pointer, I = app.input;
    if (I.pressed('destra')) { g.scelto = (g.scelto + 1) % LIVELLI.length; suona('blip'); } if (I.pressed('sinistra')) { g.scelto = (g.scelto + LIVELLI.length - 1) % LIVELLI.length; suona('blip'); }
    LIVELLI.forEach((_, i) => { if (I.pressed(`t${i + 1}`)) { g.scelto = i; if (aperto(i)) vai(i); } if (dentro(P, scheda(i))) { if (P.x !== g.mano.x || P.y !== g.mano.y) g.scelto = i; if (P.pressed) { if (aperto(i)) vai(i); else suona('hurt'); } } });
    if (P.x >= 0) g.mano = { x: Math.round(P.x), y: Math.round(P.y) };
    if (I.pressed('avvia')) { if (aperto(g.scelto)) vai(g.scelto); else suona('hurt'); }
  }
  function tempo(/** @type {number} */ dt) {
    const P = app.input.pointer;
    if (g.fase === 'menu') return menu();
    // le scritte in basso a destra e il tempo si possono anche toccare
    const tocco = P.pressed && g.fase !== 'fine' ? (P.y >= CASELLA.y - 2 && P.x >= W - 146 ? ['riparti', 'menu', 'pieno'][Math.min(2, Math.floor((P.x - W + 146) / 48))] : g.fase === 'attesa' && P.y < 46 && Math.abs(P.x - W / 2) < 40 ? 'avvia' : '') : '';
    if (app.input.pressed('menu') || tocco === 'menu') { daCapo(); g.fase = 'menu'; return; }
    if (tocco === 'pieno') { if (document.fullscreenElement) document.exitFullscreen(); else pieno(); }
    if (g.fase === 'fine') { g.t -= dt; if (P.x >= 0) g.mano = { x: Math.round(P.x), y: Math.round(P.y) }; if (app.input.pressed('riparti')) return daCapo(); if (app.input.pressed('avvia')) return BOTTONI[1][5](); if (P.pressed && g.t < -0.6) for (const b of BOTTONI) if (dentro(P, b)) return b[5](); return; }
    if (app.input.pressed('riparti') || tocco === 'riparti') { daCapo(); return; }
    if (g.fase === 'attesa' && (app.input.pressed('avvia') || tocco === 'avvia')) { g.t = 0; g.suBarra = true; }
    g.t -= dt;
    if (g.fase === 'eruzione') { g.corsa += dt; LV.bocche.forEach((/** @type {any} */ b, /** @type {number} */ i) => { if (!i || bocche[i].on || g.t <= 0) return; if (g.corsa > b.da - 4 && !g.allarme) { g.allarme = true; avvisa('IL FIANCO TREMA!'); g.scossa = 0.8; suona('thunder', { gain: 0.5 }); } if (g.corsa >= b.da) { bocche[i].on = true; g.scossa = 1.4; m.blast(b.x + 3, b.y + 14, 6, null); suona('explosion', { x: b.x, y: b.y }); avvisa('SI APRE UNA SECONDA BOCCA!'); } }); }
    if (g.t > 0) return;
    if (g.fase === 'attesa') { g.fase = 'eruzione'; g.t = REGOLE.eruzione; g.corsa = 0; bocche[0].on = true; g.scossa = 1.4; m.blast(CX, 88, 7, null); suona('explosion', { x: CX, y: 80 }); avvisa("L'ETNA ERUTTA!"); }
    else if (g.fase === 'eruzione') { g.fase = 'quiete'; g.t = REGOLE.quiete; for (const b of bocche) b.on = false; avvisa('LA BOCCA SI SPEGNE. RESISTI!'); }
    else {
      g.fase = 'fine'; g.t = 0; const salve = salvate();
      g.punti = Math.round(3000 * salve / CASE.length) + (g.vivi = alberi.vivi()) * 100 + (salve ? Math.round(g.scavo / 5 + g.acqua / 5 + g.cariche * 100) : 0);
      g.nuovo = g.punti > (memoria.punti[N] ?? 0); if (g.nuovo) memoria.punti[N] = g.punti; memoria.salve[N] = Math.max(memoria.salve[N] ?? 0, salve); scrivi(memoria);
      suona(salve ? 'pickup' : 'hurt');
    }
  }

  const PIENE = new Set([MATTER.STONE, MATTER.WALL, MATTER.GRAVEL]); let nera = false;
  /** c'e' aria (o lava, o acqua) accanto? Si scava solo da una parete, mai dal nulla */
  const parete = (/** @type {number} */ x, /** @type {number} */ y) => { for (let a = 0; a < 12; a++) for (const d of [3, 7]) if (!PIENE.has(m.at(Math.round(x + Math.cos(a * 0.524) * d), Math.round(y + Math.sin(a * 0.524) * d)))) return true; return false; };

  function mano(/** @type {number} */ dt) {
    const P = app.input.pointer; getto.on = false; if (g.fase === 'fine' || g.fase === 'menu') return;
    if (!nera) { nera = true; PIENE.add(m.id('nera')); PIENE.add(m.id('terra')); }
    ATTREZZI.forEach((_, i) => { if (app.input.pressed(`t${i + 1}`)) { g.attrezzo = i; suona('blip'); } });
    if (P.wheel) g.attrezzo = (g.attrezzo + (P.wheel > 0 ? 1 : 3)) % 4;
    if (P.x < 0) return;
    const x = Math.round(P.x), y = Math.round(P.y), da = g.mano; g.mano = { x, y };
    if (P.pressed && y >= CASELLA.y - 2) { const i = Math.floor((x - CASELLA.x) / CASELLA.passo); if (i >= 0 && i < 4) { g.attrezzo = i; suona('blip'); } g.suBarra = true; }
    if (P.released) g.suBarra = false;
    if (!P.down || g.suBarra) { g.credito = 0; return; }
    const quale = ATTREZZI[g.attrezzo].id;
    if (quale === 'carica') {
      if (!P.pressed) return;
      if (!g.cariche) return avvisa('CARICHE FINITE');
      g.cariche--; g.bombe.push({ x, y, t: 2 }); suona('land', { x, y }); return;
    }
    g.credito = Math.min(60, g.credito + (quale === 'scava' ? 2.4 : 5));
    if (quale === 'scava') {
      if (!g.scavo) return P.pressed ? avvisa('BRACCIA ESAUSTE') : undefined;
      if (g.credito < 10) return;
      if (dentroCasa(x, y)) return avvisa('NON SOTTO LE CASE!');
      if (!parete(x, y)) return avvisa('SCAVA PARTENDO DA UNA PARETE');
      const n = m.dig(x, y, 5, 'stone') + m.dig(x, y, 5, 'gravel') + m.dig(x, y, 5, 'terra') + m.dig(x, y, 5, 'nera');
      if (n) { g.credito -= Math.min(g.credito, n); g.scavo = Math.max(0, g.scavo - n); g.terra += Math.round(n * 0.6); ps.burst(ps.types.polvere, x, y, 3); if (g.tick % 8 === 0) suona('hit', { x, y, gain: 0.3, pitch: 0.7 }); }
    } else if (quale === 'argine') {
      if (!g.terra) return P.pressed ? avvisa('NON HAI TERRA: SCAVA') : undefined;
      if (g.credito < 8) return;
      const n = m.paint(x, y, 3, 'terra', 'empty', 0.8); g.credito = 0; g.terra = Math.max(0, g.terra - n); if (n && g.tick % 12 === 0) suona('land', { x, y, gain: 0.25 });
    } else {
      if (!g.acqua) return P.pressed ? avvisa(REGOLE.acqua ? 'CISTERNA VUOTA' : 'NIENTE CISTERNA: CI PENSA LA PIOGGIA') : undefined;
      getto.x = x - 1; getto.y = y; getto.on = true; g.acqua = Math.max(0, g.acqua - 3.6); if (g.tick % 14 === 0) suona('splash', { x, y, gain: 0.2 });
    }
    void da; void dt;
  }
  function bombe(/** @type {number} */ dt) { for (const b of g.bombe) { b.t -= dt; if (b.t <= 0) { m.blast(b.x, b.y, 30); b.via = true; } } g.bombe = g.bombe.filter((/** @type {any} */ b) => !b.via); }

  /** @param {any} ui */
  function disegnaUi(ui) {
    const t = (/** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {any} */ o = {}) => testo(ui, s, x, y, { font: FONT_UI, color: UI.carta, shadow: UI.buio, ...o });
    if (g.fase === 'menu') return disegnaMenu(ui, t);
    if (g.fase === 'fine') return finale(ui, t);
    // sopra: la fase e il tempo, al centro; le case, a destra
    const voce = { attesa: 'ERUZIONE FRA', eruzione: 'COLATA', quiete: 'SI RAFFREDDA' }[/** @type {'attesa'} */ (g.fase)];
    t(voce, W / 2, 8, { align: 'center', color: UI.spento }); t(String(Math.ceil(g.t)), W / 2, 18, { align: 'center', font: scaleFont(FONT_BOLD, 2), color: g.fase === 'eruzione' ? UI.oro : UI.carta });
    if (g.fase === 'attesa') { t('INVIO: SUBITO', W / 2, 38, { align: 'center', font: FONT_TINY, color: UI.spento }); const a = LV.consiglio; ui.rect(8, 8, 214, 38, UI.riga); ui.rect(9, 9, 212, 36, UI.fondo); t(`${N + 1}. ${LV.nome}`, 15, 13, { color: UI.oro }); t(a[0], 15, 26, { font: FONT_TINY }); t(a[1], 15, 34, { font: FONT_TINY }); }
    CASE.forEach((c, i) => { const y = 8 + i * 11, v = Math.max(0, (g.vita[i] - 0.6) / 0.4), colore = g.perse[i] ? UI.rosso : v < 0.7 ? UI.oro : UI.verde;
      t(c.nome, W - 52, y, { align: 'right', font: FONT_TINY, color: g.perse[i] ? UI.rosso : UI.carta }); ui.rect(W - 48, y, 40, 5, UI.buio); if (!g.perse[i]) ui.rect(W - 47, y + 1, Math.max(1, Math.round(38 * v)), 3, colore); });
    // sotto: gli attrezzi
    const quanti = [g.scavo / REGOLE.scavo, Math.min(1, g.terra / 900), g.cariche / REGOLE.cariche, g.acqua / (REGOLE.acqua || 1)], tinte = [UI.carta, 0xb48248, UI.rosso, UI.acqua];
    ATTREZZI.forEach((a, i) => { const x = CASELLA.x + i * CASELLA.passo, su = g.attrezzo === i;
      ui.rect(x, CASELLA.y, CASELLA.w, CASELLA.h, su ? UI.oro : UI.riga); ui.rect(x + 1, CASELLA.y + 1, CASELLA.w - 2, CASELLA.h - 2, UI.fondo);
      t(a.tasto, x + 5, CASELLA.y + 4, { color: su ? UI.oro : UI.spento }); t(a.nome, x + 15, CASELLA.y + 4, { color: su ? UI.carta : UI.spento });
      ui.rect(x + 5, CASELLA.y + 14, 64, 2, UI.buio); ui.rect(x + 5, CASELLA.y + 14, Math.round(64 * quanti[i]), 2, tinte[i]); });
    t(ATTREZZI[g.attrezzo].aiuto, CASELLA.x + 4 * CASELLA.passo + 4, CASELLA.y + 7, { font: FONT_TINY, color: UI.carta });
    t(app.param('pieno', false) ? 'R: DA CAPO   M: MENU   ESC: ESCI' : 'R: DA CAPO   M: MENU   F: SCHERMO', W - 8, CASELLA.y + 7, { font: FONT_TINY, color: UI.spento, align: 'right' });
    if (g.avvisoT > 0) t(g.avviso, W / 2, 56, { align: 'center', font: FONT_BOLD, color: UI.oro });
    // il mirino
    const { x, y } = g.mano, c = tinte[g.attrezzo], q = [5, 3, 15, 3][g.attrezzo];
    if (y < CASELLA.y - 2) { for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ui.rect(x + sx * q - (sx > 0 ? 2 : 0), y + sy * q, 3, 1, c); ui.rect(x + sx * q, y + sy * q - (sy > 0 ? 2 : 0), 1, 3, c); } ui.rect(x, y, 1, 1, c); }
  }
  const puntatore = (/** @type {any} */ ui) => { const { x, y } = g.mano; for (let q = 0; q < 10; q++) ui.rect(x - 1, y - 1 + q, Math.min(q + 2, 9) - (q > 7 ? 5 : 0), 1, UI.buio); for (let q = 0; q < 8; q++) ui.rect(x, y + q, q > 5 ? 2 : q + 1, 1, UI.oro); };
  const casette = (/** @type {any} */ ui, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ n, /** @type {number} */ tot) => { for (let i = 0; i < tot; i++) { const c = i < n ? UI.oro : UI.riga, X = x + i * 13; ui.rect(X + 4, y, 2, 1, c); ui.rect(X + 2, y + 1, 6, 1, c); ui.rect(X, y + 2, 10, 2, c); ui.rect(X + 1, y + 4, 8, 5, c); ui.rect(X + 4, y + 6, 2, 3, UI.fondo); } };
  function disegnaMenu(/** @type {any} */ ui, /** @type {any} */ t) {
    ui.rect(178, 122, 284, 74, UI.riga); ui.rect(179, 123, 282, 72, UI.fondo);
    t('LA COLATA', W / 2, 134, { align: 'center', font: TITOLO, color: UI.oro }); t('DEVIA LA LAVA PRIMA CHE ARRIVI AL PAESE', W / 2, 170, { align: 'center' }); t('SCEGLI CON IL MOUSE, LE FRECCE O I NUMERI', W / 2, 183, { align: 'center', font: FONT_TINY, color: UI.spento });
    LIVELLI.forEach((L, i) => { const [x, y, w, h] = scheda(i), su = g.scelto === i, ok = aperto(i);
      ui.rect(x, y, w, h, su ? UI.oro : UI.riga); ui.rect(x + 1, y + 1, w - 2, h - 2, UI.fondo); const cielo = CIELI[L.cielo].rampa;
      for (let q = 0; q < 6; q++) ui.rect(x + 3, y + 3 + q * 5, w - 6, 5, ok ? cielo[q * 2 + 1] : UI.buio);
      for (let q = 0; q < w - 6; q++) { const alto = Math.max(1, Math.round((340 - L.suolo(Math.round(q * W / (w - 6)))) / 11)); ui.rect(x + 3 + q, y + 33 - alto, 1, alto, ok ? BASALTO[3] : UI.fondo); }
      t(String(i + 1), x + 7, y + 6, { font: FONT_BOLD, color: ok ? UI.carta : UI.spento }); t(L.nome, x + w / 2, y + 39, { align: 'center', font: FONT_TINY, color: ok ? (su ? UI.oro : UI.carta) : UI.spento });
      if (ok) { casette(ui, x + 7, y + 50, memoria.salve[i] ?? 0, L.case.length); t(`PUNTI ${memoria.punti[i] ?? 0}`, x + 7, y + 66, { font: FONT_TINY, color: UI.spento }); } else { t('SALVA UN EDIFICIO', x + w / 2, y + 51, { align: 'center', font: FONT_TINY, color: UI.spento }); t(`NEL LIVELLO ${i}`, x + w / 2, y + 60, { align: 'center', font: FONT_TINY, color: UI.spento }); } });
    t('REALIZZATO DAL PROF. ROSSANO BELLA', W / 2, 316, { align: 'center', font: FONT_TINY, color: UI.spento });
    puntatore(ui);
  }
  function finale(/** @type {any} */ ui, /** @type {any} */ t) {
    const salve = salvate(), tot = CASE.length, X = 262; ui.rect(X - 150, 28, 300, 142, UI.riga); ui.rect(X - 149, 29, 298, 140, UI.fondo);
    t(salve === tot ? 'PAESE SALVO!' : salve === 0 ? 'PAESE PERDUTO' : salve * 2 > tot ? 'QUASI TUTTI SALVI' : 'QUALCOSA RESTA', X, 40, { align: 'center', font: scaleFont(FONT_BOLD, 2), color: salve === tot ? UI.oro : salve ? UI.carta : UI.rosso });
    t(`EDIFICI SALVI  ${salve} SU ${tot}`, X, 72, { align: 'center' }); t(`ALBERI VIVI  ${g.vivi} SU ${ALBERI.length}`, X, 85, { align: 'center' });
    t(`PUNTI ${g.punti}`, X, 103, { align: 'center', font: FONT_BOLD, color: UI.oro }); t(g.nuovo ? 'NUOVO RECORD' : `RECORD ${memoria.punti[N] ?? 0}`, X, 118, { align: 'center', color: UI.spento });
    BOTTONI.forEach((b, i) => { const [x, y, w, h, scritta] = b, ok = i !== 1 || (N + 1 < LIVELLI.length && aperto(N + 1)), su = ok && dentro(g.mano, b); ui.rect(x, y, w, h, su ? UI.oro : UI.riga); ui.rect(x + 1, y + 1, w - 2, h - 2, UI.buio); t(scritta, x + w / 2, y + 4, { align: 'center', color: ok ? (su ? UI.oro : UI.carta) : UI.riga }); });
    puntatore(ui);
  }
  return S;
};

/** record e case salvate per livello, nel browser */
function leggi() { try { const q = JSON.parse(globalThis.localStorage?.getItem('colata.v2') || '{}'); return { punti: q.punti ?? [], salve: q.salve ?? [] }; } catch { return { punti: [], salve: [] }; } }
function scrivi(/** @type {any} */ q) { try { globalThis.localStorage?.setItem('colata.v2', JSON.stringify(q)); } catch { /* niente memoria */ } }

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: SEED,
  rendererOptions: { depth: stack.depth, rimPlaneOnly: true }, scenes: { gioco: scena }, initial: 'gioco', audio: { manifest: {} },
  input: { actions: ['t1', 't2', 't3', 't4', 't5', 'riparti', 'avvia', 'menu', 'destra', 'sinistra'], keys: { Digit1: ['t1'], Digit2: ['t2'], Digit3: ['t3'], Digit4: ['t4'], Digit5: ['t5'], Numpad5: ['t5'], KeyM: ['menu'], ArrowRight: ['destra'], ArrowLeft: ['sinistra'], Numpad1: ['t1'], Numpad2: ['t2'], Numpad3: ['t3'], Numpad4: ['t4'], KeyR: ['riparti'], Enter: ['avvia'], NumpadEnter: ['avvia'] } } });
app.start();

// schermo intero: F lo accende e lo spegne; con ?pieno=1 (GIOCA.bat) scatta da solo al primo clic o tasto, se la finestra non lo e' gia'
const pieno = () => { document.documentElement.requestFullscreen?.().catch(() => {}); };
if (globalThis.addEventListener && !(/** @type {any} */ (globalThis).__PX_NODE_RUN__)) {
  addEventListener('keydown', (e) => { if (e.code === 'KeyF' && !e.repeat) { if (document.fullscreenElement) document.exitFullscreen(); else pieno(); } });
  if (app.param('pieno', false)) {
    addEventListener('keydown', (e) => { if ((e.code === 'Escape' || e.key === 'Escape') && !document.fullscreenElement) close(); });      // in modalita' chiosco non c'e' la X
    const primo = (/** @type {Event} */ e) => { removeEventListener('pointerup', primo); removeEventListener('keydown', primo); if (/** @type {any} */ (e).code !== 'KeyF' && innerHeight < screen.height) pieno(); };
    addEventListener('pointerup', primo); addEventListener('keydown', primo);
  }
}
void STEP; void mixRamps;
