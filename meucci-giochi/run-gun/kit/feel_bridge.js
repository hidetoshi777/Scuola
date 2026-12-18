// @ts-check
// Declarative game-feel bridge: hitstop (via app.loop so input buffers never age out),
// camera trauma & directional kicks, WebAudio ducking, and optional gamepad rumble.
// Zero-bundler relative ESM; strictly deterministic; Node-import-safe.

import { createFeel } from '../engine/app/feel.js';

/**
 * @typedef {Object} RumbleSpec
 * @property {number} ms               duration in milliseconds
 * @property {number} weak             0..1 high-frequency motor
 * @property {number} strong           0..1 low-frequency motor
 *
 * @typedef {Object} DuckSpec
 * @property {number} amount           0..1 target gain
 * @property {number} hold             hold duration seconds
 * @property {number} [attack]         attack seconds (default 0.05)
 * @property {number} [release]        release seconds (default 0.5)
 *
 * @typedef {Object} JuicePreset
 * @property {number} [hitstop]        frozen ticks (via app.loop.hitstop)
 * @property {number} [trauma]         camera trauma 0..1
 * @property {[number, number]} [kick] base directional camera kick [dx, dy] px
 * @property {{ scale: number, ticks: number }} [slowmo]
 * @property {string} [sfx]            default sound id
 * @property {number} [gain]
 * @property {number} [pitch]
 * @property {string} [particles]      optional particle burst name
 * @property {DuckSpec} [duck]         optional audio ducking envelope
 * @property {RumbleSpec} [rumble]     optional gamepad dual-rumble
 */

/**
 * Canonical Run & Gun impact & juice presets (calibrated to audit #7, critic #11, LOOK.md).
 * @type {Readonly<Record<string, Readonly<JuicePreset>>>}
 */
export const JUICE_PRESETS = Object.freeze({
  blasterHit: Object.freeze({
    hitstop: 0,
    trauma: 0.04,
    kick: /** @type {[number, number]} */ (Object.freeze([0.5, 0])),
    sfx: 'hit_metal',
    rumble: Object.freeze({ ms: 25, weak: 0.12, strong: 0.05 }),
  }),
  blasterKill: Object.freeze({
    hitstop: 2,
    trauma: 0.16,
    kick: /** @type {[number, number]} */ (Object.freeze([1.5, -0.5])),
    sfx: 'boom_small',
    rumble: Object.freeze({ ms: 60, weak: 0.30, strong: 0.18 }),
  }),
  spreadHit: Object.freeze({
    hitstop: 1,
    trauma: 0.08,
    kick: /** @type {[number, number]} */ (Object.freeze([1.0, 0])),
    sfx: 'hit_metal',
    rumble: Object.freeze({ ms: 35, weak: 0.20, strong: 0.10 }),
  }),
  spreadKill: Object.freeze({
    hitstop: 3,
    trauma: 0.24,
    kick: /** @type {[number, number]} */ (Object.freeze([2.2, -0.8])),
    sfx: 'boom_small',
    rumble: Object.freeze({ ms: 85, weak: 0.45, strong: 0.30 }),
  }),
  armorRicochet: Object.freeze({
    hitstop: 0,
    trauma: 0.05,
    kick: /** @type {[number, number]} */ (Object.freeze([-0.8, -0.4])),
    sfx: 'hit_metal',
    pitch: 1.35,
    rumble: Object.freeze({ ms: 20, weak: 0.18, strong: 0.04 }),
  }),
  playerHurt: Object.freeze({
    hitstop: 4,
    trauma: 0.40,
    kick: /** @type {[number, number]} */ (Object.freeze([3.0, -1.5])),
    sfx: 'hurt',
    duck: Object.freeze({ amount: 0.35, hold: 0.35, attack: 0.04, release: 0.45 }),
    rumble: Object.freeze({ ms: 160, weak: 0.65, strong: 0.55 }),
  }),
  bossPart: Object.freeze({
    hitstop: 8,
    trauma: 0.60,
    kick: /** @type {[number, number]} */ (Object.freeze([4.0, -2.5])),
    slowmo: Object.freeze({ scale: 0.5, ticks: 10 }),
    sfx: 'boom_big',
    duck: Object.freeze({ amount: 0.30, hold: 0.55, attack: 0.05, release: 0.60 }),
    rumble: Object.freeze({ ms: 240, weak: 0.80, strong: 0.75 }),
  }),
  bossKill: Object.freeze({
    hitstop: 12,
    trauma: 0.75,
    kick: /** @type {[number, number]} */ (Object.freeze([5.0, -3.5])),
    slowmo: Object.freeze({ scale: 0.35, ticks: 24 }),
    sfx: 'boom_big',
    duck: Object.freeze({ amount: 0.20, hold: 1.0, attack: 0.05, release: 0.90 }),
    rumble: Object.freeze({ ms: 420, weak: 0.95, strong: 1.0 }),
  }),
  hardLand: Object.freeze({
    hitstop: 0,
    trauma: 0.14,
    kick: /** @type {[number, number]} */ (Object.freeze([0, 3.0])),
    sfx: 'land',
    rumble: Object.freeze({ ms: 45, weak: 0.25, strong: 0.15 }),
  }),
  mechStomp: Object.freeze({
    hitstop: 3,
    trauma: 0.45,
    kick: /** @type {[number, number]} */ (Object.freeze([0, 4.0])),
    sfx: 'boom_small',
    duck: Object.freeze({ amount: 0.45, hold: 0.30, attack: 0.04, release: 0.40 }),
    rumble: Object.freeze({ ms: 180, weak: 0.70, strong: 0.65 }),
  }),
});

