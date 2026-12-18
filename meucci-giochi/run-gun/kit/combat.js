// @ts-check
// kit/combat.js — Reusable pooled projectiles, swept segment-vs-AABB hit testing (`segHit`),
// muzzle back-trace, forgiving core hurtbox, edge-safe knockback, and data-driven WEAPONS registry.
// Zero-bundler relative ESM; strictly deterministic (zero Math.random / Date); allocation-free hot paths; Node-import-safe.

import { HURTBOX_STAND, HURTBOX_LOW, KNOCKBACK } from './jump_feel.js';

/**
 * @typedef {Object} WeaponDef
 * @property {string} id
 * @property {string} label
 * @property {number} cooldown      seconds between shots
 * @property {number} speed         projectile speed (px/s)
 * @property {number} damage        damage per projectile
 * @property {number} pellets       number of projectiles per shot
 * @property {number} spreadDeg     total fan spread in degrees (0 for single bolt)
 * @property {number} life          max projectile lifetime in seconds
 * @property {number} radius        hit radius for swept checks (px)
 * @property {number} [recoilKick]  camera micro-kick magnitude (px)
 * @property {boolean} [pierce]     if true, bolt passes through targets
 * @property {string} [sfx]         default audio sfx id
 * @property {string} [fxMode]      muzzle FX mode ('blaster' | 'spread' | ...)
 */

/** Canonical starter weapon definitions (data-driven, extensible via `registerWeapon`). */
/** @type {Record<string, WeaponDef>} */
export const WEAPONS = {
  blaster: Object.freeze({
    id: 'blaster',
    label: 'BLASTER',
    cooldown: 0.12,
    speed: 340,
    damage: 1,
    pellets: 1,
    spreadDeg: 0,
    life: 1.15,
    radius: 2,
    recoilKick: 0.6,
    pierce: false,
    sfx: 'shot',
    fxMode: 'blaster',
  }),
  spread: Object.freeze({
    id: 'spread',
    label: 'VENTAGLIO',
    cooldown: 0.22,
    speed: 290,
    damage: 1,
    pellets: 5,
    spreadDeg: 36,
    life: 0.62,
    radius: 3,
    recoilKick: 1.8,
    pierce: false,
    sfx: 'shot_spread',
    fxMode: 'spread',
  }),
};

/**
 * Register or override a weapon definition in the data-driven registry.
 * @param {string} id
 * @param {Omit<WeaponDef, 'id'>} def
 * @returns {WeaponDef}
 */
export function registerWeapon(id, def) {
  const entry = Object.freeze({ id, ...def });
  WEAPONS[id] = entry;
  return entry;
}

/** @param {string} id @returns {WeaponDef} */
export function getWeapon(id) {
  return WEAPONS[id] ?? WEAPONS.blaster;
}

/** @returns {string[]} */
export function listWeapons() {
  return Object.keys(WEAPONS);
}

/**
 * Swept segment-vs-AABB intersection (Liang-Barsky slab method).
 * Prevents high-speed projectiles from tunneling through thin walls or narrow hurtboxes.
 * Returns normalized hit fraction `t` in `[0, 1]`, or `-1` on miss.
 *
 * @param {number} x0 @param {number} y0 segment start
 * @param {number} x1 @param {number} y1 segment end
 * @param {number} rx @param {number} ry @param {number} rw @param {number} rh AABB
 * @param {number} [pad] optional inflation radius (px)
 * @returns {number} hit fraction in [0..1], or -1 if no hit
 */
export function segHit(x0, y0, x1, y1, rx, ry, rw, rh, pad = 0) {
  const minX = rx - pad, maxX = rx + rw + pad;
  const minY = ry - pad, maxY = ry + rh + pad;
  const dx = x1 - x0, dy = y1 - y0;
  let t0 = 0, t1 = 1;

  if (dx === 0) {
    if (x0 < minX || x0 > maxX) return -1;
  } else {
    const inv = 1 / dx;
    let ta = (minX - x0) * inv;
    let tb = (maxX - x0) * inv;
    if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
    if (ta > t0) t0 = ta;
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }

  if (dy === 0) {
    if (y0 < minY || y0 > maxY) return -1;
  } else {
    const inv = 1 / dy;
    let ta = (minY - y0) * inv;
    let tb = (maxY - y0) * inv;
    if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
    if (ta > t0) t0 = ta;
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }

  return t0 >= 0 && t0 <= 1 ? t0 : -1;
}

const BACKTRACE_OUT = { x: 0, y: 0, blocked: false };

