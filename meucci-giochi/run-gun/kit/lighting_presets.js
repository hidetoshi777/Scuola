// @ts-check
// kit/lighting_presets.js — Canonical biome LightEnv & LayerStack presets enforcing all Run & Gun GPU/visual invariants.
// Zero-bundler ESM; runs in both Browser and Node.

import { withUrlEnv, mergeEnv, layerStack, keyLight, hexToLinear } from '../engine/pixelcore.js';

/** Hard technical & visual lighting invariants (DECISIONS.md §2 & LOOK.md §2–3). */
export const LIGHT_INVARIANTS = Object.freeze({
  RIM_PLANE_ONLY: true,
  MAX_LIGHT_DITHER: 0.02,
  MAX_BLOOM_HALO: 0.02,
  PENUMBRA_DESKTOP: 0.15,
  PENUMBRA_MOBILE: 0,
  MAX_LAMP_INTENSITY: 1.1,
  MAX_WINDOW_EMIS: 95,
  MAX_BEACON_EMIS: 60,
});

/** Map level IDs and mood names to canonical biome moods. */
export const MOOD_ALIASES = Object.freeze({
  'night-rain': 'night-rain',
  porto: 'night-rain',
  'neon-roofs': 'neon-roofs',
  tetti: 'neon-roofs',
  'blackout-storm': 'blackout-storm',
  centrale: 'blackout-storm',
  'golden-harbor': 'golden-harbor',
  pescatori: 'golden-harbor',
  'topdown-rain': 'topdown-rain',
  fuga: 'topdown-rain',
});

/** @typedef {'night-rain' | 'neon-roofs' | 'blackout-storm' | 'golden-harbor' | 'topdown-rain'} BiomeMood */

/**
 * Resolve a level id or mood string to its canonical BiomeMood.
 * @param {string} mood
 * @returns {BiomeMood}
 */
export function resolveMood(mood) {
  const m = /** @type {Record<string, BiomeMood>} */ (MOOD_ALIASES)[mood];
  if (!m) throw new Error(`kit/lighting_presets: unknown mood '${mood}'`);
  return m;
}

/**
 * Safe mobile detection (works in Node/SSR without throwing).
 * @param {string} [ua]
 * @returns {boolean}
 */
export function detectMobile(ua) {
  const str = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  return /Android|iPhone|iPad|Mobile/i.test(str);
}

/**
 * Build a standard pixelcore layerStack for a biome mood.
 * Optionally includes a dedicated `z: 1.0` `sky` layer (`includeSky: true`) to eliminate flat sky bands.
 * @param {string} mood
 * @param {{ includeSky?: boolean }} [opts]
 */
export function createBiomeStack(mood, opts = {}) {
  const m = resolveMood(mood);
  const planes = [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }];
  const near = [{ name: 'fore', z: 0.2, parallax: 1.1 }];
  const sky = opts.includeSky ? { parallax: 0.05 } : false;

  if (m === 'golden-harbor') {
    return layerStack({
      planes,
      near,
      sky,
      haze: { preset: 'day', color: 0xd8a8b4, floor: { near: 0.34, far: 0.5 }, limit: false },
      quiet: true,
    });
  }

  return layerStack({
    planes,
    near,
    sky,
    haze: { color: [0.05, 0.06, 0.1], near: [0.03, 0.035, 0.06], to: 0.55 },
  });
}

const DEFAULT_STACK_NIGHT = createBiomeStack('night-rain');
const DEFAULT_STACK_DAY = createBiomeStack('golden-harbor');

/**
 * Clamp a lamp or prop light intensity so the `--view light` map never hits `> 2.0` hatched flooding.
 * @param {number} intensity
 * @param {number} [cap]
 * @returns {number}
 */
export function clampLampIntensity(intensity, cap = LIGHT_INVARIANTS.MAX_LAMP_INTENSITY) {
  return Math.max(0, Math.min(cap, intensity));
}

/**
 * Daylight gating helper: returns `false` for daylight biomes (`env.day === true`) so harbor nav-lights,
 * streetlamp pools, and hero cyan body lights are cleanly gated OFF in sunlit scenes (`pescatori`).
 * @param {any} env
 * @returns {boolean}
 */
export function shouldLightNightProp(env) {
  return !(env && env.day);
}

/**
 * Enforce all non-negotiable visual & GPU invariants on a LightEnv object in place.
 * @param {any} env
 * @param {{ isMobile: boolean, penumbra?: number, day: boolean, mood: BiomeMood }} meta
 */
