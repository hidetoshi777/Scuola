// @ts-check
// Palette, frame scale, layer stacks (with dedicated z:1.0 sky layer), lighting environments, shared styles & pixel glyphs.
// Phase 3 Wave 1: A2 Heroine ivory+cyan ramps, <=240/256 budget guard, balanced lighting, penumbra mobile gate, sun.cookie.

import {
  setFrame, layerStack, Z, withUrlEnv, mergeEnv, keyLight,
  rampFrom, hexToLinear, mixRamps, makeStyle,
} from '../engine/pixelcore.js';
import { HERO_IVORY, SCARF_CYAN, createBiomePalette, consolidateNearTwins } from '../kit/palettes.js';
import { LIGHT_INVARIANTS } from '../kit/lighting_presets.js';

export const FRAME = { width: 480, height: 270, // px:size
};
export const S = setFrame(FRAME.width, FRAME.height);
export const px = S.px;

export const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

// Re-export A2 heroine ramps so src/entities/hero.js consumes one canonical source of truth
export { HERO_IVORY, SCARF_CYAN };

// ---- 1. Palette: pietra fredda, ruggine dei container, sodio dei lampioni, ciano del blaster, rosso dei nemici,
//    magenta e giallo delle insegne, mattone dei palazzi, legno di zattere e cisterne, verde delle luci di
//    navigazione, giacca avorio A2 + sciarpa ciano dell'eroina.
export const STONE = rampFrom([0x07080d, 0x1d2230, 0x40495c, 0x7d889c, 0xc7d0dc], 18);
export const RUST = rampFrom([0x1a0c0a, 0x4a2018, 0x8a3c22, 0xc0683a, 0xe8a070], 9);
export const TEAL = rampFrom([0x081a1c, 0x14403f, 0x2a7470, 0x5ab0a4, 0xa8e0d0], 8);
export const WARM = rampFrom([0x8a5530, 0xe0a060, 0xffd9a6, 0xfff6e8], 5);
export const SKIN = rampFrom([0x4a2a1e, 0x9a5c40, 0xd8a07c, 0xf4d2b4], 6);
export const CYAN = rampFrom([0x0a3a48, 0x20a0c0, 0x80f0ff, 0xe8ffff], 5);
export const RED = rampFrom([0x3a0808, 0xa01818, 0xff4830, 0xffc0a0], 5);
export const MAG = rampFrom([0x3a0828, 0xa01870, 0xff4ab8, 0xffd0ee], 5);
export const YEL = rampFrom([0x3a2a04, 0xb08010, 0xffd040, 0xfff2b8], 5);
export const OLIVE = rampFrom([0x101408, 0x2e3a1c, 0x56683a, 0x92a468], 6);   // le divise dei soldati
export const WOOD = rampFrom([0x140c08, 0x3a2414, 0x6a4626, 0x9c7046, 0xcca478], 7);
export const BRICK = rampFrom([0x0e0709, 0x2e1618, 0x5a2c2a, 0x8a4c40, 0xb88070], 9);
export const GREEN = rampFrom([0x063a1c, 0x18a050, 0x60ff98, 0xd0ffe0], 5);
export const SKY_CITY = rampFrom([0x0c0818, 0x1a102a, 0x2a183e, 0x3b2252, 0x4f2c64], 8);
export const SKY_NIGHT = rampFrom([0x0f121b, 0x151925, 0x1c2030, 0x252838, 0x31303f, 0x403844, 0x504048], 12);
export const SKY_STORM = rampFrom([0x0b0d13, 0x10131c, 0x161a27, 0x1d2233, 0x262c40], 8);

