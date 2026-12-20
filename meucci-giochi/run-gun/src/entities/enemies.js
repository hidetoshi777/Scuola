// @ts-check
// Nemici regolari (trooper, drone, turret, capsule, searcher, gull, diver), cadaveri, fucili, piume e disegno.
// Phase 1+2 acting upgrade: createTelegraph wind-ups (0.30-0.35s) with visual cues, non-hiding 2-tick Trooper
// body hit-flash, smooth turnFacing, single-build aimArmsOnPose, drone velocity banking & shot kickback,
// turret 0.15s dome swivel easing & 3px barrel recoil, plus exported enemy VFX spawner hooks.

import { Z, hash1, clamp, createBiped } from '../../engine/pixelcore.js';
import { createTurn, turnFacing } from '../../engine/anim/rig.js';
import {
  aimArmsOnPose,
  applyActorFlash,
  restoreActorColors,
  createTelegraph,
} from '../../kit/actor_kit.js';
import { palettesForBiome, fxSeed } from '../../kit/fx_manager.js';
import * as fxRicochet from '../../fx/fx_ricochet.js';
import * as fxBoomPlasma from '../../fx/fx_boom_plasma.js';
import * as fxBoomMech from '../../fx/fx_boom_mech.js';
import * as fxChargeBolt from '../../fx/fx_charge_bolt.js';
import {
  WATER_D, glyph, STONE, RUST, SKIN, CYAN, RED, YEL, OLIVE, LIME, WARM,
  RED_L, YEL_L, SEARCH_L,
  ST_ENEMY, ST_ENEMY_B, ST_ENEMY_F, ST_EYE, ST_CHUNK,
} from '../palette.js';
import { HERO_H, TMP, drawGun, setAim } from './hero.js';

export const TROOP_H = 32;

const HIT_FLASH_COL = WARM[4];

/** @param {number} i */
export function makeTrooper(i) {
  const aim = { u: 1, v: 0 }, st = { gun: true };
  const R = createBiped({
    H: TROOP_H, skin: SKIN.slice(0, 5), top: OLIVE, legs: STONE.slice(1, 6), hair: OLIVE.slice(0, 4),
    outline: STONE[0], head: 0.27, z: Z.ACTOR, build: 1.15, belt: true, name: 'trooper' + i,
    parts: {
      gun: { ramp: STONE.slice(2, 8), layer: 'front' },
      gunDark: { ramp: STONE.slice(1, 4), layer: 'front' },
      visor: { ramp: RED.slice(0, 4), layer: 'head' },
    },
    add(fig, J, layer) {
      if (layer === 'front' && st.gun) drawGun(fig, J, aim, TROOP_H, fig.part.gun, fig.part.gunDark, 0);
      if (layer === 'head') fig.capsule(J.headU + J.headR * 0.2, J.headV + 0.5, J.headU + J.headR * 0.95, J.headV + 0.5, 1.2, 1.2, fig.part.visor);
    },
  });
  const baseColors = R.fig.colors.slice();
  return { R, aim, st, baseColors };
}

export const eyY = (/** @type {any} */ e) => (
  e.kind === 'bosspart' ? e.y
    : e.kind === 'drone' || e.kind === 'capsule' || e.kind === 'gull' ? e.y
      : e.kind === 'diver' ? e.y - 2
        : e.kind === 'turret' ? e.y - 8
          : e.y - TROOP_H * 0.6
);

// ---- Exported Enemy-Side VFX Hooks (ready for Phase 2 wiring in src/game.js) ----

/**
 * Spawn an armor/metal ricochet spark burst on `pfx` (`kit/fx_manager.js` or compatible).
 * @param {any} pfx @param {number} x @param {number} y @param {{ tick?: number, flip?: boolean, angle?: number, scale?: number }} [opts]
 */
export function spawnEnemyRicochet(pfx, x, y, opts = {}) {
  if (!pfx || typeof pfx.spawn !== 'function') return null;
  const seed = fxSeed(opts.tick ?? 0, (Math.round(x) * 31) ^ (Math.round(y) * 17) ^ 0x51a7);
  return pfx.spawn(fxRicochet, x, y, {
    flip: !!opts.flip,
    angle: opts.angle ?? 0,
    seed,
  }, opts.scale ?? 0.9);
}

/**
 * Spawn a compact biome-safe enemy explosion (`plasma` for drones/turrets/searchers, `mech` for heavy/bosses).
 * @param {any} pfx @param {number} x @param {number} y @param {'plasma' | 'mech'} [kind]
 * @param {{ biome?: string, tick?: number, scale?: number }} [opts]
 */
export function spawnEnemyBoom(pfx, x, y, kind = 'plasma', opts = {}) {
  if (!pfx || typeof pfx.spawn !== 'function') return null;
  const seed = fxSeed(opts.tick ?? 0, (Math.round(x) * 29) ^ (Math.round(y) * 53) ^ 0x3b00);
  const pals = palettesForBiome(opts.biome ?? 'porto');
  if (kind === 'mech') {
    return pfx.spawn(fxBoomMech, x, y, { palette: pals.fire, seed }, opts.scale ?? 0.9);
  }
  return pfx.spawn(fxBoomPlasma, x, y, {
    palette: pals.plasma,
    accent: pals.plasmaAccent,
    seed,
  }, opts.scale ?? 0.85);
}

/**
 * Spawn a converging charge telegraph ring (`fx_charge_bolt`) for heavy enemy/boss wind-ups.
 * @param {any} pfx @param {number} x @param {number} y @param {{ biome?: string, tick?: number, scale?: number }} [opts]
 */
export function spawnEnemyCharge(pfx, x, y, opts = {}) {
  if (!pfx || typeof pfx.spawn !== 'function') return null;
  const seed = fxSeed(opts.tick ?? 0, (Math.round(x) * 19) ^ (Math.round(y) * 43) ^ 0x7c11);
  const pals = palettesForBiome(opts.biome ?? 'porto');
  return pfx.spawn(fxChargeBolt, x, y, { palette: pals.plasma, seed }, opts.scale ?? 0.75);
}

