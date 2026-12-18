// @ts-check
// Arcade score loop: kill-chain combo multiplier (x1..x4, 3.5 s decay, reset on hurt),
// floating world-space score popups, end-of-level S/A/B/C rank medals, and /punteggi + localStorage merger.
// Zero-bundler relative ESM; strictly deterministic; Node-import-safe.

export const LS_SCORES_KEY = 'rungun.punteggi';
export const LS_RANKS_KEY = 'rungun.gradi';
export const RANK_ORDER = Object.freeze({ C: 0, B: 1, A: 2, S: 3 });

/** @typedef {'S' | 'A' | 'B' | 'C'} RankMedal */

/**
 * @typedef {Object} ScorePopup
 * @property {string} text
 * @property {number} x
 * @property {number} y
 * @property {number} vy
 * @property {number} age
 * @property {number} life
 * @property {number} color
 * @property {boolean} isCombo
 */

/**
 * @typedef {Object} ScoreLoopOptions
 * @property {number} [initialScore]    starting score (default 0)
 * @property {number} [comboDecay]      seconds before combo resets (default 3.5)
 * @property {number} [maxMultiplier]   cap on kill-chain multiplier (default 4)
 * @property {number} [maxPopups]       max concurrent floating popups (default 32)
 * @property {number} [popupColor]      default popup color 0xRRGGBB (default 0xf4f0e8)
 * @property {number} [comboColor]      combo badge popup color 0xRRGGBB (default 0xffd048)
 */

/**
 * Map kill chain count to multiplier `1..maxMultiplier`:
 * chain 0..1 -> x1, 2..3 -> x2, 4..6 -> x3, 7+ -> x4.
 * @param {number} chain
 * @param {number} [maxMult]
 */
export function multiplierForChain(chain, maxMult = 4) {
  let m = 1;
  if (chain >= 7) m = 4;
  else if (chain >= 4) m = 3;
  else if (chain >= 2) m = 2;
  return Math.min(maxMult, m);
}

/**
 * Compute end-of-level `S / A / B / C` rank medal and breakdown from run telemetry.
 *
 * @param {{
 *   score: number,
 *   kills?: number,
 *   totalEnemies?: number,
 *   maxChain?: number,
 *   deaths?: number,
 *   hitsTaken?: number,
 *   elapsed?: number,
 *   parTime?: number,
 *   stealthBonus?: number,
 *   nearMissCount?: number,
 * }} stats
 */
