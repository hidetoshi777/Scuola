// @ts-check
// Boss 2: IL TRASFORMATORE (Livello 3 — La Centrale).
// Phase 3 (A3): 3-pass Blender sculpted torso (assets/trasformatore_blender.js) via bakeBlenderRuns with flipX: b.f > 0,
// reverse-knee articulated legs, stomp apex hold, smooth turn anticipation, clipped spotlight (z: Z.SURFACE + 0.004), PixelFX hooks.

import { hash1, clamp, hexToLinear, makeStyle, Z } from '../../engine/pixelcore.js';
import {
  STONE, RUST, TEAL, WARM, CYAN, RED, YEL, RED_L, SEARCH_L,
  ST_BOLT, ST_ENEMY_B, ST_ENEMY_F, ST_EYE, ST_HOT, ST_CHUNK,
} from '../palette.js';
import { MAT } from '../../kit/surfaces.js';
import { bakeBlenderRuns } from '../painters/blender.js';
import TRASFORMATORE from '../../assets/trasformatore_blender.js';
import * as FX_BOOM_MECH from '../../fx/fx_boom_mech.js';
import * as FX_CHARGE_BOLT from '../../fx/fx_charge_bolt.js';
import * as FX_LAND_DUST from '../../fx/fx_land_dust.js';
import { rumble } from './hero.js';
import { eyY } from './enemies.js';

const mechBB = (/** @type {any} */ b) => b.gy - 26 + b.crouch - b.lift;

// Canonical material style (reuses MAT.METAL_MATTE — 0 extra material rows!)
const ST_MECH_HULL = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: MAT.METAL_MATTE });

// Material IDs 1..7 mapped strictly to existing 'porto' palette ramps (0 new colors!)
const MECH_MATS = {
  1: { ramp: STONE, body: 4 },       // telaio acciaio pesante
  2: { ramp: STONE, body: 6 },       // piastre corazzate / coperchio / alette
  3: { ramp: STONE, body: 1 },       // acciaio scuro incassato / cavita' nucleo
  4: { ramp: RUST, body: 5 },        // isolatori di porcellana / tubo rame
  5: { ramp: TEAL, body: 3 },        // pannelli cassa trasformatore
  6: { ramp: YEL, body: 2 },         // segnaletica alta tensione
  7: { ramp: STONE, body: 10 },      // cappucci cromati / bulloni / perni
};
const MECH_MATS_DEAD = {
  1: { ramp: STONE, body: 2 }, 2: { ramp: STONE, body: 3 }, 3: { ramp: STONE, body: 0 },
  4: { ramp: RUST, body: 2 },  5: { ramp: TEAL, body: 1 },  6: { ramp: YEL, body: 1 }, 7: { ramp: STONE, body: 5 },
};
const MECH_RUNS_L = bakeBlenderRuns(TRASFORMATORE, MECH_MATS, { flipX: false, seed: 301 });
const MECH_RUNS_R = bakeBlenderRuns(TRASFORMATORE, MECH_MATS, { flipX: true, seed: 301 });
const MECH_RUNS_DEAD_L = bakeBlenderRuns(TRASFORMATORE, MECH_MATS_DEAD, { flipX: false, seed: 301 });
const MECH_RUNS_DEAD_R = bakeBlenderRuns(TRASFORMATORE, MECH_MATS_DEAD, { flipX: true, seed: 301 });

/** @param {any} ctx */
export function mechSpawn(ctx) {
  const { L, BOSS } = ctx;
  const x = BOSS.x;
  const part = (/** @type {string} */ name, /** @type {number} */ hw, /** @type {number} */ hh, /** @type {number} */ hp) =>
    ({ kind: 'bosspart', name, x, y: 0, hw, hh, hp, hp0: hp, t: 0, hitT: 0, dead: false });
  return {
    st: 'wait', t: 0, stT: 0, phase: 0, x, f: -1, gy: L.topY(x), crouch: 26, lift: 0, walk: 0, turnT: 0, side: -1,
    parts: [part('FARO', 8, 13, 40), part('ISOLATORI', 9, 10, 44), part('NUCLEO', 9, 11, 50)],
    atk: '', atkT: 2, charge: 0, cd: 0, burst: 0, ang: 0.3, alarm: 0, len: 200, stomp: 0, stompLeg: 1,
    waves: /** @type {any[]} */ ([]), spots: /** @type {number[]} */ ([]), strikeT: -1, jump: /** @type {any} */ (null), coreT: 1.5,
    boomT: 0, shut: 1, nameT: 0, gone: false, wall: /** @type {any} */ (null), arcs: /** @type {number[][]} */ ([]), hiss: 0,
  };
}

