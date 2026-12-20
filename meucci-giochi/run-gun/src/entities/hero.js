// @ts-check
// Eroina: rig procedurale single-build (`createActorRig`, machine:'body', A2 giacca avorio + sciarpa ciano),
// ombra a terra persistente in volo, afterimages su scivolata/wall-jump, blaster, pose extra, rinculo busto/testa,
// mira 8-way, danno/morte con knockback sicuro dai bordi, flash non-hiding e feel bridge.

import { Z } from '../../engine/pixelcore.js';
import * as heartLostFx from '../../vendor/pixelfx/fx/ui/heart-lost.js';
import { createActorRig, aimArmsOnPose } from '../../kit/actor_kit.js';
import { RUN_GUN_FEEL, FALL_GRAVITY, computeEdgeKnockback } from '../../kit/jump_feel.js';
import { STONE, SKIN, HERO_IVORY, SCARF_CYAN } from '../palette.js';

export const HERO_H = 34;
/** direzione di mira in spazio di riposo della figura (u avanti, v su), letta da `add` mentre la figura si costruisce */
export const AIM = { u: 1, v: 0 };
/** quanto l'arma è tirata indietro dal rinculo (px di riposo), letto da `add` */
export const KICK = { k: 0 };

/** Callback dinamico per la quota del terreno sotto (x, y) — aggiornato da ogni livello per l'ombra a terra in volo. */
let heroGroundFn = (/** @type {number} */ _x, /** @type {number} */ _y) => NaN;

/** @param {(x: number, y: number) => number} fn */
export function setHeroGround(fn) {
  heroGroundFn = typeof fn === 'function' ? fn : () => NaN;
}

/** l'arma lungo la direzione di mira, dalla mano vicina: calcio, corpo, canna (in px di riposo, scala di H)
 * @param {any} fig @param {any} J @param {{ u: number, v: number }} aim @param {number} H @param {any} part @param {any} dark @param {number} kick */
export function drawGun(fig, J, aim, H, part, dark, kick) {
  const k = H / 34, hu = J.handU[0] - aim.u * kick * k, hv = J.handV[0] - aim.v * kick * k;
  fig.capsule(hu - aim.u * 4 * k, hv - aim.v * 4 * k, hu + aim.u * 7 * k, hv + aim.v * 7 * k, 1.6 * k, 1.4 * k, part);
  fig.capsule(hu + aim.u * 6 * k, hv + aim.v * 6 * k, hu + aim.u * 11 * k, hv + aim.v * 11 * k, 0.8 * k, 0.8 * k, dark);
  fig.capsule(hu + aim.u * 1 * k + aim.v * 1.5 * k, hv + aim.v * 1 * k - aim.u * 1.5 * k, hu + aim.u * 1 * k + aim.v * 3 * k, hv + aim.v * 1 * k - aim.u * 3 * k, 0.8 * k, 0.8 * k, dark);
}

export const HERO_FIG = createActorRig({
  figure: {
    H: HERO_H, skin: SKIN.slice(1, 6), top: HERO_IVORY, legs: STONE.slice(2, 7),
    hair: STONE.slice(0, 4), brow: STONE[0], outline: STONE[0], head: 0.3, z: Z.HERO, name: 'hero', belt: true,
    face: true, cloth: { joint: 'neck', ramp: SCARF_CYAN.slice(0, 4), n: 7 },
    parts: { gun: { ramp: STONE.slice(3, 9), layer: 'front' }, gunDark: { ramp: STONE.slice(1, 5), layer: 'front' } },
    add(fig, J, layer) { if (layer === 'front') drawGun(fig, J, AIM, HERO_H, fig.part.gun, fig.part.gunDark, KICK.k); },
  },
  ground: (x, y) => heroGroundFn(x, y),
  afterimages: {
    slots: 4,
    maxRects: 96,
    life: 12,
    every: 3,
    states: ['slide', 'wall', 'dash'],
    ramp: SCARF_CYAN.slice(0, 4),
    alpha: 0.42,
  },
});

/** Snapshot dei colori base della figura eroina (per hit-flash e pulse i-frame senza mai nascondere lo sprite). */
export const HERO_BASE_COLORS = HERO_FIG.baseColors;

/** sensazione dei comandi (kit/jump_feel.js): salto dal muro, scivolata sul muro, reach preservata */
export const FEEL_EXTRA = RUN_GUN_FEEL;
/** caduta asimmetrica: 1.25x con salto tenuto, 1.65x con salto lasciato */
export const FALL_HEAVY = {
  GRAV: FALL_GRAVITY.BASE,
  MULT_HELD: FALL_GRAVITY.FALL_HELD_MULT,
  MULT: FALL_GRAVITY.FALL_RELEASED_MULT,
  MAX: FALL_GRAVITY.MAX_RISE_FALL,
  MAX_HELD: FALL_GRAVITY.MAX_FALL_HELD,
  MAX_HEAVY: FALL_GRAVITY.MAX_FALL_RELEASED,
};

export const NULL_INPUT = { down: () => false, pressed: () => false, buffered: () => false, consume: () => {}, axisX: () => 0, axisY: () => 0 };
export const TMP = new Float64Array(2);

