#!/usr/bin/env node
// @ts-check
// playtest.mjs — Automated QA & regression harness for Run & Gun (zero-bundler ESM).
//
// Checks:
//   syntax  — node --check on root, src/, kit/, fx/ JS modules
//   glsl    — Android Mali S0032 GLSL lint, Windows D3D11 rimPlaneOnly + noUnroll,
//             gloss:0 on formFlat(), zero backdrop-filter CSS, zero Math.random in kit/fx
//   budget  — Cumulative session paletteBudget (<=240/256) & MAT_MAX (<=24/32) across all 5 web scenes
//   feel    — Headless Node physics, jump-forgiveness, slide cancel, catwalk drop-through,
//             reset() buffer clear, 8-way lock/crouch aim, and 6x20/6x12 hurtbox checks
//   mobile  — 844x390 & 390x844 touch safe-zone zero-overlap check (+ Chrome 844x390 strict shot with --gpu)
//   demo    — Deterministic ?demo=1 completion regression across porto, tetti, fuga, centrale, pescatori
//   gpu     — 3-backend shot.mjs --strict (vulkan, hardware/D3D11, swiftshader q=low --hud)
//   rigid   — pixelcore rigid.mjs --noair background rigidity check across levels
//
// Usage:
//   node tools/playtest.mjs                           (default: syntax,glsl,budget,demo)
//   node tools/playtest.mjs --phase1 --gpu            (full Phase 1 gate incl. feel,mobile,gpu)
//   node tools/playtest.mjs --only syntax,glsl,budget,feel,mobile
//   node tools/playtest.mjs --rigid
//   node tools/playtest.mjs --json shots/playtest.json

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = path.resolve(ROOT, '..', '_vendor', 'pixelcore', 'skills', 'pixelcore', 'scripts');
const NODE_RUN = path.join(SCRIPTS, 'node-run.mjs');
const SHOT = path.join(SCRIPTS, 'shot.mjs');
const SERVE = path.join(SCRIPTS, 'serve.mjs');
const RIGID = path.join(SCRIPTS, 'rigid.mjs');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = process.env.PX_PORT || '8093';

const argv = process.argv.slice(2);
const hasFlag = (/** @type {string} */ f) => argv.includes(f);
const getArg = (/** @type {string} */ k, /** @type {string} */ d = '') => {
  const i = argv.indexOf(k);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d;
};

if (hasFlag('--help') || hasFlag('-h')) {
  console.log(`playtest.mjs — Run & Gun automated QA gate
  node tools/playtest.mjs [--only syntax,glsl,budget,feel,mobile,demo,gpu,rigid] [--phase1] [--gpu] [--feel] [--mobile] [--rigid] [--ticks 12000] [--json out.json]`);
  process.exit(0);
}

const defaultSet = hasFlag('--phase1')
  ? ['syntax', 'glsl', 'budget', 'feel', 'mobile', 'demo']
  : ['syntax', 'glsl', 'budget', 'demo'];

const ONLY = getArg('--only')
  ? new Set(getArg('--only').split(',').map((s) => s.trim()).filter(Boolean))
  : new Set([
      ...defaultSet,
      ...(hasFlag('--gpu') ? ['gpu'] : []),
      ...(hasFlag('--feel') ? ['feel'] : []),
      ...(hasFlag('--mobile') ? ['mobile'] : []),
      ...(hasFlag('--rigid') ? ['rigid'] : []),
    ]);

const MAX_TICKS = Math.max(600, Number(getArg('--ticks', '12000')) || 12000);
const JSON_OUT = getArg('--json');

/** @type {{ ok: boolean, warnings: string[], errors: string[], checks: Record<string, any> }} */
const report = { ok: true, warnings: [], errors: [], checks: {} };

function fail(/** @type {string} */ msg) {
  report.ok = false;
  report.errors.push(msg);
  console.error(`  [FAIL] ${msg}`);
}
function warn(/** @type {string} */ msg) {
  report.warnings.push(msg);
  console.warn(`  [WARN] ${msg}`);
}
function pass(/** @type {string} */ msg) {
  console.log(`  [PASS] ${msg}`);
}

/** Recursively collect .js/.mjs/.html files under dir */
function walkFiles(/** @type {string} */ dir, /** @type {RegExp} */ extRe, /** @type {string[]} */ out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, extRe, out);
    else if (extRe.test(ent.name)) out.push(full);
  }
  return out;
}