/** @param {any} b */
export function mechPlace(b) {
  const BB = mechBB(b), BT = BB - 46;
  const [eye, ins, core] = b.parts;
  eye.x = b.x + b.f * 31; eye.y = BB + 6;
  ins.x = b.x + b.side * 38; ins.y = BT + 4;
  core.x = b.x + b.f * 24; core.y = BB - 5;
}

/** @param {any} b @param {number} x @param {number} y */
export function mechArmor(b, x, y) {
  const BB = mechBB(b), BT = BB - 46;
  if (Math.abs(x - b.x) < 31 && y > BT - 14 && y < BB + 5) return true;
  if (y >= BB && y < b.gy && (Math.abs(x - b.x + 14) < 4 || Math.abs(x - b.x - 14) < 4)) return true;
  return false;
}

/** @param {any} ctx @param {any} b @param {number} big */
function mechQuake(ctx, b, big) {
  const { g, cam, play, feel, audioDir } = ctx;
  b.waves.push({ x: b.x - 16, d: -1, t: 0 }, { x: b.x + 16, d: 1, t: 0 });
  g.ps.burst(g.em.dust, b.x - 14, b.gy, 8); g.ps.burst(g.em.dust, b.x + 14, b.gy, 8);
  g.fxMgr?.spawn?.(FX_LAND_DUST, b.x, b.gy, { seed: (g.tick * 71) | 0 }, 0.9);
  play('land', { x: b.x, y: b.gy, gain: 1 }); play('explosion', { x: b.x, y: b.gy, gain: 0.35 * big });
  if (feel) feel.trigger('mechStomp', { x: b.x, y: b.gy, scale: 0.7 + 0.3 * big });
  else { cam.addTrauma(0.3 + 0.25 * big); rumble(0.5, 0.7, 220); }
  audioDir?.duckFor?.('explosion');
}

