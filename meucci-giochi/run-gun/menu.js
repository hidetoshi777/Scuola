// @ts-check
// Il menu del Run & Gun: titolo, scelta del livello, iniziali e classifica, in UNA scena con pagine.
// Sullo sfondo gira un livello che si gioca da solo (la demo automatica), un po' scurito.
// Supporta tastiera, pad Xbox, mouse e touch (app.input.pointer), con controlli audio persistenti (createAudioDirector)
// e cromatura UI di kit/ui_chrome.js (drawIris a bande da 4 px, pannelli smussati, scrim scuri leggibili).

import { FONT_UI, FONT_BOLD, scaleFont, measure } from './engine/ui/font.js';
import { fade } from './engine/ui/ui.js';
import { drawBeveledPanel, drawCentered, drawIris } from './kit/ui_chrome.js';
import { bakeLogo, drawLogo, drawMasks, thumb } from './menu_logo.js';

/** @typedef {{ key: string, label: string, kind: 'campagna' | 'web' | 'fuga' | 'godot', level?: number, godot?: string, soon?: boolean, note?: string }} Voce */

const LS_KEY = 'rungun.punteggi';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
const BIG_FONT = scaleFont(FONT_BOLD, 2);

// Layout costanti condivisi tra draw e hit-testing del puntatore (480x270)
const LIST_X = 26;
const LIST_Y0 = 46;
const LIST_LH = 17;
const LIST_W = 222;

/** @param {number} px @param {number} py @param {{ x: number, y: number, w: number, h: number }} r */
const inRect = (px, py, r) => px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;

/** il logo, cotto una volta sola alla prima apertura del menu */
let LOGO = /** @type {ReturnType<typeof bakeLogo> | null} */ (null);
/** stato che sopravvive al cambio di scena (si torna al menu con la voce di prima selezionata) */
const MS = {
  sel: 0,
  bgLevel: -1,
  opened: false,
  nome: 'ROS',
  scores: /** @type {Record<string, {nome: string, punti: number, data?: string}[]>} */ ({}),
  loaded: false,
};

