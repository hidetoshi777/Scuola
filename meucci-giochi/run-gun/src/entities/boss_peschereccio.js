// @ts-check
// Boss 1: IL PESCHERECCIO CORAZZATO (Livello 5 — Porto dei pescatori) + `bossPartDown` condiviso.
// Phase 3 (A3): 3-pass Blender sculpted hull (assets/peschereccio_blender.js) via bakeBlenderRuns + r.batch.nrect(),
// keeping dynamic weak points (bow cannon, crane cab/boom, bridge shutters/MG, radar), curling ram foam, PixelFX hooks.

import { clamp, hexToLinear, makeStyle, Z } from '../../engine/pixelcore.js';
import {
  WATER_D, glyph, STONE, RUST, WARM, RED, YEL, WOOD, SEA, OCHRE, LIME, ROSSO_LIG, RED_L,
  ST_ENEMY, ST_ENEMY_B, ST_ENEMY_F, ST_EYE, ST_HOT, ST_CHUNK, ST_WOOD, ST_ROPE, ST_LAMP,
} from '../palette.js';
import { MAT } from '../../kit/surfaces.js';
import { heroHurtbox, pointInHurtbox } from '../../kit/jump_feel.js';
import { bakeBlenderRuns } from '../painters/blender.js';
import PESCHERECCIO from '../../assets/peschereccio_blender.js';
import * as FX_BOOM_MECH from '../../fx/fx_boom_mech.js';
import { rumble } from './hero.js';
import { eyY } from './enemies.js';

const BALL_G = 420, NET_G = 300, MG_Y = -24;

// Canonical material style for Blender sculpted hull (reuses MAT.METAL_MATTE — 0 extra material rows!)
const ST_BOSS_HULL = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: MAT.METAL_MATTE });

// Material IDs 1..8 mapped strictly to existing 'pescatori' palette ramps (0 new colors!)
const PESCHERECCIO_MATS = {
  1: { ramp: STONE, body: 5 },       // acciaio corazzato / fascia rivettata / barbetta / albero
  2: { ramp: SEA, body: 2 },         // scafo verniciato blu mare
  3: { ramp: ROSSO_LIG, body: 3 },   // opera viva rossa / fumaiolo / salvagente
  4: { ramp: LIME, body: 10 },       // plancia crema / fascia fumaiolo
  5: { ramp: WOOD, body: 3 },        // ponte in legno / reti
  6: { ramp: RUST, body: 2 },        // ruggine / ancora / scarichi
  7: { ramp: STONE, body: 1 },       // vetri scuri / vani incassati / oblo'
  8: { ramp: OCHRE, body: 4 },       // ottone / galleggianti / ralla gru
};
const HULL_RUNS = bakeBlenderRuns(PESCHERECCIO, PESCHERECCIO_MATS, { seed: 501 });

/** la quota del ponte alla x di bordo lx (dondolio, rollio, affondamento) */
export const deckY = (/** @type {any} */ b, /** @type {number} */ lx) => b.D + b.bob + lx * b.tilt + b.sink;
export const bossHp = (/** @type {any} */ b) => b.parts.reduce((s, /** @type {any} */ p) => s + (p.dead ? 0 : Math.max(0, p.hp)), 0);
export const bossHp0 = (/** @type {any} */ b) => b.parts.reduce((s, /** @type {any} */ p) => s + p.hp0, 0);

/** la punta del braccio della gru in px di mondo */
const craneTip = (/** @type {any} */ b) => {
  const px0 = b.x - 11, py0 = deckY(b, -11) - 30;
  return [px0 + Math.cos(b.boom) * 80, py0 + Math.sin(b.boom) * 80];
};

/** @param {any} ctx */
export function peschereccioSpawn(ctx) {
  const { L, BOSS } = ctx;
  const gp = /** @type {any} */ (L.gaps.find((q) => q.deco.boss));
  const wy = gp.rl * 8 + WATER_D;
  const part = (/** @type {string} */ name, /** @type {number} */ dx, /** @type {number} */ dy, /** @type {number} */ hw, /** @type {number} */ hh, /** @type {number} */ hp) =>
    ({ kind: 'bosspart', name, dx, dy, x: BOSS.x + dx, y: wy - 28 + dy, hw, hh, hp, hp0: hp, t: 0, hitT: 0, dead: false });
  return {
    st: 'wait', t: 0, stT: 0, phase: 0, x: BOSS.x + 360, wy, D: wy - 28, bob: 0, tilt: 0, sink: 0, surge: 0, recoil: 0,
    parts: [part('CANNONE', -58, -15, 12, 11, 40), part('GRU', -11, -13, 10, 12, 48), part('PLANCIA', 34, -19, 13, 12, 56)],
    atk: '', atkT: 2, charge: 0, burst: 0, boom: -2.36, balls: /** @type {any[]} */ ([]), nets: /** @type {any[]} */ ([]),
    mgN: 0, mgT: 0, alt: 0, wave: -1, wall: /** @type {any} */ (null), dieT: 0, boomT: 0, shut: 1, nameT: 0, gone: false,
  };
}