export function computeLevelRank(stats) {
  const score = Math.max(0, Math.round(stats.score || 0));
  const kills = Math.max(0, Math.floor(stats.kills || 0));
  const totalEnemies = Math.max(0, Math.floor(stats.totalEnemies || 0));
  const maxChain = Math.max(0, Math.floor(stats.maxChain || 0));
  const deaths = Math.max(0, Math.floor(stats.deaths || 0));
  const hitsTaken = Math.max(0, Math.floor(stats.hitsTaken || 0));
  const elapsed = Math.max(0, Number(stats.elapsed || 0));
  const parTime = Math.max(1, Number(stats.parTime || 90));
  const stealthBonus = Math.max(0, Math.round(stats.stealthBonus || 0));
  const nearMissCount = Math.max(0, Math.floor(stats.nearMissCount || 0));
  const nearMissBonus = nearMissCount * 150;

  // Time bonus: up to 1200 pts for beating par time cleanly
  const timeRatio = Math.max(0, Math.min(1, (parTime * 1.4 - elapsed) / (parTime * 0.8)));
  const timeBonus = Math.round(timeRatio * 1200);
  const noDeathBonus = deaths === 0 ? 1000 : 0;
  const totalScore = score + timeBonus + noDeathBonus + stealthBonus + nearMissBonus;

  // Weighted 0..100 rank points:
  // - Survival (40 pts): 40 if 0 deaths & <=1 hit, 34 if 0 deaths, 26 if 1 death, 12 if 2 deaths, 0 if 3+
  // - Speed (25 pts): 0..25 from timeRatio
  // - Combat / kills & chain (25 pts): kill ratio (or kill count) + chain bonus
  // - Flair / stealth & near-miss (10 pts)
  const survivalPts = deaths === 0 ? (hitsTaken <= 1 ? 40 : 34) : deaths === 1 ? 26 : deaths === 2 ? 12 : 0;
  const speedPts = Math.round(timeRatio * 25);
  const killFrac = totalEnemies > 0 ? Math.min(1, kills / totalEnemies) : Math.min(1, kills / 12);
  const chainPts = Math.min(7, maxChain);
  const combatPts = Math.min(25, Math.round(killFrac * 18) + chainPts);
  const flairPts = Math.min(10, Math.round((stealthBonus + nearMissBonus) / 100));
  const rankPoints = Math.min(100, survivalPts + speedPts + combatPts + flairPts);

  /** @type {RankMedal} */
  let rank = 'C';
  if (deaths === 0 && rankPoints >= 80) rank = 'S';
  else if (deaths <= 1 && rankPoints >= 60) rank = 'A';
  else if (rankPoints >= 35) rank = 'B';

  return {
    score,
    totalScore,
    kills,
    totalEnemies,
    maxChain,
    deaths,
    hitsTaken,
    elapsed,
    parTime,
    timeBonus,
    noDeathBonus,
    stealthBonus,
    nearMissCount,
    nearMissBonus,
    rankPoints,
    rank,
  };
}

/**
 * Create a live gameplay score & combo state tracker.
 * @param {ScoreLoopOptions} [opts]
 */