export const RUMBLE = { on: true };
/** un colpo di vibrazione su tutti i pad collegati (Chrome: dual-rumble) @param {number} strong @param {number} weak @param {number} ms */
export function rumble(strong, weak, ms) {
  if (!RUMBLE.on) return;
  try {
    const nav = /** @type {any} */ (globalThis).navigator;
    for (const p of (nav && nav.getGamepads ? nav.getGamepads() : []) || []) {
      p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
    }
  } catch { /* nessun pad o nessuna vibrazione */ }
}

/** dove esce il colpo: la punta dell'arma della figura, in px di mondo (dopo la build) */
const MUZ = { x: 0, y: 0 };
export function muzzle() {
  const J = HERO_FIG.R.J, k = HERO_H / 34;
  HERO_FIG.R.at(J.handU[0] + AIM.u * (12 - KICK.k) * k, J.handV[0] + AIM.v * (12 - KICK.k) * k, TMP);
  MUZ.x = Math.round(HERO_FIG.x + TMP[0]); MUZ.y = Math.round(HERO_FIG.y + TMP[1]);
  return MUZ;
}

/** mani verso la mira (closed-form pre-build via aimArmsOnPose, zero doppia build)
 * @param {any} R @param {{ u: number, v: number }} aim @param {number} H */
export function aimArms(R, aim, H) {
  aimArmsOnPose(R, aim, H);
}

export const setAim = (/** @type {{ u: number, v: number }} */ aim, /** @type {number} */ ax, /** @type {number} */ ay) => {
  const k = ax && ay ? 0.7071 : 1; aim.u = (ax ? 1 : 0) * k; aim.v = -ay * k;
};

/** l'input visto dal platformer: in ginocchio o col tasto di mira libera i passi sono bloccati, ma girarsi funziona */
export function createHoldInput() {
  return {
    src: /** @type {any} */ (null), block: false, turn: 0,
    down(/** @type {string} */ a) { if (this.block && (a === 'left' || a === 'right')) return this.turn === (a === 'left' ? -1 : 1); return this.src.down(a); },
    pressed(/** @type {string} */ a) { if (this.block && (a === 'left' || a === 'right')) return false; return this.src.pressed(a); },
    buffered(/** @type {string} */ a, /** @type {number} */ s) { return this.src.buffered(a, s); },
    consume(/** @type {string} */ a) { this.src.consume(a); },
    axisX() { return this.block ? this.turn : this.src.axisX(); },
    axisY() { return this.src.axisY(); },
  };
}

/** @param {any} ctx @param {number} fromX */
export function hurtHero(ctx, fromX) {
  const { g, emitEv, play, feel, audioDir, scoreLoop, gapAt } = ctx;
  if (g.inv > 0 || g.won || g.sink > 0) return;
  const a = g.ctl.anim;
  g.hp--; g.inv = 1.3; g.kneel = false; g.slide = 0; g.hitFlashT = 2;
  g.pfxUi.spawn(heartLostFx, 36 + g.hp * 9, 11, { seed: g.tick });

  const dir = a.x < fromX ? -1 : 1;
  const edgeBehind = !!(gapAt && gapAt(a.x + dir * 16));
  const kb = computeEdgeKnockback(a.x, fromX, { fatal: g.hp <= 0, edgeBehind });
  g.ctl.vx = kb.vx;
  g.ctl.vy = kb.vy;

  if (feel) feel.trigger('playerHurt', { dir, x: a.x, y: a.y - 14 });
  else { ctx.cam.addTrauma(0.4); rumble(0.55, 0.65, 160); }
  audioDir?.duckFor?.('playerHurt');
  emitEv('hit', a.x, a.y - 14);
  play('hurt', { x: a.x, y: a.y });

  if (g.hp <= 0) {
    die(ctx, 'hit');
  } else {
    g.hurtT = 0.28;
    scoreLoop?.onPlayerHurt?.();
  }
}

/** @param {any} ctx @param {string} [kind] */
export function die(ctx, kind = 'hit') {
  const { g, cam, reset, scoreLoop, feel, audioDir } = ctx;
  if (kind === 'water' || kind === 'void') {
    g.deaths++;
    scoreLoop?.onPlayerDeath?.();
    reset(false);
    return;
  }
  if (g.dying >= 0) return;
  g.dying = 0; g.dieMode = kind === 'zap' ? 1 : 0; g.inv = 99; g.dieThud = false; g.dieLand = -1; g.kneel = false; g.slide = 0; g.hurtT = 0;
  if (feel) feel.trigger('playerHurt', { trauma: 0.45, hitstop: 4, rumble: { ms: 320, weak: 0.8, strong: 1 } });
  else { rumble(1, 0.8, 380); cam.addTrauma(0.4); }
  audioDir?.duckFor?.('playerHurt');
}