export const FLARE_L = hexToLinear(0xff3a50), SEARCH_L = hexToLinear(0xd8f0ff), HEAD_L = hexToLinear(0xffe8c4);
export const SODIUM = hexToLinear(0xffa24a), BLUE_L = hexToLinear(0x60e8ff), RED_L = hexToLinear(0xff4a30), BOOM_L = hexToLinear(0xffb060);
export const PFX_BLASTER = ['#0a1a2a', '#103a5a', '#1a6a9a', '#2a9ad0', '#45c0f0', '#86e0ff', '#c8f4ff', '#e8fcff', '#ffffff'];
export const PFX_WATER = ['#070d18', '#0d1c33', '#163152', '#24507a', '#3c78a3', '#6fa7c8', '#b5d8e8', '#ffffff'];
export const PFX_HEART = ['#1a0508', '#4a0b12', '#8c1420', '#d42a2e', '#ff5a4a', '#ff9a86', '#ffd8cc', '#ffffff'];
export const PFX_GOLD = ['#1a1005', '#3d260a', '#704a12', '#b07a1c', '#f0b030', '#ffd870', '#fff2c0', '#ffffff'];
export const MAG_L = hexToLinear(0xff4ab8), YEL_L = hexToLinear(0xffd040), CYAN_L = hexToLinear(0x40e0ff), GREEN_L = hexToLinear(0x40ff90);

const MIX = (/** @type {number[]} */ ramp, /** @type {number[]} */ col, /** @type {number[]} */ ks, /** @type {number} */ steps) =>
  mixRamps([ramp], ks.map((k) => col.map((c) => c * k)), { fill: [0.1, 0.11, 0.15], steps });

export const PALETTE_PORTO = createBiomePalette({
  id: 'porto',
  ramps: [
    STONE, RUST, TEAL, WARM, SKIN, CYAN, RED, MAG, YEL, OLIVE, WOOD, BRICK, GREEN,
    HERO_IVORY, SCARF_CYAN,
    SKY_CITY, SKY_NIGHT, SKY_STORM,
    ...MIX(STONE.slice(1, 14), SODIUM, [0.35, 0.8, 1.4], 7),
    ...MIX(RUST.slice(2, 8), SODIUM, [0.6, 1.3], 5),
    ...MIX(STONE.slice(3, 12), MAG_L, [0.7], 5),
    ...MIX(STONE.slice(3, 12), CYAN_L, [0.7], 5),
    ...MIX(BRICK.slice(2, 8), SODIUM, [0.6, 1.3], 5),
    ...MIX(BRICK.slice(2, 8), MAG_L, [0.7], 4),
    ...MIX(SKIN.slice(1, 5), CYAN_L, [0.45], 3),      // evita il volto ciano radioattivo sotto i neon sui Tetti
    ...MIX(STONE.slice(0, 6), RED_L, [0.35, 0.9], 5),
    ...MIX(STONE.slice(0, 6), YEL_L, [0.35, 0.9], 4),
    ...MIX(STONE.slice(0, 6), HEAD_L, [0.35, 0.9], 4),
    ...MIX(STONE.slice(0, 6), CYAN_L, [0.5, 1.2], 4),
  ],
  warn: 240,
  max: 256,
});

export const LIME = rampFrom([0x1e1a20, 0x5a4a48, 0x9a8470, 0xd8c098, 0xfff0d0], 12);
export const SEA = rampFrom([0x0a1a30, 0x163e62, 0x2a6e94, 0x62a8c0, 0xc0e6ea], 10);
export const OCHRE = rampFrom([0x2e1a14, 0x7a4a24, 0xc88a40, 0xf0c070, 0xfff0c0], 8);
export const ROSE = rampFrom([0x2e1622, 0x7a3a4a, 0xc87a7a, 0xf0b0a0, 0xffe0d0], 8);
export const SKY_DAY = rampFrom([0x3a3a6a, 0x6a5a88, 0xc08aa0, 0xf0a888, 0xffd8a8], 14);
export const ROSSO_LIG = rampFrom([0x2a0e0c, 0x6a2418, 0xa84430, 0xd8785a, 0xf6b49a], 8);
export const ARANCIO_LIG = rampFrom([0x2e160a, 0x7a3c14, 0xc87028, 0xf0a250, 0xffd8a0], 8);
export const SALVIA = rampFrom([0x16201a, 0x3e5a44, 0x7a9a78, 0xb4ccaa, 0xe8f0d8], 8);
export const ARDESIA = rampFrom([0x0c0e14, 0x262a36, 0x4a5262, 0x7a8494, 0xb4bcc8], 9);
export const VERDE_P = rampFrom([0x0c1a10, 0x1e4428, 0x3a7046, 0x6ea070], 6);
export const SUN_L = hexToLinear(0xffb070), SHADE_L = hexToLinear(0x6a5a9a);