function enforceInvariants(env, meta) {
  // 1. Windows ANGLE D3D11 HLSL safety: rimPlaneOnly requires rim.plane === true
  env.rim = { ...(env.rim || {}), plane: true };

  // 2. Point-light hygiene: dither <= 0.02, penumbra gated by mobile (triples raymarches!)
  const targetPenumbra = meta.isMobile
    ? LIGHT_INVARIANTS.PENUMBRA_MOBILE
    : Math.max(0, Math.min(LIGHT_INVARIANTS.PENUMBRA_DESKTOP, meta.penumbra ?? LIGHT_INVARIANTS.PENUMBRA_DESKTOP));
  env.lights = {
    ...(env.lights || {}),
    dither: Math.min(env.lights?.dither ?? LIGHT_INVARIANTS.MAX_LIGHT_DITHER, LIGHT_INVARIANTS.MAX_LIGHT_DITHER),
    penumbra: targetPenumbra,
  };

  // 3. Bloom halo ceiling (prevents muddy stippled circles around bright emitters)
  if (env.bloom) {
    env.bloom = {
      ...env.bloom,
      halo: Math.min(env.bloom.halo ?? LIGHT_INVARIANTS.MAX_BLOOM_HALO, LIGHT_INVARIANTS.MAX_BLOOM_HALO),
    };
  }

  // 4. Metadata tags consumed by shouldLightNightProp() and applyBiomeEnv()
  env.day = meta.day;
  env.mood = meta.mood;
  return env;
}

/**
 * Construct a verified LightEnv for one of the 5 Run & Gun biome moods:
 *   - `'night-rain'`     (`porto`)
 *   - `'neon-roofs'`     (`tetti`)
 *   - `'blackout-storm'` (`centrale`)
 *   - `'golden-harbor'`  (`pescatori`)
 *   - `'topdown-rain'`   (`fuga`)
 *
 * Enforces `rim.plane = true`, `lights.dither <= 0.02`, `bloom.halo <= 0.02`, and
 * `lights.penumbra = isMobile ? 0 : 0.15`.
 * @param {string} mood
 * @param {{
 *   isMobile?: boolean,
 *   stack?: any,
 *   url?: boolean,
 *   scaleLen?: (n: number) => number,
 *   penumbra?: number,
 *   env?: Record<string, any>,
 * }} [overrides]
 */