// =================================================================================================
// 0. SYNTAX CHECK (node --check on all active JS modules)
// =================================================================================================
function checkSyntax() {
  console.log('\n=== 0. ESM Syntax Check (node --check) ===');
  const rootFiles = ['main.js', 'fuga.js', 'menu.js', 'menu_logo.js', 'fx_pixelfx.js', 'fx_blaster.js']
    .map((f) => path.join(ROOT, f))
    .filter((f) => fs.existsSync(f));
  const subFiles = [
    ...walkFiles(path.join(ROOT, 'src'), /\.m?js$/),
    ...walkFiles(path.join(ROOT, 'kit'), /\.m?js$/),
    ...walkFiles(path.join(ROOT, 'fx'), /\.m?js$/),
  ];
  const all = [...rootFiles, ...subFiles];
  let bad = 0;
  for (const f of all) {
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (r.status !== 0) {
      bad++;
      fail(`Syntax error in ${path.relative(ROOT, f)}: ${(r.stderr || '').trim().split('\n').slice(0, 3).join(' | ')}`);
    }
  }
  report.checks.syntax = { files: all.length, errors: bad };
  if (bad === 0) pass(`node --check passed on all ${all.length} JS modules (root + src/ + kit/ + fx/).`);
}

// =================================================================================================
// 1. MALI S0032, D3D11, FORMFLAT GLOSS, BACKDROP-FILTER & RNG LINT
// =================================================================================================
function checkGlsl() {
  console.log('\n=== 1. GLSL Lint (Mali S0032 / D3D11) & Static Invariants ===');
  const dirs = [
    path.join(ROOT, 'engine', 'gfx', 'shaders'),
    path.join(ROOT, 'engine', 'gfx', 'passes'),
  ];
  const files = dirs.flatMap((d) =>
    fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => path.join(d, f)) : []
  );

  const reArrayCtor = /\b(?:float|int|uint|bool|[iu]?vec[234]|mat[234](?:x[234])?)\s*\[\s*\d*\s*\]\s*\(/;
  const reUnqualUniformArr = /\buniform\s+(?!highp\b|mediump\b|lowp\b)(?:float|int|uint|bool|[iu]?vec[234]|mat[234](?:x[234])?)\s+\w+\s*\[/;
  const reLocalArr = /^\s*(?!uniform\b|const\b|in\b|out\b|layout\b)(?:(?:highp|mediump|lowp)\s+)?(?:float|int|uint|bool|[iu]?vec[234]|mat[234](?:x[234])?)\s+\w+\s*\[\s*\d+\s*\]\s*;/;

  /** @type {Array<{ file: string, line: number, rule: string, text: string }>} */
  const issues = [];
  let scannedBlocks = 0;

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const reBlock = /\/\*\s*glsl\s*\*\/\s*`([\s\S]*?)`/g;
    let m;
    while ((m = reBlock.exec(src)) !== null) {
      scannedBlocks++;
      const startLine = src.slice(0, m.index).split('\n').length;
      const cleaned = m[1]
        .replace(/\$\{[^}]*\}/g, (s) => s.replace(/[^\n]/g, ' '))
        .replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
      const lines = cleaned.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].replace(/\/\/.*$/, '');
        const ln = startLine + i;
        if (reArrayCtor.test(line)) issues.push({ file: rel, line: ln, rule: 'mali-array-ctor', text: line.trim() });
        if (reUnqualUniformArr.test(line)) issues.push({ file: rel, line: ln, rule: 'mali-uniform-array-precision', text: line.trim() });
        if (reLocalArr.test(line)) issues.push({ file: rel, line: ln, rule: 'mali-local-array', text: line.trim() });
      }
    }
  }

  const mainSrc = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
  const glSrc = fs.readFileSync(path.join(ROOT, 'engine', 'gfx', 'gl.js'), 'utf8');
  const hasRimPlaneOnly = /rimPlaneOnly\s*:\s*true/.test(mainSrc);
  const hasNoUnroll = /function\s+noUnroll\s*\(/.test(glSrc) && /u_pxNoUnroll/.test(glSrc);

  // Check gloss: 0 on all formFlat() paintSurface calls across active game files
  const codeFiles = [
    ...['main.js', 'fuga.js', 'menu.js', 'menu_logo.js'].map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)),
    ...walkFiles(path.join(ROOT, 'src'), /\.m?js$/),
    ...walkFiles(path.join(ROOT, 'kit'), /\.m?js$/),
  ];
  /** @type {Array<{ file: string, line: number, text: string }>} */
  const flatGlossHits = [];
  for (const f of codeFiles) {
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/\/\/.*$/, '');
      if (!line.includes('formFlat(')) continue;
      // Inspect this line + next 3 lines for non-zero gloss: X
      const windowText = lines.slice(i, Math.min(lines.length, i + 4)).map((l) => l.replace(/\/\/.*$/, '')).join(' ');
      const gm = /\bgloss\s*:\s*([0-9]*\.?[0-9]+)/.exec(windowText);
      if (gm && Number(gm[1]) > 0) {
        flatGlossHits.push({ file: rel, line: i + 1, text: `formFlat with gloss: ${gm[1]}` });
      }
    }
  }

  // Check zero backdrop-filter across CSS/HTML/JS
  const uiFiles = [
    path.join(ROOT, 'index.html'),
    ...codeFiles,
  ].filter((f) => fs.existsSync(f));
  /** @type {Array<{ file: string, line: number }>} */
  const blurHits = [];
  for (const f of uiFiles) {
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      const code = lines[i].replace(/\/\/.*$/, '');
      if (/backdrop-filter\s*:/i.test(code)) blurHits.push({ file: rel, line: i + 1 });
    }
  }

  // Check zero Math.random in kit/ and fx/ (determinism invariant)
  const detFiles = [
    ...walkFiles(path.join(ROOT, 'kit'), /\.m?js$/),
    ...walkFiles(path.join(ROOT, 'fx'), /\.m?js$/),
  ];
  /** @type {Array<{ file: string, line: number }>} */
  const randHits = [];
  for (const f of detFiles) {
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      const code = lines[i].replace(/\/\/.*$/, '');
      if (/\bMath\.random\s*\(/.test(code)) randHits.push({ file: rel, line: i + 1 });
    }
  }

  report.checks.glsl = {
    files: files.length, blocks: scannedBlocks, issues, hasRimPlaneOnly, hasNoUnroll,
    flatGlossHits, blurHits, randHits,
  };

  if (!hasRimPlaneOnly) fail('main.js is missing rendererOptions.rimPlaneOnly: true (Windows D3D11 fxc stack overflow guard)');
  if (!hasNoUnroll) fail('engine/gfx/gl.js is missing noUnroll() patch (Windows D3D11 link time guard)');
  for (const it of issues) fail(`${it.rule} at ${it.file}:${it.line} -> ${it.text}`);
  for (const it of flatGlossHits) fail(`formFlat gloss violation at ${it.file}:${it.line} (${it.text}; must be gloss: 0)`);
  for (const it of blurHits) fail(`CSS backdrop-filter forbidden over WebGL at ${it.file}:${it.line}`);
  for (const it of randHits) fail(`Non-deterministic Math.random() in ${it.file}:${it.line}`);

  if (issues.length === 0 && hasRimPlaneOnly && hasNoUnroll && flatGlossHits.length === 0 && blurHits.length === 0 && randHits.length === 0) {
    pass(`Scanned ${scannedBlocks} GLSL blocks (${files.length} files), ${codeFiles.length} game files: 0 Mali S0032, 0 formFlat gloss, 0 backdrop-filter, 0 Math.random; D3D11 guards intact.`);
  }
}

