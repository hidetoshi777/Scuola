// @ts-check
// RUN & GUN — composition root su pixelcore (Phase 1: mobile touch controls, audio director, menu & HUD chrome).
//
// Tastiera: frecce o WASD · Z / Spazio / K salta · X / J spara (tenuto = raffica) · giù = in ginocchio ·
// su = mira in alto, su + direzione = diagonale · in aria giù = mira in basso · C / Shift = fermo e mira libera ·
// E = razzo (livello 3) · P = pausa · F = schermo intero · M = muto (nel menu).
// Pad Xbox: stick o croce muovono e mirano · A salta · X, RT, RB sparano · B indietro · LB o LT = mira libera ·
// Y = razzo · Start = pausa e avanti.
// Touch / Mobile: overlay automatico su dispositivi touch o ?touch=1 (platformer / topdown per La Fuga).
// URL: ?demo=1 gioca da solo · ?level=2 parte dai tetti · ?fuga=1 intermezzo · ?touch=1 · ?weather= · ?mute=1.

import { createApp, STEP, clamp, createUiTheme, panel, uiText } from './engine/pixelcore.js';
import { createFuga } from './fuga.js';
import { createMenu } from './menu.js';
import { createTouchControls, shouldAutoShowTouch } from './kit/touch_controls.js';
import { createAudioDirector } from './kit/audio_director.js';
import {
  drawBeveledPanel, drawCentered, drawHeartRow, drawWeaponBadge, drawFlarePips, drawBossBar, measure, FONT_UI,
} from './kit/ui_chrome.js';
import {
  FRAME, isMobile, STACK, makeEnv, glyph,
  STONE, RUST, TEAL, WARM, CYAN, RED, YEL, MAG, GREEN, BRICK,
  SODIUM, RED_L, BOOM_L, BLUE_L, YEL_L, MAG_L, CYAN_L, GREEN_L,
} from './src/palette.js';
import { LEVELS, makeLevel } from './src/levels/index.js';
import { bake } from './src/painters/index.js';
import { HERO_H, HERO_FIG, rumble } from './src/entities/hero.js';
import { createGame } from './src/game.js';

const theme = createUiTheme({ text: STONE[16], textHi: WARM[3], textDim: STONE[10], accent: CYAN[2] });

/** Shared fullscreen toggle (reused by KeyF and touch Fullscreen pill). */
function toggleFullscreen() {
  if (typeof document === 'undefined') return;
  try {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  } catch { /* ignore fullscreen rejection */ }
}

/** @type {ReturnType<typeof createTouchControls> | null} */
let touchControls = null;
/** @type {ReturnType<typeof createAudioDirector> | null} */
let audioDirector = null;
let touchWanted = shouldAutoShowTouch();
/** @type {'menu' | 'platformer' | 'topdown'} */
let activeTouchMode = 'menu';

/**
 * Sync touch overlay visibility and preset ('menu' hides play overlay so menu taps stay unobstructed;
 * 'platformer' shows full controls; 'topdown' hides JUMP/LOCK/SPEC for La Fuga).
 * @param {'menu' | 'platformer' | 'topdown'} mode
 */
function syncTouchMode(mode) {
  activeTouchMode = mode;
  if (!touchControls) return;
  touchControls.releaseAll();
  if (touchControls.element) touchControls.element.dataset.preset = mode;
  if (mode === 'menu') touchControls.hide();
  else if (touchWanted) touchControls.show();
  else touchControls.hide();
}

/** @param {number} px @param {number} py @param {number} x @param {number} y @param {number} w @param {number} h */
const inBox = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;