// Pescatori palette: include HERO_IVORY + SCARF_CYAN, consolidate overlapping TEAL/CYAN & near-twin mix tones so budget stays <= 240/256!
const PESCATORI_TEAL_COMPACT = [TEAL[0], TEAL[2], TEAL[4], TEAL[6]]; // SEA + CYAN cover intermediate aquatic tones
const PESCATORI_MIX_RAW = [
  ...MIX(ROSSO_LIG.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(ARANCIO_LIG.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(SALVIA.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(ARDESIA.slice(1, 9), SUN_L, [0.6], 4),
  ...MIX(ARDESIA.slice(0, 7), SHADE_L, [0.6], 4),
  ...MIX(LIME.slice(1, 12), SUN_L, [0.7, 1.3], 6),
  ...MIX(OCHRE.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(ROSE.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(SEA.slice(1, 10), SUN_L, [0.6], 5),
  ...MIX(STONE.slice(2, 14), SUN_L, [0.7], 5),
  ...MIX(LIME.slice(0, 8), SHADE_L, [0.6], 4),
].flat();

export const PALETTE_PESCATORI = createBiomePalette({
  id: 'pescatori',
  ramps: [
    STONE, RUST, PESCATORI_TEAL_COMPACT, WARM, SKIN, CYAN, RED, YEL, OLIVE, WOOD, GREEN,
    HERO_IVORY, SCARF_CYAN,
    LIME, SEA, OCHRE, ROSE, SKY_DAY, ROSSO_LIG, ARANCIO_LIG, SALVIA, ARDESIA, VERDE_P,
  ],
  colors: consolidateNearTwins(PESCATORI_MIX_RAW, 0.015),
  warn: 240,
  max: 256,
});

/** px fra il piano della banchina e l'acqua della darsena */
export const WATER_D = 26;

export const SIGN = (/** @type {string} */ text, /** @type {number[]} */ ramp, /** @type {number[]} */ light) => ({ text, ramp, light });

// Un carattere a 5 righe per le insegne ('#' = tubo acceso); quasi tutte larghe 3, M 5, N 4.
export const FONT3 = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###',
  G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..',
  R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', Z: '###|..#|.#.|#..|###',
  7: '###|..#|.#.|.#.|.#.', ' ': '..|..|..|..|..',
};
export const glyph = (/** @type {string} */ ch) => (FONT3[/** @type {keyof typeof FONT3} */ (ch)] || FONT3[' ']).split('|');
export const textW = (/** @type {string} */ t) => [...t].reduce((w, ch) => w + glyph(ch)[0].length * 2 + 2, -2);

// Dedicated z:1.0 sky layer + z:0.20 fore layer (so multi-tone unlit/lit ink framing sits cleanly above flat frameZ)
export const STACK = layerStack({
  planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }],
  near: [{ name: 'fore', z: 0.2, parallax: 1.1 }],
  sky: { parallax: 0.05 },
  haze: { color: [0.05, 0.06, 0.1], near: [0.03, 0.035, 0.06], to: 0.55 },
});

export const STACK_DAY = layerStack({
  planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }],
  near: [{ name: 'fore', z: 0.2, parallax: 1.1 }],
  sky: { parallax: 0.05 },
  haze: { preset: 'day', color: 0xd8a8b4, floor: { near: 0.34, far: 0.5 }, limit: false },
  quiet: true,
});

/** la pila di piani del livello @param {string} id */
export const stackOf = (id) => (id === 'pescatori' ? STACK_DAY : STACK);