/** @param {any} ctx @param {number} dt */
export function mechStep(ctx, dt) {
  const { g, L, BOSS, cam, world, map, play, rng, rngFx, fire, explode, hurtHero, killTrooper, downGull, lampAlive, getLampObjs } = ctx;
  const b = g.boss, a = g.ctl.anim, A0 = BOSS.arena[0] + 36, A1 = BOSS.arena[1] - 36;
  b.t += dt; b.stT += dt; b.nameT = Math.max(0, b.nameT - dt);
  if (b.st === 'wait') {
    if (a.x > BOSS.trigger && g.dying < 0) {
      b.st = 'enter'; b.stT = 0; b.nameT = 4.5;
      cam.setLock(BOSS.arena[0], BOSS.arena[1]);
      b.wall = world.addSolid(BOSS.arena[0] - 16, 0, 8, L.worldH);
      for (const e of g.enemies) if (!e.dead && e.kind !== 'bosspart' && e.x > BOSS.arena[0] - 20) { e.dead = true; if (e.kind === 'trooper') killTrooper(e); else if (e.kind === 'gull') downGull(e); else explode(e.x, eyY(e), 0); }
      g.flashSeq = 0; g.thunderT = 0.5; g.ltT = 6;
      play('zap', { x: b.x, y: b.gy - 40, gain: 1 });
      ctx.audioDir?.enterBoss?.('music_boss', { fade: 0.8 });
      ctx.audioDir?.duckFor?.('bossRoar');
    }
    return;
  }
  const BB0 = mechBB(b);
  if (b.st !== 'dead' && g.tick % (b.st === 'dying' ? 2 : 7) === 0) {
    const x0 = b.x - 14 + Math.floor(rngFx() * 2) * 14, y0 = BB0 - 46 - 15;
    b.arcs.push([x0, y0, x0 + 7, y0 - 4 - rngFx() * 5, x0 + 14, y0, 0]);
    if (b.arcs.length > 5) b.arcs.shift();
  }
  for (const ar of b.arcs) ar[6] += dt;
  if (b.st === 'enter') {
    b.crouch = 26 * Math.max(0, 1 - b.stT / 3);
    if (g.tick % 5 === 0) g.ps.burst(g.em.steam, b.x + (rngFx() - 0.5) * 40, b.gy - 6, 1);
    if (Math.abs(b.stT - 1.6) < dt / 2) play('alarm', { x: b.x, y: b.gy - 40, gain: 0.8 });
    if (b.stT >= 3.4) { b.st = 'fight'; b.stT = 0; b.phase = 1; b.atkT = 1.2; g.enemies.push(b.parts[0]); }
    mechPlace(b);
    return;
  }
  if (b.st === 'fight') {
    const ph = b.phase, c = b.parts[ph - 1], angry = c.hp < c.hp0 / 2, dx = a.x - b.x;
    const want = Math.sign(dx) || b.f;
    if (want !== b.f && !b.jump) { b.turnT += dt; if (b.turnT > 0.5) { b.f = want; b.turnT = 0; } } else b.turnT = 0;
    if (Math.abs(dx) > 30) b.side = Math.sign(dx);
    let vx = 0;
    if (!b.jump && b.atk !== 'stomp' && b.atk !== 'leap') {
      const keep = ph === 2 ? 104 : 96;
      if (Math.abs(dx) > keep + 10 && Math.sign(dx) === b.f) vx = b.f * (angry ? 34 : 24);
    }
    b.x = clamp(b.x + vx * dt, A0, A1); b.walk += Math.abs(vx) * dt;
    if (vx && Math.floor(b.walk / 18) !== Math.floor((b.walk - Math.abs(vx) * dt) / 18)) { play('land', { x: b.x, y: b.gy, gain: 0.45 }); cam.addTrauma(0.05); }
    b.atkT -= dt; b.alarm = Math.max(0, b.alarm - dt); b.cd -= dt;
    if (!b.atk && b.atkT <= 0 && Math.abs(dx) < 62 && !b.jump) { b.atk = 'stomp'; b.charge = 0; }
    if (b.atk === 'stomp') {
      // Stomp telegraph with brief apex hold (0.38s lift -> 0.14s apex hold -> slam at 0.56s)
      b.charge += dt;
      if (b.charge < 0.38) b.stomp = Math.min(1, b.charge / 0.38);
      else if (b.charge < 0.52) b.stomp = 1;
      else b.stomp = Math.max(0, 1 - (b.charge - 0.52) / 0.04);
      if (b.charge > 0.56) { b.stomp = 0; mechQuake(ctx, b, 0.6); b.atk = ''; b.atkT = 1.2; }
    }
    if (ph === 1) {
      const eye = b.parts[0], sx = eye.x + b.f * 3, sy = eye.y;
      const wantA = b.alarm > 0 ? Math.atan2(Math.max(4, a.y - 16 - sy), Math.max(10, Math.abs(a.x - sx))) : 0.32 + Math.sin(b.t * 0.9) * 0.3;
      b.ang += clamp(wantA - b.ang, -1.4 * dt, 1.4 * dt);
      const ux = b.f * Math.cos(b.ang), uy = Math.sin(b.ang);
      let len = 230;
      for (let t = 6; t < 230; t += 4) if (map.rectSolid(Math.floor(sx + ux * t), Math.floor(sy + uy * t), 1, 1)) { len = t; break; }
      b.len = len;
      const hx = a.x - sx, hy = a.y - 14 - sy, along = hx * ux + hy * uy, across = Math.abs(hx * uy - hy * ux);
      if (along > 0 && along < len + 8 && across < 6 + along * 0.22 && g.sink <= 0 && g.dying < 0) {
        if (b.alarm <= 0) { play('alarm', { x: sx, y: sy, gain: 0.7 }); g.msg = 'SCOPERTA!'; g.msgT = 1.2; }
        b.alarm = 1.6; g.spot = 0.3;
      }
      if (b.alarm > 0 && b.cd <= 0 && b.atk !== 'stomp') {
        const ddx = a.x - sx, ddy = a.y - 27 - sy, d = Math.hypot(ddx, ddy) || 1;
        fire(sx, sy, ddx / d * 165, ddy / d * 165, 1); b.burst++; b.cd = b.burst % 3 ? 0.17 : (angry ? 1.0 : 1.4);
      }
    } else if (ph === 2) {
      if (!b.atk && b.atkT <= 0) {
        b.atk = 'storm'; b.charge = 0; b.strikeT = -1;
        const hx = clamp(a.x, BOSS.arena[0] + 12, BOSS.arena[1] - 12);
        b.spots = [hx, hx - 46, hx + 46].map((x) => clamp(x, BOSS.arena[0] + 8, BOSS.arena[1] - 8));
        if (angry) b.spots.push(clamp(hx + (rng() < 0.5 ? -92 : 92), BOSS.arena[0] + 8, BOSS.arena[1] - 8));
        g.fxMgr?.spawn?.(FX_CHARGE_BOLT, b.x, BB0 - 52, { seed: (g.tick * 53) | 0 }, 0.85);
        play('zap', { x: b.x, y: BB0 - 40, gain: 0.5 });
      }
      if (b.atk === 'storm') {
        b.charge += dt;
        if (b.charge > 1.0 && b.strikeT < 0) {
          b.strikeT = 0; if (g.flashSeq < 0) g.flashSeq = 0.16; g.reveal = 0.5;
          play('zap', { x: a.x, y: a.y, gain: 1 }); cam.addTrauma(0.3); rumble(0.4, 0.5, 160);
          for (const s of b.spots) {
            g.ps.burst(g.em.sparks, s, L.topY(s), 10);
            if (g.dying < 0 && Math.abs(a.x - s) < 11) hurtHero(s + (a.x < s ? 20 : -20));
          }
        }
        if (b.strikeT >= 0) { b.strikeT += dt; if (b.strikeT > 0.3) { b.atk = ''; b.atkT = angry ? 1.6 : 2.2; b.strikeT = -1; b.spots.length = 0; } }
      }
    } else if (ph === 3) {
      if (!b.atk && b.atkT <= 0 && !b.jump) { b.atk = 'leap'; b.charge = 0; b.lx = clamp(a.x, A0, A1); }
      if (b.atk === 'leap') {
        b.charge += dt;
        if (!b.jump) {
          b.crouch = 12 * Math.min(1, b.charge / 0.6);
          if (g.tick % 3 === 0) g.ps.burst(g.em.steam, b.x + (rngFx() - 0.5) * 50, b.gy - 4, 1);
          if (b.charge > 0.75) { b.jump = { x0: b.x, x1: b.lx, t: 0 }; play('jump', { x: b.x, y: b.gy, gain: 0.9, pitch: 0.65 }); play('slide', { x: b.x, y: b.gy, gain: 0.8, pitch: 0.75 }); }
        } else {
          const J = b.jump, T = 0.95; J.t += dt;
          const u = Math.min(1, J.t / T);
          b.x = J.x0 + (J.x1 - J.x0) * u; b.lift = Math.sin(Math.PI * u) * 92; b.crouch = 12 * (1 - Math.min(1, u * 4));
          if (u >= 1) {
            b.lift = 0; b.jump = null; b.crouch = 8; mechQuake(ctx, b, 1);
            if (g.dying < 0 && Math.abs(a.x - b.x) < 34 && a.y > b.gy - 60) hurtHero(b.x);
            b.atk = ''; b.atkT = angry ? 2.2 : 2.9; b.coreT = Math.max(b.coreT, 0.9); b.burst = 0;
          }
        }
      } else b.crouch = Math.max(0, b.crouch - dt * 20);
      b.coreT -= dt;
      if (!b.jump && b.atk !== 'leap' && b.coreT <= 0) {
        const core = b.parts[2];
        fire(core.x + b.f * 8, core.y, b.f * 190, 0, 1); play('zap', { x: core.x, y: core.y, gain: 0.3 });
        b.burst = (b.burst + 1) % 3; b.coreT = b.burst ? 0.16 : (angry ? 1.1 : 1.6);
      }
    }
  }
  mechPlace(b);
  for (let i = b.waves.length - 1; i >= 0; i--) {
    const w = b.waves[i]; w.t += dt; w.x += w.d * 200 * dt;
    if (g.tick % 2 === 0) g.ps.burst(g.em.dust, w.x, L.topY(w.x), 1);
    if (w.t > 1.2 || w.x < BOSS.arena[0] || w.x > BOSS.arena[1]) { b.waves.splice(i, 1); continue; }
    if (g.dying < 0 && a.grounded && Math.abs(a.x - w.x) < 7) { hurtHero(w.x - w.d * 10); b.waves.splice(i, 1); }
  }
  if (b.st === 'dying') {
    if (b.jump) { b.jump = null; b.atk = ''; }
    if (b.lift > 0) { b.lift = Math.max(0, b.lift - dt * 260); if (b.lift === 0) mechQuake(ctx, b, 1); }
    b.boomT -= dt;
    if (b.boomT <= 0) {
      b.boomT = 0.18 + rng() * 0.12;
      const big = rng() < 0.3, BB = mechBB(b);
      explode(b.x + (rng() - 0.5) * 60, BB - rng() * 50, big ? 1 : 0, { hitstop: big ? 2 : 0 });
      if (rng() < 0.5) { if (g.flashSeq < 0) g.flashSeq = 0.3; play('zap', { x: b.x, y: BB, gain: 0.5 }); }
    }
    if (b.stT > 1.6) b.crouch = Math.min(30, b.crouch + dt * 10);
    if (b.stT > 4.4) {
      b.st = 'dead'; b.stT = 0;
      for (const [dx, dy] of [[-20, -30], [16, -14], [0, -50]]) explode(b.x + dx, mechBB(b) + dy, 1, { noFeel: true });
      g.fxMgr?.spawn?.(FX_BOOM_MECH, b.x, mechBB(b) - 24, { seed: (g.tick * 139) | 0 }, 1.0);
      g.triggerImpactFrame?.(b.x, mechBB(b) - 24, 3);
      ctx.feel?.trigger?.('bossKill', { x: b.x, y: mechBB(b) - 24 });
      ctx.audioDir?.duckFor?.('bossKill');
      ctx.audioDir?.exitBoss?.({ fade: 1.4 });
      if (ctx.addBonus) ctx.addBonus(3000, { x: b.x, y: mechBB(b) - 30 });
      else g.score += 3000;
      g.msg = 'LA CORRENTE TORNA  +3000'; g.msgT = 3;
      b.waves.length = 0; b.spots.length = 0;
      for (const lo of getLampObjs()) if (!lampAlive[lo.i]) { lampAlive[lo.i] = true; lo.lamp.ignite(); }
      g.flashSeq = 0; play('alarm', { x: b.x, y: b.gy, gain: 0.5 });
      if (b.wall) { world.removeSolid(b.wall); b.wall = null; }
      cam.clearLock();
    }
  } else if (b.st === 'dead') {
    if (g.tick % 6 === 0) g.ps.burst(g.em.smoke, b.x + (rngFx() - 0.5) * 40, mechBB(b) - 30, 1);
    if (g.tick % 37 === 0) g.ps.burst(g.em.sparks, b.x + (rngFx() - 0.5) * 50, mechBB(b) - 20, 3);
  }
}