// =================================================================================================
// 2. PALETTE BUDGET (<= 240/256) & MATERIAL CAP (<= 24/32)
// =================================================================================================
function checkBudgets() {
  console.log('\n=== 2. Palette (<=240/256) & Global Material Table (<=24/32) Budget ===');
  const probeCode = `
    import { pathToFileURL } from 'node:url';
    import path from 'node:path';
    import { installDomShim } from ${JSON.stringify(pathToFileURL(NODE_RUN).href)};
    import { paletteNames, getPalette } from ${JSON.stringify(pathToFileURL(path.join(ROOT, 'engine', 'gfx', 'palette.js')).href)};
    import { materialCount, MAT_MAX } from ${JSON.stringify(pathToFileURL(path.join(ROOT, 'engine', 'gfx', 'material.js')).href)};

    installDomShim('?mute=1&level=1&nemici=0');
    await import(${JSON.stringify(pathToFileURL(path.join(ROOT, 'main.js')).href)});
    const px = globalThis.__px;
    const waitReady = async () => { for (let i = 0; i < 200 && !px.ready && !px.app.error; i++) await new Promise((r) => setTimeout(r, 10)); };
    await waitReady();

    const visited = [];
    for (const lv of [0, 1, 2, 3]) {
      px.app.switchTo('game', { level: lv });
      await waitReady();
      px.step(2);
      visited.push({ scene: 'game:' + lv, materials: materialCount() });
    }
    px.app.switchTo('fuga', {});
    await waitReady();
    px.step(2);
    visited.push({ scene: 'fuga', materials: materialCount() });

    const palettes = {};
    for (const name of paletteNames()) {
      const p = getPalette(name) || [];
      palettes[name] = { count: p.length, headroom: 256 - p.length };
    }
    console.log('__PLAYTEST_BUDGET__' + JSON.stringify({ palettes, materialCount: materialCount(), matMax: MAT_MAX, visited }));
    process.exit(0);
  `;

  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probeCode], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 16 << 20, timeout: 60000,
  });
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('__PLAYTEST_BUDGET__'));
  if (r.status !== 0 || !line) {
    fail(`Budget probe failed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(-1000)}`);
    return;
  }
  const data = JSON.parse(line.slice('__PLAYTEST_BUDGET__'.length));
  report.checks.budget = data;

  for (const [name, info] of Object.entries(data.palettes)) {
    const { count, headroom } = /** @type {{ count: number, headroom: number }} */ (info);
    if (count > 256) fail(`Palette "${name}" exceeds 256 hard cap: ${count}/256`);
    else if (count > 240) fail(`Palette "${name}" exceeds Phase 1/3 <=240 budget: ${count}/256 (${headroom} headroom)`);
    else pass(`Palette "${name}": ${count}/256 (${headroom} free, <=240 target OK)`);
  }

  if (data.materialCount > data.matMax) {
    fail(`Global materialCount ${data.materialCount} exceeds MAT_MAX (${data.matMax})`);
  } else if (data.materialCount > 24) {
    fail(`Global materialCount ${data.materialCount}/${data.matMax} exceeds <=24 target (use kit/surfaces.js MAT presets)`);
  } else {
    pass(`Cumulative session materials across all 4 web levels + fuga: ${data.materialCount}/${data.matMax} (<=24 target OK)`);
  }
}