/** @param {any} app @param {{ level?: number, score?: number, mode?: 'single' | 'campagna', attract?: boolean }} [data] */
function gameScene(app, data) {
  const idx = clamp(data && data.level !== undefined ? data.level : Number(app.param('level', 1)) - 1, 0, LEVELS.length - 1);
  const L = makeLevel(LEVELS[idx]);
  const env = makeEnv(L.id);
  const B = bake(L, app.seed, [app.width, app.height]);
  const attract = !!(data && data.attract), mode = data && data.mode;
  const G = createGame(L, app, env, (data && data.score) || 0, attract ? { demo: true, quiet: true } : {});
  const demo = attract || !!app.param('demo', false);
  let pauseSel = 0;
  return {
    camera: G.g.cam,
    enter() {
      app.renderer?.setEnvironment(env);
      app.renderer?.preloadPalette(env.palette);
      app.setLayers(B);
      if (typeof /** @type {any} */ (G).enter === 'function') /** @type {any} */ (G).enter();
      else if (audioDirector) audioDirector.enterScene(L.id);
      else app.audio?.setScene?.(L.id);
      if (!attract) syncTouchMode('platformer');
    },
    exit() {
      if (typeof /** @type {any} */ (G).exit === 'function') /** @type {any} */ (G).exit();
      if (!attract) touchControls?.releaseAll();
    },
    frozenUpdate(/** @type {number} */ dt) {
      if (typeof /** @type {any} */ (G).frozenStep === 'function') /** @type {any} */ (G).frozenStep(dt);
    },
    update(/** @type {number} */ dt) {
      const g = G.g;
      if (attract) {
        if (g.won && g.wonT > 4) G.reset(true);
        G.step(dt, null);
        return;
      }
      if (g.paused && mode && !g.won) {
        const inp = app.input;
        const ptr = inp?.pointer;
        if (ptr && ptr.pressed && ptr.x >= 0 && ptr.y >= 0) {
          const px = Math.floor(ptr.x), py = Math.floor(ptr.y);
          const bx = app.width / 2 - 54, by0 = app.height / 2 - 6;
          if (inBox(px, py, bx, by0, 108, 12)) {
            g.paused = false; app.audio?.setLowpass?.('off'); return;
          }
          if (inBox(px, py, bx, by0 + 13, 108, 12)) {
            app.audio?.setLowpass?.('off'); app.switchTo('menu', { page: 'livelli' }); return;
          }
        }
        if (inp.pressed('up') || inp.pressed('down')) pauseSel = 1 - pauseSel;
        if (inp.pressed('confirm') || inp.pressed('jump')) {
          if (pauseSel === 1) { app.audio?.setLowpass?.('off'); app.switchTo('menu', { page: 'livelli' }); return; }
          g.paused = false; app.audio?.setLowpass?.('off'); return;
        }
      } else pauseSel = 0;

      const tapAdvance = !!(app.input.pointer && app.input.pointer.pressed);
      if (g.won && g.wonT > 3 && !g.next && (demo ? g.wonT > 4 : tapAdvance || app.input.pressed('jump') || app.input.pressed('attack') || app.input.pressed('pause'))) {
        g.next = true;
        const last = idx + 1 >= LEVELS.length;
        const rank = /** @type {any} */ (g).rank;
        if (mode === 'single') app.switchTo('menu', { page: 'nome', livello: L.id, punti: g.score, rank, nomeLivello: L.name });
        else if (mode === 'campagna' && last) app.switchTo('menu', { page: 'nome', livello: 'campagna', punti: g.score, rank, nomeLivello: 'CAMPAGNA' });
        else if (LEVELS[idx].id === 'tetti') app.switchTo('fuga', { score: g.score, mode });
        else app.switchTo('game', { level: (idx + 1) % LEVELS.length, score: !last ? g.score : 0, mode });
      }
      G.step(dt, app.input);
    },
    time(/** @type {number} */ t) { G.reset(true); for (let i = 0, n = Math.round(t / STEP); i < n; i++) G.step(STEP, null); },
    render(/** @type {any} */ r) { G.draw(r); },
    drawUi(/** @type {any} */ ui) {
      const g = G.g;
      if (attract) return;
      if (typeof /** @type {any} */ (G).drawUi === 'function') {
        /** @type {any} */ (G).drawUi(ui, { idx, mode, pauseSel, attract, last: idx + 1 >= LEVELS.length, theme, touchWanted });
        return;
      }
      // Top HUD strip (<= 11% height = 30 px of 270 px, zero overlap with touch controls)
      drawBeveledPanel(ui, 4, 4, 128, 15, { bg: 0x0b0e16, accentTop: CYAN[2] });
      uiText(ui, 'VITA', 8, 8, theme);
      drawHeartRow(ui, 32, 8, g.hp, 5, { gap: 1, tick: g.tick, fill: RED[2], empty: STONE[3] });
      g.pfxUi.draw(ui, { ui: true });
      uiText(ui, String(g.score).padStart(5, '0'), 94, 8, theme);

      const badgeW = drawWeaponBadge(ui, 136, 4, g.weapon);
      let nextX = 136 + badgeW + 4;
      if (L.def.dark) {
        const fw = drawFlarePips(ui, nextX, 4, g.flares, 5);
        nextX += fw + 4;
        drawBeveledPanel(ui, nextX, 4, 62, 15, { bg: 0x0b0e16, accentTop: g.seen ? RED[2] : STONE[10] });
        uiText(ui, g.seen ? 'VISTA!' : 'NASCOSTA', nextX + 5, 8, theme, { color: g.seen ? RED[2] : STONE[10] });
        if (g.titleT > 0 && !g.won) {
          const h = 'AL BUIO NON TI VEDONO  -  E / Y: RAZZO';
          const hw = measure(h, FONT_UI) + 18;
          drawBeveledPanel(ui, (app.width - hw) >> 1, 60, hw, 15, { bg: 0x0b0e16 });
          drawCentered(ui, h, app.width >> 1, 64, FONT_UI, theme.text);
        }
      }
      if (g.msgT > 0 && !g.won) {
        drawCentered(ui, g.msg, app.width >> 1, L.def.dark && g.titleT > 0 ? 80 : 62, FONT_UI, WARM[3]);
      }
      if (L.def.gusts) {
        const k = Math.max(g.gustK, g.gustWarn * 0.5), on = g.gustK > 0.05, warn = g.gustWarn > 0;
        drawBeveledPanel(ui, nextX, 4, 70, 15, { bg: 0x0b0e16, accentTop: on ? RED[2] : warn ? YEL[2] : STONE[10] });
        uiText(ui, 'VENTO', nextX + 4, 8, theme, { color: on ? RED[2] : warn && (g.tick >> 3) & 1 ? YEL[2] : STONE[10] });
        const cx = nextX + 50, len = Math.round(4 + 14 * k), d = on || warn ? g.gustDir : 1;
        ui.rect(d > 0 ? cx : cx - len, 10, len, 3, on ? RED[2] : warn ? YEL[2] : STONE[8], 1);
        ui.rect(d > 0 ? cx + len : cx - len - 2, 9, 2, 5, on ? RED[3] : STONE[10], 1);
        if (g.titleT > 0 && !g.won) {
          const h = 'ATTENTA AL VENTO  -  SULLE TENDE SI RIMBALZA';
          const hw = measure(h, FONT_UI) + 18;
          drawBeveledPanel(ui, (app.width - hw) >> 1, 60, hw, 15, { bg: 0x0b0e16 });
          drawCentered(ui, h, app.width >> 1, 64, FONT_UI, theme.text);
        }
      }
      let left = 0; for (const e of g.enemies) if (!e.dead && e.kind !== 'capsule' && e.kind !== 'bosspart') left++;
      const nemStr = 'NEMICI ' + left;
      const nemW = measure(nemStr, FONT_UI) + 10;
      const nemX = touchWanted ? app.width - nemW - 48 : app.width - nemW - 4;
      drawBeveledPanel(ui, nemX, 4, nemW, 15, { bg: 0x0b0e16 });
      uiText(ui, nemStr, nemX + 5, 8, theme);

      if (g.boss && g.boss.st !== 'wait' && g.boss.st !== 'dead') {
        const b = g.boss;
        const bw = 216, bx = Math.round(app.width / 2 - bw / 2), by = app.height - 16;
        const part = b.st === 'fight' ? b.parts[b.phase - 1] : null;
        drawBossBar(ui, bx, by, bw, {
          name: L.def.boss.name,
          partName: part ? part.name : undefined,
          parts: b.parts,
          fillOverride: b.st === 'enter' ? Math.min(1, b.stT / 4) : null,
        });
        if (b.nameT > 0 && ((g.tick >> 3) & 1 || b.nameT < 2.5)) {
          const h = '! ' + L.def.boss.name + ' !';
          const hw = measure(h, FONT_UI) + 18;
          drawBeveledPanel(ui, (app.width - hw) >> 1, 84, hw, 17, { bg: 0x0b0e16, accentTop: RED[3] });
          drawCentered(ui, h, app.width >> 1, 89, FONT_UI, RED[3]);
        }
      }
      if (g.titleT > 0 && !g.won) {
        const lbl = 'LIVELLO ' + ({ porto: 1, tetti: 2, centrale: 3, pescatori: 5 }[L.id] ?? idx + 1) + ' - ' + L.name;
        const lw = Math.max(140, measure(lbl, FONT_UI) + 20);
        drawBeveledPanel(ui, (app.width - lw) >> 1, 40, lw, 17, { bg: 0x0b0e16, accentTop: CYAN[2] });
        drawCentered(ui, lbl, app.width >> 1, 45, FONT_UI, theme.textHi);
      }
      if (g.paused && mode) {
        drawBeveledPanel(ui, app.width / 2 - 64, app.height / 2 - 24, 128, 48, { bg: 0x0b0e16, alpha: 0.94, rivets: true, accentTop: CYAN[2] });
        drawCentered(ui, 'PAUSA', app.width / 2, app.height / 2 - 18, FONT_UI, CYAN[2]);
        uiText(ui, (pauseSel === 0 ? '> ' : '  ') + 'RIPRENDI', app.width / 2 - 48, app.height / 2 - 4, theme, { color: pauseSel === 0 ? WARM[3] : STONE[12] });
        uiText(ui, (pauseSel === 1 ? '> ' : '  ') + 'TORNA AL MENU', app.width / 2 - 48, app.height / 2 + 9, theme, { color: pauseSel === 1 ? WARM[3] : STONE[12] });
      } else if (g.paused) {
        drawBeveledPanel(ui, app.width / 2 - 42, app.height / 2 - 12, 84, 22, { bg: 0x0b0e16, alpha: 0.94, accentTop: CYAN[2] });
        drawCentered(ui, 'PAUSA', app.width / 2, app.height / 2 - 5, FONT_UI, CYAN[2]);
      }
      if (g.won) {
        const last = idx + 1 >= LEVELS.length;
        const tail = mode === 'single' || (mode === 'campagna' && last) ? '  SALTA / TOCCA = CLASSIFICA' : last ? '  SALTA / TOCCA = DA CAPO' : '  SALTA / TOCCA = AVANTI';
        const line2 = 'PUNTI ' + g.score + tail;
        const ww = Math.max(196, measure(line2, FONT_UI) + 20);
        drawBeveledPanel(ui, (app.width - ww) >> 1, app.height / 2 - 20, ww, 36, { bg: 0x0b0e16, alpha: 0.94, rivets: true, accentTop: YEL[3] });
        drawCentered(ui, last ? 'MISSIONE COMPIUTA' : 'LIVELLO SUPERATO', app.width / 2, app.height / 2 - 14, FONT_UI, CYAN[2]);
        drawCentered(ui, line2, app.width / 2, app.height / 2, FONT_UI, theme.textHi);
      }
    },
    inspect() {
      const g = G.g, a = g.ctl.anim; let alive = 0, near = '';
      for (const e of g.enemies) if (!e.dead) { alive++; if (Math.abs(e.x - a.x) < 220) near += e.kind[0] + Math.round(e.x - a.x) + ' '; }
      return { level: L.id, boss: g.boss ? g.boss.st + ':' + g.boss.phase + ':' + g.boss.parts.map((/** @type {any} */ q) => q.dead ? 0 : q.hp).join('/') + ':' + g.boss.atk + (g.boss.jump ? 'J' : '') + ':' + Math.round(g.boss.x) + (g.boss.waves ? ':w' + g.boss.waves.map((/** @type {any} */ w) => Math.round(w.x)).join(',') : '') : '', x: a.x, y: a.y, hp: g.hp, score: g.score, deaths: g.deaths, won: g.won, bullets: g.bn, alive, near, kneel: g.kneel, weapon: g.weapon, items: g.items.length,
        flares: g.flares, seen: g.seen, light: Math.round(g.light * 100) / 100, flash: g.flashK, dying: Math.round(g.dying * 100) / 100, corpses: g.corpses.length,
        rank: /** @type {any} */ (g).rank ?? null, multiplier: /** @type {any} */ (g).scoreLoop?.multiplier ?? 1, hurtbox: /** @type {any} */ (g).hurtbox ?? null };
    },
    boxes() { const a = G.g.ctl.anim; return [{ name: 'hero', role: 'hero', state: HERO_FIG.states.state, x: a.x - 10, y: a.y - HERO_H - 4, w: 20, h: HERO_H + 4 }]; },
  };
}

