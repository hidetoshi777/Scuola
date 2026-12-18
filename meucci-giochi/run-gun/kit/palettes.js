// @ts-check
// kit/palettes.js — Reusable biome palette builder, <=240/256 budget guard, and A2 Heroine silhouette contrast check.
// Zero-bundler ESM; runs in both Browser and Node.

import { rampFrom, mixRamps, registerPalette, paletteBudget as enginePaletteBudget } from '../engine/gfx/palette.js';
import { hexToLinear, hexToOklab } from '../engine/core/math.js';

/** Locked A2 Heroine pale ivory / off-white jacket ramp (6 compact steps; dark outline stays in STONE[0]). */
export const HERO_IVORY = Object.freeze(
  rampFrom([0x46413b, 0x7d766c, 0xb8b1a4, 0xe4dfd1, 0xfcf8ee], 6)
);

/** Locked A2 Heroine cyan Verlet scarf ramp (shares exact anchors with CYAN -> 0 extra palette slots on porto/pescatori). */
export const SCARF_CYAN = Object.freeze(
  rampFrom([0x0a3a48, 0x20a0c0, 0x80f0ff, 0xe8ffff], 5)
);

/** Canonical A2 heroine ramp bundle for figure creation and contrast tests. */
export const HERO_PALETTE_A2 = Object.freeze({
  jacket: HERO_IVORY,
  scarf: SCARF_CYAN,
  outline: 0x07080d,
});

/**
 * Relative luminance (0..1) of a 0xRRGGBB color in linear sRGB (Rec. 709).
 * @param {number} hex
 * @returns {number}
 */