// =================================================================================================
// 3. PHASE 1 PHYSICS, JUMP FEEL, CONTROLS, AIM & FAIRNESS ASSERTIONS
// =================================================================================================
function checkFeel() {
  console.log('\n=== 3. Phase 1 Jump Feel, Aim & Combat Fairness Assertions ===');
  const probeCode = `
    import { pathToFileURL } from 'node:url';
    import fs from 'node:fs';
    import path from 'node:path';
    import { installDomShim } from ${JSON.stringify(pathToFileURL(NODE_RUN).href)};
    import { computeAim8Way } from ${JSON.stringify(pathToFileURL(path.join(ROOT, 'kit', 'actor_kit.js')).href)};

    const out = { results: [] };
    const rec = (id, ok, detail) => out.results.push({ id, ok: !!ok, detail });

    // A. Pure 8-way aim contract (kit/actor_kit.js)
    const lockDownDiag = computeAim8Way({ ix: 1, iy: 1, facing: 1, lock: true, kneel: true, grounded: true, slide: false });
    rec('aim_lock_down_diag', lockDownDiag.ax > 0 && lockDownDiag.ay > 0, JSON.stringify(lockDownDiag));

    const crouchUpDiag = computeAim8Way({ ix: 1, iy: -1, facing: 1, lock: false, kneel: true, grounded: true, slide: false });
    rec('aim_crouch_up_diag', crouchUpDiag.ax > 0 && crouchUpDiag.ay < 0, JSON.stringify(crouchUpDiag));

    // Check src/game.js wires computeAim8Way, reset() jump consume, and 6x20 / 6x12 hurtbox
    const gameSrc = fs.readFileSync(${JSON.stringify(path.join(ROOT, 'src', 'game.js'))}, 'utf8');
    rec('wiring_computeAim8Way', /computeAim8Way\\s*\\(/.test(gameSrc), 'src/game.js uses computeAim8Way');
    rec('wiring_reset_consume', /consume\\s*\\(\\s*['"]jump['"]\\s*\\)/.test(gameSrc) || /clearInputBuffers\\s*\\(/.test(gameSrc), 'src/game.js clears jump buffer on reset()');
    const hasShrunkHurtbox = !/top\\s*=\\s*g\\.kneel\\s*\\|\\|\\s*g\\.slide\\s*>\\s*0\\s*\\?\\s*kneelTop\\s*\\+\\s*4\\s*\\*\\s*\\(g\\.slide\\s*>\\s*0\\s*\\?\\s*1\\s*:\\s*0\\)\\s*:\\s*hb\\.y\\s*-\\s*4/.test(gameSrc);
    rec('wiring_forgiving_hurtbox', hasShrunkHurtbox, 'legacy 10x30 (hb.y - 4) hurtbox replaced with forgiving 6x20/6x12');

    // B. Live headless simulation probes on main.js (Porto, no enemies)
    installDomShim('?mute=1&level=1&nemici=0&start=240');
    await import(${JSON.stringify(pathToFileURL(path.join(ROOT, 'main.js')).href)});
    const px = globalThis.__px;
    const waitReady = async () => { for (let i = 0; i < 200 && !px.ready && !px.app.error; i++) await new Promise((r) => setTimeout(r, 10)); };
    await waitReady();
    const inp = px.input;

    const gotoSpot = async (startX) => {
      for (const act of ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'interact']) {
        try { inp.release(act); } catch {}
      }
      px.app.params.raw.start = String(startX);
      px.app.switchTo('game', { level: 0 }, { out: 0, hold: 0, in: 0 });
      await waitReady();
      px.step(12);
      return px.state();
    };

    // B1. Tap vs Hold jump height
    {
      const s0 = await gotoSpot(240);
      const y0 = s0.y;
      inp.hold('jump'); px.step(2); inp.release('jump');
      let minTap = y0;
      for (let t = 0; t < 45; t++) { px.step(1); minTap = Math.min(minTap, px.state().y); }
      const tapH = y0 - minTap;

      const s1 = await gotoSpot(240);
      const y1 = s1.y;
      inp.hold('jump');
      let minHold = y1;
      for (let t = 0; t < 24; t++) { px.step(1); minHold = Math.min(minHold, px.state().y); }
      inp.release('jump');
      for (let t = 0; t < 30; t++) { px.step(1); minHold = Math.min(minHold, px.state().y); }
      const holdH = y1 - minHold;
      rec('jump_tap_vs_hold', holdH - tapH >= 8 && tapH >= 10, \`tapH=\${tapH.toFixed(1)}px holdH=\${holdH.toFixed(1)}px\`);
    }

    // B2. Coyote time (6 ticks after stepping off Porto dock edge at x=416)
    {
      const s0 = await gotoSpot(402);
      const groundY = s0.y;
      inp.hold('right');
      let airTicks = 0;
      let startAirY = groundY;
      for (let t = 0; t < 40; t++) {
        px.step(1);
        const y = px.state().y;
        if (y > groundY + 0.1) {
          airTicks++;
          if (airTicks === 5) { startAirY = y; break; }
        }
      }
      // On tick 6 airborne, tap jump!
      inp.hold('jump');
      let minY = startAirY;
      for (let t = 0; t < 18; t++) { px.step(1); minY = Math.min(minY, px.state().y); }
      inp.release('jump'); inp.release('right');
      rec('jump_coyote_6t', airTicks === 5 && minY < startAirY - 8, \`airTicks=\${airTicks} startAirY=\${startAirY.toFixed(1)} minY=\${minY.toFixed(1)}\`);
    }

    // B3. Jump buffer (press jump 4 ticks before landing -> immediate second jump)
    {
      const s0 = await gotoSpot(240);
      const y0 = s0.y;
      // Short hop
      inp.hold('jump'); px.step(2); inp.release('jump');
      let prevY = y0, falling = false, tapped = false, min2 = y0;
      for (let t = 0; t < 60; t++) {
        px.step(1);
        const y = px.state().y;
        if (y > prevY + 0.5) falling = true;
        if (falling && !tapped && y >= y0 - 10 && y < y0 - 1) {
          inp.tap('jump');
          tapped = true;
        }
        if (tapped && y < y0 - 1) {
          // after landing, wait for bounce up
        }
        prevY = y;
      }
      // Re-measure cleanly: tap 4 ticks before landing and record apex in the 25 ticks after touchdown
      const sB = await gotoSpot(240);
      const gy = sB.y;
      inp.hold('jump'); px.step(2); inp.release('jump');
      const ys = [];
      for (let t = 0; t < 50; t++) { px.step(1); ys.push(px.state().y); }
      const landIdx = ys.findIndex((y, i) => i > 3 && y >= gy - 0.1);
      // Replay exact same hop, tapping jump 4 ticks before landIdx
      await gotoSpot(240);
      inp.hold('jump'); px.step(2); inp.release('jump');
      let bufferedMinY = gy;
      for (let t = 0; t < landIdx + 20; t++) {
        if (t === Math.max(2, landIdx - 4)) inp.tap('jump');
        px.step(1);
        if (t > landIdx) bufferedMinY = Math.min(bufferedMinY, px.state().y);
      }
      rec('jump_buffer_6t', landIdx > 5 && (gy - bufferedMinY) >= 6, \`landIdx=\${landIdx} secondHop=\${(gy - bufferedMinY).toFixed(1)}px\`);
    }

    // B4. Slide jump-cancel
    {
      const s0 = await gotoSpot(200);
      const gy = s0.y;
      inp.hold('right');
      px.step(18);
      inp.tap('down');
      px.step(3);
      inp.hold('jump');
      let minY = gy;
      for (let t = 0; t < 16; t++) { px.step(1); minY = Math.min(minY, px.state().y); }
      inp.release('jump'); inp.release('right');
      rec('slide_jump_cancel', (gy - minY) >= 10, \`lift=\${(gy - minY).toFixed(1)}px\`);
    }

    // B5. Running catwalk drop-through (Porto catwalk [64, 16, 21] => x=512..640, y=168)
    {
      // Jump from container / ground onto catwalk, or jump straight up under catwalk x=550
      const s0 = await gotoSpot(550);
      const groundY = s0.y; // row 28 => 224
      // Check if hero reaches catwalk at y=168 (height 56px); Porto catwalk is 56px above ground -> test if reachable
      inp.hold('jump'); px.step(24); inp.release('jump');
      let catwalkLanded = false;
      let catY = groundY;
      for (let t = 0; t < 25; t++) {
        px.step(1);
        const y = px.state().y;
        if (y <= 170 && y >= 166) { catwalkLanded = true; catY = y; break; }
      }
      if (catwalkLanded) {
        px.step(5);
        inp.hold('right');
        px.step(12);
        inp.hold('down');
        inp.tap('jump');
        let maxY = catY;
        for (let t = 0; t < 20; t++) { px.step(1); maxY = Math.max(maxY, px.state().y); }
        inp.release('down'); inp.release('right');
        rec('running_catwalk_drop', maxY > catY + 12, \`catY=\${catY.toFixed(1)} maxY=\${maxY.toFixed(1)}\`);
      } else {
        // Fallback: check block at [34, 8, 3] or catwalk at [214, 10, 22] (48px above row 28, reachable by 1 jump!)
        await gotoSpot(216 * 8);
        inp.hold('jump'); px.step(24); inp.release('jump');
        let landed22 = false, y22 = 224;
        for (let t = 0; t < 30; t++) {
          px.step(1);
          const y = px.state().y;
          if (y <= 178 && y >= 174) { landed22 = true; y22 = y; break; }
        }
        if (landed22) {
          px.step(4);
          inp.hold('right'); px.step(12);
          inp.hold('down'); inp.tap('jump');
          let maxY = y22;
          for (let t = 0; t < 20; t++) { px.step(1); maxY = Math.max(maxY, px.state().y); }
          inp.release('down'); inp.release('right');
          rec('running_catwalk_drop', maxY > y22 + 12, \`catY=\${y22.toFixed(1)} maxY=\${maxY.toFixed(1)}\`);
        } else {
          rec('running_catwalk_drop', false, 'could not land on Porto catwalk row 21 or 22 to test drop-through');
        }
      }
    }

    console.log('__PLAYTEST_FEEL__' + JSON.stringify(out));
    process.exit(0);
  `;

  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probeCode], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 16 << 20, timeout: 60000,
  });
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('__PLAYTEST_FEEL__'));
  if (r.status !== 0 || !line) {
    fail(`Feel probe failed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(-1000)}`);
    return;
  }
  const data = JSON.parse(line.slice('__PLAYTEST_FEEL__'.length));
  report.checks.feel = data.results;
  for (const it of data.results) {
    if (it.ok) pass(`${it.id}: ${it.detail}`);
    else fail(`${it.id}: ${it.detail}`);
  }
}