export function createScoreLoop(opts = {}) {
  const comboDecay = Math.max(0.2, opts.comboDecay ?? 3.5);
  const maxMultiplier = Math.max(1, Math.round(opts.maxMultiplier ?? 4));
  const maxPopups = Math.max(4, Math.round(opts.maxPopups ?? 32));
  const popupColor = opts.popupColor ?? 0xf4f0e8;
  const comboColor = opts.comboColor ?? 0xffd048;

  let score = Math.max(0, Math.round(opts.initialScore ?? 0));
  let chain = 0;
  let maxChain = 0;
  let multiplier = 1;
  let comboTimer = 0;
  let kills = 0;
  let deaths = 0;
  let hitsTaken = 0;
  let elapsed = 0;
  let stealthBonus = 0;
  let nearMissCount = 0;

  /** @type {ScorePopup[]} */
  const popups = [];

  /**
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {{ color?: number, life?: number, vy?: number, isCombo?: boolean }} [p]
   */
  function spawnPopup(text, x, y, p = {}) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (popups.length >= maxPopups) popups.shift();
    popups.push({
      text,
      x,
      y,
      vy: p.vy ?? -22,
      age: 0,
      life: p.life ?? (p.isCombo ? 0.95 : 0.75),
      color: p.color ?? (p.isCombo ? comboColor : popupColor),
      isCombo: !!p.isCombo,
    });
  }

  const loop = {
    popups,
    get score() { return score; },
    get chain() { return chain; },
    get maxChain() { return maxChain; },
    get multiplier() { return multiplier; },
    get comboTimer() { return comboTimer; },
    get comboFrac() { return comboTimer > 0 ? Math.min(1, comboTimer / comboDecay) : 0; },
    get kills() { return kills; },
    get deaths() { return deaths; },
    get hitsTaken() { return hitsTaken; },
    get elapsed() { return elapsed; },
    get stealthBonus() { return stealthBonus; },
    get nearMissCount() { return nearMissCount; },

    /**
     * Record a kill, advance combo chain, refresh decay timer, and spawn floating popup(s).
     * @param {number} basePoints
     * @param {{ x?: number, y?: number, color?: number }} [pos]
     * @returns {{ awarded: number, multiplier: number, chain: number, leveledUp: boolean }}
     */
    addKill(basePoints, pos = undefined) {
      const prevMult = multiplier;
      kills++;
      chain++;
      if (chain > maxChain) maxChain = chain;
      multiplier = multiplierForChain(chain, maxMultiplier);
      comboTimer = comboDecay;
      const awarded = Math.max(0, Math.round((basePoints || 0) * multiplier));
      score += awarded;
      const leveledUp = multiplier > prevMult;

      if (pos && pos.x !== undefined && pos.y !== undefined) {
        if (awarded > 0) spawnPopup(`+${awarded}`, pos.x, pos.y, { color: pos.color ?? popupColor });
        if (leveledUp) spawnPopup(`x${multiplier}!`, pos.x, pos.y - 10, { color: comboColor, isCombo: true, vy: -28 });
      }
      return { awarded, multiplier, chain, leveledUp };
    },

    /**
     * Add non-kill bonus points (pickups, stealth, near-miss) without altering kill chain.
     * @param {number} points
     * @param {{ x?: number, y?: number, label?: string, color?: number, stealth?: boolean, nearMiss?: boolean }} [o]
     */
    addBonus(points, o = undefined) {
      const pts = Math.max(0, Math.round(points || 0));
      score += pts;
      if (o?.stealth) stealthBonus += pts;
      if (o?.nearMiss) nearMissCount++;
      if (o && o.x !== undefined && o.y !== undefined) {
        const txt = o.label ?? (pts > 0 ? `+${pts}` : '');
        if (txt) spawnPopup(txt, o.x, o.y, { color: o.color ?? comboColor });
      }
      return pts;
    },

    /** Reset active combo chain when the player takes damage. */
    onPlayerHurt() {
      hitsTaken++;
      chain = 0;
      multiplier = 1;
      comboTimer = 0;
    },

    /** Record player death and reset active combo chain. */
    onPlayerDeath() {
      deaths++;
      loop.onPlayerHurt();
    },

    /** Advance combo decay timer, elapsed level time, and floating popup motion. @param {number} dt */
    update(dt) {
      if (!(dt > 0)) return;
      elapsed += dt;
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 1e-9) {
          comboTimer = 0;
          chain = 0;
          multiplier = 1;
        }
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.age += dt;
        p.y += p.vy * dt;
        p.vy *= Math.max(0, 1 - dt * 2.5);
        if (p.age >= p.life) popups.splice(i, 1);
      }
    },

    /**
     * Compute end-of-level summary & `S/A/B/C` rank medal.
     * @param {{ parTime?: number, totalEnemies?: number, stealthBonus?: number, nearMissCount?: number }} [o]
     */
    summarize(o = {}) {
      return computeLevelRank({
        score,
        kills,
        totalEnemies: o.totalEnemies ?? 0,
        maxChain,
        deaths,
        hitsTaken,
        elapsed,
        parTime: o.parTime ?? 90,
        stealthBonus: stealthBonus + (o.stealthBonus ?? 0),
        nearMissCount: nearMissCount + (o.nearMissCount ?? 0),
      });
    },

    /** Reset all counters (start of level / retry). @param {number} [startScore] */
    reset(startScore = 0) {
      score = Math.max(0, Math.round(startScore));
      chain = 0;
      maxChain = 0;
      multiplier = 1;
      comboTimer = 0;
      kills = 0;
      deaths = 0;
      hitsTaken = 0;
      elapsed = 0;
      stealthBonus = 0;
      nearMissCount = 0;
      popups.length = 0;
    },
  };

  return loop;
}

/**
 * Pure helper to merge a score + `S/A/B/C` rank into a leaderboard object compatible with `menu.js` and `/punteggi`.
 * Preserves existing `{ nome, punti, data }` fields while attaching optional `rank` and best medal in `gradi[livello]`.
 *
 * @param {{ livelli?: Record<string, any[]>, ultimo_nome?: string, gradi?: Record<string, RankMedal> } | null | undefined} store
 * @param {{ livello: string, nome: string, punti: number, rank?: RankMedal, data?: string }} entry
 */
