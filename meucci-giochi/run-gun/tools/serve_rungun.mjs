#!/usr/bin/env node
// Server del Run & Gun (14/12/2026): file statici della cartella del gioco, più due cose che una pagina da sola non
// può fare:
//   GET  /punteggi            la classifica (punteggi.json accanto a index.html)
//   POST /punteggi            { livello, nome, punti } → aggiunge e salva; risponde con la classifica
//   POST /godot?livello=faro  lancia il livello Godot a schermo intero (run_gun_godot), che scrive da sé il punteggio
//                             nello stesso punteggi.json
// Solo su 127.0.0.1. Se la porta è già presa da un'altra istanza esce senza errori (GIOCA.bat lo lancia sempre).
//
//   node tools/serve_rungun.mjs [--port 8855]

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCORES = path.join(ROOT, 'punteggi.json');
const GODOT_PROJECT = path.resolve(ROOT, '..', 'run_gun_godot', 'godot');
const GODOT_EXE = process.env.GODOT_EXE || path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages',
  'GodotEngine.GodotEngine_Microsoft.Winget.Source_8wekyb3d8bbwe', 'Godot_v4.7.2-stable_win64.exe');
const GODOT_LEVELS = new Set(['faro', 'giungla']);
const PORT = Number(process.argv[process.argv.indexOf('--port') + 1]) || 8855;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.wasm': 'application/wasm',
  '.wgsl': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream', '.nedw': 'application/octet-stream',
};

/** @returns {{ livelli: Record<string, {nome: string, punti: number, data: string}[]>, ultimo_nome: string }} */
function readScores() {
  try {
    const j = JSON.parse(fs.readFileSync(SCORES, 'utf8'));
    return { livelli: j.livelli || {}, ultimo_nome: j.ultimo_nome || 'ROS' };
  } catch { return { livelli: {}, ultimo_nome: 'ROS' }; }
}
function writeScores(j) {
  const tmp = SCORES + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(j, null, 1));
  fs.renameSync(tmp, SCORES);
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname === '/punteggi') {
    if (req.method === 'GET') return send(res, 200, MIME['.json'], JSON.stringify(readScores()));
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 4096) req.destroy(); });
      req.on('end', () => {
        try {
          const e = JSON.parse(body);
          const liv = String(e.livello || '').replace(/[^a-z0-9_]/gi, '').slice(0, 24);
          const nome = String(e.nome || 'ROS').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 3) || 'ROS';
          const punti = Math.max(0, Math.floor(Number(e.punti) || 0));
          if (!liv) throw new Error('livello mancante');
          const j = readScores();
          const list = (j.livelli[liv] ||= []);
          list.push({ nome, punti, data: new Date().toISOString().slice(0, 16) });
          list.sort((a, b) => b.punti - a.punti);
          list.length = Math.min(list.length, 10);
          j.ultimo_nome = nome;
          writeScores(j);
          send(res, 200, MIME['.json'], JSON.stringify(j));
        } catch (err) { send(res, 400, 'text/plain', String(err)); }
      });
      return;
    }
  }
  if (url.pathname === '/godot' && req.method === 'POST') {
    const liv = url.searchParams.get('livello') || 'faro';
    if (!GODOT_LEVELS.has(liv)) return send(res, 400, 'text/plain', 'livello sconosciuto');
    if (!fs.existsSync(GODOT_EXE)) return send(res, 500, 'text/plain', 'Godot non trovato: ' + GODOT_EXE);
    const args = ['--path', GODOT_PROJECT, '--', '--livello=' + liv, '--punteggi=' + SCORES, '--menu'];
    if (url.searchParams.get('demo')) args.push('--demo');
    const p = spawn(GODOT_EXE, args, { detached: true, stdio: 'ignore' });
    p.unref();
    return send(res, 200, 'text/plain', 'ok');
  }
  // file statici
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT)) return send(res, 403, 'text/plain', 'no');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'text/plain', 'non trovato');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': st.size, 'Cache-Control': 'no-store' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
});
server.on('error', (err) => {
  if (/** @type {any} */ (err).code === 'EADDRINUSE') { console.log(`porta ${PORT} gia' in uso: server gia' acceso`); process.exit(0); }
  throw err;
});
server.listen(PORT, '127.0.0.1', () => console.log(`Run & Gun su http://localhost:${PORT}/  (cartella ${ROOT})`));
