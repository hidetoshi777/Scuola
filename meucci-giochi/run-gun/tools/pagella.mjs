#!/usr/bin/env node
// @ts-check
// PAGELLA della grafica: foto fisse di ogni livello (web pixelcore e Godot), le viste del motore e le metriche di
// look.mjs, in una cartella con nome. Serve a dire con dei numeri se un giro di grafica ha migliorato le cose, e a
// confrontare un «prima» con un «dopo» fianco a fianco. È il banco di prova del modello grafico 2D.
//
//   node tools/pagella.mjs --nome prima                 tutti i livelli
//   node tools/pagella.mjs --nome dopo1 --solo pescatori
//   node tools/pagella.mjs --nome dopo1 --confronta prima
//
// Uscita in shots/pagella/<nome>/: <livello>_<x>.png (+ _normal/_depth/_light/_albedo/_shadow per il web),
// pagella.json (metriche), pagella.md (tabella), foglio.png (tutte le foto ×2) e foglio_normali.png. Con --confronta
// anche confronto_<base>.md e confronto_<base>_<livello>.png (prima sopra, dopo sotto).
//
// Le foto: livello scelto con ?level=, eroina messa a x con ?start=, niente nemici (?nemici=0), 90 tick di gioco.
// Così le inquadrature sono le stesse a ogni giro. Godot: Movie Maker a 60 fps fissi, ultimo fotogramma dopo 330
// tick, eroina a --x= (i nemici ci sono: Godot non ha l'interruttore).
// Requisiti: Chrome (CHROME o il percorso standard), ffmpeg, Godot 4.7 (GODOT_EXE o il percorso di winget).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GODOT_PROJECT = path.resolve(ROOT, '..', 'run_gun_godot', 'godot');
const S = path.resolve(ROOT, '..', '_vendor', 'pixelcore', 'skills', 'pixelcore', 'scripts');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const GODOT_EXE = process.env.GODOT_EXE || path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages',
  'GodotEngine.GodotEngine_Microsoft.Winget.Source_8wekyb3d8bbwe', 'Godot_v4.7.2-stable_win64.exe');
const PORT = process.env.PX_PORT || '8091';

/** i livelli e le x delle foto (sempre su terreno solido). dark = bande di look.mjs per le scene notturne */
const LIVELLI = [
  { id: 'porto', motore: 'web', level: 1, xs: [240, 1000, 1640], dark: true },
  { id: 'tetti', motore: 'web', level: 2, xs: [200, 1000, 1700], dark: true },
  { id: 'centrale', motore: 'web', level: 3, xs: [200, 1000, 1500], dark: true },
  { id: 'faro', motore: 'godot', xs: [200, 650, 1300], dark: true },
  { id: 'pescatori', motore: 'web', level: 4, xs: [480, 1000, 1700], dark: false },
  { id: 'giungla', motore: 'godot', xs: [200, 900, 1400], dark: false },
  // la Fuga in auto: niente x di partenza, le foto sono i secondi della demo (deterministica) a cui si scatta
  { id: 'fuga', motore: 'web', fuga: true, xs: [3, 6, 9], dark: true },
];
/** le metriche che vanno in tabella, nell'ordine */
const COLONNE = ['flat', 'contrast', 'largestFlat', 'hueEntropy', 'isolated', 'palette', 'planeDark'];

const arg = (/** @type {string} */ k, /** @type {string} */ d = '') => {
  const i = process.argv.indexOf(k);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
if (process.argv.includes('--help')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(2, 18).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const NOME = arg('--nome', new Date().toISOString().slice(0, 10));
const SOLO = arg('--solo') ? new Set(arg('--solo').split(',')) : null;
const BASE = arg('--confronta');
const OUT = path.join(ROOT, 'shots', 'pagella', NOME);
mkdirSync(OUT, { recursive: true });

/** @param {string} cmd @param {string[]} args @param {object} [o] */
function run(cmd, args, o = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20, ...o });
  if (r.status !== 0) throw new Error(`${path.basename(cmd)} uscito con ${r.status}\n${(r.stdout || '').slice(-1500)}\n${(r.stderr || '').slice(-1500)}`);
  return r.stdout;
}