/** @param {any} ctx @param {number} dt */
export function mechPilot(ctx, dt) {
  const { g, BOSS, BP } = ctx;
  const b = g.boss, a = g.ctl.anim, A0 = BOSS.arena[0] + 10, A1 = BOSS.arena[1] - 10;
  BP.jumpP = false; BP.kneel = false; BP.hold = Math.max(0, BP.hold - dt); BP.jump = BP.hold > 0;
  const side = a.x < b.x ? -1 : 1;
  let tx = b.phase === 2 ? b.x + side * 97 : b.x + side * 104;
  if (tx < A0 || tx > A1) tx = b.x - (tx - b.x);
  if (b.atk === 'storm' && b.strikeT < 0) for (const s of b.spots) if (Math.abs(a.x - s) < 16) tx = s + (a.x >= s ? 24 : -24);
  if (b.atk === 'leap') { const lx = b.jump ? b.jump.x1 : b.lx; if (Math.abs(a.x - lx) < 70) tx = lx + (a.x >= lx ? 80 : -80); if (tx < A0 || tx > A1) tx = lx - (tx - lx); }
  for (const w of b.waves) if (a.grounded && (a.x - w.x) * w.d > 0 && Math.abs(a.x - w.x) < 30) { BP.jumpP = true; BP.hold = 0.3; BP.jump = true; }
  if (b.phase === 3 && !b.jump && b.atk !== 'leap' && b.coreT < 0.35 && Math.abs(a.x - b.x) > 40) BP.kneel = true;
  if (b.phase === 1 && b.alarm > 0 && b.atk !== 'stomp' && Math.abs(a.x - b.x) > 48) BP.kneel = true;
  for (let i = 0; i < g.bn; i++) if (g.bo[i] === 1 && (g.bx[i] - a.x) * g.bvx[i] < 0 && Math.abs(g.bx[i] - a.x) < 90 && g.by[i] < a.y - 18 && g.by[i] > a.y - 34) BP.kneel = true;
  tx = clamp(tx, A0, A1);
  if (BP.jump) BP.kneel = false;
  BP.x = BP.kneel || Math.abs(tx - a.x) < 4 ? 0 : Math.sign(tx - a.x);
  if (BP.x === 0 && !BP.kneel && b.st === 'fight' && a.facing !== -side) BP.x = -side;
}