/** uno sbuffo di piume @param {any} ctx @param {number} x @param {number} y @param {number} n */
export function feathers(ctx, x, y, n) {
  const { g } = ctx;
  for (let k = 0; k < n && g.feath.length < 60; k++) {
    const h = hash1(g.tick * 7 + k, 4242), a = -Math.PI / 2 + (h - 0.5) * 2.8, v = 25 + hash1(g.tick + k * 13, 4243) * 45;
    g.feath.push([x, y, Math.cos(a) * v, Math.sin(a) * v, 0, 1.3 + hash1(k, g.tick) * 1.2, k]);
  }
}

/** il gabbiano-drone abbattuto @param {any} ctx @param {any} e */
export function downGull(ctx, e) {
  const { g, cam, play } = ctx;
  feathers(ctx, e.x, e.y, 12); g.ps.burst(g.em.sparks, e.x, e.y, 3);
  g.falls.push({ x: e.x, y: e.y, vx: (e.vx || 0) * 0.3 + (e.x % 2 ? 18 : -18), vy: -40, t: 0 });
  play('hit_metal', { x: e.x, y: e.y }); cam.addTrauma(0.06);
}

/** un soldato abbattuto @param {any} ctx @param {any} e */
export function killTrooper(ctx, e) {
  const { g, rngFx } = ctx;
  const away = Math.sign(e.x - g.ctl.anim.x) || 1;
  if (e.tg) e.tg.cancel();
  if (e.fig && e.fig.baseColors) restoreActorColors(e.fig.R.fig, e.fig.baseColors);
  g.corpses.push({ e, t: 0, away, thud: false });
  e.fig.st.gun = false;
  g.guns.push({ x: e.x + away * 4, y: e.y - 16, vx: away * (50 + rngFx() * 40), vy: -130 - rngFx() * 50, t: 0, rest: false, bounces: 0 });
  g.ps.burst(g.em.sparks, e.x, e.y - 18, 6);
}

/** @param {any} ctx @param {any[]} troopers @param {() => void} spawnBoss */
export function spawnEnemies(ctx, troopers, spawnBoss) {
  const { L, app, g } = ctx;
  g.enemies.length = 0;
  if (String(app.param('nemici', '1')) === '0') { g.items.length = 0; return; }
  L.def.drones.forEach(([x, h], i) => {
    let base = L.roofY(x); if (base < 0) base = L.roofMin;
    g.enemies.push({
      kind: 'drone', x, y: base - h, by: base - h, hp: 3, t: i * 0.7,
      cd: 1 + (i % 3) * 0.5, hitT: 0, prevHitT: 0, hitTicks: 0, dead: false,
      vx: 0, bank: 0, kickX: 0, kickY: 0, aimDx: -1, aimDy: 0,
      tg: createTelegraph({ windup: 0.33, active: 0.06, recovery: 0.16 }),
    });
  });
  for (const x of L.def.turrets) {
    g.enemies.push({
      kind: 'turret', x, y: L.topY(x), hp: 4, t: 0, cd: 1.2,
      hitT: 0, prevHitT: 0, hitTicks: 0, dead: false,
      aim: -1, swivel: -1, recoil: 0,
      tg: createTelegraph({ windup: 0.34, active: 0.06, recovery: 0.18 }),
    });
  }
  for (const [x, h] of L.def.capsules || []) {
    let base = L.roofY(x); if (base < 0) base = L.roofMin;
    g.enemies.push({ kind: 'capsule', x, x0: x, y: base - h, by: base - h, hp: 1, t: 0, hitT: 0, dead: false, wake: false });
  }
  for (const [x0, x1, h] of L.def.searchers || []) {
    const by = L.roofMin - h;
    g.enemies.push({
      kind: 'searcher', x: x0, x0, x1, y: by, by, dir: 1, hp: 6, t: 0, cd: 1,
      hitT: 0, prevHitT: 0, hitTicks: 0, dead: false,
      ang: 0, alarm: 0, burst: 0, len: 100, alert: 0,
      tg: createTelegraph({ windup: 0.31, active: 0.06, recovery: 0.10 }),
    });
  }
  for (const [x, h] of L.def.gulls || []) {
    let base = L.roofY(x); if (base < 0) base = L.roofMin;
    g.enemies.push({ kind: 'gull', x, x0: x, y: base - h, by: base - h, hp: 2, t: (x % 97) / 15, st: 0, stT: 0, tx: 0, ty: 0, vx: 0, vy: 0, cd: 1.5, hitT: 0, dead: false, flap: 0 });
  }
  for (const gp of L.gaps) if (gp.deco.diver) {
    const wy = gp.rl * 8 + WATER_D, x = gp.deco.ladder < 0 ? (gp.x0 + gp.w) * 8 - 9 : gp.x0 * 8 + 9;
    g.enemies.push({ kind: 'diver', x, y: wy + 12, wy, hp: 3, t: 0, st: 0, stT: 0, cd: 1 + (gp.x0 % 3), hitT: 0, dead: false, under: true, aim: 1, shot: false });
  }
  g.items.length = 0;
  for (const tx of L.def.flares || []) g.items.push({ kind: 'flare', x: tx * 8 + 4, y: L.topY(tx * 8 + 4) - 5, vy: 0, fixed: true, t: 0, life: 1e9 });
  for (const [tx, row] of L.def.hearts || []) g.items.push({ kind: 'heart', x: tx * 8 + 4, y: row * 8 - 8, vy: 0, fixed: true, t: 0, life: 1e9 });
  for (const tp of troopers) {
    tp.st.gun = true;
    if (tp.baseColors) restoreActorColors(tp.R.fig, tp.baseColors);
  }
  spawnBoss();
  L.def.troopers.forEach(([x0, x1], i) => {
    const dir = i % 2 ? 1 : -1;
    g.enemies.push({
      kind: 'trooper', x: (x0 + x1) / 2, y: L.roofY((x0 + x1) / 2), x0, x1, dir,
      turn: createTurn(dir),
      hp: 4, t: 0, cd: 0.8, hitT: 0, prevHitT: 0, hitTicks: 0, dead: false,
      fig: troopers[i], stride: 0, shooting: 0, flinch: 0, recoil: 0, aimUp: 0,
      tg: createTelegraph({ windup: 0.32, active: 0.08, recovery: 0.14 }),
    });
  });
}