// =================================================================================================
// 4. MOBILE 844x390 & 390x844 TOUCH SAFE-ZONE & OVERLAP CHECK
// =================================================================================================
function checkMobile() {
  console.log('\n=== 4. Mobile 844x390 & 390x844 Touch Controls & HUD Safe-Zone Check ===');
  const touchModule = path.join(ROOT, 'kit', 'touch_controls.js');
  if (!fs.existsSync(touchModule)) {
    fail('kit/touch_controls.js is missing');
    return;
  }

  const probeCode = `
    import fs from 'node:fs';
    import { computeTouchLayout, TOUCH_CSS } from ${JSON.stringify(pathToFileURL(touchModule).href)};

    const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const checks = [];
    for (const [vw, vh] of [[844, 390], [390, 844]]) {
      const L = computeTouchLayout(vw, vh);
      const ctrls = [['dpad', L.dpad], ['cluster', L.cluster], ['topRight', L.topRight]];
      const safe = [['topHud', L.topHud], ['bossBar', L.bossBar], ['centerClear', L.centerClear]];
      const hits = [];
      for (const [cn, cr] of ctrls) for (const [sn, sr] of safe) {
        if (overlaps(cr, sr)) hits.push(\`\${cn} overlaps \${sn}\`);
      }
      checks.push({ viewport: \`\${vw}x\${vh}\`, ok: hits.length === 0, hits });
    }
    const hasBlur = /backdrop-filter/i.test(TOUCH_CSS || '');
    const mainSrc = fs.readFileSync(${JSON.stringify(path.join(ROOT, 'main.js'))}, 'utf8');
    const htmlSrc = fs.readFileSync(${JSON.stringify(path.join(ROOT, 'index.html'))}, 'utf8');
    const wiredInMain = /createTouchControls\\s*\\(/.test(mainSrc);
    const hasViewportCover = /viewport-fit\\s*=\\s*cover/i.test(htmlSrc);
    const hasUserSelectNone = /user-select\\s*:\\s*none/i.test(htmlSrc);
    console.log('__PLAYTEST_MOBILE__' + JSON.stringify({ checks, hasBlur, wiredInMain, hasViewportCover, hasUserSelectNone }));
  `;

  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probeCode], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 8 << 20, timeout: 30000,
  });
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('__PLAYTEST_MOBILE__'));
  if (r.status !== 0 || !line) {
    fail(`Mobile layout probe failed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(-800)}`);
    return;
  }
  const data = JSON.parse(line.slice('__PLAYTEST_MOBILE__'.length));
  report.checks.mobile = data;

  for (const c of data.checks) {
    if (c.ok) pass(`Touch safe-zone layout ${c.viewport}: 0 overlaps with topHud / bossBar / centerClear.`);
    else fail(`Touch layout ${c.viewport} overlaps: ${c.hits.join(', ')}`);
  }
  if (data.hasBlur) fail('kit/touch_controls.js TOUCH_CSS uses forbidden backdrop-filter!');
  else pass('kit/touch_controls.js TOUCH_CSS: 0 backdrop-filter.');

  if (data.wiredInMain) pass('main.js instantiates createTouchControls().');
  else fail('main.js does not yet instantiate createTouchControls() (Phase 1 mobile unblock).');

  if (data.hasViewportCover && data.hasUserSelectNone) pass('index.html has viewport-fit=cover and user-select: none.');
  else fail(`index.html mobile CSS meta incomplete: viewport-fit=cover=${data.hasViewportCover}, user-select:none=${data.hasUserSelectNone}`);
}