/**
 * Default browser Gamepad API dual-rumble driver (safe no-op when unsupported or in Node).
 * @param {RumbleSpec} spec
 */
export function playGamepadRumble(spec) {
  if (!spec || !(spec.ms > 0)) return;
  const g = /** @type {any} */ (globalThis);
  const getPads = g.navigator && typeof g.navigator.getGamepads === 'function'
    ? () => g.navigator.getGamepads()
    : null;
  if (!getPads) return;
  try {
    const pads = getPads();
    if (!pads) return;
    for (let i = 0; i < pads.length; i++) {
      const pad = pads[i];
      const act = pad && pad.vibrationActuator;
      if (act && typeof act.playEffect === 'function') {
        act.playEffect('dual-rumble', {
          startDelay: 0,
          duration: Math.max(10, Math.round(spec.ms)),
          weakMagnitude: Math.max(0, Math.min(1, spec.weak)),
          strongMagnitude: Math.max(0, Math.min(1, spec.strong)),
        }).catch?.(() => {});
      }
    }
  } catch { /* ignore unsupported gamepad rumble */ }
}

/**
 * @typedef {Object} FeelBridgeOptions
 * @property {any} [app]                   createApp instance (supplies loop, events, audio when omitted)
 * @property {any} [cam]                   camera ({ addTrauma, kick })
 * @property {any} [camera]                alias for `cam`
 * @property {any} [loop]                  loop ({ hitstop, slowMo })
 * @property {any} [events]                event bus (optional auto-subscribe)
 * @property {any} [audio]                 audio ({ play, duck, sfxLoop }) or audio director
 * @property {(name: string, x: number, y: number, e: any) => void} [burst] particle hook
 * @property {boolean | ((spec: RumbleSpec, name: string, payload: any) => void)} [rumble]
 *   true (default: Gamepad API), false (disabled), or custom handler
 * @property {Record<string, JuicePreset>} [presets] extra/override presets merged onto `JUICE_PRESETS`
 * @property {boolean} [enabled]           default true
 * @property {boolean} [playSfx]           let createFeel emit preset `sfx` automatically (default false so callers avoid duplicate SFX)
 */

/**
 * Create a unified feel bridge around `engine/app/feel.js` (`createFeel`).
 * Same-tick rule: multiple impacts on the same tick take the MAX hitstop, trauma, kick, rumble, and strongest duck.
 * Hitstop routes through `app.loop.hitstop(ticks)` so `app.input` buffers never age out during hitstop.
 *
 * @param {FeelBridgeOptions} [opts]
 */