/** @param {any} b @param {number} x @param {number} y */
export function peschereccioArmor(b, x, y) {
  const lx = x - b.x, ly = y - deckY(b, lx);
  if (lx > -78 && lx < 74 && ly > -5 && ly < 30) return true;
  if (b.phase < 1 && lx > -70 && lx < -46 && ly > -26 && ly < 0) return true;
  if (b.phase < 2 && lx > -22 && lx < 0 && ly > -30 && ly < 0) return true;
  if (b.phase < 3 && lx > 14 && lx < 58 && ly > -46 && ly < 0) return true;
  return false;
}

/** Condiviso da Peschereccio e Trasformatore quando cade un punto debole @param {any} ctx @param {any} e */
export function bossPartDown(ctx, e) {
  const { g, L, BOSS, play, rng, explode, dropItem, MAXD, feel, audioDir, addKill } = ctx;
  const b = g.boss;
  explode(e.x, e.y, 1, { noFeel: true });
  g.fxMgr?.spawn?.(FX_BOOM_MECH, e.x, e.y + 10, { seed: (g.tick * 97 + Math.round(e.x)) | 0 }, 0.9);
  g.triggerImpactFrame?.(e.x, e.y, 2);
  if (addKill) addKill(500, { x: e.x, y: e.y - 8 });
  else g.score += 500;
  g.msg = e.name + ({ GRU: ' DISTRUTTA', PLANCIA: ' DISTRUTTA', ISOLATORI: ' DISTRUTTI' }[/** @type {string} */ (e.name)] || ' DISTRUTTO'); g.msgT = 1.6;
  if (feel) feel.trigger('bossPart', { x: e.x, y: e.y });
  else { ctx.cam.addTrauma(0.6); rumble(0.75, 0.8, 240); }
  audioDir?.duckFor?.('explosion');
  for (let k = 0; k < 8 && g.dn < MAXD; k++) {
    const i = g.dn++, an = -Math.PI / 2 + (rng() - 0.5) * 2.6, v = 100 + rng() * 140;
    g.dx[i] = e.x; g.dy[i] = e.y; g.dvx[i] = Math.cos(an) * v; g.dvy[i] = Math.sin(an) * v; g.dt[i] = 0; g.ds[i] = 1 + Math.floor(rng() * 3);
  }
  b.atk = ''; b.atkT = 1.8; b.charge = 0; b.burst = 0; b.mgN = 0;
  b.phase++;
  if (b.phase <= 3) {
    const np = b.parts[b.phase - 1]; g.enemies.push(np);
    dropItem('heart', BOSS.arena[0] + 170, L.topY(BOSS.arena[0] + 170) - 60);
    if (b.phase === 3) {
      b.shut = 0; play('hit_metal', { x: np.x, y: np.y, gain: 1 });
      for (let k = 0; k < 6 && g.dn < MAXD; k++) {
        const i = g.dn++; g.dx[i] = np.x + (rng() - 0.5) * 20; g.dy[i] = np.y; g.dvx[i] = -40 - rng() * 120; g.dvy[i] = -90 - rng() * 90; g.dt[i] = 0; g.ds[i] = 2;
      }
    }
  } else { b.st = 'dying'; b.stT = 0; b.boomT = 0; }
}

/** @param {any} ctx */
function bossFireBall(ctx) {
  const { g, L, BOSS, cam, play, rng } = ctx;
  const b = g.boss, a = g.ctl.anim, c = b.parts[0];
  const x0 = c.x - 12, y0 = c.y - 6, tx = clamp(a.x + (rng() - 0.5) * 30, BOSS.arena[0] + 10, BOSS.x - 110), ty = L.topY(tx) - 3;
  const vy = -(185 + rng() * 40), t = (-vy + Math.sqrt(vy * vy + 2 * BALL_G * (ty - y0))) / BALL_G;
  b.balls.push({ x: x0, y: y0, vx: (tx - x0) / t, vy, n: 0, lx: tx, t: 0 });
  b.recoil = 1;
  g.ps.burst(g.em.fire, x0, y0, 10); g.ps.burst(g.em.smoke, x0 - 2, y0 - 2, 4);
  play('explosion', { x: x0, y: y0, gain: 0.5 }); cam.addTrauma(0.18); rumble(0.3, 0.3, 120);
}