/** foto web: final + viste, con --strict (0 errori) @param {any} lv @param {number} x */
function fotoWeb(lv, x) {
  const out = path.join(OUT, `${lv.id}_${x}.png`);
  const log = run(process.execPath, [path.join(S, 'shot.mjs'), 'index.html', '--out', out,
    ...(lv.fuga ? ['--params', 'fuga=1&demo=1&menu=0', '--t', String(x)] : ['--params', `level=${lv.level}&start=${x}&nemici=0`, '--step', '90']), '--view', 'final,depth,normal,light,albedo,shadow',
    '--gpu', 'vulkan', '--strict'], { cwd: ROOT, env: { ...process.env, CHROME, PX_GPU: 'vulkan', PX_PORT: PORT } });
  if (!/0 console errors, 0 exceptions, 0 failed requests, 0 GL errors/.test(log)) throw new Error(`errori nella pagina: ${lv.id} x ${x}\n${log}`);
  return out;
}

/** foto Godot: Movie Maker, ultimo fotogramma ridotto ai px del gioco (480×270) @param {any} lv @param {number} x */
function fotoGodot(lv, x) {
  const tmp = path.join(OUT, `_godot_${lv.id}_${x}`);
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  spawnSync(GODOT_EXE, ['--path', GODOT_PROJECT, '--write-movie', path.join(tmp, 'f.png'), '--fixed-fps', '60',
    '--quit-after', '330', '--', `--livello=${lv.id}`, `--x=${x}`], { encoding: 'utf8', timeout: 180000 });
  const frames = readdirSync(tmp).filter((f) => f.endsWith('.png')).sort();
  if (!frames.length) throw new Error(`Godot non ha scritto fotogrammi: ${lv.id} x ${x}`);
  const out = path.join(OUT, `${lv.id}_${x}.png`);
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(tmp, frames[frames.length - 1]), '-vf', 'scale=480:270:flags=neighbor', out]);
  rmSync(tmp, { recursive: true, force: true });
  return out;
}

/** metriche di look.mjs (+ la tabella luce per piano quando ci sono le viste) @param {string} png @param {boolean} dark @param {boolean} [godot] */
function misura(png, dark, godot = false) {
  const r = spawnSync(process.execPath, [path.join(S, 'look.mjs'), png, '--json', ...(dark ? ['--dark'] : []), '--no-fail'], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const j = JSON.parse(r.stdout).results[0];
  /** @type {Record<string, any>} */
  const m = {};
  for (const row of j.rows) m[row.id] = { v: row.value, stato: row.status };
  // Godot non riduce i colori a una palette (luci HDR, glow): lì il conto dei colori è solo informativo
  if (godot && m.palette) m.palette.stato = 'info';
  const piani = (j.planes || []).filter((p) => !p.sky).map((p) => ({ nome: p.name, quota: +p.share.toFixed(1), normali: p.normals == null ? null : +p.normals.toFixed(1), luce: p.light == null ? null : +p.light.toFixed(2) }));
  return { m, piani };
}

const fmt = (/** @type {number} */ v) => (Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''));

/** @type {Record<string, any>} */
const pagella = { nome: NOME, data: new Date().toISOString(), foto: {} };
for (const lv of LIVELLI) {
  if (SOLO && !SOLO.has(lv.id)) continue;
  for (const x of lv.xs) {
    const png = lv.motore === 'web' ? fotoWeb(lv, x) : fotoGodot(lv, x);
    const { m, piani } = misura(png, lv.dark, lv.motore === 'godot');
    pagella.foto[`${lv.id}_${x}`] = { livello: lv.id, motore: lv.motore, x, dark: lv.dark, metriche: m, piani };
    const rossi = Object.entries(m).filter(([, v]) => v.stato === 'FAIL').map(([k]) => k);
    console.log(`${lv.id} x ${x}: ${rossi.length ? 'ROSSI ' + rossi.join(', ') : 'nessun rosso'}${piani.length ? ' · normali ' + piani.map((p) => `${p.nome} ${p.normali}%`).join(' ') : ''}`);
  }
}
writeFileSync(path.join(OUT, 'pagella.json'), JSON.stringify(pagella, null, 1));

// la tabella: una riga per foto, le metriche con ✗ sui rossi, poi le normali per piano (quota di px con una forma)
const righe = [`# Pagella «${NOME}» (${pagella.data.slice(0, 16).replace('T', ' ')})`, '',
  `| foto | ${COLONNE.join(' | ')} | rossi | normali per piano |`, `|${'---|'.repeat(COLONNE.length + 3)}`];
for (const [k, f] of Object.entries(pagella.foto)) {
  const celle = COLONNE.map((c) => (f.metriche[c] ? fmt(f.metriche[c].v) + (f.metriche[c].stato === 'FAIL' ? ' ✗' : '') : '-'));
  const rossi = Object.values(f.metriche).filter((v) => v.stato === 'FAIL').length;
  righe.push(`| ${k} | ${celle.join(' | ')} | ${rossi} | ${f.piani.map((/** @type {any} */ p) => `${p.nome} ${p.normali}%`).join(', ') || '-'} |`);
}
writeFileSync(path.join(OUT, 'pagella.md'), righe.join('\n') + '\n');

