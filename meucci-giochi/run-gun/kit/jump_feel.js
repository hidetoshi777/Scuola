// @ts-check
// kit/jump_feel.js — Reusable 2D platformer movement feel, slide/drop-through priority,
// forgiving player hurtbox (6x20 stand / 6x12 kneel+slide), edge-safe knockback, and buffer hygiene.
// Zero-bundler relative ESM; strictly deterministic; Node-import-safe.

/**
 * Core Run & Gun platformer tuning merged onto `PLATFORMER_FEEL` in `createPlatformer()`.
 * - Coyote time: 0.1 s (6 ticks @ 60 Hz)
 * - Jump input buffer: 0.1 s (6 ticks @ 60 Hz)
 * - Variable jump height: `JUMP_CUT_MULT = 0.45` on early release
 * - Apex hang-time: `HALF_GRAV_THRESHOLD = 40` (0.5x gravity near apex while jump held)
 * - Horizontal jump reach preserved under 1.25x held fall gravity (`JUMP_SPEED: 294`, `RUN_MAX: 124`)
 */
export const RUN_GUN_FEEL = Object.freeze({
  BODY_W: 10,
  BODY_H: 26,
  RUN_MAX: 124,
  JUMP_SPEED: 294,
  JUMP_CUT_MULT: 0.45,
  COYOTE_TIME: 0.1,
  INPUT_BUFFER: 0.1,
  HALF_GRAV_THRESHOLD: 40,
  HARD_LANDING_PX: 48,
  ONEWAY_DROP_TIME: 0.15,
  WALL_JUMP_X: 160,
  WALL_JUMP_Y: 265,
  WALL_SLIDE_MAX: 85,
  WALL_REACH: 3,
});

/**
 * Asymmetric gravity table (calibrated to platformer-jump-feel / Celeste):
 * - Rising (`vy <= 0`): 1.0x (`900 px/s^2`, halved to `450` near apex when jump held)
 * - Falling with jump HELD: 1.25x (`1125 px/s^2`, max fall `330 px/s`)
 * - Falling with jump RELEASED: 1.65x (`1485 px/s^2`, max fall `390 px/s`)
 */
export const FALL_GRAVITY = Object.freeze({
  BASE: 900,
  FALL_HELD_MULT: 1.25,
  FALL_RELEASED_MULT: 1.65,
  MAX_RISE_FALL: 300,
  MAX_FALL_HELD: 330,
  MAX_FALL_RELEASED: 390,
});

/** Forgiving arcade hurtbox dimensions (shrunk from legacy 10x30). */
export const HURTBOX_STAND = Object.freeze({ w: 6, h: 20, bottomPad: 5 });
export const HURTBOX_LOW = Object.freeze({ w: 6, h: 12, bottomPad: 1 });

/** Edge-safe player knockback constants (reduced from legacy +-140 / -160). */
export const KNOCKBACK = Object.freeze({
  VX: 95,
  VY: -120,
  EDGE_VX: 48,
  DEATH_VX: 145,
  DEATH_VY: -195,
});

/** Slide movement constants. */
export const SLIDE_FEEL = Object.freeze({
  DURATION: 0.42,
  MIN_VX: 70,
  BASE_SPEED: 90,
  BURST_SPEED: 240,
  JUMP_CANCEL_CAP_VX: 165,
});

const GRAV_OUT = { gravity: FALL_GRAVITY.BASE, maxFall: FALL_GRAVITY.MAX_RISE_FALL };
const HURTBOX_OUT = { x: 0, y: 0, w: HURTBOX_STAND.w, h: HURTBOX_STAND.h };
const KB_OUT = { vx: 0, vy: 0, edgeDamped: false };

/**
 * Compute per-tick asymmetric gravity and terminal fall speed.
 * @param {boolean} grounded
 * @param {number} vy
 * @param {boolean} jumpHeld
 * @param {{ gravity: number, maxFall: number }} [out]
 */
export function computeFallGravity(grounded, vy, jumpHeld, out = GRAV_OUT) {
  if (!grounded && vy > 0) {
    if (jumpHeld) {
      out.gravity = FALL_GRAVITY.BASE * FALL_GRAVITY.FALL_HELD_MULT;
      out.maxFall = FALL_GRAVITY.MAX_FALL_HELD;
    } else {
      out.gravity = FALL_GRAVITY.BASE * FALL_GRAVITY.FALL_RELEASED_MULT;
      out.maxFall = FALL_GRAVITY.MAX_FALL_RELEASED;
    }
  } else {
    out.gravity = FALL_GRAVITY.BASE;
    out.maxFall = FALL_GRAVITY.MAX_RISE_FALL;
  }
  return out;
}