/**
 * Trace from actor core/shoulder `(sx, sy)` toward weapon muzzle `(mx, my)` so point-blank shots
 * against walls or enemies never spawn behind a solid surface.
 *
 * @param {number} sx @param {number} sy safe core/shoulder point
 * @param {number} mx @param {number} my desired muzzle point
 * @param {(x: number, y: number) => boolean} isSolid
 * @param {number} [steps]
 * @param {{ x: number, y: number, blocked: boolean }} [out]
 */
export function muzzleBacktrace(sx, sy, mx, my, isSolid, steps = 6, out = BACKTRACE_OUT) {
  out.x = sx;
  out.y = sy;
  out.blocked = false;
  const n = Math.max(1, steps | 0);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = sx + (mx - sx) * t;
    const y = sy + (my - sy) * t;
    if (isSolid(x, y)) {
      out.blocked = true;
      return out;
    }
    out.x = x;
    out.y = y;
  }
  return out;
}

const CORE_HB_OUT = { x: 0, y: 0, w: HURTBOX_STAND.w, h: HURTBOX_STAND.h };

/**
 * Compute forgiving arcade player hurtbox centered inside torso (`6x20` stand / `6x12` kneel+slide).
 * @param {number} cx actor horizontal center
 * @param {number} footY actor ground/foot Y
 * @param {boolean} low true when kneeling or sliding
 * @param {{ x: number, y: number, w: number, h: number }} [out]
 */
export function computeCoreHurtbox(cx, footY, low, out = CORE_HB_OUT) {
  const spec = low ? HURTBOX_LOW : HURTBOX_STAND;
  out.w = spec.w;
  out.h = spec.h;
  out.x = cx - spec.w * 0.5;
  out.y = footY - spec.bottomPad - spec.h;
  return out;
}

const SAFE_KB_OUT = { vx: 0, vy: 0, edgeDamped: false };

/**
 * Edge-safe player knockback: dampens horizontal impulse when a lethal pit lies directly behind the actor.
 * @param {number} pushDir -1 or +1
 * @param {boolean} nearPitBehind
 * @param {{ vx?: number, vy?: number, edgeVx?: number }} [opts]
 * @param {{ vx: number, vy: number, edgeDamped: boolean }} [out]
 */
export function computeSafeKnockback(pushDir, nearPitBehind, opts = {}, out = SAFE_KB_OUT) {
  const dir = pushDir >= 0 ? 1 : -1;
  const vxMag = nearPitBehind ? (opts.edgeVx ?? KNOCKBACK.EDGE_VX) : (opts.vx ?? KNOCKBACK.VX);
  out.vx = dir * vxMag;
  out.vy = opts.vy ?? KNOCKBACK.VY;
  out.edgeDamped = !!nearPitBehind;
  return out;
}

/**
 * Struct-of-arrays pooled projectile manager (zero GC per shot, swept collision support).
 * @param {number} [capacity] default 160
 */