/** @param {any} ctx @param {number} dt @param {boolean} dying */
export function stepEnemies(ctx, dt, dying) {
  const { g, map, dark, play, rngFx, fire, hurtHero, losClear } = ctx;
  const a = g.ctl.anim;
  const heroY = a.y - (g.kneel ? 12 : HERO_H * 0.55);
  for (const e of g.enemies) {
    if (e.dead) continue;
    // Detect fresh hit from src/game.js (which raises e.hitT) -> exact 2-tick crisp white body flash
    if (e.hitT > (e.prevHitT || 0) + 1e-4) e.hitTicks = 2;
    else if (e.hitTicks > 0) e.hitTicks--;
    e.t += dt;
    e.hitT = Math.max(0, e.hitT - dt);
    e.prevHitT = e.hitT;
    if (e.alertCueT > 0) e.alertCueT = Math.max(0, e.alertCueT - dt);
    if (e.kind === 'bosspart') continue;
    if (e.kbx || e.kby) {
      const nx = e.x + (e.kbx || 0) * dt;
      if (e.kind !== 'trooper' || (nx > e.x0 - 6 && nx < e.x1 + 6)) e.x = nx;
      if (e.kind !== 'trooper' && e.by !== undefined) e.by += (e.kby || 0) * dt;
      e.kbx = (e.kbx || 0) * Math.exp(-dt * 14); e.kby = (e.kby || 0) * Math.exp(-dt * 14);
      if (Math.abs(e.kbx) < 1 && Math.abs(e.kby) < 1) { e.kbx = 0; e.kby = 0; }
    }
    const dx = a.x - e.x, dy = heroY - e.y, near = Math.abs(dx) < 240;
    e.alert = Math.max(0, (e.alert || 0) - dt);
    const vis = !dark || g.seen || e.alert > 0 || Math.hypot(dx, dy) < 50;
    const maxHp = e.kind === 'drone' ? 3 : e.kind === 'turret' ? 4 : e.kind === 'searcher' ? 6 : e.kind === 'gull' ? 2 : 0;
    if (maxHp && e.hp <= maxHp / 2) {
      const ey = eyY(e), ph = g.tick + (e.x | 0);
      if (ph % 8 === 0) g.ps.burst(g.em.smoke, e.x + (rngFx() - 0.5) * 6, ey - 5, 1);
      if (ph % 41 === 0) g.ps.burst(g.em.sparks, e.x + (rngFx() - 0.5) * 8, ey, 3);
    }
    if (e.kind === 'gull') {
      e.flap += dt * (e.st === 2 ? 3 : 9); e.cd -= dt; e.stT += dt;
      if (e.st === 0) {
        e.x = e.x0 + Math.sin(e.t * 0.7) * 70; e.y = e.by + Math.round(Math.sin(e.t * 1.9) * 4);
        if (near && e.cd <= 0 && Math.abs(dx) < 60 && dy > 30 && g.sink <= 0 && !dying) { e.st = 1; e.stT = 0; play('alarm', { x: e.x, y: e.y, gain: 0.35 }); }
      } else if (e.st === 1) {
        if (e.stT > 0.5) {
          e.st = 2; e.stT = 0; e.tx = a.x; e.ty = a.y - 12;
          const d = Math.hypot(e.tx - e.x, e.ty - e.y) || 1; e.vx = (e.tx - e.x) / d * 230; e.vy = (e.ty - e.y) / d * 230;
        }
      } else if (e.st === 2) {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.stT > 1.1 || e.y > e.ty + 8 || map.rectSolid(Math.floor(e.x), Math.floor(e.y + 4), 1, 1)) { e.st = 3; e.stT = 0; }
        if (Math.abs(a.x - e.x) < 9 && Math.abs(a.y - 14 - e.y) < 14) hurtHero(e.x);
      } else {
        const tx = e.x0 + Math.sin(e.t * 0.7) * 70;
        e.x += clamp(tx - e.x, -70, 70) * dt; e.y = Math.max(e.by, e.y - 90 * dt);
        if (e.y <= e.by + 1 && Math.abs(tx - e.x) < 4) { e.st = 0; e.cd = 2.4; }
      }
      continue;
    }
    if (e.kind === 'diver') {
      e.cd -= dt; e.stT += dt;
      if (e.st === 0) {
        e.under = true; e.y = e.wy + 12;
        if ((g.tick + (e.x | 0)) % 11 === 0) g.ps.burst(g.em.bubbles, e.x + (rngFx() - 0.5) * 6, e.wy + 2, 1);
        if (Math.abs(dx) < 200 && e.cd <= 0 && g.sink <= 0) { e.st = 1; e.stT = 0; g.ps.burst(g.em.splash, e.x, e.wy, 8); play('splash', { x: e.x, y: e.wy, gain: 0.4 }); }
      } else if (e.st === 1) {
        e.under = e.stT < 0.2; e.y = e.wy + 12 - 18 * Math.min(1, e.stT / 0.4);
        if (e.stT >= 0.4) { e.st = 2; e.stT = 0; }
      } else if (e.st === 2) {
        e.under = false; e.y = e.wy - 6 + Math.round(Math.sin(g.t * 3));
        e.aim = Math.sign(dx) || e.aim;
        if (e.stT > 0.6 && !e.shot) {
          const ty = a.y - 16 - e.y, d = Math.hypot(dx, ty) || 1;
          fire(e.x + e.aim * 8, e.y + 1, (dx / d) * 160, (ty / d) * 160, 1); e.shot = true;
        }
        if (e.stT > 1.6) { e.st = 3; e.stT = 0; }
      } else {
        e.y = e.wy - 6 + 18 * Math.min(1, e.stT / 0.35); e.under = e.stT > 0.15;
        if (e.stT >= 0.35) { e.st = 0; e.shot = false; e.cd = 2.2; g.ps.burst(g.em.splash, e.x, e.wy, 5); }
      }
      continue;
    }
    if (e.kind === 'capsule') {
      if (Math.abs(dx) < 230) e.wake = true;
      if (e.wake && e.x < e.x0 + 320) e.x += 32 * dt;
      e.y = e.by + Math.round(Math.sin(e.t * 2.6) * 9);
      continue;
    }
    if (e.kind === 'drone') {
      const prevX = e.x;
      if (near && vis) e.x += clamp(dx - Math.sign(dx) * 70, -30, 30) * dt;
      e.vx = dt > 0 ? (e.x - prevX) / dt : 0;
      const wantBank = clamp(e.vx / 32, -1, 1);
      e.bank = (e.bank || 0) + (wantBank - (e.bank || 0)) * Math.min(1, dt * 10);
      // Decay shot kickback smoothly (does not drift patrol altitude e.by)
      const kd = Math.exp(-dt * 12);
      e.kickX = (e.kickX || 0) * kd;
      e.kickY = (e.kickY || 0) * kd;
      const tg = e.tg;
      tg.update(dt);
      const pitchDip = tg.isWindup ? Math.round(3 * Math.sin(tg.progress * Math.PI)) : 0;
      e.y = e.by + Math.round(Math.sin(e.t * 2.1) * 5) + pitchDip + Math.round(e.kickY);
      e.cd -= dt;
      if (near && vis && e.cd <= 0 && !tg.busy) {
        const d = Math.hypot(dx, dy) || 1;
        e.aimDx = dx / d; e.aimDy = dy / d;
        tg.trigger('shot');
      } else if (tg.isWindup && near && vis) {
        const d = Math.hypot(dx, dy) || 1;
        e.aimDx = dx / d; e.aimDy = dy / d;
      }
      if (tg.entered && tg.isActive) {
        const ux = e.aimDx || 0, uy = e.aimDy || 1;
        fire(e.x, e.y + 5, ux * 120, uy * 120, 1);
        e.kickX = -ux * 3.5;
        e.kickY = -uy * 2.8;
        e.cd = 1.4;
      }
      if (Math.abs(dx) < 10 && Math.abs(a.y - 14 - e.y) < 18) hurtHero(e.x);
    } else if (e.kind === 'searcher') {
      e.alarm = Math.max(0, e.alarm - dt);
      if (e.alarm > 0) e.x += clamp(dx, -50, 50) * dt;
      else { e.x += e.dir * 34 * dt; if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } else if (e.x > e.x1) { e.x = e.x1; e.dir = -1; } }
      const tg = e.tg;
      tg.update(dt);
      const dip = tg.isWindup ? Math.round(2 * tg.progress) : 0;
      e.y = e.by + Math.round(Math.sin(e.t * 1.7) * 3) + dip;
      const want = e.alarm > 0 ? Math.atan2(a.x - e.x, Math.max(10, a.y - 16 - e.y)) : Math.sin(e.t * 0.8) * 0.6;
      e.ang += clamp(want - e.ang, -1.6 * dt, 1.6 * dt);
      const sx = e.x, sy = e.y + 7, ux = Math.sin(e.ang), uy = Math.cos(e.ang);
      let len = 240;
      for (let t = 8; t < 240; t += 4) if (map.rectSolid(Math.floor(sx + ux * t), Math.floor(sy + uy * t), 1, 1)) { len = t; break; }
      e.len = len;
      const hx = a.x - sx, hy = a.y - 14 - sy, along = hx * ux + hy * uy, across = Math.abs(hx * uy - hy * ux);
      if (along > 0 && along < len + 6 && across < 5 + along * 0.2 && g.sink <= 0) {
        if (e.alarm <= 0) { play('alarm', { x: e.x, y: e.y }); g.msg = 'SCOPERTA!'; g.msgT = 1.2; e.alertCueT = 0.70; }
        e.alarm = 2.2; g.spot = 0.3;
      }
      e.cd -= dt;
      if (e.alarm <= 0 && tg.isWindup) tg.cancel();
      if (e.alarm > 0 && e.cd <= 0 && !tg.busy) {
        if (e.burst % 3 === 0) {
          tg.trigger('burst');
          spawnEnemyCharge(g.fxMgr, e.x, e.y + 7, { biome: ctx.env?.palette || ctx.L?.id, tick: g.tick, scale: 0.55 });
        } else {
          const d = Math.hypot(dx, dy) || 1;
          fire(e.x, e.y + 6, (dx / d) * 150, (dy / d) * 150, 1);
          e.burst++;
          e.cd = e.burst % 3 ? 0.18 : 1.1;
        }
      }
      if (tg.entered && tg.isActive) {
        const d = Math.hypot(dx, dy) || 1;
        fire(e.x, e.y + 6, (dx / d) * 150, (dy / d) * 150, 1);
        e.burst++;
        e.cd = 0.18;
      }
    } else if (e.kind === 'turret') {
      const wantAim = Math.sign(dx) || e.aim;
      e.aim = wantAim;
      // Smooth 0.15 s dome swivel from -1 to +1 (rate = 2 / 0.15 per second)
      const swivelStep = (2 / 0.15) * dt;
      const diff = e.aim - e.swivel;
      e.swivel += Math.abs(diff) <= swivelStep ? diff : Math.sign(diff) * swivelStep;
      const aligned = Math.abs(e.aim - e.swivel) < 0.15;
      e.recoil = Math.max(0, (e.recoil || 0) - dt / 0.18);
      const tg = e.tg;
      tg.update(dt);
      if (!aligned && tg.isWindup) tg.cancel();
      e.cd -= dt;
      if (vis && aligned && Math.abs(dx) < 230 && Math.abs(a.y - e.y) < 40 && e.cd <= 0 && !tg.busy) {
        tg.trigger('shot');
      }
      if (tg.entered && tg.isActive) {
        fire(e.x + e.aim * 11, e.y - 10, e.aim * 160, 0, 1);
        e.recoil = 1;
        e.cd = 1.15;
      }
    } else {
      // Trooper: smooth turnFacing + 0.32s wind-up telegraph + single-build aimArmsOnPose
      const sees = vis && Math.abs(dx) < 210 && Math.abs(a.y - e.y) < 90 && losClear(e.x, e.y - 20, a.x, a.y - 16);
      e.cd -= dt;
      e.flinch = Math.max(0, e.flinch - dt);
      const tg = e.tg;
      if (e.flinch > 0 && tg.isWindup) tg.cancel();
      tg.update(dt);
      if (sees) {
        if (!e.wasSeeing) e.alertCueT = 0.50;
        e.wasSeeing = true;
        e.dir = Math.sign(dx) || e.dir;
        e.shooting = 0.4;
        const up = a.y < e.y - 40 ? -1 : 0;
        e.aimUp = up;
        setAim(e.fig.aim, 1, up);
        if (e.cd <= 0 && e.flinch <= 0 && !tg.busy) {
          tg.trigger('shot');
        }
      } else {
        e.wasSeeing = false;
        if (tg.isWindup) tg.cancel();
        e.shooting = Math.max(0, e.shooting - dt);
        e.aimUp = 0;
        setAim(e.fig.aim, 1, 0);
        if (e.shooting <= 0) {
          e.x += e.dir * 28 * dt;
          e.stride += 28 * dt / (TROOP_H * 0.75);
          if (e.x < e.x0) { e.x = e.x0; e.dir = 1; }
          else if (e.x > e.x1) { e.x = e.x1; e.dir = -1; }
        }
      }
      e.recoil = Math.max(0, (e.recoil || 0) - dt);
      turnFacing(e.turn, e.dir, 0.24, 0.34, e.flinch > 0);
      const R = e.fig.R, p = R.pose;
      const brace = tg.isWindup ? tg.progress : 0;
      p.legs = (e.shooting > 0 || tg.busy) ? 'stand' : 'walk';
      p.stride = e.stride % 1;
      p.turn = e.turn.faceS;
      p.crouch = brace > 0 ? 2 * brace : 0;
      p.bow = brace > 0 ? 0.12 * brace : 0;
      p.lean = e.flinch > 0
        ? -0.14 * e.dir
        : e.recoil > 0.05
          ? -0.07 * e.dir
          : brace > 0
            ? -0.06 * e.dir * brace
            : e.shooting > 0 ? 0 : 0.06 * e.dir;
      aimArmsOnPose(R, e.fig.aim, TROOP_H);
      R.build();
      if (tg.entered && tg.isActive && e.flinch <= 0) {
        const up = e.aimUp || 0;
        const k = up ? 0.7071 : 1;
        R.at(R.J.handU[0] + e.fig.aim.u * 12, R.J.handV[0] + e.fig.aim.v * 12, TMP);
        fire(e.x + TMP[0], e.y + TMP[1] - 2, e.dir * 150 * k, up * 150 * k, 1);
        e.cd = 1.05;
        e.recoil = 0.14;
      }
      if (Math.abs(dx) < 9 && Math.abs(a.y - e.y) < 20) hurtHero(e.x);
    }
  }
}

