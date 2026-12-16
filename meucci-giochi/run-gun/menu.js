// @ts-check
// Il menu del Run & Gun (14/12/2026): titolo, scelta del livello, iniziali e classifica, in UNA scena con pagine.
// Sullo sfondo gira un livello che si gioca da solo (la demo automatica), un po' scurito.
// I livelli Godot si aprono chiedendo al server (tools/serve_rungun.mjs, POST /godot): Godot scrive da sé il punteggio
// in punteggi.json, e il menu la rilegge quando la finestra torna in primo piano.
// Senza server (node-run, pagina aperta da serve.mjs) la classifica sta in localStorage e i livelli Godot non partono.

import { FONT_UI, FONT_BOLD, scaleFont, measure } from './engine/ui/font.js';
import { fade } from './engine/ui/ui.js';

/** @typedef {{ key: string, label: string, kind: 'campagna' | 'web' | 'fuga' | 'godot', level?: number, godot?: string, soon?: boolean, note?: string }} Voce */

const LS_KEY = 'rungun.punteggi';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
const TITLE_FONT = scaleFont(FONT_BOLD, 3);
const BIG_FONT = scaleFont(FONT_BOLD, 2);

/** stato che sopravvive al cambio di scena (si torna al menu con la voce di prima selezionata) */
const MS = { sel: 0, bgLevel: -1, nome: 'ROS', scores: /** @type {Record<string, {nome: string, punti: number, data?: string}[]>} */ ({}), loaded: false };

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
 *   voci: Voce[], gameScene: (app: any, data: any) => any, attractLevels: number[] }} D
 */