export function createFeelBridge(opts = {}) {
  const app = opts.app ?? null;
  const camera = opts.cam ?? opts.camera ?? null;
  const loop = opts.loop ?? app?.loop ?? null;
  const events = opts.events ?? null;
  const audio = opts.audio ?? app?.audio ?? null;
  const playSfx = opts.playSfx === true;
  const rumbleFn = opts.rumble === false
    ? null
    : typeof opts.rumble === 'function'
      ? opts.rumble
      : playGamepadRumble;

  /** @type {Record<string, JuicePreset>} */
  const presets = { ...JUICE_PRESETS, ...(opts.presets || {}) };

  /** Build a `createFeel` table with directional kick support (`payload.dir` or `payload.kick`). */
  /** @type {Record<string, any>} */
  const table = {};
  for (const [name, p] of Object.entries(presets)) {
    table[name] = {
      sfx: playSfx ? (/** @type {any} */ e) => (e && e.silent ? null : (e && e.sfx) ?? p.sfx ?? null) : undefined,
      gain: p.gain,
      pitch: p.pitch,
      particles: p.particles,
      trauma: (/** @type {any} */ e) => (e && e.trauma !== undefined ? e.trauma : p.trauma ?? 0) * (e && e.scale !== undefined ? e.scale : 1),
      hitstop: (/** @type {any} */ e) => (e && e.hitstop !== undefined ? e.hitstop : p.hitstop ?? 0),
      slowmo: (/** @type {any} */ e) => (e && e.slowmo !== undefined ? e.slowmo : p.slowmo ?? null),
      kick: (/** @type {any} */ e) => {
        if (e && Array.isArray(e.kick)) return e.kick;
        const base = p.kick;
        if (!base) return null;
        const dir = e && e.dir !== undefined ? (e.dir < 0 ? -1 : 1) : 1;
        const sc = e && e.scale !== undefined ? e.scale : 1;
        return [base[0] * dir * sc, base[1] * sc];
      },
    };
  }

  const feel = createFeel({
    table,
    events: events ?? undefined,
    audio: audio ?? undefined,
    camera: camera ?? undefined,
    loop: loop ?? undefined,
    burst: opts.burst,
    enabled: opts.enabled,
  });

  // Pending same-tick rumble & duck (max/strongest wins, applied once on tick())
  /** @type {RumbleSpec | null} */
  let pendingRumble = null;
  let pendingRumbleName = '';
  /** @type {any} */
  let pendingRumblePayload = null;
  /** @type {DuckSpec | null} */
  let pendingDuck = null;

  /** @param {string} name @param {any} [payload] */
  function queueExtras(name, payload) {
    const p = presets[name];
    if (!p) return;
    const r = (payload && payload.rumble) || p.rumble;
    if (r && r.ms > 0) {
      const mag = Math.max(r.strong ?? 0, r.weak ?? 0);
      const curMag = pendingRumble ? Math.max(pendingRumble.strong ?? 0, pendingRumble.weak ?? 0) : -1;
      if (!pendingRumble || mag > curMag || (mag === curMag && r.ms > pendingRumble.ms)) {
        pendingRumble = r;
        pendingRumbleName = name;
        pendingRumblePayload = payload ?? null;
      }
    }
    const d = (payload && payload.duck) || p.duck;
    if (d) {
      // Lower `amount` = stronger duck; ties prefer longer `hold`
      if (!pendingDuck || d.amount < pendingDuck.amount || (d.amount === pendingDuck.amount && d.hold > pendingDuck.hold)) {
        pendingDuck = d;
      }
    }
  }

  const bridge = {
    feel,
    presets,
    get enabled() { return feel.enabled; },
    set enabled(v) { feel.enabled = !!v; },
    get stats() { return feel.stats; },

    /**
     * Queue a named juice preset for the current tick (max-aggregated until `tick()`).
     * @param {string} name
     * @param {{ x?: number, y?: number, dir?: number, scale?: number, trauma?: number, hitstop?: number, kick?: [number, number], silent?: boolean, sfx?: string, duck?: DuckSpec, rumble?: RumbleSpec }} [payload]
     */
    trigger(name, payload = undefined) {
      if (!feel.enabled || !presets[name]) return false;
      feel.handle(name, payload ?? {});
      queueExtras(name, payload);
      return true;
    },

    /** Alias matching `createFeel.handle(type, e)` for drop-in use. */
    handle(/** @type {string} */ type, /** @type {any} */ payload = {}) {
      if (!feel.enabled) return;
      feel.handle(type, payload);
      queueExtras(type, payload);
    },

    /**
     * Trigger AND flush immediately (convenience for callers that do not register `app.feel = bridge`).
     * @param {string} name
     * @param {any} [payload]
     */
    now(name, payload = undefined) {
      if (!bridge.trigger(name, payload)) return null;
      return bridge.tick();
    },

    /**
     * Apply the strongest queued trauma, kick, hitstop, slowmo, audio duck, and gamepad rumble for this tick.
     * Compatible with `app.feel = feelBridge` (called automatically once per fixed tick).
     */
    tick() {
      const applied = feel.tick();
      if (pendingDuck && audio && typeof audio.duck === 'function') {
        audio.duck(
          pendingDuck.amount,
          pendingDuck.hold,
          pendingDuck.attack ?? 0.05,
          pendingDuck.release ?? 0.5,
        );
      }
      if (pendingRumble && rumbleFn) {
        rumbleFn(pendingRumble, pendingRumbleName, pendingRumblePayload);
      }
      pendingDuck = null;
      pendingRumble = null;
      pendingRumbleName = '';
      pendingRumblePayload = null;
      return applied;
    },

    dispose() {
      pendingDuck = null;
      pendingRumble = null;
      feel.dispose();
    },
  };

  return bridge;
}