/** @param {any} ctx @param {number} dt */
export function stepCorpsesAndGuns(ctx, dt) {
  const { g, L, map, play } = ctx;
  for (let i = g.feath.length - 1; i >= 0; i--) {
    const f = g.feath[i];
    f[4] += dt; if (f[4] > f[5]) { g.feath.splice(i, 1); continue; }
    f[2] += ((g.wind.at(f[0], f[1]) * 0.5 - f[2]) * 2.2 + Math.sin(f[4] * 7 + f[6]) * 40) * dt;
    f[3] += (26 - f[3] * 2.2) * dt; f[0] += f[2] * dt; f[1] += f[3] * dt;
  }
  for (let i = g.falls.length - 1; i >= 0; i--) {
    const f = g.falls[i], fy = L.roofY(f.x);
    f.t += dt; f.vy += 320 * dt; f.vx *= 1 - 1.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
    if (fy >= 0 && f.y >= fy - 2) { feathers(ctx, f.x, fy - 3, 5); g.falls.splice(i, 1); }
    else if (f.t > 3) g.falls.splice(i, 1);
  }
  for (let i = g.corpses.length - 1; i >= 0; i--) {
    const c = g.corpses[i], e = c.e, R = e.fig.R, p = R.pose, H = TROOP_H;
    c.t += dt;
    if (c.t > 2.6) { g.corpses.splice(i, 1); continue; }
    if (c.t < 0.36) e.x += c.away * 46 * dt * (1 - c.t / 0.36);
    p.hands.fill(NaN); p.feet.fill(NaN); p.seat = NaN; p.turn = -c.away; p.look = 0; p.lean = 0; p.bow = 0; p.crouch = 0; p.nod = 0; p.toe = 0;
    if (c.t < 0.14) { p.legs = 'stand'; p.lean = 0.24 * c.away; p.nod = -0.35; }
    else if (c.t < 0.38) { p.legs = 'kneel'; p.bow = 0.5; p.nod = 0.35; }
    else {
      p.legs = 'free'; p.crouch = 0.42 * H; p.bow = 1.4; p.feet[0] = -0.1 * H; p.feet[1] = 0.05 * H; p.feet[2] = 0.1 * H; p.feet[3] = 0.05 * H;
      if (!c.thud) { c.thud = true; play('body_fall', { x: e.x, y: e.y }); g.ps.burst(g.em.dust, e.x - c.away * 8, e.y, 5); }
    }
    R.build();
  }
  for (let i = g.guns.length - 1; i >= 0; i--) {
    const gn = g.guns[i]; gn.t += dt;
    if (gn.t > 2.6) { g.guns.splice(i, 1); continue; }
    if (gn.rest) continue;
    gn.vy = Math.min(320, gn.vy + 560 * dt);
    const nx = gn.x + gn.vx * dt, ny = gn.y + gn.vy * dt;
    if (map.rectSolid(Math.floor(nx), Math.floor(gn.y), 1, 1)) gn.vx *= -0.4; else gn.x = nx;
    if (gn.vy > 0 && map.rectSolid(Math.floor(gn.x), Math.floor(ny + 1), 1, 1)) {
      gn.bounces++; play('gun_drop', { x: gn.x, y: gn.y, gain: gn.bounces > 1 ? 0.5 : 1 });
      if (gn.bounces >= 2) { gn.rest = true; gn.y = Math.floor((ny + 1) / 8) * 8 - 1; } else { gn.vy *= -0.35; gn.vx *= 0.5; }
    } else gn.y = ny;
    if (gn.y > L.worldH + 20) gn.t = 99;
  }
}