/** @param {any} ctx @param {any} r */
export function mechDraw(ctx, r) {
  const { g, L, near2 } = ctx;
  const b = g.boss;
  if (b.st === 'wait' && !near2(b.x)) return;
  const bb = r.batch, f = b.f, gy = b.gy;
  // Subtle anticipation shift while turning (b.turnT 0..0.5 s)
  const turnShift = b.turnT > 0 ? Math.round(-f * Math.sin((b.turnT / 0.5) * Math.PI) * 2) : 0;
  const X = Math.round(b.x) + turnShift, BB = Math.round(mechBB(b)), BT = BB - 46;
  const [eye, ins, core] = b.parts, dead = b.st === 'dead';

  // 1. Reverse-knee articulated hydraulic legs (drawn behind sculpted torso)
  for (const s of [-1, 1]) {
    const p = b.walk / 9 + (s > 0 ? Math.PI : 0), hipX = X + s * 14, hipY = BB - 4;
    let fx = hipX + Math.round(Math.sin(p) * 5), fy = gy - Math.max(0, Math.round(Math.cos(p) * 3));
    if (b.walk === 0 || b.jump) { fx = hipX; fy = gy; }
    if (b.atk === 'stomp' && s === f) fy = gy - Math.round(b.stomp * 14);
    if (b.lift > 0) fy = Math.min(fy, BB + 20);
    const kx = (hipX + fx) / 2 - f * 7, ky = (hipY + fy) / 2 - 1;
    bb.style(ST_ENEMY_B);
    bb.line(hipX, hipY, Math.round(kx), Math.round(ky), 6, STONE[4]);
    bb.line(Math.round(kx), Math.round(ky), fx, fy - 2, 5, STONE[5]);
    bb.style(ST_ENEMY_F); bb.line(hipX + f * 3, hipY + 2, fx + f * 2, fy - 4, 1, STONE[11]);
    bb.style(ST_ENEMY_B); bb.rect(fx - 7, fy - 3, 14, 3, STONE[3]); bb.rect(Math.round(kx) - 3, Math.round(ky) - 3, 6, 6, STONE[6]);
  }

  // 2. Sculpted 3-pass Blender torso (flipX mirrors X and negates nx cleanly for f > 0!)
  const runs = dead
    ? (f > 0 ? MECH_RUNS_DEAD_R : MECH_RUNS_DEAD_L)
    : (f > 0 ? MECH_RUNS_R : MECH_RUNS_L);
  bb.style(ST_MECH_HULL);
  for (let k = 0; k < runs.length; k += 6) {
    bb.nrect(X + runs[k], BB + runs[k + 1], runs[k + 2], 1, runs[k + 3], runs[k + 4], runs[k + 5]);
  }

  // 3. Dynamic Phase 2 destructible shoulder insulator coils (attached to sculpted pauldrons at +-38, BT+4)
  for (const s of [-1, 1]) {
    const sx = X + s * 38, sy = BT + 4, live = !ins.dead, lit = ins.hitT > 0 && live, hot = b.atk === 'storm' && live;
    if (live) {
      bb.style(hot ? ST_EYE : ST_ENEMY_F);
      for (let d = 0; d < 4; d++) bb.rect(sx - 4 + s * d, sy + 4 - d * 4, 8, 2, lit ? STONE[17] : hot ? CYAN[(d + (g.tick >> 2)) % 3 + 1] : RUST[5 + (d & 1)]);
      bb.style(ST_ENEMY_B); bb.rect(sx - 2 + s * 4, sy - 11, 4, 3, STONE[9]);
      if (hot) r.addLight({ x: sx, y: sy - 4, color: hexToLinear(0x60c0ff), intensity: 0.8 + b.charge * 0.7, radius: 44, kind: 'point', gi: 0.3 });
    } else { bb.style(ST_CHUNK); bb.rect(sx - 3, sy + 1, 5, 4, STONE[1]); }
  }

  // 4. Dynamic Phase 1 jaw searchlight eye (nested inside sculpted chrome bezel at eye.x, eye.y)
  if (!eye.dead && b.st !== 'wait' && !dead) {
    const lit = eye.hitT > 0, al = b.alarm > 0;
    bb.style(ST_EYE); bb.rect(eye.x + turnShift - 3, eye.y - 3, 6, 6, lit ? STONE[17] : al ? RED[3] : b.st === 'enter' && b.stT < 1.6 ? STONE[3] : YEL[3]);
    if (b.phase === 1 && b.st === 'fight') {
      const sx = eye.x + turnShift + f * 3, sy = eye.y, ux = f * Math.cos(b.ang), uy = Math.sin(b.ang), ex = sx + ux * b.len, ey = sy + uy * b.len;
      // Clipped behind solid ground (z: Z.SURFACE + 0.004) so spotlight never punches through floors!
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: Z.SURFACE + 0.004 });
      r.fx.band(sx, sy, ex, ey, 4, 8 + b.len * 0.42, al ? RED[2] : STONE[14], 0.1);
      r.fx.band(sx, sy, ex, ey, 2, 3 + b.len * 0.16, al ? RED[3] : STONE[16], 0.12);
      r.addLight({ x: ex, y: ey - 5, color: al ? RED_L : SEARCH_L, intensity: 1.5, radius: 52, kind: 'point', soft: true, aspect: 0.6, gi: 0.25, important: true, name: 'faro' });
    }
  } else if (eye.dead && !dead && g.tick % 9 < 2) { bb.style(ST_EYE); bb.rect(eye.x + turnShift - 1, eye.y, 2, 2, CYAN[3]); }

  // 5. Dynamic Phase 3 reactor hatch & glowing core (nested inside spotless 4-bolt Blender bezel at core.x, core.y)
  const cx = core.x + turnShift;
  if (b.shut) {
    bb.style(ST_ENEMY_B); bb.rect(cx - 6, core.y - 7, 12, 12, STONE[6]);
    bb.style(ST_ENEMY_F); for (const [u, v] of [[-4, -5], [3, -5], [-4, 3], [3, 3]]) bb.rect(cx + u, core.y + v, 1, 1, STONE[10]);
  } else if (!core.dead && !dead) {
    const pulse = 0.5 + 0.5 * Math.sin(b.t * 9), lit = core.hitT > 0;
    bb.style(ST_HOT); bb.circle(cx, core.y, 5, lit ? STONE[17] : pulse > 0.5 ? YEL[3] : WARM[2]);
    r.addLight({ x: cx, y: core.y, color: hexToLinear(0xff9030), intensity: 1.2 + pulse * 0.6, radius: 64, kind: 'point', gi: 0.35 });
  }

  // 6. Rooftop clearance lights, insulator arcs, storm strikes, leap marker & shockwaves
  if (!dead && b.st !== 'wait' && (g.tick >> 4) & 1) {
    bb.style(ST_EYE); bb.rect(X - 31, BT - 5, 2, 2, RED[3]); bb.rect(X + 29, BT - 5, 2, 2, RED[3]);
    r.addLight({ x: X, y: BT - 6, color: RED_L, intensity: 0.65, radius: 46, kind: 'point', gi: 0.2 });
  }
  bb.style(ST_BOLT);
  if (!dead) for (const ar of b.arcs) if (ar[6] < 0.12) { bb.line(ar[0], ar[1], Math.round(ar[2]), Math.round(ar[3]), 1, CYAN[3]); bb.line(Math.round(ar[2]), Math.round(ar[3]), ar[4], ar[5], 1, CYAN[2]); r.addLight({ x: ar[2], y: ar[3], color: hexToLinear(0x80d0ff), intensity: 0.85, radius: 36, kind: 'spark' }); }
  if (b.atk === 'storm') {
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
    for (const s of b.spots) {
      const y = L.topY(s);
      if (b.strikeT < 0) {
        for (let k = 0; k < 4; k++) r.fx.rect(Math.round(s + (hash1(k + g.tick, 7) - 0.5) * 18), y - 1 - (k & 1), 1, 1, CYAN[3], 0.5 + 0.5 * b.charge);
        r.fx.rect(s - 10, y - 1, 20, 1, CYAN[1], 0.25 + 0.3 * b.charge);
      } else {
        let px0 = ins.x, py0 = ins.y - 10;
        bb.style(ST_BOLT);
        for (let k = 1; k <= 6; k++) {
          const u = k / 6, nx = Math.round(ins.x + (s - ins.x) * u + (k < 6 ? (hash1(k * 13 + s, g.tick >> 1) - 0.5) * 16 : 0)), ny = Math.round(py0 + (y - (ins.y - 10)) * u);
          bb.line(Math.round(px0), Math.round(py0 + 0), nx, ny, 2, k & 1 ? CYAN[3] : STONE[17]); px0 = nx; py0 = ny;
        }
        r.addLight({ x: s, y: y - 20, color: hexToLinear(0xa0e0ff), intensity: 2.0, radius: 84, kind: 'point', gi: 0.35 });
      }
    }
  }
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  if (b.atk === 'leap') {
    const lx = Math.round(b.jump ? b.jump.x1 : b.lx), y = L.topY(lx) - 1, bl = (g.tick >> 2) & 1 ? 0.9 : 0.45;
    r.fx.rect(lx - 30, y, 6, 1, RED[2], bl); r.fx.rect(lx + 25, y, 6, 1, RED[2], bl); r.fx.rect(lx - 30, y - 3, 1, 3, RED[2], bl); r.fx.rect(lx + 30, y - 3, 1, 3, RED[2], bl);
    r.fx.rect(lx - 22, y, 45, 1, STONE[0], 0.6);
  }
  r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
  for (const w of b.waves) {
    const x = Math.round(w.x), y = L.topY(x), al = 0.9 * (1 - w.t / 1.2);
    r.fx.rect(x - 2, y - 7, 4, 7, CYAN[2], al * 0.5); r.fx.rect(x - 1, y - 9, 2, 9, STONE[16], al * 0.6);
    r.addLight({ x, y: y - 6, color: hexToLinear(0x80c0ff), intensity: 0.8 * al, radius: 30, kind: 'spark' });
  }
}
