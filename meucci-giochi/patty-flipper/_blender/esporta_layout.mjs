// Scrive _blender/layout.json dal layout del gioco: genera_piano.py disegna il piano da qui,
// così grafica e fisica non si possono disallineare.  Uso: node _blender/esporta_layout.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const qui = path.dirname(fileURLToPath(import.meta.url));
const L = await import(pathToFileURL(path.join(qui, '..', 'src', 'table-layout.js')).href);
const hex = c => '#' + c.toString(16).padStart(6, '0');
const dati = {
  TABLE: L.TABLE,
  WALL_SEGMENTS: L.WALL_SEGMENTS,
  FLIPPERS: L.FLIPPERS,
  BUMPERS: L.BUMPERS.map(b => ({ ...b, color: hex(b.color) })),
  SLINGSHOTS: L.SLINGSHOTS,
  ROLLOVERS: L.ROLLOVERS,
  DROP_TARGETS: L.DROP_TARGETS,
  ORBIT_SPINNER: L.ORBIT_SPINNER,
  ORBIT_SENSORS: L.ORBIT_SENSORS,
  SCOOP: L.SCOOP,
  RAMPS: L.RAMPS.map(r => ({ ...r, color: hex(r.color) })),
  SHOT_INSERTS: L.SHOT_INSERTS.map(s => ({ ...s, color: hex(s.color) })),
  STATUS_LIGHTS: { ...L.STATUS_LIGHTS, missions: L.STATUS_LIGHTS.missions.map(m => ({ ...m, color: hex(m.color) })) },
};
writeFileSync(path.join(qui, 'layout.json'), JSON.stringify(dati, null, 1));
console.log('layout.json scritto');