// i fogli: una riga per livello, le foto ×2 affiancate
/** @param {string} suffisso @param {string} file */
function foglio(suffisso, file) {
  const ids = [...new Set(Object.values(pagella.foto).map((f) => f.livello))];
  const inputs = [], filtri = [], righeF = [];
  let n = 0;
  for (const id of ids) {
    const foto = Object.keys(pagella.foto).filter((k) => pagella.foto[k].livello === id).map((k) => path.join(OUT, `${k}${suffisso}.png`)).filter(existsSync);
    if (!foto.length) continue;
    const etich = [];
    for (const f of foto) { inputs.push('-i', f); filtri.push(`[${n}]scale=960:540:flags=neighbor[v${n}]`); etich.push(`[v${n}]`); n++; }
    while (etich.length < 3) { inputs.push('-f', 'lavfi', '-i', 'color=c=black:s=960x540:d=1'); filtri.push(`[${n}]null[v${n}]`); etich.push(`[v${n}]`); n++; }
    filtri.push(`${etich.join('')}hstack=inputs=${etich.length}[r${righeF.length}]`);
    righeF.push(`[r${righeF.length}]`);
  }
  if (!righeF.length) return;
  filtri.push(righeF.length > 1 ? `${righeF.join('')}vstack=inputs=${righeF.length}[out]` : `${righeF[0]}null[out]`);
  run('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filtri.join(';'), '-map', '[out]', '-frames:v', '1', path.join(OUT, file)]);
}
foglio('', 'foglio.png');
foglio('_normal', 'foglio_normali.png');

// il confronto con una pagella precedente: prima sopra, dopo sotto, e le differenze delle metriche
if (BASE) {
  const dirB = path.join(ROOT, 'shots', 'pagella', BASE);
  const B = JSON.parse(readFileSync(path.join(dirB, 'pagella.json'), 'utf8'));
  const md = [`# Confronto «${BASE}» → «${NOME}»`, '', '| foto | rossi prima → dopo | ' + COLONNE.join(' | ') + ' | normali prima → dopo |', `|${'---|'.repeat(COLONNE.length + 3)}`];
  const livelli = new Set();
  for (const [k, f] of Object.entries(pagella.foto)) {
    const b = B.foto[k];
    if (!b) continue;
    livelli.add(f.livello);
    const rp = Object.values(b.metriche).filter((/** @type {any} */ v) => v.stato === 'FAIL').length, rd = Object.values(f.metriche).filter((v) => v.stato === 'FAIL').length;
    const celle = COLONNE.map((c) => (b.metriche[c] && f.metriche[c] ? `${fmt(b.metriche[c].v)} → ${fmt(f.metriche[c].v)}${f.metriche[c].stato === 'FAIL' ? ' ✗' : ''}` : '-'));
    const np = b.piani.map((/** @type {any} */ p) => `${p.nome} ${p.normali}`).join(' '), nd = f.piani.map((/** @type {any} */ p) => `${p.nome} ${p.normali}`).join(' ');
    md.push(`| ${k} | ${rp} → ${rd}${rd > rp ? ' ⚠️' : ''} | ${celle.join(' | ')} | ${np || '-'} → ${nd || '-'} |`);
  }
  writeFileSync(path.join(OUT, `confronto_${BASE}.md`), md.join('\n') + '\n');
  for (const id of livelli) {
    const ks = Object.keys(pagella.foto).filter((k) => pagella.foto[k].livello === id && B.foto[k]);
    const inputs = [], filtri = [];
    let n = 0;
    for (const dir of [dirB, OUT]) {
      const et = [];
      for (const k of ks) { inputs.push('-i', path.join(dir, `${k}.png`)); filtri.push(`[${n}]scale=960:540:flags=neighbor[v${n}]`); et.push(`[v${n}]`); n++; }
      filtri.push(`${et.join('')}${et.length > 1 ? `hstack=inputs=${et.length}` : 'null'}[${dir === OUT ? 'd' : 'p'}]`);
    }
    filtri.push('[p][d]vstack=inputs=2[out]');
    run('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filtri.join(';'), '-map', '[out]', '-frames:v', '1', path.join(OUT, `confronto_${BASE}_${id}.png`)]);
  }
  console.log(`confronto scritto: ${path.join(OUT, `confronto_${BASE}.md`)}`);
}
console.log(`pagella scritta: ${path.join(OUT, 'pagella.md')}`);