async function loadScores() {
  try {
    const r = await fetch('/punteggi', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    MS.scores = j.livelli || {}; MS.nome = j.ultimo_nome || MS.nome; MS.loaded = true;
    return;
  } catch { /* nessun server: localStorage */ }
  try {
    const j = JSON.parse(globalThis.localStorage?.getItem(LS_KEY) || '{}');
    MS.scores = j.livelli || {}; MS.nome = j.ultimo_nome || MS.nome; MS.loaded = true;
  } catch { /* niente */ }
}

/** @param {string} livello @param {string} nome @param {number} punti */
async function saveScore(livello, nome, punti) {
  MS.nome = nome;
  try {
    const r = await fetch('/punteggi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ livello, nome, punti }) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    MS.scores = j.livelli || MS.scores;
    return;
  } catch { /* nessun server */ }
  const list = (MS.scores[livello] ||= []);
  list.push({ nome, punti, data: new Date().toISOString().slice(0, 16) });
  list.sort((a, b) => b.punti - a.punti); list.length = Math.min(list.length, 10);
  try { globalThis.localStorage?.setItem(LS_KEY, JSON.stringify({ livelli: MS.scores, ultimo_nome: nome })); } catch { /* niente */ }
}

if (typeof addEventListener === 'function') {
  // tornando da una partita Godot la finestra di Chrome riprende il fuoco: la classifica va riletta
  addEventListener('focus', () => { loadScores(); });
}

/**
 * @param {{ theme: any, panel: Function, uiText: Function, colors: { hi: number, dim: number, accent: number, red: number, ink: number, gold: number },
 *   voci: Voce[], gameScene: (app: any, data: any) => any, attractLevels: number[], getAudioDirector?: () => any }} D
 */
export function createMenu(D) {
  const { theme, panel, uiText, colors, voci, gameScene, attractLevels, getAudioDirector } = D;

  /** @param {any} app @param {{ page?: string, livello?: string, punti?: number, rank?: string | null, nomeLivello?: string, again?: boolean }} [data] */
  return function menuScene(app, data) {
    // sfondo: un livello web che si gioca da solo, diverso a ogni ritorno al menu
    MS.bgLevel = attractLevels[(attractLevels.indexOf(MS.bgLevel) + 1) % attractLevels.length];
    const bg = gameScene(app, { level: MS.bgLevel, attract: true });
    const st = {
      // ?pagina=nome apre le iniziali con un punteggio finto (per le prove)
      page: (data && data.page) || String(app.param('pagina', 'titolo')), t: 0, msg: '', msgT: 0,
      // pagina iniziali
      livello: (data && data.livello) || (data ? '' : 'prova'), punti: (data && data.punti) || (data ? 0 : 4321), rank: (data && data.rank) || '', nomeLivello: (data && data.nomeLivello) || '',
      letters: [0, 0, 0], cur: 0, saved: false, rankIdx: -1,
      iris: !MS.opened, again: !!(data && data.again), swap: false,
    };
    MS.opened = true;
    const setLetters = () => {
      const n = (MS.nome + '   ').slice(0, 3);
      for (let i = 0; i < 3; i++) st.letters[i] = Math.max(0, LETTERS.indexOf(n[i]));
    };
    if (!MS.loaded) loadScores().then(setLetters); else setLetters();
    const say = (/** @type {string} */ m) => { st.msg = m; st.msgT = 4; };

    const audioDir = () => (getAudioDirector ? getAudioDirector() : app.audioDirector) || null;
    // Built-in pixelcore UI bus recipes (ui_move / ui_select / ui_back) — avoid combat/foley SFX reuse
    const sfxNav = () => { app.audio?.ui?.('ui_move', 0.45); };
    const sfxOk = () => { app.audio?.ui?.('ui_select', 0.55); };
    const sfxBack = () => { app.audio?.ui?.('ui_back', 0.45); };

    function stepVolume(/** @type {number} */ delta) {
      const dir = audioDir();
      if (!dir) return;
      if (dir.muted && delta > 0) dir.setMuted(false);
      const next = Math.round(Math.max(0, Math.min(1, dir.masterVolume + delta)) * 5) / 5;
      dir.setMasterVolume(next);
      sfxNav();
    }

    function toggleMute() {
      const dir = audioDir();
      if (!dir) return;
      const nowMuted = dir.toggleMute();
      if (!nowMuted) sfxOk();
    }

    function pick(/** @type {Voce} */ v) {
      if (v.soon) { say('IN COSTRUZIONE'); sfxBack(); return; }
      sfxOk();
      if (v.kind === 'campagna') app.switchTo('game', { level: 0, score: 0, mode: 'campagna' });
      else if (v.kind === 'web') app.switchTo('game', { level: v.level, score: 0, mode: 'single' });
      else if (v.kind === 'fuga') app.switchTo('fuga', { score: 0, mode: 'single' });
      else if (v.kind === 'godot') {
        say(v.label + ' SI APRE IN GODOT...');
        fetch('/godot?livello=' + v.godot, { method: 'POST' })
          .then((r) => { if (!r.ok) throw new Error(String(r.status)); })
          .catch(() => say('SERVE IL SERVER: AVVIA DA GIOCA.BAT'));
      }
    }

    function commitInitials() {
      st.saved = true;
      sfxOk();
      const nome = st.letters.map((i) => LETTERS[i]).join('').trimEnd() || 'ROS';
      saveScore(st.livello, nome, st.punti).then(() => {
        const list = MS.scores[st.livello] || [];
        st.rankIdx = list.findIndex((e) => e.nome === nome.toUpperCase() && e.punti === st.punti);
      });
      st.t = 0;
    }

    /** Compute hit boxes for the compact top-right Audio bar */
    function audioBoxes(/** @type {number} */ W) {
      const w = 120, h = 16, x = W - w - 10, y = 7;
      return {
        bar: { x, y, w, h },
        minus: { x: x + 26, y: y + 2, w: 14, h: 12 },
        plus: { x: x + 68, y: y + 2, w: 14, h: 12 },
        mute: { x: x + 84, y: y + 2, w: 32, h: 12 },
      };
    }

    /** Compute hit boxes for the level-select screen */
    function levelBoxes(/** @type {number} */ W, /** @type {number} */ H) {
      const px0 = LIST_X + LIST_W + 26;
      const pw = W - px0 - 14;
      const py0 = LIST_Y0 - 6;
      const ph = H - 24 - py0;
      const tw = 128, th = 72;
      const tx = px0 + ((pw - tw) >> 1), ty = py0 + 7;
      const rows = voci.map((_, i) => ({ x: LIST_X - 4, y: LIST_Y0 + i * LIST_LH - 3, w: LIST_W + 8, h: LIST_LH - 1 }));
      const playBtn = { x: px0 + pw - 58, y: py0 + ph - 18, w: 52, h: 14 };
      const backBtn = { x: LIST_X - 8, y: H - 22, w: 62, h: 15 };
      const thumbBox = { x: tx, y: ty, w: tw, h: th };
      return { px0, pw, py0, ph, tx, ty, tw, th, rows, playBtn, backBtn, thumbBox };
    }

    /** Compute hit boxes for tap-friendly initials entry */
    function nameBoxes(/** @type {number} */ W) {
      const cx = W >> 1;
      const slots = [0, 1, 2].map((i) => {
        const x = cx - 36 + i * 24;
        return {
          up: { x, y: 97, w: 20, h: 13 },
          box: { x, y: 112, w: 20, h: 24 },
          down: { x, y: 138, w: 20, h: 13 },
        };
      });
      const saveBtn = { x: cx - 38, y: 162, w: 76, h: 18 };
      const backBtn = { x: 14, y: 12, w: 62, h: 15 };
      return { cx, slots, saveBtn, backBtn };
    }

    const inp = () => app.input;
    const pr = (/** @type {string} */ a) => !!inp() && inp().pressed(a);
    // Strict confirm/cancel separation: B (cancel) NEVER triggers confirm/pick
    const confirm = () => pr('confirm') || pr('jump');
    const back = () => pr('cancel');

    /** Menu-scoped audio keyboard shortcuts (M mute, -/+ volume) */
    const onMenuKey = (/** @type {KeyboardEvent} */ e) => {
      if (st.page === 'nome' && !st.saved) return;
      if (e.code === 'KeyM') toggleMute();
      else if (e.code === 'Minus' || e.code === 'BracketLeft') stepVolume(-0.2);
      else if (e.code === 'Equal' || e.code === 'BracketRight') stepVolume(0.2);
    };

    /** Handle pointer taps on the top-right audio bar; returns true if consumed */
    function handleAudioPointer(/** @type {number} */ px, /** @type {number} */ py, /** @type {number} */ W) {
      const ab = audioBoxes(W);
      if (!inRect(px, py, ab.bar)) return false;
      if (inRect(px, py, ab.minus)) { stepVolume(-0.2); return true; }
      if (inRect(px, py, ab.plus)) { stepVolume(0.2); return true; }
      if (inRect(px, py, ab.mute)) { toggleMute(); return true; }
      return true;
    }

    function stepMenuInput() {
      const W = app.width, H = app.height;
      const ptr = inp()?.pointer;
      const tapped = !!(ptr && ptr.pressed && ptr.x >= 0 && ptr.y >= 0);
      const px = ptr ? Math.floor(ptr.x) : -1;
      const py = ptr ? Math.floor(ptr.y) : -1;

      if (tapped && (st.page === 'titolo' || st.page === 'livelli') && handleAudioPointer(px, py, W)) {
        return;
      }

      if (st.page === 'titolo') {
        if (st.t > 0.3 && (tapped || confirm() || pr('pause') || (pr('attack') && !back()))) {
          st.page = 'livelli';
          sfxOk();
        }
      } else if (st.page === 'livelli') {
        const lb = levelBoxes(W, H);
        if (ptr && ptr.moved && ptr.inside && ptr.type === 'mouse') {
          for (let i = 0; i < lb.rows.length; i++) {
            if (inRect(px, py, lb.rows[i]) && MS.sel !== i) { MS.sel = i; sfxNav(); break; }
          }
        }
        if (tapped) {
          if (inRect(px, py, lb.backBtn)) { st.page = 'titolo'; sfxBack(); return; }
          if (inRect(px, py, lb.playBtn) || inRect(px, py, lb.thumbBox)) { pick(voci[MS.sel]); return; }
          for (let i = 0; i < lb.rows.length; i++) {
            if (inRect(px, py, lb.rows[i])) {
              if (MS.sel === i) pick(voci[i]);
              else { MS.sel = i; sfxNav(); }
              return;
            }
          }
        }
        if (pr('up')) { MS.sel = (MS.sel + voci.length - 1) % voci.length; sfxNav(); }
        if (pr('down')) { MS.sel = (MS.sel + 1) % voci.length; sfxNav(); }
        if (confirm()) pick(voci[MS.sel]);
        else if (back() || pr('pause')) { st.page = 'titolo'; sfxBack(); }
      } else if (st.page === 'nome') {
        const nb = nameBoxes(W);
        if (!st.saved) {
          if (tapped) {
            if (inRect(px, py, nb.backBtn)) { st.page = 'livelli'; sfxBack(); return; }
            if (inRect(px, py, nb.saveBtn)) { commitInitials(); return; }
            for (let i = 0; i < 3; i++) {
              if (inRect(px, py, nb.slots[i].up)) {
                st.cur = i;
                st.letters[i] = (st.letters[i] + 1) % LETTERS.length;
                sfxNav();
                return;
              }
              if (inRect(px, py, nb.slots[i].down)) {
                st.cur = i;
                st.letters[i] = (st.letters[i] + LETTERS.length - 1) % LETTERS.length;
                sfxNav();
                return;
              }
              if (inRect(px, py, nb.slots[i].box)) {
                st.cur = i;
                sfxNav();
                return;
              }
            }
          }
          if (pr('left')) { st.cur = Math.max(0, st.cur - 1); sfxNav(); }
          if (pr('right')) { st.cur = Math.min(2, st.cur + 1); sfxNav(); }
          if (pr('up')) { st.letters[st.cur] = (st.letters[st.cur] + 1) % LETTERS.length; sfxNav(); }
          if (pr('down')) { st.letters[st.cur] = (st.letters[st.cur] + LETTERS.length - 1) % LETTERS.length; sfxNav(); }
          if (st.t > 0.6 && confirm()) {
            if (st.cur < 2) { st.cur++; sfxNav(); }
            else commitInitials();
          } else if (back()) {
            st.page = 'livelli';
            sfxBack();
          }
        } else if (st.t > 0.6 && (tapped || confirm() || back() || pr('pause'))) {
          st.page = 'livelli';
          sfxOk();
        }
      }
    }

    return {
      camera: bg.camera,
      enter() {
        bg.enter();
        if (typeof addEventListener === 'function') addEventListener('keydown', onMenuKey);
      },
      exit() {
        if (typeof removeEventListener === 'function') removeEventListener('keydown', onMenuKey);
      },
      frozenUpdate(/** @type {number} */ dt) {
        st.t += dt; st.msgT = Math.max(0, st.msgT - dt);
        bg.frozenUpdate?.(dt);
        stepMenuInput();
      },
      update(/** @type {number} */ dt) {
        st.t += dt; st.msgT = Math.max(0, st.msgT - dt);
        bg.update(dt);
        // ogni 30 s lo sfondo passa al livello dopo: la dissolvenza della scena nasconde la cottura del nuovo
        if (!st.swap && st.t > 30 && st.page !== 'nome') { st.swap = true; app.switchTo('menu', { page: st.page, again: true }); }
        stepMenuInput();
      },
      time(/** @type {number} */ t) { bg.time(t); },
      render(/** @type {any} */ r) { bg.render(r); },
      drawUi(/** @type {any} */ ui) {
        const W = app.width, H = app.height;
        fade(ui, st.page === 'titolo' ? 0.30 : st.page === 'nome' ? 0.64 : 0.54, 0x05060a, W, H);
        if (st.page === 'titolo') drawTitle(ui, W, H);
        else if (st.page === 'livelli') drawLevels(ui, W, H);
        else drawName(ui, W, H);
        if (st.page === 'titolo' || st.page === 'livelli') drawAudioBar(ui, W);
        if (st.iris && st.t < 0.8) drawIris(ui, W, H, st.t / 0.8, { band: 4, rimWarm: colors.hi });
        if (st.msgT > 0) {
          const w = measure(st.msg, FONT_UI) + 16;
          drawBeveledPanel(ui, (W - w) >> 1, H - 30, w, 15, { bg: 0x0b0e16, accentTop: colors.accent });
          drawCentered(ui, st.msg, W >> 1, H - 26, FONT_UI, colors.hi);
        }
      },
      inspect() {
        const dir = audioDir();
        return {
          menu: st.page,
          sel: MS.sel,
          audio: dir ? { vol: dir.masterVolume, muted: dir.muted } : null,
          ...bg.inspect(),
        };
      },
    };

    function drawAudioBar(/** @type {any} */ ui, /** @type {number} */ W) {
      const dir = audioDir();
      if (!dir) return;
      const ab = audioBoxes(W);
      const muted = dir.muted;
      const steps = Math.round(dir.masterVolume * 5);
      drawBeveledPanel(ui, ab.bar.x, ab.bar.y, ab.bar.w, ab.bar.h, {
        bg: 0x0a0e18, alpha: 0.9, accentTop: muted ? colors.red : colors.accent,
      });
      uiText(ui, 'VOL', ab.bar.x + 5, ab.bar.y + 4, theme, { color: muted ? colors.dim : colors.hi });
      // Minus button
      ui.rect(ab.minus.x, ab.minus.y, ab.minus.w, ab.minus.h, 0x161c2a, 1);
      drawCentered(ui, '-', ab.minus.x + ab.minus.w / 2, ab.minus.y + 2, FONT_UI, colors.hi);
      // 5 volume bars
      const bx0 = ab.minus.x + ab.minus.w + 3;
      for (let i = 0; i < 5; i++) {
        const on = !muted && i < steps;
        const bh = 4 + i;
        ui.rect(bx0 + i * 5, ab.bar.y + 12 - bh, 3, bh, on ? colors.accent : 0x262d3d, 1);
      }
      // Plus button
      ui.rect(ab.plus.x, ab.plus.y, ab.plus.w, ab.plus.h, 0x161c2a, 1);
      drawCentered(ui, '+', ab.plus.x + ab.plus.w / 2, ab.plus.y + 2, FONT_UI, colors.hi);
      // Mute button
      ui.rect(ab.mute.x, ab.mute.y, ab.mute.w, ab.mute.h, muted ? 0x4a161c : 0x162432, 1);
      drawCentered(ui, muted ? 'MUTO' : 'ON', ab.mute.x + ab.mute.w / 2, ab.mute.y + 2, FONT_UI, muted ? colors.red : colors.accent);
    }

    function drawTitle(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      LOGO ||= bakeLogo();
      const y = 42;
      const lt = st.again ? st.t + 10 : st.t;
      drawLogo(ui, LOGO, W >> 1, y, lt);
      if (lt > 0.6) {
        const sub = 'CITTA\' SOTTO LA PIOGGIA, MARE E GIUNGLA';
        const sw = measure(sub, FONT_UI) + 18;
        ui.rect(((W - sw) >> 1), y + LOGO.h + 2, sw, 13, 0x05070d, 0.72);
        drawCentered(ui, sub, W >> 1, y + LOGO.h + 5, FONT_UI, colors.hi);
      }
      const pulseOn = (st.t * 1.6) % 2 < 1.25;
      const cta = 'TOCCA  O  PREMI A / INVIO';
      const cw = measure(cta, FONT_UI) + 22;
      drawBeveledPanel(ui, (W - cw) >> 1, H - 76, cw, 18, {
        bg: 0x0a0e18, alpha: 0.90, accentTop: pulseOn ? colors.accent : colors.dim,
      });
      drawCentered(ui, cta, W >> 1, H - 71, FONT_UI, pulseOn ? colors.hi : colors.dim);
      // Dark scrim under bottom controls bar (readable even over bright pescatori attract scenes)
      ui.rect(0, H - 23, W, 23, 0x05070d, 0.78);
      ui.rect(0, H - 23, W, 1, colors.dim, 0.35);
      drawCentered(ui, 'FRECCE/STICK  -  Z/A SALTA  -  X/RB SPARA  -  C/LB MIRA  -  P PAUSA  -  M MUTO', W >> 1, H - 15, FONT_UI, colors.dim);
    }

    function drawLevels(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      const lb = levelBoxes(W, H);
      // Fixed header spacing (gfx audit #10): y = 8, list starts at y0 = 46
      uiText(ui, 'SCEGLI IL LIVELLO', LIST_X, 8, theme, { font: BIG_FONT, color: colors.accent });
      drawBeveledPanel(ui, LIST_X - 8, LIST_Y0 - 6, LIST_W + 16, voci.length * LIST_LH + 10, { bg: 0x0b0e16, alpha: 0.90, rivets: true });
      voci.forEach((v, i) => {
        const y = LIST_Y0 + i * LIST_LH, sel = i === MS.sel;
        if (sel) ui.rect(LIST_X - 4, y - 3, LIST_W + 8, LIST_LH - 2, colors.accent, 0.24);
        const col = v.soon ? colors.dim : sel ? colors.hi : theme.text;
        uiText(ui, (sel ? '> ' : '  ') + v.label, LIST_X, y + 1, theme, { color: col });
        if (v.kind === 'godot') {
          uiText(ui, 'GODOT', LIST_X + LIST_W - 4, y + 1, theme, { align: 'right', color: v.soon ? colors.dim : colors.gold });
          godotIcon(ui, LIST_X + LIST_W - 4 - measure('GODOT', FONT_UI) - 11, y, v.soon ? colors.dim : colors.gold);
        } else if (v.soon) {
          uiText(ui, 'PRESTO', LIST_X + LIST_W - 4, y + 1, theme, { align: 'right', color: colors.dim });
        }
      });

      // Right preview + leaderboard panel
      const v = voci[MS.sel];
      drawBeveledPanel(ui, lb.px0, lb.py0, lb.pw, lb.ph, { bg: 0x0b0e16, alpha: 0.90, rivets: true });
      const img = thumb(v.key);
      ui.rect(lb.tx - 2, lb.ty - 2, lb.tw + 4, lb.th + 4, colors.ink, 1);
      if (img) drawMasks(ui, img, lb.tx, lb.ty, v.soon ? 0.45 : 1);
      else ui.rect(lb.tx, lb.ty, lb.tw, lb.th, 0x10131b, 1);
      ui.rect(lb.tx - 1, lb.ty - 1, lb.tw + 2, 1, colors.dim, 0.6);
      ui.rect(lb.tx - 1, lb.ty + lb.th, lb.tw + 2, 1, colors.dim, 0.6);
      ui.rect(lb.tx - 1, lb.ty, 1, lb.th, colors.dim, 0.6);
      ui.rect(lb.tx + lb.tw, lb.ty, 1, lb.th, colors.dim, 0.6);
      for (const [rx, ry] of [[lb.tx - 2, lb.ty - 2], [lb.tx + lb.tw, lb.ty - 2], [lb.tx - 2, lb.ty + lb.th], [lb.tx + lb.tw, lb.ty + lb.th]]) {
        ui.rect(rx, ry, 2, 2, colors.hi, 1); ui.rect(rx + 1, ry + 1, 1, 1, colors.ink, 1);
      }
      if (v.kind === 'godot') godotTag(ui, lb.tx + 3, lb.ty + lb.th - 12);

      const cy0 = lb.ty + lb.th + 7;
      uiText(ui, 'CLASSIFICA', lb.px0 + 8, cy0, theme, { color: colors.accent });
      const list = MS.scores[v.key] || [];
      if (!list.length) uiText(ui, v.soon ? '-' : 'NESSUN PUNTEGGIO', lb.px0 + 8, cy0 + 13, theme, { color: colors.dim });
      list.slice(0, 5).forEach((e, i) => {
        const y = cy0 + 12 + i * 10;
        uiText(ui, (i + 1) + '. ' + e.nome, lb.px0 + 8, y, theme, { color: i === 0 ? colors.gold : theme.text });
        uiText(ui, String(e.punti), lb.px0 + lb.pw - 8, y, theme, { align: 'right', color: i === 0 ? colors.gold : theme.text });
      });
      if (v.note) uiText(ui, v.note, lb.px0 + 8, lb.py0 + lb.ph - 39, theme, { color: colors.dim, maxWidth: lb.pw - 16 });

      // Tap-friendly GIOCA button inside right panel
      drawBeveledPanel(ui, lb.playBtn.x, lb.playBtn.y, lb.playBtn.w, lb.playBtn.h, {
        bg: v.soon ? 0x161a24 : 0x143040, accentTop: v.soon ? colors.dim : colors.accent,
      });
      drawCentered(ui, 'GIOCA', lb.playBtn.x + lb.playBtn.w / 2, lb.playBtn.y + 3, FONT_UI, v.soon ? colors.dim : colors.hi);

      // Dark scrim + tap-friendly INDIETRO button + controls legend
      ui.rect(0, H - 22, W, 22, 0x05070d, 0.78);
      drawBeveledPanel(ui, lb.backBtn.x, lb.backBtn.y, lb.backBtn.w, lb.backBtn.h, { bg: 0x121826, accentTop: colors.dim });
      drawCentered(ui, '< TITOLO', lb.backBtn.x + lb.backBtn.w / 2, lb.backBtn.y + 4, FONT_UI, colors.hi);
      drawCentered(ui, 'TOCCA O SU/GIU\'  -  A/INVIO GIOCA  -  ESC/B INDIETRO', (W >> 1) + 28, H - 15, FONT_UI, colors.dim);
    }

    /** l'icona dei livelli Godot: una testina di robot 8 x 7 (occhi, antenne) */
    function godotIcon(/** @type {any} */ ui, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ c) {
      ui.rect(x + 1, y + 2, 7, 5, c, 1); ui.rect(x, y + 3, 9, 2, c, 1); ui.rect(x + 1, y, 1, 2, c, 1); ui.rect(x + 7, y, 1, 2, c, 1);
      ui.rect(x + 2, y + 3, 2, 2, colors.ink, 1); ui.rect(x + 5, y + 3, 2, 2, colors.ink, 1); ui.rect(x + 3, y + 6, 3, 1, colors.ink, 1);
    }
    /** il cartellino GODOT sulla miniatura */
    function godotTag(/** @type {any} */ ui, /** @type {number} */ x, /** @type {number} */ y) {
      const w = measure('GODOT', FONT_UI) + 18;
      ui.rect(x, y, w, 10, colors.ink, 0.85); godotIcon(ui, x + 2, y + 1, colors.gold);
      uiText(ui, 'GODOT', x + 14, y + 1, theme, { color: colors.gold });
    }

    function drawName(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      const nb = nameBoxes(W);
      const cx = nb.cx;
      uiText(ui, st.livello === 'campagna' ? 'MISSIONE COMPIUTA' : 'LIVELLO SUPERATO', cx, 26, theme, { font: BIG_FONT, align: 'center', color: colors.accent });
      if (st.nomeLivello) drawCentered(ui, st.nomeLivello, cx, 48, FONT_UI, colors.dim);
      uiText(ui, 'PUNTI ' + st.punti + (st.rank ? '   GRADO ' + st.rank : ''), cx, 60, theme, { font: BIG_FONT, align: 'center', color: colors.gold });
      if (!st.saved) {
        drawBeveledPanel(ui, nb.backBtn.x, nb.backBtn.y, nb.backBtn.w, nb.backBtn.h, { bg: 0x121826, accentTop: colors.dim });
        drawCentered(ui, '< ESCI', nb.backBtn.x + nb.backBtn.w / 2, nb.backBtn.y + 4, FONT_UI, colors.hi);
        drawCentered(ui, 'LE TUE INIZIALI', cx, 84, FONT_UI, colors.hi);
        for (let i = 0; i < 3; i++) {
          const sl = nb.slots[i], ch = LETTERS[st.letters[i]], on = i === st.cur;
          // Tap-friendly up/down arrow pads around each letter box
          drawBeveledPanel(ui, sl.up.x, sl.up.y, sl.up.w, sl.up.h, { bg: on ? 0x142636 : 0x10141f, accentTop: on ? colors.accent : colors.dim });
          drawCentered(ui, '+', sl.up.x + sl.up.w / 2, sl.up.y + 3, FONT_UI, on ? colors.accent : colors.dim);
          drawBeveledPanel(ui, sl.box.x, sl.box.y, sl.box.w, sl.box.h, { bg: 0x0b0e16, accentTop: on ? colors.accent : colors.dim });
          if (on && (st.t * 3) % 2 < 1.4) ui.rect(sl.box.x + 3, sl.box.y + 19, 14, 2, colors.accent, 1);
          uiText(ui, ch === ' ' ? '_' : ch, sl.box.x + 10, sl.box.y + 4, theme, { font: BIG_FONT, align: 'center', color: on ? colors.hi : theme.text });
          drawBeveledPanel(ui, sl.down.x, sl.down.y, sl.down.w, sl.down.h, { bg: on ? 0x142636 : 0x10141f, accentTop: on ? colors.accent : colors.dim });
          drawCentered(ui, '-', sl.down.x + sl.down.w / 2, sl.down.y + 3, FONT_UI, on ? colors.accent : colors.dim);
        }
        drawBeveledPanel(ui, nb.saveBtn.x, nb.saveBtn.y, nb.saveBtn.w, nb.saveBtn.h, { bg: 0x143040, accentTop: colors.accent });
        drawCentered(ui, 'SALVA', nb.saveBtn.x + nb.saveBtn.w / 2, nb.saveBtn.y + 5, FONT_UI, colors.hi);
        ui.rect(0, H - 22, W, 22, 0x05070d, 0.78);
        drawCentered(ui, 'TOCCA +/- O SU/GIU\'  -  SINISTRA/DESTRA  -  SALVA / A', cx, H - 15, FONT_UI, colors.dim);
      } else {
        const list = MS.scores[st.livello] || [];
        drawBeveledPanel(ui, cx - 80, 90, 160, 14 + Math.max(1, Math.min(list.length, 8)) * 12, { bg: 0x0b0e16, alpha: 0.92, rivets: true });
        list.slice(0, 8).forEach((e, i) => {
          const y = 96 + i * 12, me = i === st.rankIdx;
          const col = me && (st.t * 3) % 2 < 1.4 ? colors.accent : i === 0 ? colors.gold : theme.text;
          uiText(ui, (i + 1) + '. ' + e.nome, cx - 70, y, theme, { color: col });
          uiText(ui, String(e.punti), cx + 70, y, theme, { align: 'right', color: col });
        });
        ui.rect(0, H - 22, W, 22, 0x05070d, 0.78);
        drawCentered(ui, 'TOCCA O PREMI A / INVIO  =  TORNA AI LIVELLI', cx, H - 15, FONT_UI, colors.dim);
      }
    }
  };
}
