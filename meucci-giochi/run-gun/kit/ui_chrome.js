// @ts-check
// kit/ui_chrome.js — Reusable beveled HUD/menu chrome, exact measure() centering, pixel icons, and 4px-banded drawIris.
// Zero-bundler ESM; pure UiBatch calls (zero DOM, zero per-frame allocations).

import { draw as drawFont, measure, FONT_UI, FONT_BOLD, FONT_TINY } from '../engine/ui/font.js';

/** 7x6 arcade pixel heart bitmap. */
export const HEART_GLYPH = Object.freeze([
  '.##.##.',
  '#######',
  '#######',
  '.#####.',
  '..###..',
  '...#...',
]);

/**
 * @typedef {{
 *   bg: number, bgAlpha: number, border: number, hi: number, lo: number, rivet: number,
 *   text: number, textHi: number, textDim: number, accent: number,
 *   red: number, redDark: number, gold: number, empty: number,
 * }} ChromeColors
 */

/** Default dark cyber-noir chrome colors (caller can override with biome palette tones).
 * Typed explicitly: Object.freeze would otherwise infer literal types (bg: 724502) and reject overrides.
 * @type {Readonly<ChromeColors>}
 */
export const DEFAULT_CHROME = Object.freeze({
  bg: 0x0b0e16,
  bgAlpha: 0.88,
  border: 0x07080d,
  hi: 0x7d889c,
  lo: 0x1d2230,
  rivet: 0xc7d0dc,
  text: 0xc7d0dc,
  textHi: 0xfff6e8,
  textDim: 0x7d889c,
  accent: 0x80f0ff,
  red: 0xff4830,
  redDark: 0xa01818,
  gold: 0xffd040,
  empty: 0x262d3d,
});

/**
 * Draw a crisp 2px beveled arcade panel (outer dark ink border, top-left highlight bevel,
 * bottom-right shadow bevel, dark scrim fill, optional corner rivets).
 * @param {any} ui UiBatch
 * @param {number} x @param {number} y @param {number} w @param {number} h
 * @param {{
 *   bg?: number, alpha?: number, border?: number, hi?: number, lo?: number,
 *   rivets?: boolean, rivetColor?: number, accentTop?: number | null,
 * }} [opts]
 */
export function drawBeveledPanel(ui, x, y, w, h, opts = {}) {
  const X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
  if (W < 4 || H < 4) return;
  const bg = opts.bg ?? DEFAULT_CHROME.bg;
  const alpha = opts.alpha ?? DEFAULT_CHROME.bgAlpha;
  const border = opts.border ?? DEFAULT_CHROME.border;
  const hi = opts.hi ?? DEFAULT_CHROME.hi;
  const lo = opts.lo ?? DEFAULT_CHROME.lo;

  // Fill
  ui.rect(X + 1, Y + 1, W - 2, H - 2, bg, alpha);
  // Outer 1px dark ink frame
  ui.rect(X, Y, W, 1, border, 1);
  ui.rect(X, Y + H - 1, W, 1, border, 1);
  ui.rect(X, Y, 1, H, border, 1);
  ui.rect(X + W - 1, Y, 1, H, border, 1);
  // Inner 1px bevel (top + left lit, bottom + right shaded)
  ui.rect(X + 1, Y + 1, W - 2, 1, opts.accentTop ?? hi, 0.85);
  ui.rect(X + 1, Y + 1, 1, H - 2, hi, 0.55);
  ui.rect(X + 1, Y + H - 2, W - 2, 1, lo, 0.9);
  ui.rect(X + W - 2, Y + 1, 1, H - 2, lo, 0.9);

  if (opts.rivets) {
    const rc = opts.rivetColor ?? DEFAULT_CHROME.rivet;
    ui.rect(X + 2, Y + 2, 1, 1, rc, 0.9);
    ui.rect(X + W - 3, Y + 2, 1, 1, rc, 0.9);
    ui.rect(X + 2, Y + H - 3, 1, 1, rc, 0.7);
    ui.rect(X + W - 3, Y + H - 3, 1, 1, rc, 0.7);
  }
}