// Gamepad B (button 1) is strictly 'cancel' (no 'attack'/'cancel' overlap); X(2), RB(5), RT(7) fire.
const PAD = { 12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'], 0: ['jump', 'confirm'], 1: ['cancel'], 2: ['attack'],
  3: ['interact'], 5: ['attack'], 7: ['attack'], 4: ['dash'], 6: ['dash'], 9: ['pause', 'confirm'] };

/** @type {import('./menu.js').Voce[]} */
const VOCI = [
  { key: 'campagna', label: 'CAMPAGNA', kind: 'campagna', note: 'PORTO, TETTI, FUGA, CENTRALE E PESCATORI DI FILA' },
  { key: 'porto', label: '1  IL PORTO', kind: 'web', level: 0 },
  { key: 'tetti', label: '2  I TETTI', kind: 'web', level: 1 },
  { key: 'fuga', label: '   LA FUGA (IN AUTO)', kind: 'fuga' },
  { key: 'centrale', label: '3  LA CENTRALE', kind: 'web', level: 2, note: 'AL BUIO NON TI VEDONO' },
  { key: 'faro', label: '4  IL FARO', kind: 'godot', godot: 'faro', note: 'IN GINOCCHIO QUANDO ARRIVA L\'ONDA' },
  { key: 'pescatori', label: '5  IL PORTO DEI PESCATORI', kind: 'web', level: 3, note: 'IL VENTO SPINGE, LE TENDE FANNO RIMBALZARE' },
  { key: 'giungla', label: '6  LA GIUNGLA', kind: 'godot', godot: 'giungla' },
];

