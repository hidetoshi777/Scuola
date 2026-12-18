// @ts-check
// Reusable 2D pixel-art actor rig, non-hiding flash/i-frame tint, attack telegraph FSM, and 8-way aim kit.
// Zero-bundler relative ESM; strictly deterministic (no wall clock or unseeded RNG); allocation-free hot paths; Node-import-safe.

import { createBiped } from '../engine/anim/body.js';
import { createHero, bipedPlan } from '../engine/anim/states.js';
import { createAfterimages } from '../engine/anim/rig.js';
import { Z } from '../engine/gfx/depth.js';

const SQRT1_2 = Math.SQRT1_2;
const SHOULDER_TMP = new Float64Array(2);
const DEFAULT_TRAIL_STATES = Object.freeze(['slide', 'wall', 'dash']);

// =====================================================================================================
// 1. Exact closed-form shoulder prediction & pre-build arm aiming (eliminates double R.build())
// =====================================================================================================

/**
 * Predict the near shoulder position (u, v) in biped rest space directly from `R.pose` and `R.dims`,
 * matching `engine/anim/body.js` (`build()`) without requiring a preliminary `R.build()` call.
 *
 * @param {{ pose: any, dims: { H: number, hipV: number, shV: number, shNear: number, shoe: number }, smooth?: boolean }} R
 * @param {Float64Array | number[]} [out]
 * @returns {Float64Array | number[]} [shU, shV]
 */
export function predictShoulder(R, out = SHOULDER_TMP) {
  const p = R.pose;
  const D = R.dims;
  const H = D.H;
  let hipV = D.hipV;
  if (p.legs === 'sit') hipV = Number.isNaN(p.seat) ? H * 0.26 : p.seat;
  else if (p.legs === 'ride') hipV = Number.isNaN(p.seat) ? 0 : p.seat;
  else if (p.legs === 'kneel') hipV = H * 0.3;
  if (p.crouch !== 0) hipV = Math.max(D.shoe + 1, hipV - p.crouch);

  const smooth = !!R.smooth;
  const bob = smooth ? p.bob : Math.round(p.bob);
  const br = smooth ? p.breath * 0.5 : Math.round(p.breath * 0.5 + 0.25);
  const cb = Math.cos(p.bow);
  const sb = Math.sin(p.bow);
  const du = D.shNear;
  // Matches body.js: BS[2] = hipV - hipV0 + bob; BS[3] = hipV; dv = (shV + br) + BS[2] - BS[3]
  const dv = D.shV + br - D.hipV + bob;

  out[0] = du * cb + dv * sb;
  out[1] = -du * sb + dv * cb + hipV;
  return out;
}

/**
 * Write aiming hand targets into `R.pose.hands` BEFORE `R.build()` using exact closed-form shoulder prediction.
 * Accepts either rest-space `{ u, v }` or world-space `{ ax, ay }` / `{ muzzleDir: { u, v } }`.
 *
 * @param {{ pose: any, dims: any, H: number }} R
 * @param {{ u?: number, v?: number, ax?: number, ay?: number, muzzleDir?: { u: number, v: number } }} aim
 * @param {number} [H]
 * @param {number} [reachScale]
 */
export function aimArmsOnPose(R, aim, H = R.H, reachScale = 0.3) {
  let u;
  let v;
  if (aim.muzzleDir) {
    u = aim.muzzleDir.u;
    v = aim.muzzleDir.v;
  } else if (aim.u !== undefined && aim.v !== undefined) {
    u = aim.u;
    v = aim.v;
  } else {
    const ax = aim.ax ?? 1;
    const ay = aim.ay ?? 0;
    const k = ax && ay ? SQRT1_2 : 1;
    u = (ax ? 1 : 0) * k;
    v = -ay * k;
  }

  predictShoulder(R, SHOULDER_TMP);
  const shU = SHOULDER_TMP[0];
  const shV = SHOULDER_TMP[1];
  const reach = reachScale * H;
  const hands = R.pose.hands;
  hands[0] = shU + u * reach * 0.75;
  hands[1] = shV + v * reach * 0.75 - 1;
  hands[2] = shU + u * reach * 1.15;
  hands[3] = shV + v * reach * 1.15 - 1;
}