/**
 * Draw pixel text centered EXACTLY on `cx` using `measure(text, font)` (never `str.length * 2.5` guesses).
 * Returns the measured pixel width and left x coordinate.
 * @param {any} ui UiBatch
 * @param {string} text
 * @param {number} cx horizontal center in UI units
 * @param {number} y top y in UI units
 * @param {any} [font] bitmap font (default `FONT_UI`)
 * @param {number} [color] 24-bit RGB, e.g. `0xc7d0dc` (default `DEFAULT_CHROME.text`)
 * @param {{ shadow?: number | null, alpha?: number }} [opts]
 */
export function drawCentered(ui, text, cx, y, font = FONT_UI, color = DEFAULT_CHROME.text, opts = {}) {
  const str = String(text ?? '');
  const f = font || FONT_UI;
  const w = measure(str, f);
  const x = Math.round(cx - w / 2);
  const Y = Math.round(y);
  const shadow = opts.shadow === undefined ? DEFAULT_CHROME.border : opts.shadow;
  drawFont(ui, str, x, Y, { font: f, color, shadow, alpha: opts.alpha ?? 1 });
  return { x, y: Y, width: w };
}

/**
 * Draw a single 7x6 pixel heart icon at (x, y).
 * @param {any} ui
 * @param {number} x @param {number} y
 * @param {boolean} filled
 * @param {{ fill?: number, shade?: number, glint?: number, empty?: number, alpha?: number }} [opts]
 */
export function drawHeartIcon(ui, x, y, filled, opts = {}) {
  const X = Math.round(x), Y = Math.round(y);
  const fill = opts.fill ?? DEFAULT_CHROME.red;
  const shade = opts.shade ?? DEFAULT_CHROME.redDark;
  const glint = opts.glint ?? DEFAULT_CHROME.textHi;
  const empty = opts.empty ?? DEFAULT_CHROME.empty;
  const alpha = opts.alpha ?? 1;

  for (let r = 0; r < HEART_GLYPH.length; r++) {
    const row = HEART_GLYPH[r];
    let runStart = -1;
    for (let c = 0; c <= row.length; c++) {
      const on = c < row.length && row[c] === '#';
      if (on && runStart < 0) runStart = c;
      else if (!on && runStart >= 0) {
        const col = !filled ? empty : r >= 4 ? shade : fill;
        ui.rect(X + runStart, Y + r, c - runStart, 1, col, filled ? alpha : alpha * 0.65);
        runStart = -1;
      }
    }
  }
  if (filled) {
    ui.rect(X + 1, Y + 1, 1, 1, glint, alpha * 0.9);
  }
}

/**
 * Render a row of pixel HEART icons with optional low-HP pulse on the final remaining heart.
 * @param {any} ui
 * @param {number} x @param {number} y
 * @param {number} hp current health
 * @param {number} [maxHp] default 5
 * @param {{ gap?: number, tick?: number, fill?: number, shade?: number, glint?: number, empty?: number }} [opts]
 */
export function drawHeartRow(ui, x, y, hp, maxHp = 5, opts = {}) {
  const step = 7 + (opts.gap ?? 2);
  const lowPulse = hp === 1 && opts.tick !== undefined && ((opts.tick >> 3) & 1) === 1;
  for (let i = 0; i < maxHp; i++) {
    const filled = i < hp;
    const pulseThis = filled && i === 0 && lowPulse;
    drawHeartIcon(ui, x + i * step, y, filled, {
      fill: pulseThis ? (opts.glint ?? DEFAULT_CHROME.textHi) : opts.fill,
      shade: opts.shade,
      glint: opts.glint,
      empty: opts.empty,
    });
  }
  return maxHp * step - (opts.gap ?? 2);
}

/**
 * Framed arcade weapon badge (compact icon + name, cyan for Blaster / gold for Ventaglio).
 * @param {any} ui
 * @param {number} x @param {number} y
 * @param {number | string} weapon 0 / 'BLASTER' or 1 / 'VENTAGLIO'
 * @param {{ w?: number, h?: number, font?: any, colors?: Partial<typeof DEFAULT_CHROME> }} [opts]
 */