/** @param {any} r @param {any} e @param {boolean} lit */
function drawGull(r, e, lit) {
  const b = r.batch, x = Math.round(e.x), y = Math.round(e.y);
  const dir = e.st === 2 ? Math.sign(e.vx) || 1 : Math.cos(e.t * 0.7) >= 0 ? 1 : -1;
  const lift = e.st === 1 ? 5 : e.st === 2 ? -2 : Math.round(Math.sin(e.flap) * 4), span = e.st === 2 ? 6 : 10;
  const W1 = lit ? 0xffffff : LIME[11];
  b.style(ST_ENEMY_F);
  for (const s of [-1, 1]) {
    b.line(x + s, y - 1, x + s * (span * 0.55), y - 1 - lift, 2, W1);
    b.line(x + s * Math.round(span * 0.55), y - 1 - lift, x + s * span, y + 1 - lift, 1, STONE[4]);
  }
  b.style(ST_ENEMY);
  b.rect(x - 4, y - 1, 8, 3, W1); b.rect(x - 3, y + 2, 6, 1, STONE[8]);
  b.rect(x + dir * 4 - 1, y - 3, 3, 3, W1);
  b.rect(x + dir * 6 + (dir < 0 ? -1 : 0), y - 2, 2, 1, YEL[2]);
  b.rect(x - dir * 6 - (dir < 0 ? 1 : 0), y, 2, 1, STONE[4]);
  b.style(ST_EYE); b.rect(x + dir * 4, y - 2, 1, 1, e.st === 1 || lit ? RED[4] : RED[2]);
  if (e.st === 1) r.addLight({ x: x + dir * 4, y: y - 2, color: RED_L, intensity: 0.9, radius: 22, kind: 'spark' });
}

