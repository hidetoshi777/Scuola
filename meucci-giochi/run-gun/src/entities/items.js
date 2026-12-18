// @ts-check
// Oggetti raccoglibili (cuori, razzi, ventaglio) e razzi lanciati.
// Extracted 1:1 from main.js (Phase 0 Strangler split — zero behavior change).

import { FX } from '../../fx_pixelfx.js';
import {
  WATER_D, glyph, STONE, RED, YEL, FLARE_L, RED_L, YEL_L, PFX_HEART, PFX_GOLD,
} from '../palette.js';
import { rumble } from './hero.js';

export const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

/** un oggetto che cade dal nemico abbattuto e resta a terra 12 s @param {any} g @param {string} kind @param {number} x @param {number} y */
export function dropItem(g, kind, x, y) {
  g.items.push({ kind, x, y, vy: -110, fixed: false, t: 0, life: 12 });
}

/** @param {any} ctx */
export function throwFlare(ctx) {
  const { g, play } = ctx;
  const a = g.ctl.anim;
  g.flares--; g.flareCd = 0.5;
  g.flareList.push({ x: a.x + a.facing * 6, y: a.y - 22, vx: a.facing * 160 + a.vx * 0.4, vy: -150, burn: 12, rest: false, t: 0 });
  if (g.flareList.length > 4) g.flareList.shift();
  play('flare', { x: a.x, y: a.y });
}

/** @param {any} ctx @param {number} dt @param {boolean} dying */
export function stepItems(ctx, dt, dying) {
  const { g, L, map, water, gapAt, play } = ctx;
  const a = g.ctl.anim;
  g.msgT = Math.max(0, g.msgT - dt);
  for (let i = g.items.length - 1; i >= 0; i--) {
    const it = g.items[i]; it.t += dt;
    if (!it.fixed) {
      it.vy = Math.min(260, it.vy + 520 * dt);
      const ny = it.y + it.vy * dt;
      if (it.vy > 0 && map.rectSolid(Math.floor(it.x), Math.floor(ny + 4), 1, 1)) { it.vy = 0; it.y = Math.floor((ny + 4) / 8) * 8 - 4; } else it.y = ny;
      if (water) { const gp = gapAt(it.x); if (gp && it.y > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, it.x, gp.rl * 8 + WATER_D, 3); it.t = 1e9; } }
    }
    if (it.t > it.life || it.y > L.worldH + 20) { g.items.splice(i, 1); continue; }
    if (!dying && Math.abs(it.x - a.x) < 11 && it.y > a.y - 36 && it.y < a.y + 6) {
      g.items.splice(i, 1);
      g.ps.burst(g.em.glint, it.x, it.y, 10);
      g.pfx.spawn(FX.collectBurst, it.x, it.y + 30, { palette: it.kind === 'heart' ? PFX_HEART : PFX_GOLD, seed: g.tick });
      if (it.kind === 'heart') { if (g.hp < 5) { g.hp++; g.msg = '+1 VITA'; } else { ctx.addBonus ? ctx.addBonus(100, { x: it.x, y: it.y - 6 }) : (g.score += 100); g.msg = '+100'; } play('pickup_heart', { x: it.x, y: it.y }); rumble(0.1, 0.4, 90); }
      else if (it.kind === 'flare') { g.flares = Math.min(5, g.flares + 2); g.msg = '+2 RAZZI'; play('pickup_weapon', { x: it.x, y: it.y }); rumble(0.2, 0.4, 100); }
      else { g.weapon = 1; g.msg = 'ARMA: VENTAGLIO'; play('pickup_weapon', { x: it.x, y: it.y }); rumble(0.3, 0.6, 160); }
      g.msgT = 1.8;
    }
  }
}

/** @param {any} g @param {any} r */
export function drawItems(g, r) {
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  for (const it of g.items) {
    if (it.life - it.t < 3 && ((g.tick >> 2) & 1)) continue;
    const bob = it.fixed || it.vy === 0 ? Math.round(Math.sin(g.t * 3 + it.x) * 1.5) : 0, x = Math.round(it.x), y = Math.round(it.y) + bob;
    if (it.kind === 'flare') {
      r.fx.rect(x - 5, y - 2, 11, 5, STONE[2], 1);
      for (const dy of [-1, 1]) { r.fx.rect(x - 4, y + dy, 8, 1, RED[2], 1); r.fx.pixel(x + 4, y + dy, YEL[3], 1); }
      r.addLight({ x, y, color: FLARE_L, intensity: 0.7, radius: 26, kind: 'point', gi: 0 });
    } else if (it.kind === 'heart') {
      for (let rr = 0; rr < 6; rr++) for (let c = 0; c < 7; c++) if (HEART[rr][c] === '#') r.fx.pixel(x - 3 + c, y - 3 + rr, (rr === 1 && c === 1) || (rr === 1 && c === 2) ? RED[4] : rr > 3 ? RED[1] : RED[2], 1);
      r.addLight({ x, y, color: RED_L, intensity: 0.9, radius: 32, kind: 'point', gi: 0 });
    } else {
      r.fx.rect(x - 5, y - 4, 11, 9, STONE[3], 1); r.fx.rect(x - 4, y - 3, 9, 7, STONE[1], 1);
      const rows = glyph('S');
      for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 3; c++) if (rows[rr][c] === '#') r.fx.pixel(x - 1 + c, y - 2 + rr, YEL[3], 1);
      r.addLight({ x, y, color: YEL_L, intensity: 1.2, radius: 40, kind: 'point', gi: 0 });
    }
  }
}