// =====================================================================================================
// 2. Non-hiding hit-flash & i-frame tint (complies strictly with rig.js:28 — never hide the figure)
// =====================================================================================================

/**
 * Blend two 0xRRGGBB colors linearly by factor `t` (0..1).
 * @param {number} a
 * @param {number} b
 * @param {number} t
 */
function mixRgb(a, b, t) {
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

/**
 * Quantize a 0xRRGGBB color to the nearest entry in an indexed scene palette (keeps palette budget intact).
 * @param {number} c
 * @param {ArrayLike<number>} palette
 */
function nearestPaletteColor(c, palette) {
  const r = (c >> 16) & 0xff;
  const g = (c >> 8) & 0xff;
  const b = c & 0xff;
  let best = palette[0] ?? c;
  let bestD = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    const dr = ((p >> 16) & 0xff) - r;
    const dg = ((p >> 8) & 0xff) - g;
    const db = (p & 0xff) - b;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = p;
      if (d === 0) break;
    }
  }
  return best;
}

/**
 * @typedef {Object} FlashColorOptions
 * @property {number[] | Uint32Array} [out]    optional output buffer to mutate in-place (zero GC)
 * @property {number} [tintColor]              24-bit RGB i-frame pulse tint (defaults to `flashColor`)
 * @property {number} [tintMix]                0..1 blend during i-frame pulse-on phase (default 0.45)
 * @property {number} [pulsePeriod]            ticks per half-cycle of i-frame pulse (default 4)
 * @property {number} [outlineIndex]           outline slot preserved verbatim (default 1 per figure.js; -1 for none)
 * @property {ArrayLike<number> | null} [palette] optional palette to snap tinted colors into (budget-safe)
 */

/**
 * Compute non-hiding figure colors for hit-flash and invulnerability pulses.
 * Guarantees the figure is NEVER hidden during i-frames (per `engine/anim/rig.js:28`):
 * - Index 0 (unused) and `outlineIndex` (default 1, 1 px silhouette outline) are ALWAYS preserved verbatim.
 * - `hitTicks > 0`: solid `flashColor` interior flash (intended for 2-tick impact hits on hero AND enemies).
 * - `invTicks > 0`: alternates between interior tint pulse (`tintMix` toward `tintColor`) and base colors
 *   every `pulsePeriod` ticks, keeping silhouette + eyes readable on every frame.
 *
 * @param {ArrayLike<number>} baseColors
 * @param {number} [hitTicks]
 * @param {number} [invTicks]
 * @param {number} [flashColor]
 * @param {FlashColorOptions} [opts]
 * @returns {number[] | Uint32Array}
 */
export function actorFlashColors(
  baseColors,
  hitTicks = 0,
  invTicks = 0,
  flashColor = 0xf4f0e8,
  opts = {},
) {
  const n = baseColors.length;
  const out = opts.out ?? new Array(n);
  const outlineIdx = opts.outlineIndex ?? 1;
  const palette = opts.palette ?? null;

  if (hitTicks > 0) {
    const hitCol = palette ? nearestPaletteColor(flashColor, palette) : flashColor;
    for (let i = 0; i < n; i++) {
      out[i] = i === 0 || i === outlineIdx ? baseColors[i] : hitCol;
    }
    return out;
  }

  if (invTicks > 0) {
    const period = Math.max(1, Math.round(opts.pulsePeriod ?? 4));
    const phaseOn = (Math.floor((invTicks - 1) / period) & 1) === 0;
    if (phaseOn) {
      const tint = opts.tintColor ?? flashColor;
      const mix = Math.max(0, Math.min(1, opts.tintMix ?? 0.45));
      for (let i = 0; i < n; i++) {
        if (i === 0 || i === outlineIdx) {
          out[i] = baseColors[i];
        } else {
          const blended = mixRgb(baseColors[i], tint, mix);
          out[i] = palette ? nearestPaletteColor(blended, palette) : blended;
        }
      }
      return out;
    }
  }

  for (let i = 0; i < n; i++) out[i] = baseColors[i];
  return out;
}