/** @param {any} r @param {any} e @param {boolean} lit */
function drawDiver(r, e, lit) {
  if (e.st === 0) return;
  const b = r.batch, x = Math.round(e.x), y = Math.round(e.y), wy = e.wy, d = e.aim;
  const clip = (/** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ rw, /** @type {number} */ rh, /** @type {number} */ c) => {
    const h = Math.min(rh, wy - ry); if (h > 0) b.rect(rx, ry, rw, h, c);
  };
  b.style(ST_ENEMY);
  const suit = lit ? STONE[12] : STONE[1];
  clip(x - 6, y + 3, 12, 10, suit); clip(x - 3, y - 4, 7, 8, suit);
  b.style(ST_ENEMY_F);
  clip(x - 2 + (d > 0 ? 1 : 0), y - 2, 4, 2, CYAN[2]); clip(x - 3, y - 3, 7, 1, YEL[2]);
  clip(x - d * 4, y - 8, 1, 6, YEL[2]);
  clip(d > 0 ? x + 3 : x - 13, y + 2, 10, 2, STONE[5]); clip(d > 0 ? x + 13 : x - 15, y + 2, 2, 1, STONE[12]);
  if (e.st === 2 && e.stT > 0.35 && !e.shot) { b.style(ST_EYE); b.rect(d > 0 ? x + 14 : x - 15, y + 1, 1, 1, RED[3]); }
}

/** @param {any} g @param {any} r @param {any} e @param {boolean} lit */
function drawDrone(g, r, e, lit) {
  const b = r.batch, x = Math.round(e.x + (e.kickX || 0)), y = Math.round(e.y), look = Math.sign(g.ctl.anim.x - e.x) || 1;
  const tilt = Math.round((e.bank || 0) * 1.6);
  const windup = e.tg && e.tg.isWindup ? e.tg.progress : 0;
  b.style(ST_ENEMY_B);
  b.rect(x - 12, y - 4 - tilt, 12, 2, STONE[4]);
  b.rect(x, y - 4 + tilt, 12, 2, STONE[4]);
  b.rect(x - 14, y - 6 - tilt, 5, 4, STONE[6]);
  b.rect(x + 9, y - 6 + tilt, 5, 4, STONE[6]);
  const ph = (g.tick >> 1) & 3, half = [6, 3, 1, 3][ph];
  b.style(ST_ENEMY_F);
  b.rect(x - 11 - half, y - 8 - tilt, half * 2 + 1, 1, STONE[11]);
  b.rect(x + 11 - half, y - 8 + tilt, half * 2 + 1, 1, STONE[11]);
  b.style(ST_ENEMY);
  b.ellipse(x, y, 8, 6, 0, lit ? STONE[16] : STONE[8]);
  b.style(ST_ENEMY_F);
  b.rect(x - 5, y - 5, 10, 2, lit ? STONE[15] : STONE[4]);
  b.rect(x - 1 + look * 3, y + 5, 3, 3, STONE[3]);
  b.rect(x - 4, y + 2, 8, 1, windup > 0.4 ? RED[3] : YEL[2]);
  b.rect(x - 3 + look * 2, y - 2, 6, 4, STONE[1]);
  b.style(ST_EYE);
  const ex = x + look * 3, ey = y;
  if (windup > 0) {
    // Eye-charge swell + contracting red charge ring
    b.rect(ex - 1, ey - 1, 3, 3, windup > 0.65 ? WARM[4] : RED[3]);
    r.fx.style({ blend: 'add', lit: false, gain: 1.8, z: 0 });
    r.fx.ring(ex, ey, Math.max(2, 9 * (1 - windup)), 1, RED[3], 0.35 + 0.55 * windup, 1);
    r.fx.glow(ex, ey, 3 + 4 * windup, windup > 0.7 ? WARM[4] : RED[3], 0.55 + 0.4 * windup);
  } else {
    b.rect(ex - 1, ey - 1, 2, 2, RED[2]); b.pixel(ex, ey - 1, RED[4]);
  }
  r.addLight({ x: ex, y: ey, color: RED_L, intensity: 1.0 + 0.7 * windup, radius: 40 + 12 * windup, kind: 'spark' });
}

/** Crisp animated pixel-art `!` exclamation cue above alerted enemies (zero missing vendor file).
 * @param {any} r @param {number} x @param {number} y @param {number} t remaining seconds */