export function mergeScoreWithRank(store, entry) {
  const livelli = { ...(store?.livelli || {}) };
  const gradi = { ...(store?.gradi || {}) };
  const liv = String(entry.livello || '').replace(/[^a-z0-9_]/gi, '').slice(0, 24);
  const nome = String(entry.nome || 'ROS').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 3) || 'ROS';
  const punti = Math.max(0, Math.floor(Number(entry.punti) || 0));
  const rank = entry.rank && entry.rank in RANK_ORDER ? entry.rank : undefined;

  if (liv) {
    const list = (livelli[liv] ? livelli[liv].slice() : []);
    /** @type {any} */
    const rec = { nome, punti };
    if (rank) rec.rank = rank;
    if (entry.data) rec.data = entry.data;
    list.push(rec);
    list.sort((a, b) => (b.punti || 0) - (a.punti || 0));
    if (list.length > 10) list.length = 10;
    livelli[liv] = list;

    if (rank) {
      const prev = gradi[liv];
      if (!prev || RANK_ORDER[rank] > RANK_ORDER[prev]) gradi[liv] = rank;
    }
  }

  return { livelli, ultimo_nome: nome, gradi };
}

/**
 * Persist a level score + rank to `/punteggi` (when server is active) AND merge the medal into `localStorage`.
 *
 * @param {{
 *   livello: string,
 *   nome: string,
 *   punti: number,
 *   rank?: RankMedal,
 *   fetchFn?: typeof fetch | null,
 *   storage?: Storage | null,
 *   storageKey?: string,
 *   ranksKey?: string,
 * }} o
 */
export async function saveScoreWithRank(o) {
  const fetchFn = o.fetchFn !== undefined ? o.fetchFn : (typeof globalThis.fetch === 'function' ? globalThis.fetch : null);
  const storage = o.storage !== undefined ? o.storage : (globalThis.localStorage ?? null);
  const storageKey = o.storageKey ?? LS_SCORES_KEY;
  const ranksKey = o.ranksKey ?? LS_RANKS_KEY;

  let localData = { livelli: {}, ultimo_nome: o.nome || 'ROS', gradi: {} };
  if (storage) {
    try {
      const parsed = JSON.parse(storage.getItem(storageKey) || '{}');
      const parsedRanks = JSON.parse(storage.getItem(ranksKey) || '{}');
      localData = {
        livelli: parsed.livelli || {},
        ultimo_nome: parsed.ultimo_nome || o.nome || 'ROS',
        gradi: { ...(parsed.gradi || {}), ...(parsedRanks || {}) },
      };
    } catch { /* ignore corrupt storage */ }
  }

  let serverData = null;
  if (fetchFn) {
    try {
      const res = await fetchFn('/punteggi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ livello: o.livello, nome: o.nome, punti: o.punti, rank: o.rank }),
      });
      if (res && res.ok) serverData = await res.json();
    } catch { /* offline / static server: fall back to localStorage */ }
  }

  let merged;
  if (serverData && serverData.livelli) {
    const gradi = { ...localData.gradi };
    if (o.rank && o.rank in RANK_ORDER && o.livello) {
      const prev = gradi[o.livello];
      if (!prev || RANK_ORDER[o.rank] > RANK_ORDER[prev]) gradi[o.livello] = o.rank;
    }
    merged = { livelli: serverData.livelli, ultimo_nome: serverData.ultimo_nome || o.nome, gradi };
  } else {
    merged = mergeScoreWithRank(localData, { livello: o.livello, nome: o.nome, punti: o.punti, rank: o.rank });
  }

  if (storage) {
    try {
      storage.setItem(storageKey, JSON.stringify(merged));
      storage.setItem(ranksKey, JSON.stringify(merged.gradi));
    } catch { /* ignore quota errors */ }
  }

  return merged;
}