/** @param {string} id */
export function makeEnv(id) {
  const penumbra = isMobile ? LIGHT_INVARIANTS.PENUMBRA_MOBILE : LIGHT_INVARIANTS.PENUMBRA_DESKTOP;
  if (id === 'pescatori') {
    const env = withUrlEnv(STACK_DAY.apply({   // golden hour: sole basso a destra, ombra viola, nuvole scorrevoli
      palette: 'pescatori',
      sky: { top: hexToLinear(0x4a4a86), bottom: hexToLinear(0xf0a880) },
      ambient: { near: [0.19, 0.16, 0.24], far: [0.32, 0.25, 0.29], form: 0.45 },
      sun: {
        dir: [-0.82, 0.57], color: [1, 0.72, 0.44], intensity: 1.38, wrap: 0.65,
        cast: { floor: 0.44, floorFar: 0.56 },
        cookie: { kind: 'cloud', scale: 220, contrast: 0.28, speed: 6, wind: [1, 0.25], softness: 0.45, far: 0.45, farAspect: 2.5 },
      },
      gi: { sky: [0.14, 0.11, 0.13], skyBelow: 0.12, emissiveGain: 1.1 },
      rim: { plane: true, gain: 1.55 },
      areas: [],
      bloom: { threshold: 0.92, intensity: 1.25, radius: S.len(10), halo: 0.015 },
      lights: { wobble: 0.2, dither: 0.02, penumbra, budget: 10, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.03, ditherFar: 0 },
      litClamp: 1, emissiveGain: 0.5,
    }));
    /** @type {any} */ (env).day = true;
    return env;
  }
  const city = id === 'tetti', dark = id === 'centrale';
  const env = withUrlEnv(STACK.apply(mergeEnv({
    palette: 'porto',
    sky: city ? { top: [0.006, 0.004, 0.016], bottom: [0.07, 0.03, 0.075] }
      : dark ? { top: [0.004, 0.005, 0.01], bottom: [0.022, 0.024, 0.042] }
      : { top: [0.004, 0.005, 0.014], bottom: [0.03, 0.03, 0.06] },
    // Centrale: ambient.near 0.032 -> 0.044 per leggibilità in blackout (contrast >= 0.11) senza perdere l'atmosfera stealth
    ambient: dark
      ? { near: [0.05, 0.054, 0.076], far: [0.078, 0.082, 0.116], form: 0.52 }
      : { near: [0.06, 0.065, 0.09], far: city ? [0.15, 0.11, 0.19] : [0.12, 0.13, 0.19], form: 0.45 },
    sun: { color: [0.48, 0.58, 0.88], intensity: dark ? 0.24 : 0.52, wrap: 0.65, cast: { floor: 0.28, floorFar: 0.48 } },
    gi: { sky: [0.03, 0.035, 0.06], skyBelow: 0.15, emissiveGain: 2.1 },
    rim: { plane: true, width: 1, color: [0.48, 0.58, 0.92], gain: 0.95 },
    areas: [],
    bloom: { threshold: 0.78, intensity: 1.65, radius: S.len(8), halo: 0.02, sky: 0, quant: 0.05, glow: { gain: 1.3, radius: S.len(7), window: S.len(9) } },
    lights: { wobble: 0.3, dither: 0.02, penumbra, budget: dark ? 16 : 12, spark: { levels: 0, wobble: 0.35 } },
    grade: { dither: 0.035, ditherFar: 0 },
    frame: [0.01, 0.012, 0.02], toe: [0.012, 0.014, 0.022, 5], actorLight: [0.18, 0.19, 0.23],
    litClamp: 0.78, emissiveGain: 0.6,
    ...(city ? {} : { fog: { heightFalloff: 2.2, mist: 0.035, mistScale: 120 } }),
  }, keyLight({ azimuth: city ? 60 : dark ? 100 : 120, elevation: 45 }))));
  /** @type {any} */ (env).day = false;
  return env;
}

export const ST_BOLT = makeStyle({ z: Z.FRONT, occ: 0, emis: 170, emisGI: 0, outline: null, shade: 'flat' });
export const ST_ENEMY = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'round' });
export const ST_ENEMY_B = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
export const ST_ENEMY_F = makeStyle({ z: Z.ACTOR - 0.004, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
export const ST_EYE = makeStyle({ z: Z.ACTOR - 0.01, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
export const ST_SMOKE = makeStyle({ z: Z.FRONT + 0.01, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'round' });
export const ST_HOT = makeStyle({ z: Z.FRONT, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
export const ST_CHUNK = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
export const ST_WOOD = makeStyle({ z: Z.PROP, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
export const ST_ROPE = makeStyle({ z: Z.PROP, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
export const ST_LAMP = makeStyle({ z: Z.PROP - 0.01, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