/**
 * Mutate a figure's live `fig.colors` in-place with non-hiding hit-flash / i-frame tint (zero allocation).
 * Pair with `restoreActorColors(fig, baseColors)` after `R.draw(...)` if the figure shares state or is inspected later.
 *
 * @param {{ colors: number[] }} fig
 * @param {ArrayLike<number>} baseColors
 * @param {number} [hitTicks]
 * @param {number} [invTicks]
 * @param {number} [flashColor]
 * @param {Omit<FlashColorOptions, 'out'>} [opts]
 */
export function applyActorFlash(fig, baseColors, hitTicks = 0, invTicks = 0, flashColor = 0xf4f0e8, opts = {}) {
  return actorFlashColors(baseColors, hitTicks, invTicks, flashColor, { ...opts, out: fig.colors });
}

/**
 * Restore a figure's live `fig.colors` from its snapshot `baseColors` in-place.
 * @param {{ colors: number[] }} fig
 * @param {ArrayLike<number>} baseColors
 */
export function restoreActorColors(fig, baseColors) {
  const c = fig.colors;
  for (let i = 0; i < baseColors.length; i++) c[i] = baseColors[i];
  return c;
}

// =====================================================================================================
// 3. Reusable enemy/boss attack telegraph FSM (idle -> windup -> active -> recovery)
// =====================================================================================================

/** @typedef {'idle' | 'windup' | 'active' | 'recovery'} TelegraphPhase */

/**
 * @typedef {Object} TelegraphOptions
 * @property {number} [windup]     anticipation seconds (glint / charge ring / stance lean; default 0.45)
 * @property {number} [active]     attack active window seconds (shot / hitbox / beam; default 0.12)
 * @property {number} [recovery]   follow-through / punish window seconds (recoil settle; default 0.35)
 * @property {(phase: TelegraphPhase, prev: TelegraphPhase, payload: any) => void} [onPhase]
 */

/**
 * Reusable enemy/boss attack anticipation FSM (`idle -> windup -> active -> recovery`).
 * Exposes normalized `progress` (0..1 within current phase), `totalProgress` (0..1 across full cycle),
 * and `entered` (true only on the tick that entered the current phase) for synced glints, charge rings,
 * audio cues, and barrel recoil.
 *
 * @param {TelegraphOptions} [o]
 */