export function createMenu(D) {
  const { theme, panel, uiText, colors, voci, gameScene, attractLevels } = D;

  /** @param {any} app @param {{ page?: string, livello?: string, punti?: number, nomeLivello?: string }} [data] */
  return function menuScene(app, data) {
    // sfondo: un livello web che si gioca da solo, diverso a ogni ritorno al menu
    MS.bgLevel = attractLevels[(attractLevels.indexOf(MS.bgLevel) + 1) % attractLevels.length];
    const bg = gameScene(app, { level: MS.bgLevel, attract: true });
    const st = {
      // ?pagina=nome apre le iniziali con un punteggio finto (per le prove)
      page: (data && data.page) || String(app.param('pagina', 'titolo')), t: 0, msg: '', msgT: 0,
      // pagina iniziali
      livello: (data && data.livello) || (data ? '' : 'prova'), punti: (data && data.punti) || (data ? 0 : 4321), nomeLivello: (data && data.nomeLivello) || '',
      letters: [0, 0, 0], cur: 0, saved: false, rank: -1,
    };
    const setLetters = () => {
      const n = (MS.nome + '   ').slice(0, 3);
      for (let i = 0; i < 3; i++) st.letters[i] = Math.max(0, LETTERS.indexOf(n[i]));
    };
    if (!MS.loaded) loadScores().then(setLetters); else setLetters();
    const best = (/** @type {string} */ k) => (MS.scores[k] && MS.scores[k][0]) || null;
    const say = (/** @type {string} */ m) => { st.msg = m; st.msgT = 4; };

    function pick(/** @type {Voce} */ v) {
      if (v.soon) { say('IN COSTRUZIONE'); return; }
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

    const inp = () => app.input;
    const pr = (/** @type {string} */ a) => !!inp() && inp().pressed(a);
    const confirm = () => pr('confirm') || pr('jump');
    const back = () => pr('cancel');

    return {
      camera: bg.camera,
      enter() { bg.enter(); },
      update(/** @type {number} */ dt) {
        st.t += dt; st.msgT = Math.max(0, st.msgT - dt);
        bg.update(dt);
        if (st.page === 'titolo') {
          if (st.t > 0.3 && (confirm() || pr('attack') || pr('pause'))) { st.page = 'livelli'; app.audio?.play?.('pickup_heart', { gain: 0.5 }); }
        } else if (st.page === 'livelli') {
          if (pr('up')) { MS.sel = (MS.sel + voci.length - 1) % voci.length; app.audio?.play?.('step', { gain: 0.6 }); }
          if (pr('down')) { MS.sel = (MS.sel + 1) % voci.length; app.audio?.play?.('step', { gain: 0.6 }); }
          if (confirm() || pr('attack') && !pr('cancel')) pick(voci[MS.sel]);
          else if (back() || pr('pause')) st.page = 'titolo';
        } else if (st.page === 'nome') {
          if (!st.saved) {
            if (pr('left')) st.cur = Math.max(0, st.cur - 1);
            if (pr('right')) st.cur = Math.min(2, st.cur + 1);
            if (pr('up')) st.letters[st.cur] = (st.letters[st.cur] + 1) % LETTERS.length;
            if (pr('down')) st.letters[st.cur] = (st.letters[st.cur] + LETTERS.length - 1) % LETTERS.length;
            if (st.t > 0.6 && confirm()) {
              if (st.cur < 2) st.cur++;
              else {
                st.saved = true;
                const nome = st.letters.map((i) => LETTERS[i]).join('').trimEnd() || 'ROS';
                saveScore(st.livello, nome, st.punti).then(() => {
                  const list = MS.scores[st.livello] || [];
                  st.rank = list.findIndex((e) => e.nome === nome.toUpperCase() && e.punti === st.punti);
                });
                st.t = 0;
              }
            }
          } else if (st.t > 0.6 && (confirm() || pr('attack') || pr('pause'))) st.page = 'livelli';
        }
      },
      time(/** @type {number} */ t) { bg.time(t); },
      render(/** @type {any} */ r) { bg.render(r); },
      drawUi(/** @type {any} */ ui) {
        const W = app.width, H = app.height;
        fade(ui, st.page === 'titolo' ? 0.25 : st.page === 'nome' ? 0.62 : 0.5, 0x05060a, W, H);
        if (st.page === 'titolo') drawTitle(ui, W, H);
        else if (st.page === 'livelli') drawLevels(ui, W, H);
        else drawName(ui, W, H);
        if (st.msgT > 0) {
          const w = measure(st.msg, FONT_UI) + 16;
          panel(ui, (W - w) >> 1, H - 30, w, 15, theme.panels.window);
          uiText(ui, st.msg, W >> 1, H - 26, theme, { align: 'center', color: colors.hi });
        }
      },
      inspect() { return { menu: st.page, sel: MS.sel, ...bg.inspect() }; },
    };

    function drawTitle(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      const y = 62;
      uiText(ui, 'RUN & GUN', W >> 1, y + 2, theme, { font: TITLE_FONT, align: 'center', color: colors.ink });
      uiText(ui, 'RUN & GUN', W >> 1, y, theme, { font: TITLE_FONT, align: 'center', color: colors.accent });
      uiText(ui, 'CITTA\' SOTTO LA PIOGGIA, MARE E GIUNGLA', W >> 1, y + 34, theme, { align: 'center', color: colors.dim });
      if ((st.t * 1.6) % 2 < 1.3) uiText(ui, 'PREMI A  /  INVIO', W >> 1, H - 70, theme, { align: 'center', color: colors.hi });
      uiText(ui, 'FRECCE/STICK  -  Z/A SALTA  -  X/RB SPARA  -  C/LB MIRA FERMA  -  P/START PAUSA', W >> 1, H - 18, theme, { align: 'center', color: colors.dim });
    }

    function drawLevels(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      const x0 = 26, y0 = 44, lh = 17, lw = 222;
      uiText(ui, 'SCEGLI IL LIVELLO', x0, 12, theme, { font: BIG_FONT, color: colors.accent });
      panel(ui, x0 - 8, y0 - 6, lw + 16, voci.length * lh + 10, theme.panels.window);
      voci.forEach((v, i) => {
        const y = y0 + i * lh, sel = i === MS.sel;
        if (sel) ui.rect(x0 - 4, y - 3, lw + 8, lh - 2, colors.accent, 0.22);
        const col = v.soon ? colors.dim : sel ? colors.hi : theme.text;
        uiText(ui, (sel ? '> ' : '  ') + v.label, x0, y + 1, theme, { color: col });
        if (v.kind === 'godot') uiText(ui, 'GODOT', x0 + lw - 4, y + 1, theme, { align: 'right', color: v.soon ? colors.dim : colors.gold });
        else if (v.soon) uiText(ui, 'PRESTO', x0 + lw - 4, y + 1, theme, { align: 'right', color: colors.dim });
      });
      // a destra: la classifica della voce scelta
      const v = voci[MS.sel], px0 = x0 + lw + 28, pw = W - px0 - 18;
      panel(ui, px0, y0 - 6, pw, 150, theme.panels.window);
      uiText(ui, 'CLASSIFICA', px0 + 8, y0, theme, { color: colors.accent });
      uiText(ui, v.label.replace(/^\d+\s+/, ''), px0 + 8, y0 + 12, theme, { color: colors.dim, maxWidth: pw - 16 });
      const list = MS.scores[v.key] || [];
      if (!list.length) uiText(ui, v.soon ? '-' : 'NESSUN PUNTEGGIO', px0 + 8, y0 + 32, theme, { color: colors.dim });
      list.slice(0, 7).forEach((e, i) => {
        const y = y0 + 30 + i * 14;
        uiText(ui, (i + 1) + '. ' + e.nome, px0 + 8, y, theme, { color: i === 0 ? colors.gold : theme.text });
        uiText(ui, String(e.punti), px0 + pw - 8, y, theme, { align: 'right', color: i === 0 ? colors.gold : theme.text });
      });
      if (v.note) uiText(ui, v.note, px0 + 8, y0 + 130, theme, { color: colors.dim, maxWidth: pw - 16 });
      uiText(ui, 'SU/GIU\' SCEGLI  -  A/INVIO GIOCA  -  ESC INDIETRO', W >> 1, H - 14, theme, { align: 'center', color: colors.dim });
    }

    function drawName(/** @type {any} */ ui, /** @type {number} */ W, /** @type {number} */ H) {
      const cx = W >> 1;
      uiText(ui, st.livello === 'campagna' ? 'MISSIONE COMPIUTA' : 'LIVELLO SUPERATO', cx, 30, theme, { font: BIG_FONT, align: 'center', color: colors.accent });
      if (st.nomeLivello) uiText(ui, st.nomeLivello, cx, 52, theme, { align: 'center', color: colors.dim });
      uiText(ui, 'PUNTI ' + st.punti, cx, 66, theme, { font: BIG_FONT, align: 'center', color: colors.gold });
      if (!st.saved) {
        uiText(ui, 'LE TUE INIZIALI', cx, 98, theme, { align: 'center', color: colors.hi });
        for (let i = 0; i < 3; i++) {
          const x = cx - 36 + i * 24, ch = LETTERS[st.letters[i]], on = i === st.cur;
          panel(ui, x, 112, 20, 24, theme.panels.window);
          if (on && (st.t * 3) % 2 < 1.4) ui.rect(x + 3, 131, 14, 2, colors.accent, 1);
          uiText(ui, ch === ' ' ? '_' : ch, x + 10, 116, theme, { font: BIG_FONT, align: 'center', color: on ? colors.hi : theme.text });
        }
        uiText(ui, 'SU/GIU\' LETTERA  -  SINISTRA/DESTRA  -  A CONFERMA', cx, 150, theme, { align: 'center', color: colors.dim });
      } else {
        const list = MS.scores[st.livello] || [];
        panel(ui, cx - 80, 94, 160, 12 + Math.max(1, Math.min(list.length, 8)) * 12, theme.panels.window);
        list.slice(0, 8).forEach((e, i) => {
          const y = 100 + i * 12, me = i === st.rank;
          const col = me && (st.t * 3) % 2 < 1.4 ? colors.accent : i === 0 ? colors.gold : theme.text;
          uiText(ui, (i + 1) + '. ' + e.nome, cx - 70, y, theme, { color: col });
          uiText(ui, String(e.punti), cx + 70, y, theme, { align: 'right', color: col });
        });
        uiText(ui, 'A / INVIO = TORNA AI LIVELLI', cx, H - 24, theme, { align: 'center', color: colors.dim });
      }
    }
  };
}