function drawAlertCue(r, x, y, t) {
  if (!(t > 0)) return;
  const cx = Math.round(x), pop = t > 0.5 ? Math.round((t - 0.5) * 18) : 0;
  const cy = Math.round(y) - pop;
  const al = t < 0.16 ? t / 0.16 : 1;
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  // Dark ink frame + bright red/warm exclamation mark
  r.fx.rect(cx - 2, cy - 8, 5, 7, STONE[0], 0.85 * al);
  r.fx.rect(cx - 2, cy, 5, 3, STONE[0], 0.85 * al);
  r.fx.rect(cx - 1, cy - 7, 3, 5, RED[3], al);
  r.fx.rect(cx, cy - 7, 1, 5, WARM[4], al);
  r.fx.rect(cx - 1, cy + 1, 3, 1, RED[3], al);
  r.fx.pixel(cx, cy + 1, WARM[4], al);
}

/** @param {any} g @param {any} r @param {any} e @param {boolean} lit */
function drawSearcher(g, r, e, lit) {
  const b = r.batch, x = Math.round(e.x), y = Math.round(e.y), al = e.alarm > 0;
  const windup = e.tg && e.tg.isWindup ? e.tg.progress : 0;
  const ph = (g.tick >> 1) & 3, half = [10, 6, 2, 6][ph];
  b.style(ST_ENEMY_F); b.rect(x - half, y - 9, half * 2 + 1, 1, STONE[11]); b.rect(x, y - 8, 1, 2, STONE[5]);
  b.style(ST_ENEMY); b.ellipse(x, y - 2, 11, 5, 0, lit ? STONE[16] : STONE[7]);
  b.style(ST_ENEMY_B); b.rect(x - 13, y - 3, 4, 3, STONE[5]); b.rect(x + 9, y - 3, 4, 3, STONE[5]); b.rect(x - 3, y + 2, 6, 4, STONE[4]);
  b.style(ST_ENEMY_F); b.rect(x - 8, y - 1, 16, 1, al ? RED[2] : YEL[1]);
  const sx = e.x, sy = e.y + 7, ux = Math.sin(e.ang), uy = Math.cos(e.ang), ex = sx + ux * e.len, ey = sy + uy * e.len;
  b.style(ST_EYE); b.rect(x - 1, y + 5, 3, 2, windup > 0.5 ? WARM[4] : al ? RED[3] : STONE[17]);
  // Clip spotlight cone cleanly behind solid ground (Z.SURFACE + 0.004) so it never punches through floors
  r.fx.style({ blend: 'add', lit: false, gain: 1, z: Z.SURFACE + 0.004 });
  r.fx.band(sx, sy, ex, ey, 3, 6 + e.len * 0.4, al ? RED[2] : STONE[14], 0.1);
  r.fx.band(sx, sy, ex, ey, 2, 3 + e.len * 0.16, al ? RED[3] : STONE[16], 0.1);
  r.fx.style({ z: 0 });
  if (windup > 0) {
    r.fx.style({ blend: 'add', lit: false, gain: 1.9, z: 0 });
    r.fx.ring(sx, sy, Math.max(2, 10 * (1 - windup)), 1, RED[3], 0.4 + 0.5 * windup, 1);
    r.fx.glow(sx, sy, 4 + 4 * windup, windup > 0.7 ? WARM[4] : RED[3], 0.55 + 0.4 * windup);
  }
  if (e.alertCueT > 0) drawAlertCue(r, x, y - 13, e.alertCueT);
  r.addLight({ x: ex, y: ey - 5, color: al ? RED_L : SEARCH_L, intensity: 1.85, radius: 50, kind: 'point', soft: true, aspect: 0.6, gi: 0.3, important: true, name: 'faro' });
  r.addLight({ x: sx + ux * e.len * 0.5, y: sy + uy * e.len * 0.5, color: al ? RED_L : SEARCH_L, intensity: 0.6, radius: 30, kind: 'point', soft: true, gi: 0 });
}

/** @param {any} g @param {any} r @param {any} e @param {boolean} lit */
function drawCapsule(g, r, e, lit) {
  const b = r.batch, x = Math.round(e.x), y = e.y, up = ((g.tick >> 2) & 1) ? -2 : 1;
  b.style(ST_ENEMY_F);
  b.rect(x - 11, y - 1 + up, 5, 1, STONE[12]); b.rect(x - 9, y + up, 3, 1, STONE[9]);
  b.rect(x + 6, y - 1 + up, 5, 1, STONE[12]); b.rect(x + 6, y + up, 3, 1, STONE[9]);
  b.style(ST_ENEMY);
  b.ellipse(x, y, 7, 4, 0, lit ? STONE[17] : STONE[12]);
  b.style(ST_ENEMY_F); b.rect(x - 6, y + 2, 12, 1, RUST[5]);
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  const rows = glyph('S');
  for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 3; c++) if (rows[rr][c] === '#') r.fx.pixel(x - 1 + c, y - 2 + rr, YEL[3], 1);
  r.addLight({ x, y, color: YEL_L, intensity: 0.9, radius: 34, kind: 'spark' });
}

/** @param {any} r @param {any} e @param {boolean} lit */
function drawTurret(r, e, lit) {
  const b = r.batch, x = Math.round(e.x), y = e.y;
  const sw = e.swivel ?? e.aim;
  const f = sw >= 0 ? 1 : -1;
  const foreshorten = Math.max(0.25, Math.abs(sw));
  const recPx = Math.round(3 * (e.recoil || 0));
  const windup = e.tg && e.tg.isWindup ? e.tg.progress : 0;

  b.style(ST_ENEMY_B);
  b.rect(x - 10, y - 4, 20, 4, lit ? STONE[16] : STONE[6]);
  b.style(ST_ENEMY_F);
  for (let k = -8; k <= 8; k += 4) b.pixel(x + k, y - 3, STONE[10]);
  for (let k = -9; k < 9; k += 2) b.rect(x + k, y - 5, 1, 1, ((k >> 1) & 1) ? YEL[2] : STONE[1]);
  b.style(ST_ENEMY);
  b.circle(x, y - 9, 6, lit ? STONE[16] : STONE[11]);

  // Swivel-foreshortened barrel + 3 px recoil kickback
  const bLen = Math.max(3, Math.round(10 * foreshorten));
  const bxStart = f > 0 ? x + Math.round(3 * foreshorten) - recPx : x - Math.round(3 * foreshorten) - bLen + recPx;
  const muzX = f > 0 ? bxStart + bLen : bxStart;
  b.style(ST_ENEMY_B);
  b.rect(bxStart, y - 11, bLen, 3, STONE[5]);
  b.rect(f > 0 ? muzX - 1 : muzX - 1, y - 12, 2, 5, windup > 0.5 ? RED[3] : STONE[7]);

  const eyeX = x + Math.round(sw * 2);
  b.style(ST_EYE);
  b.rect(eyeX - 1, y - 12, 2, 2, windup > 0.5 ? WARM[4] : RED[2]);

  if (windup > 0) {
    // Red barrel charge ring + muzzle glint
    r.fx.style({ blend: 'add', lit: false, gain: 1.9, z: 0 });
    r.fx.ring(muzX, y - 10, Math.max(2, 8 * (1 - windup)), 1, RED[3], 0.35 + 0.6 * windup, 1);
    r.fx.glow(muzX, y - 10, 3 + 3 * windup, windup > 0.72 ? WARM[4] : RED[3], 0.5 + 0.45 * windup);
  }
  r.addLight({ x: windup > 0 ? muzX : eyeX, y: y - 10, color: RED_L, intensity: 0.8 + 0.8 * windup, radius: 34 + 12 * windup, kind: 'spark' });
}

