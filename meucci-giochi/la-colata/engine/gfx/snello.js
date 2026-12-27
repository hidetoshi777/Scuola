// (la_colata) Il compilatore di Direct3D 11 (Chrome di serie su Windows) mette dentro ogni funzione a ogni chiamata: tre
// shader del motore tenevano la pagina ferma per oltre un minuto. Qui si tolgono i rami che QUESTO gioco non usa mai: gli
// interruttori che in tutti e cinque i livelli e nel menu restano sempre allo stesso valore diventano costanti, e il ramo
// spento sparisce. Misurato in Direct3D 11: lava oltre 45 -> 1,7 s, luci 42 -> ~4 s, effetti 25 -> ~2 s.
// Se un livello nuovo usa qualcosa che qui e' spento (faretti, tubi, finestre di luce, penombra, fasci nell'aria,
// pavimento dall'alto, lampade di sfondo, cornice, fx mirror/shimmer/refract/caustic/plume/veilPath, veli stesi a terra) va
// tolto da questo elenco. `?snello=0` compila gli shader interi, per confronto.
const Z = 'vec4(0.0)';
/** @type {Record<string, { fissi: Record<string, string>, tagli: Array<[string | RegExp, string]> }>} */
const SNELLI = {
  composite: {
    fissi: { u_mode: '0', u_lampK: '0.0', u_giRange: '0.0', u_misc: 'vec4(1.0, 0.0, 1.0, 0.0)', u_scat: 'vec4(0.0, -1.0, 6.0, 125.0)', u_floor: 'vec4(0.0, 1.0, 0.0, 0.0)',
      u_dark: 'vec4(0.0, 0.0, 1.0, 0.0)', u_barA: Z, u_beamA: Z, u_beamC: Z, u_frame: Z, u_skyA: Z, u_sunAt: Z, u_actor: Z, u_toe: Z },
    tagli: [['if (col.a > 3.5) {', 'if (false) {'], ['if (col.a > 2.5) {', 'if (false) {'], ['bool spot = col.a > 1.5;', 'const bool spot = false;']],
  },
  fx: {
    fissi: { u_partN: '0' },
    tagli: [['bool path = v_flags.x == 14;', 'const bool path = false;'], ['type == 6 || type == 7 || type == 9 || type == 14', 'type == 6 || type == 7'], ['bool lies = type <= 7 && v_g4.w > 0.0;', 'const bool lies = false;'],
      ['if (type == 10) {', 'if (false) {'], ['if (type == 13) {', 'if (false) {'], ['if (type == 12) {', 'if (false) {'], ['} else if (type == 11) {', '} else if (false) {']],
  },
  matter: {
    fissi: {},
    tagli: [[/\/\/ ---- the slab seen from above[\s\S]*?(?=void main\(\) \{)/, ''], ['if (u_above.x + u_above.y > 0) slab(q - ivec2(0, u_above.y)); else section(q / u_size.z);', 'section(q / u_size.z);']],
  },
};
/** tipi di fx che lo shader snello non disegna piu' */
export const FX_SPENTI = new Set([9, 10, 11, 12, 13, 14]);
const spento = typeof location !== 'undefined' && new URLSearchParams(location.search).get('snello') === '0';
export function snello(/** @type {string} */ name, /** @type {string} */ fs) {
  const k = name.startsWith('fx') ? 'fx' : name, S = spento ? null : SNELLI[k];
  if (!S) return fs;
  for (const u in S.fissi) {
    let n = 0;
    fs = fs.replace(new RegExp('uniform\\s+((?:highp\\s+)?\\w+)\\s+' + u + '\\s*;'), (_, t) => { n++; return `const ${t} ${u} = ${S.fissi[u]};`; });
    if (!n) throw new Error(`[snello] ${name}: manca ${u}`);
  }
  for (const [a, b] of S.tagli) { const q = fs.replace(a, b); if (q === fs) throw new Error(`[snello] ${name}: manca ${String(a).slice(0, 60)}`); fs = q; }
  return fs;
}