/**
 * Single-build pre-`R.build()` overlay pass invoked inside `HERO_FIG.update()` (`createActorRig`).
 * Applies kneel, facing turn yaw, idle gestures, fire recoil impulse (lean/nod/bow), hurt flinch,
 * slide, wall-slide, death pose, and closed-form `aimArmsOnPose` BEFORE the one `R.build()` per tick.
 *
 * @param {any} ctx @param {number} dt @param {any} a @param {any} R @param {boolean} wantFire @param {boolean} lock
 */
export function heroPose(ctx, dt, a, R, wantFire, lock) {
  const { g, cam, play } = ctx;
  const p = R.pose, H = HERO_H, f = a.facing, PI = Math.PI;
  let yaw = NaN;

  // Smooth kneel blend applied pre-build (no extra R.build())
  if (g.kneelK > 0.5) {
    p.feet.fill(NaN); p.toe = 0; p.legs = 'kneel'; p.crouch = 7 * g.kneelK; p.bow = 0.3; p.lean = 0; p.sy = 1;
  } else if (g.kneelK > 0) {
    p.crouch = Math.max(p.crouch, 0.2 * H * g.kneelK);
  }

  if (f !== g.lastFacing) { g.turnT = 0.14; g.turnFrom = g.lastFacing; g.lastFacing = f; }
  if (g.turnT > 0) {
    g.turnT -= dt;
    const q = Math.min(4, Math.floor((1 - g.turnT / 0.14) * 4) + 1) / 4;
    if (q < 1 && g.dying < 0 && g.slide <= 0) yaw = g.turnFrom > 0 ? PI * q : PI * (1 - q);
  }

  const idle = g.dying < 0 && a.grounded && Math.abs(a.vx) < 4 && !wantFire && !g.kneel && g.slide <= 0 && !lock && g.hurtT <= 0 && !g.won;
  g.idleT = idle ? g.idleT + dt : 0;
  if (idle && g.idleT > 4 && g.gest <= 0 && (g.idleT - 4) % 5 < dt) { g.gest = 1; g.gestKind ^= 1; }
  if (!idle) g.gest = 0;
  if (g.gest > 0) {
    g.gest -= dt;
    const t = 1 - g.gest;
    if (g.gestKind === 0) {
      if (t < 0.6) {
        const sh = (Math.floor(t * 16) & 1) ? 1 : -1;
        p.lean = 0.13 * sh; p.nod = 0.3 * sh; p.bob = (Math.floor(t * 16) & 2) ? 1 : 0;
        if (g.tick % 3 === 0) g.ps.burst(g.em.drip, a.x + sh * 5, a.y - 27, 2);
      }
    } else {
      const side = f > 0 ? 0 : PI, front = PI / 2;
      if (t < 0.15 || (t >= 0.55 && t < 0.7)) yaw = (side + front) / 2; else if (t < 0.55) yaw = front;
      if (t >= 0.7 && t < 0.92) p.look = -1;
    }
  }

  // Upper-body + head recoil impulse on weapon fire (blaster subtle, spread punchier)
  if (g.recoilT > 0 && g.dying < 0) {
    const rk = Math.min(1, g.recoilT / 0.09) * (g.weapon ? 1.35 : 0.85);
    p.lean -= 0.08 * f * rk;
    p.nod -= 0.14 * rk;
    p.bow -= 0.06 * rk;
  }

  if (g.hurtT > 0) { g.hurtT -= dt; p.lean = -0.16 * f; p.nod = 0.3; p.bow = -0.12; p.crouch = Math.max(p.crouch, 3); }
  if (g.slide > 0) {
    p.legs = 'free'; p.crouch = 0.3 * H; p.lean = -0.12 * f; p.bow = -0.15; p.toe = 0;
    p.feet[0] = 0.3 * H; p.feet[1] = 0; p.feet[2] = 0.02 * H; p.feet[3] = 0;
  } else if (a.state === 'wall') {
    p.nod = -0.12;
  }

  if (g.dying >= 0) {
    yaw = NaN; p.hands.fill(NaN);
    if (g.dieMode === 1) {
      const sh = (g.tick >> 1) & 1 ? 1 : -1;
      if (g.dying < 0.75) { p.lean = 0.1 * sh; p.nod = 0.25 * sh; p.bow = 0.1; }
      else { p.legs = 'kneel'; p.bow = 1.1; p.crouch = 0; p.feet.fill(NaN); p.toe = 0; }
    } else if (!a.grounded) { p.lean = -0.2 * f; p.bow = -0.4; p.nod = -0.3; p.toe = 1; }
    else {
      if (g.dieLand < 0) g.dieLand = g.dying;
      const k = g.dying - g.dieLand;
      p.legs = 'kneel'; p.lean = 0; p.toe = 0; p.air = 0; p.crouch = 0; p.feet.fill(NaN);
      if (k < 0.28) { p.bow = 0.35; p.nod = -0.2; }
      else { p.bow = 1.25; p.nod = 0.7; }
      if (k >= 0.28 && !g.dieThud) { g.dieThud = true; play('body_fall', { x: a.x, y: a.y }); g.ps.burst(g.em.dust, a.x, a.y, 6); cam.addTrauma(0.15); }
    }
  }

  p.yaw = yaw;
  if (g.dying < 0) aimArmsOnPose(R, AIM, H);
}
