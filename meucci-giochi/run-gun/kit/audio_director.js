// @ts-check
// Scene & boss music director, low-HP heartbeat cadence, dynamic ambience/music ducking,
// and master volume / mute controls over `engine/audio/audio.js`.
// Zero-bundler relative ESM; strictly deterministic; Node-import-safe.

/**
 * @typedef {Object} DuckProfile
 * @property {number} musicAmount       0..1 music duck target passed to `audio.duck()`
 * @property {number} ambAmount         0..1 ambience attenuation multiplier (applied cleanly without mutating user baseline)
 * @property {number} hold              seconds held at ducked level
 * @property {number} attack            seconds to dip
 * @property {number} release           seconds to recover
 */

/** @type {Readonly<Record<string, Readonly<DuckProfile>>>} */
export const DUCK_PROFILES = Object.freeze({
  explosion: Object.freeze({ musicAmount: 0.60, ambAmount: 0.45, hold: 0.25, attack: 0.03, release: 0.45 }),
  bossRoar: Object.freeze({ musicAmount: 0.35, ambAmount: 0.30, hold: 0.55, attack: 0.05, release: 0.65 }),
  playerHurt: Object.freeze({ musicAmount: 0.40, ambAmount: 0.40, hold: 0.35, attack: 0.03, release: 0.45 }),
  bossKill: Object.freeze({ musicAmount: 0.20, ambAmount: 0.20, hold: 1.00, attack: 0.05, release: 0.90 }),
  stinger: Object.freeze({ musicAmount: 0.30, ambAmount: 0.50, hold: 0.70, attack: 0.05, release: 0.75 }),
});

/**
 * @typedef {Object} AudioDirectorOptions
 * @property {string} [bossTrack]                     default boss music id (default 'music_boss')
 * @property {Record<string, string>} [sceneMusic]    optional sceneId -> default music id map
 * @property {string} [lowHpSfx]                      low-HP cue id (default 'low_hp')
 * @property {number} [lowHpInterval]                 seconds between low-HP pulses (default 1.2)
 * @property {number} [lowHpThreshold]                HP <= threshold triggers pulse (default 1)
 * @property {string | null} [storageKey]             localStorage key for master/mute persistence (default 'rungun.audio')
 * @property {Storage | null} [storage]               injectable storage for tests
 */