export function relativeLuminance(hex) {
  const [r, g, b] = hexToLinear(hex & 0xffffff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Count unique colors and near-twins in either a `buildPalette` spec object or a flat `number[]` color array,
 * enforcing the project <= 240 warn / <= 256 hard cap.
 * @param {number[] | { ramps?: Array<ReadonlyArray<number> | { anchors: ReadonlyArray<number>, steps: number, spread?: number }>, colors?: number[], grey?: number, names?: string[] }} pal
 * @param {{ warn?: number, max?: number, twin?: number, strict?: boolean }} [opts]
 */
export function paletteBudget(pal, opts = {}) {
  const warn = opts.warn ?? 240;
  const max = opts.max ?? 256;
  const twin = opts.twin ?? 0.012;

  const spec = Array.isArray(pal) ? { colors: pal } : (pal || {});
  const rep = enginePaletteBudget(spec, { near: warn, twin });
  const count = rep.count;
  const ok = count <= max;
  const withinWarn = count <= warn;
  /** @type {'ok' | 'warn' | 'fail'} */
  const status = !ok ? 'fail' : !withinWarn ? 'warn' : 'ok';

  let message = `palette: ${count}/${max} colors (${max - count} free, ${rep.twins} near-twins)`;
  if (status === 'fail') {
    message = `PALETTE OVERFLOW: ${count}/${max} (+${count - max} over hard cap). ${rep.message}`;
  } else if (status === 'warn') {
    message = `PALETTE WARN: ${count}/${max} (above warn threshold ${warn}, ${max - count} free, ${rep.twins} near-twins).`;
  }

  const result = {
    count,
    left: max - count,
    warn,
    max,
    ok,
    withinWarn,
    status,
    twins: rep.twins,
    ramps: rep.ramps,
    colors: rep.colors,
    message,
  };

  if (opts.strict && !ok) throw new RangeError(message);
  return result;
}

/**
 * Build, budget-check, and optionally register a biome palette from base ramps + declarative light mixes.
 * @param {{
 *   id: string,
 *   ramps?: Array<ReadonlyArray<number> | { anchors: ReadonlyArray<number>, steps: number, spread?: number }>,
 *   names?: string[],
 *   colors?: number[],
 *   grey?: number,
 *   mix?: Array<{ name?: string, ramp: number[], color: number[], factors: number[], steps: number, fill?: number[] }>,
 *   register?: boolean,
 *   warn?: number,
 *   max?: number,
 *   onWarn?: (msg: string, report: ReturnType<typeof paletteBudget>) => void,
 * }} spec
 */
export function createBiomePalette(spec) {
  if (!spec || !spec.id) throw new Error('createBiomePalette: spec.id is required');
  const ramps = [...(spec.ramps || [])];
  const names = [...(spec.names || ramps.map((_, i) => `ramp ${i}`))];

  for (const m of spec.mix || []) {
    const fill = m.fill ?? [0.1, 0.11, 0.15];
    const lights = m.factors.map((k) => m.color.map((c) => c * k));
    const mixed = mixRamps([m.ramp], lights, { fill, steps: m.steps });
    mixed.forEach((r, idx) => {
      ramps.push(r);
      names.push(m.name ? `${m.name}#${idx}` : `mix#${ramps.length - 1}`);
    });
  }

  const budget = paletteBudget(
    { ramps, names, colors: spec.colors, grey: spec.grey },
    { warn: spec.warn ?? 240, max: spec.max ?? 256, strict: true }
  );

  if (budget.status === 'warn') {
    if (typeof spec.onWarn === 'function') spec.onWarn(budget.message, budget);
    else if (typeof console !== 'undefined' && console.warn) console.warn(`[kit/palettes:${spec.id}] ${budget.message}`);
  }

  if (spec.register !== false) {
    registerPalette(spec.id, budget.colors);
  }

  return { id: spec.id, colors: budget.colors, budget };
}

/**
 * Verify grayscale luminance and Oklab lightness separation between a hero figure's primary colors
 * and a biome's background wall/play colors (LOOK.md §1–2 grayscale squint gate).
 * @param {ArrayLike<number>} heroColors 0xRRGGBB tones of the hero silhouette (e.g. jacket + scarf mid/lit steps)
 * @param {ArrayLike<number>} bgColors   0xRRGGBB tones of the background facades behind the hero
 * @param {{ minDelta?: number, minRatio?: number, minOklabDL?: number }} [opts]
 */
export function verifySilhouetteContrast(heroColors, bgColors, opts = {}) {
  const hArr = Array.from(heroColors || []);
  const bArr = Array.from(bgColors || []);
  if (!hArr.length || !bArr.length) {
    throw new Error('verifySilhouetteContrast: heroColors and bgColors must be non-empty');
  }

  const hLums = hArr.map(relativeLuminance);
  const bLums = bArr.map(relativeLuminance);
  const hLabs = hArr.map(hexToOklab);
  const bLabs = bArr.map(hexToOklab);

  const avg = (/** @type {number[]} */ a) => a.reduce((s, v) => s + v, 0) / a.length;
  const heroLuma = avg(hLums);
  const bgLuma = avg(bLums);
  const heroPeakLuma = Math.max(...hLums);
  const deltaLuma = Math.abs(heroLuma - bgLuma);
  const peakDeltaLuma = Math.abs(heroPeakLuma - bgLuma);

  const lo = Math.min(heroLuma, bgLuma);
  const hi = Math.max(heroLuma, bgLuma);
  const ratio = (hi + 0.05) / (lo + 0.05);
  const peakRatio = (Math.max(heroPeakLuma, bgLuma) + 0.05) / (Math.min(heroPeakLuma, bgLuma) + 0.05);

  const heroOklabL = avg(hLabs.map((l) => l[0]));
  const bgOklabL = avg(bLabs.map((l) => l[0]));
  const oklabDL = Math.abs(heroOklabL - bgOklabL);

  // Measure worst-case pairwise contrast against the closest background tone
  let minPairDelta = Infinity;
  let maxHeroPairDelta = 0;
  for (const hl of hLums) {
    let bestAgainstAllBg = Infinity;
    for (const bl of bLums) {
      const d = Math.abs(hl - bl);
      if (d < minPairDelta) minPairDelta = d;
      if (d < bestAgainstAllBg) bestAgainstAllBg = d;
    }
    if (bestAgainstAllBg > maxHeroPairDelta) maxHeroPairDelta = bestAgainstAllBg;
  }

  const minDelta = opts.minDelta ?? 0.12;
  const minRatio = opts.minRatio ?? 1.8;
  const minOklabDL = opts.minOklabDL ?? 0.14;

  // Passes when either mean silhouette contrast OR peak lit-jacket/scarf contrast clears the threshold cleanly
  const ok = (deltaLuma >= minDelta || peakDeltaLuma >= minDelta * 1.5) &&
    (ratio >= minRatio || peakRatio >= minRatio * 1.35) &&
    oklabDL >= minOklabDL;

  const message =
    `contrast ${ok ? 'PASS' : 'FAIL'}: heroL=${heroLuma.toFixed(3)} (peak ${heroPeakLuma.toFixed(3)}) vs ` +
    `bgL=${bgLuma.toFixed(3)} | dL=${deltaLuma.toFixed(3)} ratio=${ratio.toFixed(2)}:1 (peak ${peakRatio.toFixed(2)}:1) ` +
    `oklabDL=${oklabDL.toFixed(3)}`;

  return {
    ok,
    heroLuma,
    heroPeakLuma,
    bgLuma,
    deltaLuma,
    peakDeltaLuma,
    ratio,
    peakRatio,
    oklabDL,
    minPairDelta,
    maxHeroPairDelta,
    message,
  };
}

/**
 * Remove Oklab near-twins from a color list to reclaim palette budget without visible loss.
 * @param {number[]} colors
 * @param {number} [threshold] Oklab distance (default 0.012)
 * @returns {number[]}
 */
export function consolidateNearTwins(colors, threshold = 0.012) {
  /** @type {number[]} */ const kept = [];
  /** @type {number[][]} */ const labs = [];
  for (const raw of colors) {
    const c = raw & 0xffffff;
    const lab = hexToOklab(c);
    let dup = false;
    for (let i = 0; i < labs.length; i++) {
      const d = Math.hypot(lab[0] - labs[i][0], lab[1] - labs[i][1], lab[2] - labs[i][2]);
      if (d < threshold) { dup = true; break; }
    }
    if (!dup) { kept.push(c); labs.push(lab); }
  }
  return kept;
}
