// Anteprima di starter_main.js (nessuna pagina del progetto lo carica): serve la radice del progetto e due pagine,
//   /__dopo.html  = starter_main.js com'è ora
//   /__prima.html = una copia di starter_main.js da confrontare (terzo argomento).
// Uso: node tools/palette_copertura/serve_starter.mjs <radice run_gun> <copia starter_main.js> [porta=8765]
// Foto a 960x540 (scala 2x esatta del frame 480x270) con Chrome/DevTools; il 404 in console è la favicon.
// Server temporaneo: radice = progetto run_gun; /__prima.js = copia originale di starter_main.js
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = process.argv[2], PRIMA = process.argv[3], PORT = +process.argv[4] || 8765;
const page = (src) => `<!doctype html><meta charset=utf-8><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh;image-rendering:pixelated}</style><canvas id=view tabindex=0></canvas><script type=module src="${src}"></script>`;
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav', '.ogg': 'audio/ogg' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/__dopo.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page('/starter_main.js')); }
  if (u.pathname === '/__prima.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page('/__prima.js')); }
  const f = u.pathname === '/__prima.js' ? PRIMA : path.join(ROOT, decodeURIComponent(u.pathname));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(PORT, '127.0.0.1', () => console.log('su', PORT));