export function drawWeaponBadge(ui, x, y, weapon, opts = {}) {
  const spread = weapon === 1 || String(weapon).toUpperCase() === 'VENTAGLIO';
  const label = typeof weapon === 'string' ? weapon : (spread ? 'VENTAGLIO' : 'BLASTER');
  const f = opts.font || FONT_UI;
  const c = { ...DEFAULT_CHROME, ...(opts.colors || {}) };
  const accent = spread ? c.gold : c.accent;
  const w = opts.w ?? Math.max(66, measure(label, f) + 20);
  const h = opts.h ?? 15;

  drawBeveledPanel(ui, x, y, w, h, { bg: c.bg, border: c.border, hi: c.hi, lo: c.lo, accentTop: accent });
  // Compact 8x5 weapon silhouette icon on left
  const ix = Math.round(x + 5), iy = Math.round(y + 5);
  if (spread) {
    // 3-bolt fan icon
    ui.rect(ix, iy + 2, 3, 1, accent, 1);
    ui.rect(ix + 3, iy, 3, 1, accent, 1);
    ui.rect(ix + 3, iy + 2, 4, 1, c.textHi, 1);
    ui.rect(ix + 3, iy + 4, 3, 1, accent, 1);
  } else {
    // Single blaster bolt icon
    ui.rect(ix, iy + 1, 5, 3, c.hi, 1);
    ui.rect(ix + 5, iy + 2, 3, 1, accent, 1);
  }
  drawFont(ui, label, Math.round(x + 15), Math.round(y + 4), { font: f, color: spread ? c.gold : c.textHi, shadow: c.border });
  return w;
}

/**
 * Compact flare pip row for dark stealth levels (`centrale`).
 * @param {any} ui
 * @param {number} x @param {number} y
 * @param {number} count remaining flares
 * @param {number} [maxCount] default 5
 * @param {{ label?: string, font?: any, colors?: Partial<typeof DEFAULT_CHROME> }} [opts]
 */
export function drawFlarePips(ui, x, y, count, maxCount = 5, opts = {}) {
  const f = opts.font || FONT_UI;
  const c = { ...DEFAULT_CHROME, ...(opts.colors || {}) };
  const label = opts.label ?? 'RAZZI';
  const lw = measure(label, f);
  const w = lw + 12 + maxCount * 5;
  drawBeveledPanel(ui, x, y, w, 15, { bg: c.bg, border: c.border, hi: c.hi, lo: c.lo });
  drawFont(ui, label, Math.round(x + 4), Math.round(y + 4), { font: f, color: count > 0 ? c.text : c.textDim, shadow: c.border });
  const px0 = Math.round(x + lw + 8);
  for (let i = 0; i < maxCount; i++) {
    const on = i < count;
    const px = px0 + i * 5;
    ui.rect(px, Math.round(y + 4), 3, 7, on ? c.red : c.empty, on ? 1 : 0.6);
    if (on) ui.rect(px, Math.round(y + 4), 3, 2, c.gold, 1);
  }
  return w;
}

/**
 * Segmented boss health bar with beveled housing, active part label, hit-flash, and phase dividers.
 * @param {any} ui
 * @param {number} x @param {number} y @param {number} w
 * @param {{
 *   name: string,
 *   partName?: string,
 *   parts: Array<{ hp: number, hp0: number, dead?: boolean, hitT?: number }>,
 *   fillOverride?: number | null,
 * }} boss
 * @param {{ font?: any, colors?: Partial<typeof DEFAULT_CHROME> }} [opts]
 */