const clamp01 = (/** @type {number} */ v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Create an audio director wrapping `engine/audio/audio.js`.
 * Null-safe: works identically when `audio` is null/undefined or muted in Node tests.
 *
 * @param {any} audio
 * @param {AudioDirectorOptions} [opts]
 */
export function createAudioDirector(audio, opts = {}) {
  const bossTrackDefault = opts.bossTrack ?? 'music_boss';
  const sceneMusicMap = opts.sceneMusic ?? {};
  const lowHpSfx = opts.lowHpSfx ?? 'low_hp';
  const defaultLowHpInterval = Math.max(0.25, opts.lowHpInterval ?? 1.2);
  const defaultLowHpThreshold = opts.lowHpThreshold ?? 1;
  const storageKey = opts.storageKey === undefined ? 'rungun.audio' : opts.storageKey;
  const storage = opts.storage !== undefined
    ? opts.storage
    : (typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null);

  let currentScene = /** @type {string | null} */ (null);
  let savedMusic = /** @type {string | null} */ (null);
  let inBoss = false;
  let paused = false;

  // Low-HP pulse state
  let lowHpTimer = 0;
  let lowHpCount = 0;

  // Dynamic ambience ducking envelope (audio.duck() only ducks music; director also ducks ambience cleanly)
  let baseAmbience = typeof audio?.getVolume === 'function' ? audio.getVolume('ambience') : 0.8;
  let ambDuckScale = 1;
  let ambDuckTarget = 1;
  let ambDuckHold = 0;
  let ambDuckRelease = 0.5;
  let ambDuckActive = false;

  // Master volume / mute baseline (restored from storage if present)
  let masterVol = typeof audio?.getVolume === 'function' ? audio.getVolume('master') : 1;
  let muted = !!audio?.muted;

  if (storageKey && storage) {
    try {
      const raw = storage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.master === 'number') {
            masterVol = clamp01(parsed.master);
            audio?.setVolume?.('master', masterVol);
          }
          if (typeof parsed.muted === 'boolean') {
            muted = parsed.muted;
            audio?.setMuted?.(muted);
          }
        }
      }
    } catch { /* ignore storage errors */ }
  }

  function persist() {
    if (!storageKey || !storage) return;
    try {
      storage.setItem(storageKey, JSON.stringify({ master: masterVol, muted }));
    } catch { /* ignore storage errors */ }
  }

  function syncAmbienceBus() {
    if (typeof audio?.setVolume === 'function') {
      audio.setVolume('ambience', clamp01(baseAmbience * ambDuckScale));
    }
  }

  const director = {
    get scene() { return currentScene; },
    get inBoss() { return inBoss; },
    get paused() { return paused; },
    get muted() { return muted; },
    get masterVolume() { return masterVol; },
    get ambienceDuck() { return ambDuckScale; },
    get lowHpPulses() { return lowHpCount; },

    /**
     * Enter a scene (crossfades scene music + ambience and resets boss override).
     * @param {string} sceneId
     * @param {{ fade?: number, music?: string | null, ambience?: string | null }} [o]
     */
    enterScene(sceneId, o = {}) {
      currentScene = sceneId;
      inBoss = false;
      lowHpTimer = 0;
      const fade = o.fade ?? 1.5;
      if (audio && typeof audio.setScene === 'function') {
        audio.setScene(sceneId, { fade });
      }
      if (o.music !== undefined) {
        savedMusic = o.music;
        audio?.playMusic?.(o.music, { fade });
      } else {
        savedMusic = sceneMusicMap[sceneId] ?? audio?.stats?.()?.musicWanted ?? null;
      }
      if (o.ambience !== undefined) {
        audio?.playAmbience?.(o.ambience, { fade });
      }
    },

    /**
     * Crossfade into boss music while remembering the active scene's track for `exitBoss()`.
     * @param {string} [trackId]
     * @param {{ fade?: number }} [o]
     */
    enterBoss(trackId = bossTrackDefault, o = {}) {
      if (!inBoss) {
        const currentWanted = audio?.stats?.()?.musicWanted;
        if (currentWanted && currentWanted !== trackId) savedMusic = currentWanted;
        else if (currentScene && sceneMusicMap[currentScene]) savedMusic = sceneMusicMap[currentScene];
      }
      inBoss = true;
      audio?.playMusic?.(trackId, { fade: o.fade ?? 0.8 });
    },

    /**
     * Restore the scene track after a boss fight ends or resets.
     * @param {{ fade?: number, music?: string | null }} [o]
     */
    exitBoss(o = {}) {
      if (!inBoss) return;
      inBoss = false;
      const fade = o.fade ?? 1.2;
      const restore = o.music !== undefined ? o.music : savedMusic;
      if (restore !== null && restore !== undefined) {
        audio?.playMusic?.(restore, { fade });
      } else if (currentScene && typeof audio?.setScene === 'function') {
        audio.setScene(currentScene, { fade });
      }
    },

    /**
     * Periodic low-HP heartbeat/pulse when `hp <= threshold` (no spam).
     * Call once per fixed tick with `dt`. Returns `true` on ticks when a pulse fired.
     *
     * @param {number} hp
     * @param {number} dt
     * @param {{ threshold?: number, interval?: number, gain?: number, active?: boolean, x?: number, y?: number }} [o]
     */
    lowHpTick(hp, dt, o = {}) {
      const active = o.active !== false && !paused;
      const threshold = o.threshold ?? defaultLowHpThreshold;
      const interval = Math.max(0.25, o.interval ?? defaultLowHpInterval);

      if (!active || hp <= 0 || hp > threshold) {
        lowHpTimer = 0;
        return false;
      }

      if (lowHpTimer <= 0) {
        const gain = o.gain ?? 0.45;
        if (o.x !== undefined && o.y !== undefined && typeof audio?.play === 'function') {
          audio.play(lowHpSfx, { x: o.x, y: o.y, gain });
        } else if (typeof audio?.ui === 'function') {
          audio.ui(lowHpSfx, gain);
        } else {
          audio?.play?.(lowHpSfx, { gain, bus: 'ui' });
        }
        lowHpCount++;
        lowHpTimer = interval;
        return true;
      }

      lowHpTimer = Math.max(0, lowHpTimer - Math.max(0, dt));
      return false;
    },

    /**
     * Dynamically duck music + ambience briefly for a named event or custom profile.
     * @param {keyof typeof DUCK_PROFILES | string | DuckProfile} event
     * @param {Partial<DuckProfile>} [overrides]
     */
    duckFor(event, overrides = undefined) {
      const base = typeof event === 'string'
        ? (DUCK_PROFILES[event] ?? DUCK_PROFILES.explosion)
        : event;
      if (!base) return;

      const musicAmount = clamp01(overrides?.musicAmount ?? base.musicAmount ?? 0.5);
      const ambAmount = clamp01(overrides?.ambAmount ?? base.ambAmount ?? 0.5);
      const hold = Math.max(0, overrides?.hold ?? base.hold ?? 0.3);
      const attack = Math.max(0.01, overrides?.attack ?? base.attack ?? 0.04);
      const release = Math.max(0.05, overrides?.release ?? base.release ?? 0.5);

      audio?.duck?.(musicAmount, hold, attack, release);

      if (ambAmount < 1) {
        if (!ambDuckActive && typeof audio?.getVolume === 'function') {
          baseAmbience = audio.getVolume('ambience');
        }
        ambDuckActive = true;
        if (ambAmount < ambDuckTarget) ambDuckTarget = ambAmount;
        if (ambAmount < ambDuckScale) ambDuckScale = ambAmount;
        if (hold > ambDuckHold) ambDuckHold = hold;
        ambDuckRelease = Math.max(ambDuckRelease, release);
        syncAmbienceBus();
      }
    },

    /**
     * Advance ambience duck recovery deterministically (call once per tick in scene update).
     * @param {number} dt
     */
    update(dt) {
      if (!ambDuckActive || !(dt > 0)) return;
      if (ambDuckHold > 0) {
        ambDuckHold = Math.max(0, ambDuckHold - dt);
        return;
      }
      const step = dt / Math.max(0.05, ambDuckRelease);
      ambDuckScale = Math.min(1, ambDuckScale + step);
      syncAmbienceBus();
      if (ambDuckScale >= 1 - 1e-6) {
        ambDuckScale = 1;
        ambDuckTarget = 1;
        ambDuckActive = false;
        syncAmbienceBus();
      }
    },

    /**
     * Toggle pause low-pass filter on music + ambience.
     * @param {boolean} flag
     */
    setPause(flag) {
      paused = !!flag;
      audio?.setLowpass?.(paused ? 'pause' : 'off');
    },

    /**
     * Set master volume (0..1) and persist.
     * @param {number} v
     */
    setMasterVolume(v) {
      masterVol = clamp01(Number(v) || 0);
      audio?.setVolume?.('master', masterVol);
      persist();
      return masterVol;
    },

    /**
     * Set mute state and persist.
     * @param {boolean} flag
     */
    setMuted(flag) {
      muted = !!flag;
      audio?.setMuted?.(muted);
      persist();
      return muted;
    },

    /** Toggle mute and persist. Returns new muted state. */
    toggleMute() {
      return director.setMuted(!muted);
    },

    /** Restore ambience bus immediately (call on scene exit / teardown). */
    resetDuck() {
      if (!ambDuckActive) return;
      ambDuckScale = 1;
      ambDuckTarget = 1;
      ambDuckHold = 0;
      ambDuckActive = false;
      syncAmbienceBus();
    },
  };

  return director;
}