/** @param {any} ctx @param {number} off */
function bossThrowNet(ctx, off) {
  const { g, L, BOSS, play } = ctx;
  const b = g.boss, a = g.ctl.anim, tip = craneTip(b);
  const tx = clamp(a.x + off, BOSS.arena[0] + 14, BOSS.x - 100), ty = L.topY(tx) - 2, T = 1.05;
  b.nets.push({ x: tip[0], y: tip[1], vx: (tx - tip[0]) / T, vy: (ty - tip[1] - 0.5 * NET_G * T * T) / T, lx: tx, t: 0, st: 0, stT: 0 });
  play('slide', { x: tip[0], y: tip[1], gain: 0.65, pitch: 0.85 });
  play('hit_metal', { x: tip[0], y: tip[1], gain: 0.3, pitch: 0.8 });
}

/** @param {any} ctx @param {number} dt */
export function peschereccioStep(ctx, dt) {
  const { g, L, BOSS, cam, world, play, rng, rngFx, fire, explode, hurtHero, killTrooper, downGull, gapAt } = ctx;
  const b = g.boss, a = g.ctl.anim;
  b.t += dt; b.stT += dt; b.nameT = Math.max(0, b.nameT - dt);
  if (b.st === 'wait') {
    if (a.x > BOSS.trigger && g.dying < 0) {
      b.st = 'enter'; b.stT = 0; b.nameT = 4.5;
      cam.setLock(BOSS.arena[0], BOSS.arena[1]);
      b.wall = world.addSolid(BOSS.arena[0] - 16, 0, 8, L.worldH);
      for (const e of g.enemies) if (!e.dead && e.kind !== 'bosspart' && e.x > BOSS.arena[0] - 20) { e.dead = true; if (e.kind === 'trooper') killTrooper(e); else if (e.kind === 'gull') downGull(e); else explode(e.x, eyY(e), 0); }
      play('alarm', { x: a.x + 200, y: b.D, gain: 0.9 });
      ctx.audioDir?.enterBoss?.('music_boss', { fade: 0.8 });
      ctx.audioDir?.duckFor?.('bossRoar');
    }
    return;
  }
  b.bob = Math.round(Math.sin(b.t * 1.3) * 1.5);
  b.tilt = b.st === 'dying' || b.st === 'dead' ? b.tilt : Math.sin(b.t * 0.9) * 0.012;
  b.recoil = Math.max(0, b.recoil - dt * 4);
  if (b.st === 'enter') {
    const u = Math.min(1, b.stT / 4.5), e = 1 - (1 - u) ** 3;
    b.x = BOSS.x + 360 * (1 - e);
    if (g.tick % 3 === 0) g.ps.burst(g.em.splash, b.x - 76, b.wy - 1, 2);
    if (Math.abs(b.stT - 2.4) < dt / 2) play('alarm', { x: b.x, y: b.D, gain: 0.7 });
    if (u >= 1) { b.st = 'fight'; b.stT = 0; b.phase = 1; b.atkT = 1.4; g.enemies.push(b.parts[0]); }
  } else b.x = BOSS.x - b.surge;
  for (const p of b.parts) { p.x = b.x + p.dx; p.y = deckY(b, p.dx) + p.dy; }
  if (g.tick % 9 === 0) g.ps.burst(g.em.smoke, b.x + 65, deckY(b, 65) - 64, 1);
  for (const p of b.parts) {
    const hurt = !p.dead && p.hp < p.hp0 / 2 && b.phase >= 1;
    if ((p.dead || hurt) && (g.tick + p.dx) % (p.dead ? 7 : 11) === 0) g.ps.burst(g.em.smoke, p.x + (rngFx() - 0.5) * 8, p.y - 4, 1);
    if (p.dead && (g.tick + p.dx * 3) % 23 === 0) g.ps.burst(g.em.fire, p.x, p.y, 2);
  }
  if (b.st === 'fight') {
    b.atkT -= dt;
    const ph = b.phase, c = b.parts[ph - 1], angry = c.hp < c.hp0 / 2;
    if (ph === 1) {
      if (!b.atk && b.atkT <= 0) { b.atk = 'cannon'; b.charge = 0; b.burst = angry ? 2 : 1; }
      if (b.atk === 'cannon') {
        b.charge += dt;
        if (b.charge > (b.burst === 1 && angry ? 0.4 : 0.8)) {
          bossFireBall(ctx); b.burst--; b.charge = 0;
          if (b.burst <= 0) { b.atk = ''; b.atkT = angry ? 1.6 : 2.3; }
        }
      }
    } else if (ph === 2) {
      const rest = -2.36;
      if (!b.atk && b.atkT <= 0) { b.atk = 'net'; b.charge = 0; b.burst = angry ? 2 : 1; }
      if (b.atk === 'net') {
        b.charge += dt;
        b.boom = rest + 0.45 * Math.min(1, b.charge / 0.6);
        if (b.charge > 0.7) {
          bossThrowNet(ctx, b.burst === 2 ? -56 : b.burst === 1 && angry ? 40 : 0); b.burst--; b.charge = 0.25; b.boom = rest - 0.35;
          if (b.burst <= 0) { b.atk = ''; b.atkT = angry ? 1.8 : 2.5; }
        }
      } else b.boom += (rest - b.boom) * Math.min(1, dt * 4);
    } else if (ph === 3) {
      if (!b.atk && b.atkT <= 0) { b.atk = b.alt++ % 3 === 2 ? 'ram' : 'mg'; b.charge = 0; b.mgN = angry ? 7 : 5; b.mgT = 0; }
      if (b.atk === 'mg') {
        b.charge += dt;
        if (b.charge > 0.85) {
          b.mgT -= dt;
          if (b.mgT <= 0 && b.mgN > 0) {
            const wx = c.x - 16, wy2 = L.topY(BOSS.arena[0] + 100) + MG_Y;
            fire(wx, wy2, -270, 0, 1); b.mgN--; b.mgT = 0.09; g.ps.burst(g.em.fire, wx, wy2, 2);
          }
          if (b.mgN <= 0) { b.atk = ''; b.atkT = angry ? 1.3 : 1.9; }
        }
      } else if (b.atk === 'ram') {
        b.charge += dt;
        if (b.charge < 0.9) { b.surge = -6 * (b.charge / 0.9); if (g.tick % 3 === 0) g.ps.burst(g.em.smoke, b.x + 65, deckY(b, 65) - 64, 2); if (Math.abs(b.charge - dt) < dt) play('alarm', { x: b.x, y: b.D, gain: 0.8 }); }
        else if (b.charge < 1.2) b.surge = -6 + 24 * ((b.charge - 0.9) / 0.3);
        else if (b.charge < 1.6) {
          if (b.wave < 0) { b.wave = 0; cam.addTrauma(0.45); rumble(0.6, 0.6, 260); play('splash', { x: b.x - 60, y: b.wy, gain: 1 }); }
        } else { b.surge = Math.max(0, b.surge - dt * 18); if (b.surge <= 0) { b.atk = ''; b.atkT = angry ? 1.2 : 1.8; } }
      }
    }
  }
  if (b.wave >= 0) {
    b.wave += dt;
    const edge = BOSS.x - 108, wx = edge - 60 * Math.min(1, b.wave / 0.4);
    if (g.tick % 2 === 0) g.ps.burst(g.em.splash, wx + rngFx() * (edge - wx), L.topY(wx) - 2, 3);
    if (b.wave < 0.7 && a.grounded && a.x > wx - 4 && a.x < edge + 4) hurtHero(edge + 30);
    if (b.wave > 1.0) b.wave = -1;
  }
  for (let i = b.balls.length - 1; i >= 0; i--) {
    const bl = b.balls[i]; bl.t += dt; bl.vy += BALL_G * dt;
    const nx = bl.x + bl.vx * dt; let ny = bl.y + bl.vy * dt;
    const top = L.topY(nx), gp = gapAt(nx);
    let gone = false;
    if (gp && ny > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, nx, gp.rl * 8 + WATER_D, 10); play('splash', { x: nx, y: ny, gain: 0.6 }); gone = true; }
    else if (top > 0 && bl.vy > 0 && ny >= top - 3) {
      ny = top - 3; bl.vy *= -0.62; bl.vx *= 0.9; bl.n++;
      g.ps.burst(g.em.dust, nx, top, 4); play('land', { x: nx, y: top, gain: 0.6 }); cam.addTrauma(0.06);
      if (bl.n >= 4) { explode(nx, ny, 0); gone = true; }
    }
    if (nx < BOSS.arena[0] - 6) { explode(nx, ny, 0); gone = true; }
    if (!gone && g.sink <= 0 && g.dying < 0 && pointInHurtbox(nx, ny, heroHurtbox(a, g.kneel, g.slide), 4)) { hurtHero(nx); explode(nx, ny, 0); gone = true; }
    if (gone) { b.balls.splice(i, 1); continue; }
    bl.x = nx; bl.y = ny;
  }
  for (let i = b.nets.length - 1; i >= 0; i--) {
    const n = b.nets[i]; n.t += dt;
    if (n.st === 0) {
      n.vy += NET_G * dt; n.x += n.vx * dt; n.y += n.vy * dt;
      const top = L.topY(n.x);
      if (top > 0 && n.vy > 0 && n.y >= top - 2) {
        n.y = top - 2; n.st = 1; n.stT = 0;
        g.ps.burst(g.em.dust, n.x, top, 6); play('land', { x: n.x, y: top, gain: 0.8 });
        if (g.sink <= 0 && Math.abs(a.x - n.x) < 19) hurtHero(n.x + (a.x < n.x ? 20 : -20));
      }
      if (n.y > L.worldH) { b.nets.splice(i, 1); continue; }
    } else if (n.st === 1) { n.stT += dt; if (n.stT > 1.0) { n.st = 2; n.stT = 0; } }
    else { n.stT += dt; const tip = craneTip(b); n.x += (tip[0] - n.x) * Math.min(1, dt * 5); n.y += (tip[1] - n.y) * Math.min(1, dt * 5); if (n.stT > 0.8 || b.phase !== 2) { b.nets.splice(i, 1); continue; } }
  }
  if (b.st === 'dying') {
    b.boomT -= dt;
    if (b.boomT <= 0) {
      b.boomT = 0.2 + rng() * 0.12;
      const lx = -70 + rng() * 140, big = rng() < 0.3;
      explode(b.x + lx, deckY(b, lx) - rng() * 30, big ? 1 : 0, { hitstop: big ? 2 : 0 });
    }
    if (b.stT > 1.4) { b.sink += dt * (4 + b.stT * 3); b.tilt = Math.max(-0.12, b.tilt - dt * 0.03); }
    if (g.tick % 2 === 0) g.ps.burst(g.em.smoke, b.x + (rngFx() - 0.5) * 100, deckY(b, 0) - 10, 1);
    if (b.stT > 4.4) {
      b.st = 'dead'; b.stT = 0;
      for (const [dx, dy] of [[-30, -10], [10, -20], [40, -6]]) explode(b.x + dx, b.D + dy, 1, { noFeel: true });
      g.fxMgr?.spawn?.(FX_BOOM_MECH, b.x, b.D - 10, { seed: (g.tick * 131) | 0 }, 1.0);
      g.triggerImpactFrame?.(b.x, b.D - 16, 3);
      ctx.feel?.trigger?.('bossKill', { x: b.x, y: b.D });
      ctx.audioDir?.duckFor?.('bossKill');
      ctx.audioDir?.exitBoss?.({ fade: 1.4 });
      g.ps.burst(g.em.splash, b.x, b.wy, 40); play('splash', { x: b.x, y: b.wy, gain: 1 });
      if (ctx.addBonus) ctx.addBonus(3000, { x: b.x, y: b.D - 16 });
      else g.score += 3000;
      g.msg = 'PESCHERECCIO AFFONDATO  +3000'; g.msgT = 3;
      b.balls.length = 0; b.nets.length = 0;
      if (b.wall) { world.removeSolid(b.wall); b.wall = null; }
      cam.clearLock();
    }
  } else if (b.st === 'dead') {
    b.sink += dt * 14;
    if (b.sink > 50 && !b.gone) { b.gone = true; g.ps.burst(g.em.bubbles, b.x, b.wy + 4, 12); }
    if (!b.gone && g.tick % 4 === 0) g.ps.burst(g.em.bubbles, b.x + (rngFx() - 0.5) * 90, b.wy + 3, 1);
  }
}

