// @ts-check
// kit/entities.js — Pluggable 2D game entity archetype registry & deterministic lifecycle manager.
// Archetypes declare `{ spawn, update, draw, onHit, onDie }` cleanly separated from engine/level loops.
// Zero-bundler relative ESM; strictly deterministic (zero Math.random / Date); Node-import-safe.

/**
 * @typedef {Object} EntityRecord
 * @property {number} id
 * @property {string} kind
 * @property {number} x
 * @property {number} y
 * @property {number} w
 * @property {number} h
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} team        0 = player/ally, 1 = enemy, 2 = neutral/prop
 * @property {boolean} dead
 * @property {boolean} remove     marked for pruning at end of tick
 * @property {number} hitFlash    remaining flash ticks
 * @property {number} age         seconds alive
 * @property {Record<string, any>} state  archetype-specific mutable state
 */

/**
 * @typedef {Object} EntityArchetype
 * @property {(spec: Record<string, any>, ctx?: any) => Partial<EntityRecord> & { state?: Record<string, any> }} [spawn]
 * @property {(ent: EntityRecord, dt: number, ctx?: any) => void} [update]
 * @property {(ent: EntityRecord, r: any, ctx?: any) => void} [draw]
 * @property {(ent: EntityRecord, dmg: number, hit?: any, ctx?: any) => boolean | void} [onHit]
 * @property {(ent: EntityRecord, hit?: any, ctx?: any) => void} [onDie]
 */

/**
 * Create a pluggable archetype registry mapping `kind` names to lifecycle handlers.
 */
export function createEntityRegistry() {
  /** @type {Map<string, Readonly<EntityArchetype>>} */
  const map = new Map();
  return {
    /**
     * Register a reusable entity archetype.
     * @param {string} kind
     * @param {EntityArchetype} archetype
     */
    register(kind, archetype) {
      if (!kind || typeof kind !== 'string') throw new TypeError('kit/entities: kind must be a non-empty string');
      map.set(kind, Object.freeze({ ...archetype }));
      return archetype;
    },
    /** @param {string} kind */
    has(kind) { return map.has(kind); },
    /** @param {string} kind */
    get(kind) { return map.get(kind) ?? null; },
    list() { return Array.from(map.keys()); },
  };
}

/**
 * Create a deterministic entity lifecycle manager backed by an `EntityRegistry`.
 * Handles spawning, ticking, hit routing (`onHit` -> `hp <= 0` -> `onDie`), spatial AABB queries, and pruning.
 *
 * @param {ReturnType<typeof createEntityRegistry>} registry
 */
export function createEntityManager(registry) {
  /** @type {EntityRecord[]} */
  const entities = [];
  let nextId = 1;

  /**
   * Spawn an entity of a registered `kind`.
   * @param {string} kind
   * @param {Record<string, any>} [spec]
   * @param {any} [ctx]
   * @returns {EntityRecord}
   */
  function spawn(kind, spec = {}, ctx = undefined) {
    const arch = registry.get(kind);
    if (!arch) throw new Error(`kit/entities: unknown archetype "${kind}" (registered: ${registry.list().join(', ')})`);
    const built = arch.spawn ? arch.spawn(spec, ctx) : {};
    const hp = built.hp ?? spec.hp ?? 1;
    /** @type {EntityRecord} */
    const ent = {
      id: nextId++,
      kind,
      x: built.x ?? spec.x ?? 0,
      y: built.y ?? spec.y ?? 0,
      w: built.w ?? spec.w ?? 12,
      h: built.h ?? spec.h ?? 16,
      hp,
      maxHp: built.maxHp ?? spec.maxHp ?? hp,
      team: built.team ?? spec.team ?? 1,
      dead: !!built.dead,
      remove: !!built.remove,
      hitFlash: 0,
      age: 0,
      state: built.state ? { ...built.state } : {},
    };
    entities.push(ent);
    return ent;
  }

  /**
   * Apply damage to an entity; runs `archetype.onHit` (which may return `false` to deflect/block damage),
   * decrements `hp`, triggers `hitFlash`, and invokes `archetype.onDie` exactly once when `hp <= 0`.
   *
   * @param {EntityRecord} ent
   * @param {number} dmg
   * @param {any} [hit]
   * @param {any} [ctx]
   * @returns {{ applied: boolean, killed: boolean }}
   */
  function hitEntity(ent, dmg, hit = undefined, ctx = undefined) {
    if (!ent || ent.dead || ent.remove) return { applied: false, killed: false };
    const arch = registry.get(ent.kind);
    if (arch && arch.onHit) {
      const res = arch.onHit(ent, dmg, hit, ctx);
      if (res === false) return { applied: false, killed: false };
    }
    ent.hp = Math.max(0, ent.hp - Math.max(0, dmg));
    ent.hitFlash = Math.max(ent.hitFlash, 2);
    if (ent.hp <= 0) {
      ent.dead = true;
      arch?.onDie?.(ent, hit, ctx);
      return { applied: true, killed: true };
    }
    return { applied: true, killed: false };
  }

  /**
   * Advance all active entities by fixed step `dt`, then prune removed records.
   * @param {number} dt
   * @param {any} [ctx]
   */
  function updateAll(dt, ctx = undefined) {
    for (let i = 0; i < entities.length; i++) {
      const ent = entities[i];
      if (ent.remove) continue;
      if (ent.hitFlash > 0) ent.hitFlash--;
      ent.age += dt;
      const arch = registry.get(ent.kind);
      arch?.update?.(ent, dt, ctx);
    }
    prune();
  }

  /**
   * Render all non-removed entities via their archetype's `draw(ent, r, ctx)`.
   * @param {any} r
   * @param {any} [ctx]
   */
  function drawAll(r, ctx = undefined) {
    for (let i = 0; i < entities.length; i++) {
      const ent = entities[i];
      if (ent.remove) continue;
      const arch = registry.get(ent.kind);
      arch?.draw?.(ent, r, ctx);
    }
  }

  /** Remove all entities flagged with `remove = true` in-place. */
  function prune() {
    let w = 0;
    for (let i = 0; i < entities.length; i++) {
      if (!entities[i].remove) entities[w++] = entities[i];
    }
    entities.length = w;
  }

  /**
   * Return entities overlapping an AABB `(x, y, w, h)`.
   * @param {number} x @param {number} y @param {number} w @param {number} h
   * @param {(ent: EntityRecord) => boolean} [filter]
   * @returns {EntityRecord[]}
   */
  function queryAABB(x, y, w, h, filter = undefined) {
    /** @type {EntityRecord[]} */
    const out = [];
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      if (e.dead || e.remove) continue;
      if (e.x + e.w <= x || e.x >= x + w || e.y + e.h <= y || e.y >= y + h) continue;
      if (filter && !filter(e)) continue;
      out.push(e);
    }
    return out;
  }

  /** @param {(ent: EntityRecord) => boolean} [filter] */
  function aliveCount(filter = undefined) {
    let n = 0;
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      if (e.dead || e.remove) continue;
      if (filter && !filter(e)) continue;
      n++;
    }
    return n;
  }

  return {
    entities,
    spawn,
    hitEntity,
    updateAll,
    drawAll,
    prune,
    queryAABB,
    aliveCount,
    clear() { entities.length = 0; nextId = 1; },
  };
}