export function createProjectilePool(capacity = 160) {
  const cap = Math.max(8, capacity | 0);
  const x = new Float32Array(cap);
  const y = new Float32Array(cap);
  const px = new Float32Array(cap);
  const py = new Float32Array(cap);
  const vx = new Float32Array(cap);
  const vy = new Float32Array(cap);
  const life = new Float32Array(cap);
  const dmg = new Float32Array(cap);
  const rad = new Float32Array(cap);
  const owner = new Uint8Array(cap);   // 0 = player, 1 = enemy, 2+ = custom
  const kind = new Uint8Array(cap);    // numeric weapon/visual tag
  const flags = new Uint8Array(cap);   // bit 0: pierce
  let count = 0;

  /** Swap-remove slot `i` in O(1). @param {number} i */
  function removeAt(i) {
    const last = --count;
    if (i !== last) {
      x[i] = x[last]; y[i] = y[last];
      px[i] = px[last]; py[i] = py[last];
      vx[i] = vx[last]; vy[i] = vy[last];
      life[i] = life[last]; dmg[i] = dmg[last]; rad[i] = rad[last];
      owner[i] = owner[last]; kind[i] = kind[last]; flags[i] = flags[last];
    }
  }

  /**
   * Spawn a single pooled projectile. Returns slot index or -1 if pool full.
   * @param {{
   *   x: number, y: number, vx: number, vy: number,
   *   life?: number, damage?: number, radius?: number,
   *   owner?: number, kind?: number, pierce?: boolean,
   * }} spec
   */
  function spawn(spec) {
    if (count >= cap) return -1;
    const i = count++;
    x[i] = px[i] = spec.x;
    y[i] = py[i] = spec.y;
    vx[i] = spec.vx;
    vy[i] = spec.vy;
    life[i] = spec.life ?? 1.0;
    dmg[i] = spec.damage ?? 1;
    rad[i] = spec.radius ?? 2;
    owner[i] = spec.owner ?? 0;
    kind[i] = spec.kind ?? 0;
    flags[i] = spec.pierce ? 1 : 0;
    return i;
  }

  /**
   * Fire a registered weapon from `(ox, oy)` along angle `angleRad` (handles multi-pellet fans).
   * @param {string | WeaponDef} weaponOrId
   * @param {number} ox @param {number} oy
   * @param {number} angleRad
   * @param {{ owner?: number, kind?: number, speedScale?: number, damageScale?: number }} [opts]
   * @returns {number} number of pellets spawned
   */
  function fireWeapon(weaponOrId, ox, oy, angleRad, opts = {}) {
    const w = typeof weaponOrId === 'string' ? getWeapon(weaponOrId) : weaponOrId;
    const n = Math.max(1, w.pellets | 0);
    const spanRad = (w.spreadDeg * Math.PI) / 180;
    const spd = w.speed * (opts.speedScale ?? 1);
    const d = w.damage * (opts.damageScale ?? 1);
    const own = opts.owner ?? 0;
    const k = opts.kind ?? (w.id === 'spread' ? 1 : 0);
    let spawned = 0;

    for (let p = 0; p < n; p++) {
      const frac = n === 1 ? 0 : (p / (n - 1)) - 0.5;
      const a = angleRad + frac * spanRad;
      const idx = spawn({
        x: ox,
        y: oy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: w.life,
        damage: d,
        radius: w.radius,
        owner: own,
        kind: k,
        pierce: !!w.pierce,
      });
      if (idx >= 0) spawned++;
    }
    return spawned;
  }

  /**
   * Advance all active projectiles by `dt`, performing swept solid & target hit callbacks.
   * @param {number} dt
   * @param {{
   *   isSolid?: (x: number, y: number) => boolean,
   *   onSolidHit?: (x: number, y: number, i: number) => void,
   *   targets?: Array<{ x: number, y: number, w: number, h: number, dead?: boolean, team?: number, ref?: any }>,
   *   onTargetHit?: (target: any, hx: number, hy: number, damage: number, owner: number, kind: number) => boolean | void,
   *   bounds?: { x0: number, y0: number, x1: number, y1: number },
   * }} [opts]
   */
  function step(dt, opts = {}) {
    const isSolid = opts.isSolid;
    const onSolidHit = opts.onSolidHit;
    const targets = opts.targets;
    const onTargetHit = opts.onTargetHit;
    const bounds = opts.bounds;

    for (let i = count - 1; i >= 0; i--) {
      life[i] -= dt;
      if (life[i] <= 0) { removeAt(i); continue; }
      const x0 = x[i], y0 = y[i];
      const x1 = x0 + vx[i] * dt, y1 = y0 + vy[i] * dt;
      px[i] = x0; py[i] = y0;
      x[i] = x1; y[i] = y1;

      if (bounds && (x1 < bounds.x0 || x1 > bounds.x1 || y1 < bounds.y0 || y1 > bounds.y1)) {
        removeAt(i);
        continue;
      }

      if (isSolid && isSolid(x1, y1)) {
        onSolidHit?.(x1, y1, i);
        removeAt(i);
        continue;
      }

      if (targets && targets.length && onTargetHit) {
        let bestT = 2;
        let bestTarget = null;
        const own = owner[i];
        const r = rad[i];
        for (let j = 0; j < targets.length; j++) {
          const tgt = targets[j];
          if (tgt.dead) continue;
          if (tgt.team !== undefined && tgt.team === own) continue;
          const t = segHit(x0, y0, x1, y1, tgt.x, tgt.y, tgt.w, tgt.h, r);
          if (t >= 0 && t < bestT) {
            bestT = t;
            bestTarget = tgt;
          }
        }
        if (bestTarget) {
          const hx = x0 + (x1 - x0) * bestT;
          const hy = y0 + (y1 - y0) * bestT;
          const consumed = onTargetHit(bestTarget, hx, hy, dmg[i], own, kind[i]);
          if (consumed !== false && !(flags[i] & 1)) {
            removeAt(i);
          }
        }
      }
    }
  }

  return {
    get capacity() { return cap; },
    get count() { return count; },
    x, y, px, py, vx, vy, life, dmg, rad, owner, kind, flags,
    spawn,
    fireWeapon,
    step,
    removeAt,
    clear() { count = 0; },
    /** @param {(i: number, bx: number, by: number, bvx: number, bvy: number, own: number, k: number) => void} fn */
    forEachActive(fn) {
      for (let i = 0; i < count; i++) fn(i, x[i], y[i], vx[i], vy[i], owner[i], kind[i]);
    },
  };
}