/** @param {any} ctx @param {number} dt */
export function peschereccioPilot(ctx, dt) {
  const { g, BOSS, BP, map } = ctx;
  const b = g.boss, a = g.ctl.anim, x0 = BOSS.arena[0] + 8, edge = BOSS.x - 112;
  BP.jumpP = false; BP.kneel = false; BP.hold = Math.max(0, BP.hold - dt); BP.jump = BP.hold > 0;
  let tx = b.phase >= 3 ? edge - 50 : edge - 70;
  for (const bl of b.balls) {
    if (bl.n === 0 && Math.abs(a.x - bl.lx) < 30) tx = bl.lx + 38 < edge - 6 ? bl.lx + 38 : bl.lx - 40;
    if (bl.n >= 1 && bl.vx < 0 && bl.x - a.x > 2 && bl.x - a.x < 44 && a.grounded) { BP.jumpP = true; BP.hold = 0.3; BP.jump = true; }
  }
  for (const n of b.nets) if (n.st === 0 && Math.abs(a.x - n.lx) < 34) tx = n.lx - 46 > x0 ? n.lx - 46 : n.lx + 46;
  if (b.atk === 'mg' && b.charge > 0.35 && b.mgN > 0) BP.kneel = true;
  if (b.atk === 'ram' || b.wave >= 0) tx = Math.min(tx, edge - 80);
  tx = clamp(tx, x0, edge - 6);
  BP.x = BP.kneel || Math.abs(tx - a.x) < 4 ? 0 : Math.sign(tx - a.x);
  if (BP.x === 0 && !BP.kneel && a.facing < 0 && b.st === 'fight') BP.x = 1;
  if (BP.x !== 0 && a.grounded && map.rectSolid(Math.floor(a.x + BP.x * 9), Math.floor(a.y - 10), 1, 1)) { BP.jumpP = true; BP.hold = 0.4; BP.jump = true; }
}