export function createTelegraph(o = {}) {
  const baseDur = {
    windup: Math.max(0, o.windup ?? 0.45),
    active: Math.max(0, o.active ?? 0.12),
    recovery: Math.max(0, o.recovery ?? 0.35),
  };
  const onPhase = o.onPhase ?? null;

  /** @type {TelegraphPhase} */
  let phase = 'idle';
  let elapsed = 0;
  let totalElapsed = 0;
  let entered = false;
  let cycle = 0;
  /** @type {any} */
  let payload = null;
  let dW = baseDur.windup;
  let dA = baseDur.active;
  let dR = baseDur.recovery;

  /** @param {TelegraphPhase} ph */
  const durOf = (ph) => (ph === 'windup' ? dW : ph === 'active' ? dA : ph === 'recovery' ? dR : 0);

  /** @param {TelegraphPhase} next */
  function enter(next) {
    const prev = phase;
    phase = next;
    elapsed = 0;
    entered = true;
    if (next === 'idle') {
      totalElapsed = 0;
      const oldPayload = payload;
      payload = null;
      if (onPhase && prev !== 'idle') onPhase(next, prev, oldPayload);
      return;
    }
    if (onPhase && prev !== next) onPhase(next, prev, payload);
  }

  /** Advance through any zero-duration phases deterministically. */
  function skipZeroPhases() {
    if (phase === 'windup' && dW <= 0) enter('active');
    if (phase === 'active' && dA <= 0) enter('recovery');
    if (phase === 'recovery' && dR <= 0) enter('idle');
  }

  const T = {
    get phase() { return phase; },
    get elapsed() { return elapsed; },
    get duration() { return durOf(phase); },
    get remaining() {
      const d = durOf(phase);
      return phase === 'idle' ? 0 : Math.max(0, d - elapsed);
    },
    get progress() {
      if (phase === 'idle') return 0;
      const d = durOf(phase);
      return d > 0 ? Math.max(0, Math.min(1, elapsed / d)) : 1;
    },
    get totalDuration() { return dW + dA + dR; },
    get totalProgress() {
      if (phase === 'idle') return 0;
      const tot = dW + dA + dR;
      return tot > 0 ? Math.max(0, Math.min(1, totalElapsed / tot)) : 1;
    },
    get entered() { return entered; },
    get busy() { return phase !== 'idle'; },
    get isIdle() { return phase === 'idle'; },
    get isWindup() { return phase === 'windup'; },
    get isActive() { return phase === 'active'; },
    get isRecovery() { return phase === 'recovery'; },
    get cycle() { return cycle; },
    get payload() { return payload; },

    /**
     * Start a telegraph cycle (`idle -> windup`).
     * Pass `{ windup?, active?, recovery?, force? }` to tune durations per attack or phase.
     * @param {any} [nextPayload]
     * @param {{ windup?: number, active?: number, recovery?: number, force?: boolean }} [overrides]
     * @returns {boolean} true if triggered
     */
    trigger(nextPayload = null, overrides = undefined) {
      if (phase !== 'idle' && !(overrides && overrides.force)) return false;
      dW = Math.max(0, overrides?.windup ?? baseDur.windup);
      dA = Math.max(0, overrides?.active ?? baseDur.active);
      dR = Math.max(0, overrides?.recovery ?? baseDur.recovery);
      payload = nextPayload;
      totalElapsed = 0;
      cycle++;
      enter('windup');
      skipZeroPhases();
      return true;
    },

    /**
     * Advance the telegraph by `dt` seconds.
     * Preserves phase-boundary overshoot across large `dt` steps without stalling.
     * @param {number} dt
     * @returns {TelegraphPhase}
     */
    update(dt) {
      entered = false;
      if (phase === 'idle' || !(dt > 0)) return phase;
      let rem = dt;
      let guard = 0;
      // phase changes inside enter(), which the narrowing above cannot see: re-read it as the full union
      while (rem > 0 && /** @type {TelegraphPhase} */ (phase) !== 'idle' && guard++ < 4) {
        const d = durOf(phase);
        if (d <= 0) {
          skipZeroPhases();
          continue;
        }
        const need = d - elapsed;
        if (rem + 1e-9 < need) {
          elapsed += rem;
          totalElapsed += rem;
          rem = 0;
        } else {
          rem = Math.max(0, rem - need);
          totalElapsed += need;
          if (phase === 'windup') enter('active');
          else if (phase === 'active') enter('recovery');
          else enter('idle');
          skipZeroPhases();
        }
      }
      return phase;
    },

    /** Interrupt an active telegraph back to `idle` (fires `onPhase('idle', prev, payload)`). */
    cancel() {
      if (phase === 'idle') {
        entered = false;
        return;
      }
      enter('idle');
    },

    /** Silent hard reset back to initial idle state (no callbacks, resets cycle counter). */
    reset() {
      phase = 'idle';
      elapsed = 0;
      totalElapsed = 0;
      entered = false;
      cycle = 0;
      payload = null;
      dW = baseDur.windup;
      dA = baseDur.active;
      dR = baseDur.recovery;
    },
  };

  return T;
}

// =====================================================================================================
// 4. Clean 8-way aim solver (fixes Lock-Aim + Down-Diagonal & allows Crouch + Up-Diagonal)
// =====================================================================================================

/**
 * @typedef {Object} Aim8WayInput
 * @property {number} [ix]          horizontal input axis (-1 | 0 | 1)
 * @property {number} [iy]          vertical input axis (-1 up | 0 | +1 down)
 * @property {number} [facing]      actor facing (-1 left | +1 right; default 1)
 * @property {boolean} [lock]       aim-lock held (checked BEFORE `kneel` so Lock + Down-Diag works on ground!)
 * @property {boolean} [kneel]      crouching/kneeling on ground (allows horizontal, Up, and Up-Diagonal aim)
 * @property {boolean} [grounded]   grounded flag (default true; when false, straight down & down-diag work without lock)
 * @property {boolean} [slide]      sliding flag (forces forward horizontal aim)
 */