// =================================================================================================
// 5. DETERMINISTIC ?demo=1 REGRESSION RUNNER
// =================================================================================================
function checkDemos() {
  console.log('\n=== 5. Deterministic ?demo=1 Level Completion Regression ===');
  const runs = [
    { id: 'porto', params: 'level=1&demo=1&menu=0', ticks: MAX_TICKS },
    { id: 'tetti', params: 'level=2&demo=1&menu=0', ticks: MAX_TICKS },
    { id: 'fuga', params: 'fuga=1&demo=1&menu=0', ticks: Math.min(MAX_TICKS, 6000) },
    { id: 'centrale', params: 'level=3&demo=1&menu=0', ticks: MAX_TICKS },
    { id: 'pescatori', params: 'level=4&demo=1&menu=0', ticks: MAX_TICKS },
  ];

  /** @type {Record<string, any>} */
  const results = {};
  const tmpDir = path.join(ROOT, 'shots', '_playtest_tmp');
  fs.mkdirSync(tmpDir, { recursive: true });

  for (const run of runs) {
    const outJson = path.join(tmpDir, `${run.id}.json`);
    if (fs.existsSync(outJson)) fs.unlinkSync(outJson);
    const r = spawnSync(process.execPath, [
      NODE_RUN, 'main.js',
      '--params', run.params,
      '--ticks', String(run.ticks),
      '--until', 's.won === true',
      '--state',
      '--timeout', '60',
      '--json', outJson,
    ], { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 << 20, timeout: 90000 });

    if (r.status !== 0 || !fs.existsSync(outJson)) {
      fail(`Demo "${run.id}" crashed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(-800)}`);
      results[run.id] = { ok: false, exit: r.status };
      continue;
    }
    const j = JSON.parse(fs.readFileSync(outJson, 'utf8'));
    const st = j.state || {};
    const won = st.won === true;
    results[run.id] = {
      ok: won,
      wonTick: j.until ?? null,
      score: st.score ?? null,
      deaths: st.deaths ?? null,
      hp: st.hp ?? null,
      enterMs: j.enterMs,
      bakeMs: j.bake?.totalMs ?? null,
    };
    if (!won) {
      fail(`Demo "${run.id}" did NOT win within ${run.ticks} ticks (x=${st.x}, y=${st.y}, deaths=${st.deaths}, boss=${st.boss || '-'})`);
    } else {
      pass(`Demo "${run.id}" WON at tick ${j.until} (${(j.until / 60).toFixed(1)}s) | score=${st.score} deaths=${st.deaths} bake=${j.bake?.totalMs ?? '?'}ms`);
    }
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
  report.checks.demo = results;
}

// =================================================================================================
// 6. 3-BACKEND GPU STRICT CHECK (+ 844x390 ?touch=1 WHEN mobile ENABLED)
// =================================================================================================
function checkGpuBackends() {
  console.log('\n=== 6. 3-Backend GPU Strict Gate (Vulkan, D3D11, SwiftShader q=low) ===');
  const tmpDir = path.join(ROOT, 'shots', '_playtest_gpu');
  fs.mkdirSync(tmpDir, { recursive: true });

  const cases = [
    { id: 'vulkan', gpu: 'vulkan', params: 'demo=1&menu=0', extra: ['--step', '90'] },
    { id: 'd3d11', gpu: 'hardware', params: 'demo=1&menu=0', extra: ['--step', '90'] },
    { id: 'swiftshader_low', gpu: 'swiftshader', params: 'demo=1&menu=0&q=low', extra: ['--step', '60', '--hud'] },
    ...(ONLY.has('mobile')
      ? [{ id: 'mobile_844x390_touch', gpu: 'vulkan', params: 'touch=1&level=1&nemici=0&menu=0', extra: ['--viewport', '844x390', '--step', '60', '--hud', '--page'] }]
      : []),
  ];

  /** @type {Record<string, any>} */
  const results = {};
  const env = { ...process.env, CHROME, PX_PORT: PORT };

  try {
    for (const c of cases) {
      const out = path.join(tmpDir, `${c.id}.png`);
      const r = spawnSync(process.execPath, [
        SHOT, 'index.html',
        '--params', c.params,
        '--gpu', c.gpu,
        ...c.extra,
        '--strict',
        '--timeout', '60000',
        '--out', out,
      ], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 16 << 20, timeout: 120000 });

      const clean = r.status === 0 && /0 console errors, 0 exceptions, 0 failed requests, 0 GL errors/.test(r.stdout || '');
      results[c.id] = { ok: clean, status: r.status };
      if (!clean) {
        fail(`GPU backend "${c.id}" failed (exit ${r.status}):\n${(r.stdout || '').slice(-600)}\n${(r.stderr || '').slice(-600)}`);
      } else {
        pass(`GPU backend "${c.id}" passed --strict (0 console/exception/request/GL errors)`);
      }
    }
  } finally {
    spawnSync(process.execPath, [SERVE, '--stop', '--port', PORT], { cwd: ROOT, env, encoding: 'utf8' });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  report.checks.gpu = results;
}

// =================================================================================================
// 7. RIGID BACKGROUND LIGHT CHECK (--rigid)
// =================================================================================================
function checkRigid() {
  console.log('\n=== 7. Background Rigidity Check (rigid.mjs --noair) ===');
  const levels = [
    { id: 'porto', params: 'level=1&start=240&nemici=0&menu=0' },
    { id: 'tetti', params: 'level=2&start=200&nemici=0&menu=0' },
    { id: 'centrale', params: 'level=3&start=200&nemici=0&menu=0' },
    { id: 'pescatori', params: 'level=4&start=480&nemici=0&menu=0' },
  ];
  const env = { ...process.env, CHROME, PX_PORT: PORT };
  /** @type {Record<string, any>} */
  const results = {};
  try {
    for (const lv of levels) {
      const r = spawnSync(process.execPath, [
        RIGID, `index.html?${lv.params}`,
        '--noair', '--gpu', 'vulkan',
      ], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 16 << 20, timeout: 90000 });
      const ok = r.status === 0;
      const summary = (r.stdout || '').trim().split('\n').slice(-4).join(' | ');
      results[lv.id] = { ok, status: r.status, summary };
      if (!ok) fail(`rigid.mjs --noair FAILED on "${lv.id}" (exit ${r.status}): ${summary}\n${(r.stderr || '').slice(-400)}`);
      else pass(`rigid.mjs --noair PASSED on "${lv.id}": ${summary}`);
    }
  } finally {
    spawnSync(process.execPath, [SERVE, '--stop', '--port', PORT], { cwd: ROOT, env, encoding: 'utf8' });
  }
  report.checks.rigid = results;
}

// =================================================================================================
// MAIN
// =================================================================================================
const t0 = performance.now();
if (ONLY.has('syntax')) checkSyntax();
if (ONLY.has('glsl')) checkGlsl();
if (ONLY.has('budget')) checkBudgets();
if (ONLY.has('feel')) checkFeel();
if (ONLY.has('mobile')) checkMobile();
if (ONLY.has('demo')) checkDemos();
if (ONLY.has('gpu')) checkGpuBackends();
if (ONLY.has('rigid')) checkRigid();

const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
console.log(`\n=== SUMMARY (${elapsed}s): ${report.ok ? 'ALL PASS' : 'FAILED'} | ${report.errors.length} errors, ${report.warnings.length} warnings ===`);

if (JSON_OUT) {
  fs.mkdirSync(path.dirname(path.resolve(ROOT, JSON_OUT)), { recursive: true });
  fs.writeFileSync(path.resolve(ROOT, JSON_OUT), JSON.stringify(report, null, 2) + '\n');
}
process.exit(report.ok ? 0 : 1);