/** @param {any} ctx @param {any} r */
export function peschereccioDraw(ctx, r) {
  const { g, L, BOSS } = ctx;
  const b = g.boss;
  if (b.st === 'wait' || b.gone) return;
  const bb = r.batch, X = Math.round(b.x), wy = b.wy;
  const R = (/** @type {number} */ lx, /** @type {number} */ ly, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ c) => {
    const y = Math.round(deckY(b, lx + w / 2)) + ly, hh = Math.min(h, wy + 1 - y);
    if (hh > 0) bb.rect(X + lx, y, w, hh, c);
  };
  const Y = (/** @type {number} */ lx, /** @type {number} */ ly) => Math.round(deckY(b, lx)) + ly;
  const [cannon, crane, bridge] = b.parts;
  const lit3 = bridge.hitT > 0 && !bridge.dead;

  // 1. Sculpted 3-pass Blender hull + armored belt + bow barbette + nets + crane ring + wheelhouse + mast + funnel
  bb.style(ST_BOSS_HULL);
  for (let k = 0; k < HULL_RUNS.length; k += 6) {
    const dx = HULL_RUNS[k], dy = HULL_RUNS[k + 1], len = HULL_RUNS[k + 2];
    const y = Math.round(deckY(b, dx + len * 0.5)) + dy;
    if (y >= wy + 1) continue;
    let col = HULL_RUNS[k + 3];
    // Bridge hit-flash or charred wreck tint strictly inside wheelhouse bounds (x 14..58, y -46..0)
    if (dx + len > 14 && dx < 58 && dy >= -46 && dy <= 0) {
      if (lit3) col = STONE[16];
      else if (bridge.dead) col = STONE[2];
    }
    bb.nrect(X + dx, y, len, 1, col, HULL_RUNS[k + 4], HULL_RUNS[k + 5]);
  }

  // 2. Crisp hull name 'LIBECCIO' painted on the sculpted blue freeboard
  bb.style(ST_ENEMY_F);
  {
    let cx = -58;
    for (const ch of 'LIBECCIO') {
      const gl = glyph(ch);
      for (let row = 0; row < gl.length; row++) for (let col = 0; col < gl[row].length; col++) if (gl[row][col] === '#') R(cx + col, 16 + row, 1, 1, STONE[15]);
      cx += gl[0].length + 1;
    }
  }

  // 3. Dynamic bridge window shutters / shattered glass / Phase 3 MG bay (overlays the 4 recessed Blender bays +18..+56, y -25..-15)
  bb.style(ST_ENEMY_B);
  for (let k = 0; k < 4; k++) {
    const wx = 18 + k * 10;
    if (b.shut) { R(wx, -25, 8, 10, STONE[6]); R(wx, -25, 8, 1, STONE[9]); R(wx + 1, -23, 1, 1, STONE[9]); R(wx + 6, -17, 1, 1, STONE[9]); }
    else if (bridge.dead) R(wx, -25, 8, 10, STONE[0]);
    else { R(wx, -25, 8, 10, SEA[1]); R(wx + 1, -24, 3, 1, SEA[5]); R(wx + 1, -23, 1, 2, SEA[4]); }
  }

  // 4. Spinning radar, fluttering signal pennants & mast warning beacon (above sculpted mast z +85)
  bb.style(ST_ENEMY_F);
  const rad = Math.round(Math.abs(Math.cos(b.t * 2.2)) * 9) + 1;
  R(38 - rad, -89, rad * 2, 2, STONE[11]); R(37, -88, 3, 2, STONE[5]);
  for (let k = 0; k < 5; k++) R(40 + k * 3, -77 + k * 2 + Math.round(Math.sin(b.t * 6 + k) * 0.7), 3, 2, [RED[2], YEL[2], STONE[14], SEA[4], RED[2]][k]);
  if (b.st !== 'dying' && ((b.t * 2) % 1) < 0.5) {
    bb.style(ST_LAMP); R(37, -92, 3, 2, YEL[3]);
    r.addLight({ x: X + 38, y: Y(38, -91), color: hexToLinear(0xffc060), intensity: 1.0, radius: 38, kind: 'point', gi: 0.2 });
  }

  // 5. Dynamic Phase 2 crane cab & articulated lattice boom (sits atop sculpted brass slewing ring at -11, y -4)
  const lit2 = crane.hitT > 0 && !crane.dead;
  bb.style(ST_ENEMY_B);
  R(-22, -30, 22, 26, crane.dead ? STONE[2] : lit2 ? STONE[17] : OCHRE[3]);
  bb.style(ST_ENEMY_F);
  if (!crane.dead) {
    R(-22, -30, 22, 1, OCHRE[5]);
    R(-18, -25, 10, 7, b.phase >= 2 ? RED[1] : SEA[2]); R(-17, -24, 3, 1, SEA[5]);
  } else R(-18, -25, 10, 7, STONE[0]);
  {
    const px0 = X - 11, py0 = Y(-11, -30), boom = crane.dead ? -1.75 : b.boom, L2 = crane.dead ? 54 : 80;
    const tx = px0 + Math.cos(boom) * L2, ty = py0 + Math.sin(boom) * L2, nx = -Math.sin(boom) * 4, ny = Math.cos(boom) * 4;
    bb.style(ST_ENEMY_F);
    const cb = crane.dead ? STONE[3] : YEL[1], cd = crane.dead ? STONE[2] : OCHRE[2];
    bb.line(px0, py0, Math.round(tx), Math.round(ty), 1, cb);
    bb.line(Math.round(px0 + nx), Math.round(py0 + ny), Math.round(tx + nx), Math.round(ty + ny), 1, cb);
    for (let k = 0; k < 10; k++) {
      const u0 = k / 10, u1 = (k + 1) / 10, s0 = k & 1 ? 1 : 0, s1 = 1 - s0;
      bb.line(Math.round(px0 + (tx - px0) * u0 + nx * s0), Math.round(py0 + (ty - py0) * u0 + ny * s0), Math.round(px0 + (tx - px0) * u1 + nx * s1), Math.round(py0 + (ty - py0) * u1 + ny * s1), 1, cd);
    }
    bb.style(ST_ROPE); bb.line(px0 + 2, py0 - 1, Math.round(tx + nx * 0.5), Math.round(ty + ny * 0.5), 1, STONE[6]);
    const holding = b.phase <= 2 && !crane.dead && !(b.atk === 'net' && b.charge < 0.3 && b.nets.some((/** @type {any} */ n) => n.st === 0));
    if (holding) {
      bb.style(ST_ROPE); bb.line(Math.round(tx), Math.round(ty), Math.round(tx), Math.round(ty) + 14, 1, STONE[6]);
      bb.style(ST_WOOD); bb.rect(Math.round(tx) - 5, Math.round(ty) + 14, 10, 8, WOOD[2]);
      for (let k = -4; k < 5; k += 3) bb.rect(Math.round(tx) + k, Math.round(ty) + 15, 1, 6, WOOD[4]);
      bb.rect(Math.round(tx) - 4, Math.round(ty) + 21, 2, 2, OCHRE[4]); bb.rect(Math.round(tx) + 2, Math.round(ty) + 21, 2, 2, OCHRE[4]);
    }
    if (b.phase >= 2 && !crane.dead) { bb.style(ST_EYE); bb.rect(px0 - 1, py0 - 2, 3, 3, b.atk === 'net' && ((g.tick >> 2) & 1) ? RED[4] : RED[2]); r.addLight({ x: px0, y: py0 - 2, color: RED_L, intensity: 0.8, radius: 30, kind: 'spark' }); }
  }

  // 6. Dynamic Phase 1 bow cannon dome & recoiling barrel (sits atop sculpted Blender barbette at -58, y -9)
  {
    const cx = X - 58, cy = Y(-58, -15), a = g.ctl.anim, lit = cannon.hitT > 0 && !cannon.dead;
    if (!cannon.dead) {
      const ang = b.phase >= 1 ? Math.atan2(-60, Math.max(20, cx - a.x)) : -0.3, len = 19 - Math.round(b.recoil * 5);
      const ex = cx - Math.cos(ang) * len, ey = cy + Math.sin(ang) * len;
      bb.style(ST_ENEMY);
      bb.circle(cx, cy, 8, lit ? STONE[17] : STONE[9]);
      bb.style(ST_ENEMY_B);
      bb.line(cx, cy, Math.round(ex), Math.round(ey), 4, lit ? STONE[16] : STONE[5]);
      bb.rect(Math.round(ex) - 3, Math.round(ey) - 3, 5, 5, STONE[8]);
      bb.style(ST_EYE); bb.rect(cx + 1, cy - 3, 2, 2, RED[2]);
      if (b.atk === 'cannon') {
        const k = Math.min(1, b.charge / 0.8);
        bb.style(ST_HOT); bb.rect(Math.round(ex) - 2, Math.round(ey) - 1, 3, 3, k > 0.6 ? YEL[3] : WARM[2]);
        r.addLight({ x: ex, y: ey, color: hexToLinear(0xff8030), intensity: 0.6 + 1.4 * k, radius: 34 + 30 * k, kind: 'point', gi: 0.2 });
      }
    } else { bb.style(ST_CHUNK); R(-66, -14, 14, 6, STONE[1]); R(-70, -16, 6, 2, STONE[2]); }
  }

  // 7. Dynamic Phase 3 bridge machine gun & muzzle flash
  if (b.phase === 3 && !bridge.dead) {
    const mx = X + 18, my = L.topY(BOSS.arena[0] + 100) + MG_Y;
    bb.style(ST_ENEMY_B); bb.rect(mx - 6, my - 1, 8, 2, STONE[3]);
    if (b.atk === 'mg' && b.charge > 0.85 && b.mgN > 0 && (g.tick & 2)) {
      r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(mx - 8, my, 4, WARM[3], 0.9);
      r.addLight({ x: mx - 8, y: my, color: hexToLinear(0xffa040), intensity: 1.6, radius: 56, kind: 'point', gi: 0 });
    }
  }
  for (const p of b.parts) if (p.dead && b.st !== 'dead') {
    r.addLight({ x: p.x, y: p.y, color: hexToLinear(0xff7020), intensity: 0.8 + 0.3 * Math.sin(b.t * 17 + p.dx), radius: 40, kind: 'point', gi: 0.3 });
  }

  // 8. Cannonballs, nets & telegraphs
  bb.style(ST_ENEMY);
  for (const bl of b.balls) {
    const x = Math.round(bl.x), y = Math.round(bl.y);
    bb.circle(x, y, 3, STONE[2]); bb.style(ST_ENEMY_F); bb.rect(x - 1, y - 2, 1, 1, STONE[10]); bb.style(ST_EYE); bb.rect(x + 1, y - 4, 1, 1, (g.tick >> 1) & 1 ? YEL[3] : WARM[2]); bb.style(ST_ENEMY);
    r.addLight({ x, y: y - 4, color: hexToLinear(0xffb040), intensity: 0.5, radius: 14, kind: 'spark' });
  }
  for (const n of b.nets) {
    const x = Math.round(n.x), y = Math.round(n.y);
    bb.style(ST_ROPE);
    if (n.st === 0 || n.st === 2) {
      const w = n.st === 0 ? Math.round(4 + 16 * Math.min(1, n.t / 0.6)) : 6, h = Math.round(w * 0.6);
      for (let k = -w; k <= w; k += 3) { bb.line(x + k, y - h, x + k + h, y, 1, WOOD[3]); bb.line(x + k, y - h, x + k - h, y, 1, WOOD[3]); }
      bb.style(ST_CHUNK); for (let k = -w; k <= w; k += 6) bb.rect(x + k, y, 2, 2, STONE[3]);
    } else {
      for (let k = -18; k <= 18; k += 2) bb.rect(x + k, y - 1 - ((k >> 1) & 1), 1, 3, WOOD[3]);
      bb.rect(x - 18, y, 37, 1, WOOD[2]);
      bb.style(ST_CHUNK); for (let k = -18; k <= 18; k += 6) bb.rect(x + k, y + 1, 2, 1, STONE[3]);
    }
  }
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  const blink = (g.tick >> 2) & 1 ? 0.9 : 0.45;
  const mark = (/** @type {number} */ x, /** @type {number} */ w) => {
    const y = L.topY(x) - 1;
    r.fx.rect(x - w, y, 4, 1, RED[2], blink); r.fx.rect(x + w - 3, y, 4, 1, RED[2], blink);
    r.fx.rect(x - w, y - 3, 1, 3, RED[2], blink); r.fx.rect(x + w, y - 3, 1, 3, RED[2], blink);
  };
  for (const bl of b.balls) if (bl.n === 0) mark(Math.round(bl.lx), 8);
  for (const n of b.nets) if (n.st === 0) mark(Math.round(n.lx), 18);
  if (b.atk === 'mg' && b.mgN > 0) {
    const my = L.topY(BOSS.arena[0] + 100) + MG_Y, mx = X + 12;
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
    r.fx.rect(BOSS.arena[0], my, mx - BOSS.arena[0], 1, RED[2], b.charge < 0.85 ? 0.25 + 0.5 * blink : 0.15);
  }
  // 9. Ram wave with curling seafoam crest
  if (b.wave >= 0) {
    const edge = BOSS.x - 108, wx = Math.round(edge - 60 * Math.min(1, b.wave / 0.4)), top = L.topY(edge - 4), al = 0.88 * (1 - Math.max(0, b.wave - 0.5) / 0.5);
    const span = Math.max(1, edge + 4 - wx);
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    for (let x = wx; x < edge + 4; x++) {
      const u = (x - wx) / span;
      const h = Math.round(4 + 9 * Math.sin(Math.PI * u) + Math.sin(x * 0.7 + g.t * 20));
      r.fx.rect(x, top - h, 1, h, u < 0.3 ? SEA[7] : SEA[5], al);
      // Curling white foam lip along wave crest & leading nose
      r.fx.rect(x, top - h - 1, 1, u < 0.25 ? 3 : 2, STONE[16], Math.min(1, al * 1.15));
      if (u < 0.18 && ((x + g.tick) & 1)) r.fx.pixel(x - 1, top - h - 2, LIME[11], al);
    }
  }
}