const menuFactory = createMenu({
  theme, panel, uiText, voci: VOCI, gameScene, attractLevels: [0, 1, 2, 3],
  colors: { hi: WARM[3], dim: STONE[10], accent: CYAN[2], red: RED[2], ink: STONE[0], gold: YEL[3] },
  getAudioDirector: () => audioDirector,
});

const fugaFactory = createFuga({
  STONE, RUST, TEAL, WARM, CYAN, RED, YEL, MAG, GREEN, BRICK, SODIUM, RED_L, BOOM_L, BLUE_L, YEL_L, MAG_L, CYAN_L, GREEN_L, STACK, theme, glyph, rumble,
});

/** Wrap a scene factory so touch overlay mode switches cleanly on scene entry/exit. */
function withTouchMode(/** @type {(app: any, data?: any) => any} */ factory, /** @type {'menu' | 'platformer' | 'topdown'} */ mode) {
  return (/** @type {any} */ a, /** @type {any} */ d) => {
    const sc = factory(a, d);
    const origEnter = sc.enter;
    const origExit = sc.exit;
    sc.enter = (...args) => {
      syncTouchMode(mode);
      return origEnter ? origEnter.apply(sc, args) : undefined;
    };
    sc.exit = (...args) => {
      touchControls?.releaseAll();
      return origExit ? origExit.apply(sc, args) : undefined;
    };
    return sc;
  };
}