/**
 * @typedef {Object} Aim8WayResult
 * @property {number} ax            world X direction (-1 | 0 | 1)
 * @property {number} ay            world Y direction (-1 | 0 | 1)
 * @property {number} angle         world screen-space angle in radians (`Math.atan2(ay, ax)`)
 * @property {{ x: number, y: number, u: number, v: number }} muzzleDir
 *   unit vector in both world screen space `(x, y)` (+y down) and biped rest space `(u, v)` (u forward, v up)
 */

/**
 * Pure 8-way Contra-style aim resolver:
 * 1. `slide` forces horizontal forward aim `(facing, 0)`.
 * 2. `lock` is evaluated BEFORE `kneel`, fixing the Lock-Aim + Down-Diagonal bug on the ground.
 *    When `lock` is held on the ground with straight-down (`ix === 0, iy > 0`), aims forward `(facing, 0)`
 *    rather than into the floor; with `ix !== 0, iy > 0` it aims cleanly down-diagonal `(sx, +1)`.
 * 3. `kneel` allows straight-up and up-diagonal aim (`iy < 0`) in addition to horizontal aim,
 *    while clamping down input on the ground to horizontal `(dir, 0)`.
 * 4. Standard air/ground aiming supports up, up-diagonal, and (when airborne) down & down-diagonal.
 *
 * @param {Aim8WayInput} input
 * @param {Aim8WayResult} [out]
 * @returns {Aim8WayResult}
 */
export function computeAim8Way(input, out) {
  const sx = (input.ix ?? 0) > 0 ? 1 : (input.ix ?? 0) < 0 ? -1 : 0;
  const sy = (input.iy ?? 0) > 0 ? 1 : (input.iy ?? 0) < 0 ? -1 : 0;
  const facing = (input.facing ?? 1) < 0 ? -1 : 1;
  const dir = sx !== 0 ? sx : facing;
  const grounded = input.grounded !== false;
  const lock = !!input.lock;
  const kneel = !!input.kneel;
  const slide = !!input.slide;

  let ax = facing;
  let ay = 0;

  if (slide) {
    ax = facing;
    ay = 0;
  } else if (lock) {
    // Lock checked BEFORE kneel: enables Lock-Aim + Down-Diagonal on the ground.
    if (sy > 0 && sx === 0 && grounded) {
      ax = facing;
      ay = 0;
    } else if (sy !== 0) {
      ay = sy;
      ax = sx !== 0 ? sx : 0;
    } else {
      ax = dir;
      ay = 0;
    }
  } else if (kneel) {
    // Crouch allows horizontal AND up / up-diagonal aiming.
    if (sy < 0) {
      ay = -1;
      ax = sx !== 0 ? sx : 0;
    } else {
      ax = dir;
      ay = 0;
    }
  } else if (sy < 0) {
    ay = -1;
    ax = sx !== 0 ? sx : 0;
  } else if (sy > 0 && !grounded) {
    ay = 1;
    ax = sx !== 0 ? sx : 0;
  } else {
    ax = dir;
    ay = 0;
  }

  const inv = ax !== 0 && ay !== 0 ? SQRT1_2 : 1;
  const angle = Math.atan2(ay, ax);
  const mx = ax * inv;
  const my = ay * inv;
  const mu = (ax !== 0 ? 1 : 0) * inv;
  const mv = -ay * inv;

  if (out) {
    out.ax = ax;
    out.ay = ay;
    out.angle = angle;
    out.muzzleDir.x = mx;
    out.muzzleDir.y = my;
    out.muzzleDir.u = mu;
    out.muzzleDir.v = mv;
    return out;
  }
  return { ax, ay, angle, muzzleDir: { x: mx, y: my, u: mu, v: mv } };
}

// =====================================================================================================
// 5. Single-build Actor Rig wrapper (createHero machine:'body' + ground shadow + overlay + afterimages)
// =====================================================================================================