/**
 * Decide whether pressing `down` while running should initiate a slide or yield to a one-way catwalk drop-through.
 * Running `down + jump` on a one-way platform ALWAYS bypasses slide so drop-through triggers reliably.
 *
 * @param {{
 *   live: boolean,
 *   slide: number,
 *   grounded: boolean,
 *   vx: number,
 *   downPressed: boolean,
 *   onLadder: boolean,
 *   onOneWay: boolean,
 *   jumpDownOrBuffered: boolean,
 *   lock?: boolean,
 * }} s
 */
export function shouldStartSlide(s) {
  if (!s.live || s.lock || s.slide > 0 || !s.grounded || s.onLadder || !s.downPressed) return false;
  if (Math.abs(s.vx) <= SLIDE_FEEL.MIN_VX) return false;
  // On one-way catwalks, down + jump drops through instead of sliding
  if (s.onOneWay && s.jumpDownOrBuffered) return false;
  return true;
}

/**
 * Decide whether a buffered jump during an active slide should cancel the slide into a jump or one-way drop-through.
 * @param {{
 *   live: boolean,
 *   slide: number,
 *   grounded: boolean,
 *   iy: number,
 *   onOneWay: boolean,
 *   jumpBuffered: boolean,
 * }} s
 * @returns {'none' | 'jump' | 'drop'}
 */
export function resolveSlideCancel(s) {
  if (!s.live || !(s.slide > 0) || !s.jumpBuffered) return 'none';
  if (s.grounded && s.iy > 0 && s.onOneWay) return 'drop';
  if (s.grounded) return 'jump';
  return 'none';
}

/**
 * Compute the forgiving player hurtbox in world pixels from feet center `(x, y)`.
 * - Standing: `6 x 20` (`[x-3..x+3] x [y-25..y-5]` — covers torso/head incl. MG_Y=-24 while granting 5px toe & side forgiveness)
 * - Kneeling or Sliding: `6 x 12` (`[x-3..x+3] x [y-13..y-1]` — cleanly ducks under chest/MG shots)
 *
 * @param {{ x: number, y: number }} anim
 * @param {boolean} kneel
 * @param {number} [slide]
 * @param {{ x: number, y: number, w: number, h: number }} [out]
 */
export function heroHurtbox(anim, kneel, slide = 0, out = HURTBOX_OUT) {
  const low = !!(kneel || slide > 0);
  const spec = low ? HURTBOX_LOW : HURTBOX_STAND;
  out.x = anim.x - spec.w * 0.5;
  out.y = anim.y - spec.bottomPad - spec.h;
  out.w = spec.w;
  out.h = spec.h;
  return out;
}

/**
 * Point-in-hurtbox test (with optional projectile radius padding).
 * @param {number} px @param {number} py
 * @param {{ x: number, y: number, w: number, h: number }} hb
 * @param {number} [pad]
 */
export function pointInHurtbox(px, py, hb, pad = 0) {
  return px >= hb.x - pad && px < hb.x + hb.w + pad && py >= hb.y - pad && py < hb.y + hb.h + pad;
}

/**
 * Compute fair, edge-safe knockback velocity away from `fromX`.
 * Uses `vx = +-95, vy = -120` by default; if `edgeBehind` is true (pit right behind hero),
 * dampens horizontal knockback to `EDGE_VX` (`+-48`) to prevent unfair pit knockoffs.
 *
 * @param {number} heroX
 * @param {number} fromX
 * @param {{ fatal?: boolean, edgeBehind?: boolean }} [opts]
 * @param {{ vx: number, vy: number, edgeDamped: boolean }} [out]
 */
export function computeEdgeKnockback(heroX, fromX, opts = {}, out = KB_OUT) {
  const dir = heroX < fromX ? -1 : 1;
  if (opts.fatal) {
    out.vx = dir * KNOCKBACK.DEATH_VX;
    out.vy = KNOCKBACK.DEATH_VY;
    out.edgeDamped = false;
    return out;
  }
  const damped = !!opts.edgeBehind;
  out.vx = dir * (damped ? KNOCKBACK.EDGE_VX : KNOCKBACK.VX);
  out.vy = KNOCKBACK.VY;
  out.edgeDamped = damped;
  return out;
}

const RESPAWN_BUFFER_ACTIONS = Object.freeze(['jump', 'attack', 'interact', 'dash', 'down', 'confirm']);

/**
 * Clear stale buffered presses (especially `jump`) on respawn/reset without clearing held directional keys.
 * @param {any} input
 */
export function clearInputBuffers(input) {
  if (!input || typeof input.consume !== 'function') return;
  for (let i = 0; i < RESPAWN_BUFFER_ACTIONS.length; i++) {
    input.consume(RESPAWN_BUFFER_ACTIONS[i]);
  }
}