globalThis.__setLoadProgress?.(14, 'Inizializzazione motore…');
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({
  canvas, ...FRAME, seed: 7,
  onProgress: (p, msg) => globalThis.__setLoadProgress?.(p, msg),
  scenes: {
    game: (/** @type {any} */ a, /** @type {any} */ d) => gameScene(a, d),
    menu: withTouchMode(menuFactory, 'menu'),
    fuga: withTouchMode(fugaFactory, 'topdown'),
  },
  initial: (() => {
    const q = new URLSearchParams(globalThis.location?.search ?? '');
    if (q.get('fuga')) return 'fuga';
    if (q.get('level') || q.get('demo') || q.get('menu') === '0' || globalThis.__PX_NODE_RUN__ && !q.get('menu')) return 'game';
    return 'menu';
  })(),
  input: { preset: 'platformer', padButtons: PAD },
  rendererOptions: { depth: STACK.depth, rimPlaneOnly: true, ...(isMobile ? { quality: 'low' } : {}) },
  audio: { manifestUrl: 'audio/manifest.json', storageKey: 'rungun.audio' },
});

// Shared Audio Director (persists master volume & mute across menu and gameplay)
audioDirector = createAudioDirector(app.audio, { storageKey: 'rungun.audio' });
/** @type {any} */ (app).audioDirector = audioDirector;

// Touch Controls overlay (auto-shows on touch / mobile / ?touch=1; switches cleanly between menu, platformer, topdown)
touchControls = createTouchControls({
  input: app.input,
  onPause: () => { touchControls?.releaseAll(); },
  onFullscreen: toggleFullscreen,
});
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !/[?&]touch=0(&|$)/.test(window.location?.search || '')) {
      touchWanted = true;
      if (activeTouchMode === 'menu') touchControls?.hide();
      else touchControls?.show();
    }
  }, { passive: true });
}
// Sync touch overlay to the initial scene (enterInitial() already ran inside createApp)
syncTouchMode(app.sceneName === 'fuga' ? 'topdown' : app.sceneName === 'game' ? 'platformer' : 'menu');

// Diagnostic handle for QA scripts & mobile layout tests
/** @type {any} */ (globalThis).__rungun = { app, touch: touchControls, audioDir: audioDirector, syncTouchMode };

if (typeof addEventListener === 'function') {
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyF') toggleFullscreen();
  });
}
app.start();
if (typeof globalThis.__hideLoading === 'function') globalThis.__hideLoading();
else document.getElementById('loading')?.remove();
canvas?.focus?.();