/**
 * @typedef {Object} AfterimageOptions
 * @property {number} [slots]             ghost ring slots (default 4)
 * @property {number} [maxRects]          max silhouette rects per ghost (default 96)
 * @property {number} [life]              ghost lifetime in ticks (default 14)
 * @property {number} [every]             capture cadence in ticks during trail states (default 3)
 * @property {ReadonlyArray<string>} [states] states that auto-emit afterimages (default ['slide', 'wall', 'dash'])
 * @property {ArrayLike<number> | null} [ramp] default color ramp dark->light for draw()
 * @property {number} [alpha]             default alpha (default 0.42)
 */

/**
 * @typedef {Object} ActorOverlaySpec
 * @property {boolean} [kneel]            kneeling flag
 * @property {number} [kneelK]            0..1 smooth kneel blend (1 = full kneel)
 * @property {{ u?: number, v?: number, ax?: number, ay?: number, muzzleDir?: { u: number, v: number } } | null} [aim]
 *   arm aim direction applied via closed-form `aimArmsOnPose` BEFORE `R.build()`
 * @property {number} [recoil]            weapon recoil offset (read by caller's `add` callback via `rig.recoil`)
 * @property {number} [yaw]               explicit yaw override (NaN = default turn)
 * @property {number} [look]              head/eye look offset (-1..1)
 * @property {number} [nod]               head tilt radians
 * @property {number} [bow]               upper-body bend override
 * @property {number} [lean]              lean shear override
 * @property {number} [crouch]            minimum crouch px
 * @property {boolean} [trail]            force afterimage emission this tick (e.g. wall-jump burst)
 * @property {(R: any, states: any, anim: any) => void} [apply] extra custom pose overlay before `R.build()`
 */

/**
 * Apply declarative + functional overlays to `R.pose` BEFORE `R.build()` runs.
 * @param {any} R
 * @param {any} states
 * @param {any} anim
 * @param {ActorOverlaySpec | ((R: any, states: any, anim: any) => void) | null} overlay
 * @param {((R: any, states: any, anim: any, overlay: any) => void) | null} defaultOverlay
 */
function applyOverlayPass(R, states, anim, overlay, defaultOverlay) {
  const p = R.pose;
  const H = R.H;

  if (overlay && typeof overlay === 'object') {
    const kk = overlay.kneelK ?? (overlay.kneel ? 1 : 0);
    if (kk > 0.5) {
      p.feet.fill(NaN);
      p.toe = 0;
      p.legs = 'kneel';
      p.crouch = 7 * kk;
      p.bow = 0.3;
      p.lean = 0;
      p.sy = 1;
    } else if (kk > 0) {
      p.crouch = Math.max(p.crouch, 0.2 * H * kk);
    }
    if (overlay.crouch !== undefined) p.crouch = Math.max(p.crouch, overlay.crouch);
    if (overlay.bow !== undefined) p.bow = overlay.bow;
    if (overlay.lean !== undefined) p.lean = overlay.lean;
    if (overlay.nod !== undefined) p.nod = overlay.nod;
    if (overlay.look !== undefined) p.look = overlay.look;
    if (overlay.yaw !== undefined) p.yaw = overlay.yaw;
    if (overlay.apply) overlay.apply(R, states, anim);
    if (overlay.aim) aimArmsOnPose(R, overlay.aim, H);
  } else if (typeof overlay === 'function') {
    overlay(R, states, anim);
  }

  if (defaultOverlay) defaultOverlay(R, states, anim, overlay);
}

/**
 * @typedef {Object} ActorRigOptions
 * @property {any} [figure]               createBiped options object OR an existing biped/rig instance
 * @property {(x: number, y: number) => number} [ground] ground y lookup under (x, y) for persistent midair contact shadow
 * @property {boolean | AfterimageOptions} [afterimages] enable/configure slide/wall-jump afterimage ghosts (default true)
 * @property {import('../engine/anim/states.js').StatesOptions & { poses?: Record<string, (pose: Float64Array, S: any) => void> }} [states]
 * @property {any} [cloth]                cloth tail options (or `false` for none)
 * @property {any} [plan]                 custom BodyPlan (defaults to `bipedPlan` -> `machine: 'body'`)
 * @property {(R: any, states: any, anim: any, overlay?: any) => void} [applyOverlay]
 *   persistent overlay hook run after `plan.apply` and BEFORE the single `R.build()` per tick
 * @property {number} [z]                 default render depth (default Z.HERO)
 */