export function makeBiomeEnv(mood, overrides = {}) {
  const m = resolveMood(mood);
  const isMobile = overrides.isMobile ?? detectMobile();
  const len = overrides.scaleLen ?? ((/** @type {number} */ n) => Math.max(1, Math.round(n * 0.75)));
  const applyUrl = overrides.url !== false;
  const penumbra = isMobile ? LIGHT_INVARIANTS.PENUMBRA_MOBILE : (overrides.penumbra ?? LIGHT_INVARIANTS.PENUMBRA_DESKTOP);

  let raw;
  let day = false;

  if (m === 'golden-harbor') {
    day = true;
    const stack = overrides.stack ?? DEFAULT_STACK_DAY;
    raw = stack.apply(mergeEnv({
      palette: 'pescatori',
      sky: {
        top: hexToLinear(0x4a4a86),
        bottom: hexToLinear(0xf0a880),
        glow: { x: 0.82, y: 0.6, radius: 0.5, color: hexToLinear(0xffe0b0), levels: 3, dither: 0.2 },
      },
      ambient: { near: [0.2, 0.17, 0.25], far: [0.34, 0.26, 0.3] },
      sun: {
        dir: [-0.82, 0.57],
        color: [1, 0.7, 0.42],
        intensity: 1.3,
        wrap: 0.5,
        cast: { floor: 0.52, floorFar: 0.58 },
        cookie: { kind: 'cloud', scale: 220, contrast: 0.28, speed: 6, wind: [1, 0.25], softness: 0.45, far: 0.45, farAspect: 2.5 },
      },
      gi: { sky: [0.14, 0.11, 0.13], skyBelow: 0.12, emissiveGain: 1.1 },
      rim: { plane: true, gain: 1.5 },
      areas: [],
      bloom: { threshold: 0.92, intensity: 1.2, radius: len(10), halo: 0.015 },
      lights: { wobble: 0.2, dither: 0.02, penumbra, budget: 10, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.03, ditherFar: 0.05 },
      litClamp: 1,
      emissiveGain: 0.5,
    }, overrides.env || {}));
  } else if (m === 'topdown-rain') {
    const stack = overrides.stack ?? DEFAULT_STACK_NIGHT;
    raw = stack.apply(mergeEnv(mergeEnv({
      palette: 'porto',
      sky: { top: [0.01, 0.01, 0.02], bottom: [0.02, 0.02, 0.04] },
      ambient: { near: [0.055, 0.06, 0.088], far: [0.055, 0.06, 0.088] },
      sun: { color: [0.45, 0.55, 0.85], intensity: 0.36, cast: { floor: 0.3, floorFar: 0.5 } },
      gi: { sky: [0.03, 0.035, 0.06], skyBelow: 0.15, emissiveGain: 2.2 },
      rim: { plane: true, width: 1, color: [0.45, 0.55, 0.9], gain: 0.5 },
      areas: [],
      bloom: { threshold: 0.78, intensity: 1.6, radius: 6, halo: 0.02, sky: 0, quant: 0.05, glow: { gain: 1.3, radius: 5, window: 7 } },
      lights: { wobble: 0.32, dither: 0.02, penumbra, budget: 16, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.04, ditherFar: 0.03 },
      frame: [0.01, 0.012, 0.02],
      toe: [0.012, 0.014, 0.022, 5],
      actorLight: [0.2, 0.21, 0.25],
      litClamp: 0.78,
      emissiveGain: 0.6,
    }, keyLight({ azimuth: 120, elevation: 55 })), overrides.env || {}));
  } else {
    const stack = overrides.stack ?? DEFAULT_STACK_NIGHT;
    const city = m === 'neon-roofs';
    const dark = m === 'blackout-storm';
    raw = stack.apply(mergeEnv(mergeEnv({
      palette: 'porto',
      sky: city
        ? { top: [0.006, 0.004, 0.016], bottom: [0.07, 0.03, 0.075] }
        : dark
          ? {
              top: [0.004, 0.005, 0.01],
              bottom: [0.022, 0.024, 0.042],
              glow: { x: 0.3, y: 0.95, radius: 0.9, radiusY: 0.55, color: [0.065, 0.072, 0.12], levels: 4, dither: 0.25 },
            }
          : {
              top: [0.004, 0.005, 0.014],
              bottom: [0.03, 0.03, 0.06],
              glow: { x: 0.55, y: 0.95, radius: 0.95, radiusY: 0.6, color: [0.11, 0.06, 0.04], levels: 4, dither: 0.25 },
            },
      // Centrale shadow floor lifted slightly so unlit industrial shapes read cleanly (contrast >= 0.11) while staying blackout
      ambient: dark
        ? { near: [0.048, 0.052, 0.072], far: [0.075, 0.078, 0.112] }
        : { near: [0.06, 0.065, 0.09], far: city ? [0.16, 0.11, 0.2] : [0.12, 0.13, 0.19] },
      sun: { color: [0.45, 0.55, 0.85], intensity: dark ? 0.22 : 0.5, cast: { floor: 0.32, floorFar: 0.5 } },
      gi: { sky: [0.03, 0.035, 0.06], skyBelow: 0.15, emissiveGain: 2.2 },
      rim: { plane: true, width: 1, color: [0.45, 0.55, 0.9], gain: 0.9 },
      areas: [],
      bloom: {
        threshold: 0.78,
        intensity: 1.65,
        radius: len(8),
        halo: 0.02,
        sky: 0,
        quant: 0.05,
        glow: { gain: 1.35, radius: len(7), window: len(9) },
      },
      lights: { wobble: 0.3, dither: 0.02, penumbra, budget: dark ? 16 : 12, spark: { levels: 0, wobble: 0.35 } },
      grade: { dither: 0.04, ditherFar: 0.035 },
      frame: [0.01, 0.012, 0.02],
      toe: [0.012, 0.014, 0.022, 5],
      actorLight: [0.18, 0.19, 0.23],
      litClamp: 0.78,
      emissiveGain: 0.6,
      ...(city ? {} : { fog: { heightFalloff: 2.2, mist: 0.035, mistScale: 120 } }),
    }, keyLight({ azimuth: city ? 60 : dark ? 100 : 120, elevation: 45 })), overrides.env || {}));
  }

  const finalEnv = applyUrl ? withUrlEnv(raw) : raw;
  return enforceInvariants(finalEnv, { isMobile, penumbra, day, mood: m });
}

/**
 * Apply a biome LightEnv to a pixelcore renderer and preload its EXACT palette (never hardcoding 'porto').
 * @param {any} renderer
 * @param {any} env
 */
export function applyBiomeEnv(renderer, env) {
  if (!renderer || !env) return;
  renderer.setEnvironment?.(env);
  if (env.palette) renderer.preloadPalette?.(env.palette);
}