export function drawBossBar(ui, x, y, w, boss, opts = {}) {
  const f = opts.font || FONT_UI;
  const c = { ...DEFAULT_CHROME, ...(opts.colors || {}) };
  const X = Math.round(x), Y = Math.round(y), W = Math.round(w);
  const tot = boss.parts.reduce((s, q) => s + Math.max(1, q.hp0), 0) || 1;
  const hp = boss.parts.reduce((s, q) => s + (q.dead ? 0 : Math.max(0, q.hp)), 0);
  const fill = boss.fillOverride !== undefined && boss.fillOverride !== null
    ? Math.max(0, Math.min(1, boss.fillOverride))
    : Math.max(0, Math.min(1, hp / tot));
  const hit = boss.parts.some((q) => (q.hitT ?? 0) > 0);

  drawBeveledPanel(ui, X - 6, Y - 13, W + 12, 25, { bg: c.bg, border: c.border, hi: c.hi, lo: c.lo, rivets: true });
  const title = boss.partName ? `${boss.name} - ${boss.partName}` : boss.name;
  drawCentered(ui, title, X + W / 2, Y - 10, f, c.red);

  // Recessed track
  ui.rect(X - 1, Y + 1, W + 2, 8, c.border, 1);
  ui.rect(X, Y + 2, W, 6, c.empty, 1);

  // Active bar + top highlight strip
  const fw = Math.round(W * fill);
  if (fw > 0) {
    ui.rect(X, Y + 2, fw, 6, hit ? c.textHi : c.red, 1);
    ui.rect(X, Y + 2, fw, 1, hit ? c.textHi : c.gold, 0.75);
    ui.rect(X, Y + 7, fw, 1, c.redDark, 0.9);
  }

  // Phase notches (right-to-left cumulative part hp0)
  let acc = 0;
  for (let i = 0; i < boss.parts.length - 1; i++) {
    acc += boss.parts[i].hp0;
    const nx = X + Math.round(W * (1 - acc / tot));
    ui.rect(nx, Y + 1, 1, 8, c.textHi, 0.95);
  }
}

/**
 * 4px-banded radial iris opening/closing transition (4x fewer draw calls than 1px scanlines!).
 * `k` runs 0 (fully closed black) -> 1 (fully open).
 * Returns the number of `ui.rect` calls issued (useful for performance tests).
 * @param {any} ui UiBatch
 * @param {number} W frame width in UI units
 * @param {number} H frame height in UI units
 * @param {number} k progress 0..1
 * @param {{ band?: number, bg?: number, rimHot?: number, rimWarm?: number, cx?: number, cy?: number }} [opts]
 */
export function drawIris(ui, W, H, k, opts = {}) {
  const t = Math.max(0, Math.min(1, k));
  const band = Math.max(1, Math.round(opts.band ?? 4));
  const bg = opts.bg ?? 0x000000;
  const rim = t < 0.5 ? (opts.rimHot ?? 0xffffff) : (opts.rimWarm ?? DEFAULT_CHROME.textHi);
  const rimAlpha = Math.max(0, 1 - t);
  const e = 1 - (1 - t) ** 3;
  const cx = opts.cx ?? (W >> 1);
  const cy = opts.cy ?? (H >> 1);
  const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + band;
  const r = R * e;
  let calls = 0;

  for (let y = 0; y < H; y += band) {
    const bh = Math.min(band, H - y);
    const dy = y + bh * 0.5 - cy;
    const hw = r > Math.abs(dy) ? Math.sqrt(r * r - dy * dy) : 0;
    if (hw <= 0) {
      ui.rect(0, y, W, bh, bg, 1);
      calls++;
      continue;
    }
    const a = Math.round(cx - hw);
    const b = Math.round(cx + hw);
    if (a > 0) { ui.rect(0, y, a, bh, bg, 1); calls++; }
    if (b < W) { ui.rect(b, y, W - b, bh, bg, 1); calls++; }
    if (rimAlpha > 0.02) {
      if (a >= 0 && a < W) { ui.rect(a, y, 2, bh, rim, rimAlpha); calls++; }
      if (b > 1 && b <= W) { ui.rect(b - 2, y, 2, bh, rim, rimAlpha); calls++; }
    }
  }
  return calls;
}

export { FONT_UI, FONT_BOLD, FONT_TINY, measure };