/**
 * Create a reusable actor rig wrapping `createHero` (`machine: 'body'`) with:
 * - Persistent midair contact shadow via `ground(x, y)`
 * - Single-build `applyOverlay` pass (kneel + aimArms + yaw/recoil all applied BEFORE ONE `R.build()` per tick)
 * - Integrated `createAfterimages` trail helper for slide / wall-jump / dash
 * - Built-in non-hiding hit-flash & i-frame tint support in `draw()`
 *
 * @param {ActorRigOptions} [o]
 */
export function createActorRig(o = {}) {
  const figOpt = o.figure ?? {};
  const isRigInstance = typeof figOpt.build === 'function' && typeof figOpt.draw === 'function';
  const z = o.z ?? figOpt.z ?? Z.HERO;

  const R = isRigInstance ? figOpt : createBiped({ z, ...figOpt });
  const basePlan = o.plan ?? bipedPlan(R, o.states ?? figOpt.states);
  const defaultOverlay = o.applyOverlay ?? null;

  // Instrument R.build() so single-build contract is verifiable at zero runtime cost.
  const rawBuild = R.build;
  let totalBuilds = 0;
  let lastTickBuilds = 0;
  R.build = function singleBuildChecked() {
    totalBuilds++;
    lastTickBuilds++;
    return rawBuild.call(R);
  };

  /** @type {ActorOverlaySpec | ((R: any, states: any, anim: any) => void) | null} */
  let pendingOverlay = null;
  let recoilVal = 0;

  const wrappedPlan = {
    ...basePlan,
    /** @param {any} rig @param {any} S @param {any} a */
    apply(rig, S, a) {
      basePlan.apply(rig, S, a);
      if (a !== null && (pendingOverlay !== null || defaultOverlay !== null)) {
        applyOverlayPass(rig, S, a, pendingOverlay, defaultOverlay);
      }
    },
  };

  const clothOpt = o.cloth !== undefined ? o.cloth : figOpt.cloth;
  const hero = createHero({
    rig: R,
    plan: wrappedPlan,
    machine: 'body',
    ground: o.ground,
    cloth: clothOpt || false,
    z,
  });

  const baseColors = R.fig && R.fig.colors ? R.fig.colors.slice() : [];

  const afCfg = o.afterimages === false ? null : (typeof o.afterimages === 'object' ? o.afterimages : {});
  const afterimages = afCfg
    ? createAfterimages({ slots: afCfg.slots ?? 4, maxRects: afCfg.maxRects ?? 96, life: afCfg.life ?? 14 })
    : null;
  const trailEvery = Math.max(1, Math.round(afCfg?.every ?? 3));
  const trailStates = afCfg?.states ?? DEFAULT_TRAIL_STATES;
  const defaultTrailRamp = afCfg?.ramp ?? null;
  const defaultTrailAlpha = afCfg?.alpha ?? 0.42;
  let trailCounter = 0;

  /** @param {string | undefined} st */
  const isTrailState = (st) => !!st && trailStates.includes(st);

  const actor = {
    hero,
    R,
    states: hero.states,
    cloth: hero.cloth,
    afterimages,
    baseColors,

    get x() { return hero.x; },
    get y() { return hero.y; },
    get recoil() { return recoilVal; },
    set recoil(v) { recoilVal = v; },
    get buildCount() { return totalBuilds; },
    get lastTickBuilds() { return lastTickBuilds; },

    /**
     * Place the actor standing at `(x, y)` facing `facing`, clearing afterimages.
     * @param {number} x
     * @param {number} y
     * @param {number} [facing]
     */
    reset(x, y, facing = 1) {
      pendingOverlay = null;
      recoilVal = 0;
      trailCounter = 0;
      lastTickBuilds = 0;
      if (afterimages) afterimages.clear();
      if (R.fig && R.fig.colors) restoreActorColors(R.fig, baseColors);
      hero.reset(x, y, facing);
    },

    /**
     * Advance one fixed tick with a SINGLE `R.build()` pass after `plan.apply` + `overlay`.
     * @param {number} dt
     * @param {import('../engine/anim/states.js').StateInput & { x: number, y: number }} anim
     * @param {ActorOverlaySpec | ((R: any, states: any, anim: any) => void) | null} [overlay]
     * @param {any} [windFn]
     */
    update(dt, anim, overlay = null, windFn = null) {
      lastTickBuilds = 0;
      pendingOverlay = overlay;
      if (overlay && typeof overlay === 'object' && overlay.recoil !== undefined) {
        recoilVal = overlay.recoil;
      }
      hero.update(dt, anim, windFn);
      pendingOverlay = null;

      if (afterimages) {
        afterimages.step();
        const wantTrail =
          (overlay && typeof overlay === 'object' && !!overlay.trail) ||
          isTrailState(anim.state) ||
          isTrailState(hero.states.state);
        if (wantTrail) {
          if (trailCounter % trailEvery === 0 && R.fig && R.fig.G && R.fig.G.list) {
            afterimages.capture(R.fig.G.list, Math.round(hero.x), Math.round(hero.y));
          }
          trailCounter++;
        } else {
          trailCounter = 0;
        }
      }
    },

    /**
     * Trigger a one-off action pose on the `createBodyStates` machine.
     * @param {string} name
     * @param {number} dur
     * @param {{ air?: boolean }} [q]
     */
    act(name, dur, q) {
      hero.act(name, dur, q);
    },

    /** Manually capture an afterimage ghost at the current (or custom) root. */
    captureAfterimage(x = hero.x, y = hero.y) {
      if (afterimages && R.fig && R.fig.G && R.fig.G.list) {
        afterimages.capture(R.fig.G.list, Math.round(x), Math.round(y));
      }
    },

    /** Clear all live afterimage ghosts. */
    clearAfterimages() {
      trailCounter = 0;
      if (afterimages) afterimages.clear();
    },

    /**
     * Draw live afterimage ghosts depth-tested right behind the actor.
     * @param {any} fx renderer `r.fx`
     * @param {ArrayLike<number>} [ramp]
     * @param {number} [alpha]
     * @param {number} [zAt]
     * @returns {number} rects drawn
     */
    drawAfterimages(fx, ramp = defaultTrailRamp ?? undefined, alpha = defaultTrailAlpha, zAt = z + 0.008) {
      if (!afterimages || !fx || !ramp) return 0;
      if (typeof fx.style === 'function') fx.style({ blend: 'alpha', lit: false, gain: 1, z: zAt });
      return afterimages.draw(fx, ramp, alpha);
    },

    /**
     * Draw afterimages (if ramp provided), cloth tail, figure (with optional non-hiding hit/i-frame flash), and knot.
     * Never hides the figure during i-frames.
     *
     * @param {any} r renderer
     * @param {{
     *   z?: number,
     *   hitTicks?: number,
     *   invTicks?: number,
     *   flashColor?: number,
     *   tintColor?: number,
     *   tintMix?: number,
     *   pulsePeriod?: number,
     *   palette?: ArrayLike<number> | null,
     *   afterimageRamp?: ArrayLike<number> | null,
     *   afterimageAlpha?: number,
     * }} [opts]
     */
    draw(r, opts = undefined) {
      const zAt = opts?.z;
      const effZ = zAt === undefined ? z : zAt;
      const ramp = opts?.afterimageRamp ?? defaultTrailRamp;
      if (afterimages && r && r.fx && ramp) {
        actor.drawAfterimages(r.fx, ramp, opts?.afterimageAlpha ?? defaultTrailAlpha, effZ + 0.008);
      }

      const hit = opts?.hitTicks ?? 0;
      const inv = opts?.invTicks ?? 0;
      const flashed = (hit > 0 || inv > 0) && R.fig && R.fig.colors;
      if (flashed) {
        applyActorFlash(R.fig, baseColors, hit, inv, opts?.flashColor ?? 0xf4f0e8, {
          tintColor: opts?.tintColor,
          tintMix: opts?.tintMix,
          pulsePeriod: opts?.pulsePeriod,
          palette: opts?.palette ?? null,
        });
      }
      hero.draw(r, zAt);
      if (flashed) restoreActorColors(R.fig, baseColors);
    },
  };

  return actor;
}