/** @param {any} g @param {any} r */
export function drawCorpsesAndGuns(g, r) {
  const b = r.batch;
  for (const c of g.corpses) if (c.t < 2 || ((g.tick >> 2) & 1) === 0) c.e.fig.R.draw(r, Math.round(c.e.x), c.e.y);
  b.style(ST_CHUNK);
  for (const gn of g.guns) {
    if (gn.t > 2 && (g.tick >> 2) & 1) continue;
    const x = Math.round(gn.x), y = Math.round(gn.y);
    if (gn.rest || ((g.tick >> 2) & 1)) { b.rect(x - 4, y - 1, 8, 2, STONE[5]); b.rect(x - 4, y + 1, 2, 1, STONE[3]); }
    else b.line(x - 3, y - 3, x + 3, y + 2, 2, STONE[5]);
  }
}

/** @param {any} g @param {any} r */
export function drawFalls(g, r) {
  const b = r.batch;
  for (const f of g.falls) {
    const x = Math.round(f.x), y = Math.round(f.y), d = Math.floor(f.t * 9) % 4, sx = d < 2 ? 1 : -1, up = d % 2;
    b.style(ST_ENEMY);
    b.rect(x - 4, y - 1, 8, 3, LIME[11]); b.rect(x - 3, y + 2, 6, 1, STONE[8]);
    b.rect(x + sx * 3 - 1, y - 2 - up, 3, 2, LIME[11]); b.rect(x + sx * 5, y - 1 - up, 2, 1, YEL[2]);
    b.rect(x - sx * 2, y - 3 + up * 4, 4, 1, STONE[6]);
  }
}

/** @param {any} g @param {any} r */
export function drawEnemies(g, r) {
  const b = r.batch;
  for (const e of g.enemies) {
    if (e.dead) continue;
    const lit = e.hitT > 0;
    if (e.kind === 'capsule') drawCapsule(g, r, e, lit);
    else if (e.kind === 'searcher') drawSearcher(g, r, e, lit);
    else if (e.kind === 'drone') drawDrone(g, r, e, lit);
    else if (e.kind === 'gull') drawGull(r, e, lit);
    else if (e.kind === 'diver') drawDiver(r, e, lit);
    else if (e.kind === 'turret') drawTurret(r, e, lit);
    else if (e.kind === 'bosspart') { /* lo disegna drawBoss */ }
    else {
      // Trooper: non-hiding 2-tick white BODY hit-flash (outline preserved via applyActorFlash)
      const hitTicks = e.hitTicks || 0;
      const flashed = (hitTicks > 0 || lit) && e.fig && e.fig.baseColors;
      if (flashed) {
        applyActorFlash(e.fig.R.fig, e.fig.baseColors, hitTicks, hitTicks > 0 ? 0 : 1, HIT_FLASH_COL, { tintMix: 0.35 });
      }
      e.fig.R.draw(r, Math.round(e.x), e.y);
      if (flashed) restoreActorColors(e.fig.R.fig, e.fig.baseColors);

      const windup = e.tg && e.tg.isWindup ? e.tg.progress : 0;
      e.fig.R.at(e.fig.R.J.headU + e.fig.R.J.headR * 0.6, e.fig.R.J.headV + 0.5, TMP);
      b.style(ST_EYE);
      b.rect(Math.round(e.x + TMP[0]) - 1, Math.round(e.y + TMP[1]), 2, 1, (lit || windup > 0.55) ? WARM[4] : windup > 0 ? RED[4] : RED[2]);
      r.addLight({ x: e.x + TMP[0], y: e.y + TMP[1], color: RED_L, intensity: 0.6 + 0.6 * windup, radius: 26 + 10 * windup, kind: 'spark' });

      if (e.alertCueT > 0) drawAlertCue(r, e.x, e.y - TROOP_H - 5, e.alertCueT);
      if (windup > 0) {
        // Muzzle glint telegraph before trooper shot
        e.fig.R.at(e.fig.R.J.handU[0] + e.fig.aim.u * 13, e.fig.R.J.handV[0] + e.fig.aim.v * 13, TMP);
        const mx = e.x + TMP[0], my = e.y + TMP[1];
        r.fx.style({ blend: 'add', lit: false, gain: 1.8, z: 0 });
        r.fx.glow(mx, my, 2 + 3 * windup, windup > 0.65 ? WARM[4] : RED[3], 0.45 + 0.45 * windup);
        if (windup > 0.55) r.fx.star(mx, my, Math.round(3 + 3 * windup), WARM[4], 0.85, 1);
      } else if (e.recoil > 0.05) {
        e.fig.R.at(e.fig.R.J.handU[0] + e.fig.aim.u * 13, e.fig.R.J.handV[0] + e.fig.aim.v * 13, TMP);
        r.addLight({ x: e.x + TMP[0], y: e.y + TMP[1], color: RED_L, intensity: 1.8, radius: 60, kind: 'point', gi: 0 });
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(e.x + TMP[0], e.y + TMP[1], 4, RED[3], 0.9);
      }
    }
  }
}
