// Singola fonte di verità geometrica del tavolo Flipper di Patty (piano XZ: W=10, H=18; -Z = in alto)
// Fase A (30/11/2026): due rampe, orbita sinistra speculare alla destra, Cuccia al centro,
// bumper a triangolo stretto, bersagli Biscotti spostati sul fianco sinistro.
// Anche la grafica del piano (_blender/genera_piano.py) si genera da qui, via _blender/layout.json.

export const TABLE = {
  width: 10,
  height: 18,
  halfW: 5,
  halfH: 9,
  ballRadius: 0.21,
  shooterDividerX: 4.12,
  shooterLaneCenterX: 4.54,
  plungerRestZ: 7.75,
  drainZ: 8.65,
  // Centro orizzontale dell'area giocabile attiva [-4.85, +4.12]: gli elementi doppi sono simmetrici rispetto a questo
  playCenterX: -0.365,
};

// Specchio rispetto al centro del campo di gioco (la parte destra si ricava dalla sinistra)
const sp = x => +(2 * TABLE.playCenterX - x).toFixed(3);

function buildUpperArchSegments() {
  const segs = [];
  // Arco superiore ellittico (-4.85, -4.6) -> (0.04, -8.68) -> (4.92, -4.6): la pallina lanciata
  // dal canale destro gira lungo l'arco e scende nelle corsie P-A-T o nell'orbita sinistra.
  const cx = 0.04;
  const cz = -4.6;
  const rx = 4.88;
  const rz = 4.08;
  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const a0 = Math.PI + (i / steps) * Math.PI;
    const a1 = Math.PI + ((i + 1) / steps) * Math.PI;
    segs.push({
      x1: cx + Math.cos(a0) * rx,
      z1: cz + Math.sin(a0) * rz,
      x2: cx + Math.cos(a1) * rx,
      z2: cz + Math.sin(a1) * rz,
      // poco elastico: la pallina scorre lungo l'arco invece di rimbalzarci (col 0,65 il lancio ricadeva sempre a destra)
      restitution: 0.12,
      kind: 'arch',
    });
  }
  return segs;
}

// Guida dell'orbita sinistra (la destra è la sua immagine speculare)
const ORBIT_RAIL_LEFT = [[-3.11, -6.35], [-3.71, -5.45], [-3.85, -3.55], [-3.48, -2.05]];
// Imbocco delle rampe sinistra: pareti laterali e fondo (la rampa copre lo spazio fra le pareti)
// Il «tetto» dietro l'imbocco è a punta: la pallina che arriva da sopra scivola di lato (mai un fondo piatto,
// che con la gravità lungo +Z sarebbe una sacca). Fra imbocco e guida dell'orbita resta un varco di 0,6.
const RAMP_MOUTH_LEFT = { xa: -2.88, xb: -2.08, zFront: -0.95, zLine: -1.25, zBack: -1.75, zPeak: -2.3 };
// Cuccia di Patty: buca a U aperta verso i flipper
export const SCOOP = {
  x: TABLE.playCenterX,
  zBack: -1.68,
  zFront: -0.78,
  halfW: 0.5,
  captureZ: -1.02,     // la pallina che entra oltre questa linea (fra le pareti) viene presa
  holdTime: 1.35,
  ejectZ: -0.48,
  ejectSpeed: 5.2,
  // la pallina risputata va verso un flipper (a turno), mai dritta nello scolo centrale
  ejectTargets: [[-1.75, 5.3], [1.02, 5.3]],
  score: 750,
};

function polyline(points, kind, restitution) {
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    segs.push({ x1: points[i][0], z1: points[i][1], x2: points[i + 1][0], z2: points[i + 1][1], restitution, kind });
  }
  return segs;
}

function mouthWalls(m) {
  const xm = (m.xa + m.xb) / 2;
  return [
    { x1: m.xa, z1: m.zFront, x2: m.xa, z2: m.zBack, restitution: 0.5, kind: 'rampWall' },
    { x1: m.xb, z1: m.zFront, x2: m.xb, z2: m.zBack, restitution: 0.5, kind: 'rampWall' },
    { x1: m.xa, z1: m.zBack, x2: xm, z2: m.zPeak, restitution: 0.45, kind: 'rampWall' },
    { x1: xm, z1: m.zPeak, x2: m.xb, z2: m.zBack, restitution: 0.45, kind: 'rampWall' },
  ];
}

const RAMP_MOUTH_RIGHT = {
  xa: sp(RAMP_MOUTH_LEFT.xb), xb: sp(RAMP_MOUTH_LEFT.xa),
  zFront: RAMP_MOUTH_LEFT.zFront, zLine: RAMP_MOUTH_LEFT.zLine, zBack: RAMP_MOUTH_LEFT.zBack, zPeak: RAMP_MOUTH_LEFT.zPeak,
};

export const WALL_SEGMENTS = [
  ...buildUpperArchSegments(),
  // Parete sinistra esterna
  { x1: -4.84, z1: -4.6, x2: -4.84, z2: 6.25, restitution: 0.6, kind: 'wall' },
  // Imbuto inferiore sinistro verso drain
  { x1: -4.84, z1: 6.25, x2: -1.45, z2: 8.55, restitution: 0.5, kind: 'wall' },
  // Parete destra esterna (canale di lancio)
  { x1: 4.92, z1: -4.6, x2: 4.92, z2: 8.35, restitution: 0.55, kind: 'wall' },
  // Fondo canale di lancio
  { x1: 4.12, z1: 8.35, x2: 4.92, z2: 8.35, restitution: 0.3, kind: 'wall' },
  // Divisorio tra area di gioco e canale di lancio
  { x1: 4.12, z1: -4.85, x2: 4.12, z2: 8.35, restitution: 0.6, kind: 'divider' },
  // Imbuto inferiore destro verso drain
  { x1: 4.12, z1: 6.25, x2: 0.72, z2: 8.55, restitution: 0.5, kind: 'wall' },

  // Guide interne Inlane -> Flipper (a sinistra e a destra la corsia esterna porta allo scolo)
  { x1: -4.08, z1: 3.3, x2: -4.08, z2: 5.15, restitution: 0.5, kind: 'rail' },
  { x1: -4.08, z1: 5.15, x2: -1.96, z2: 6.32, restitution: 0.45, kind: 'rail' },
  { x1: 3.35, z1: 3.3, x2: 3.35, z2: 5.15, restitution: 0.5, kind: 'rail' },
  { x1: 3.35, z1: 5.15, x2: 1.23, z2: 6.32, restitution: 0.45, kind: 'rail' },

  // Divisori delle corsie P-A-T in alto
  { x1: -1.85, z1: -6.45, x2: -1.85, z2: -5.25, restitution: 0.6, kind: 'laneWall' },
  { x1: -0.85, z1: -6.55, x2: -0.85, z2: -5.25, restitution: 0.6, kind: 'laneWall' },
  { x1: 0.15, z1: -6.55, x2: 0.15, z2: -5.25, restitution: 0.6, kind: 'laneWall' },
  { x1: 1.15, z1: -6.45, x2: 1.15, z2: -5.25, restitution: 0.6, kind: 'laneWall' },

  // Orbite: guide curve a sinistra e a destra
  ...polyline(ORBIT_RAIL_LEFT, 'rail', 0.65),
  ...polyline(ORBIT_RAIL_LEFT.map(([x, z]) => [sp(x), z]), 'rail', 0.65),
  // Ritorno delle orbite: guida poco inclinata (~18°) che si salda alla testa della corsia del flipper.
  // Una guida ripida sparava la pallina di traverso nello scolo centrale (banco 30/11). Effetto voluto:
  // le corsie esterne sono chiuse, la pallina si perde solo fra i flipper (gioco per la scuola).
  { x1: -4.84, z1: 0.9, x2: -4.08, z2: 3.3, restitution: 0.3, kind: 'rail' },
  { x1: 4.12, z1: 0.9, x2: 3.35, z2: 3.3, restitution: 0.3, kind: 'rail' },

  // Imbocchi delle rampe
  ...mouthWalls(RAMP_MOUTH_LEFT),
  ...mouthWalls(RAMP_MOUTH_RIGHT),

  // Cuccia: pareti a U
  { x1: SCOOP.x - SCOOP.halfW, z1: SCOOP.zFront, x2: SCOOP.x - SCOOP.halfW, z2: SCOOP.zBack, restitution: 0.4, kind: 'scoopWall' },
  // tetto a punta dietro la Cuccia: niente fondo piatto dove la pallina si posa
  { x1: SCOOP.x - SCOOP.halfW, z1: SCOOP.zBack, x2: SCOOP.x, z2: SCOOP.zBack - 0.38, restitution: 0.35, kind: 'scoopWall' },
  { x1: SCOOP.x, z1: SCOOP.zBack - 0.38, x2: SCOOP.x + SCOOP.halfW, z2: SCOOP.zBack, restitution: 0.35, kind: 'scoopWall' },
  { x1: SCOOP.x + SCOOP.halfW, z1: SCOOP.zBack, x2: SCOOP.x + SCOOP.halfW, z2: SCOOP.zFront, restitution: 0.4, kind: 'scoopWall' },
];

// Gate unidirezionale all'uscita della shooter lane
export const ONE_WAY_GATE = {
  x1: 4.12,
  z1: -4.85,
  x2: 4.88,
  z2: -5.45,
};

export const FLIPPERS = [
  {
    id: 'left',
    pivotX: -1.92,
    pivotZ: 6.32,
    length: 1.24,
    radiusBase: 0.15,
    radiusTip: 0.10,
    restAngle: 0.44,
    activeAngle: -0.50,
    side: 1,
  },
  {
    id: 'right',
    pivotX: 1.19,
    pivotZ: 6.32,
    length: 1.24,
    radiusBase: 0.15,
    radiusTip: 0.10,
    restAngle: Math.PI - 0.44,
    activeAngle: Math.PI + 0.50,
    side: -1,
  },
];

// Bumper a triangolo stretto sotto le corsie P-A-T: la pallina rimbalza fra loro a raffica
export const BUMPERS = [
  { id: 'elefantino', label: 'Elefantino', x: TABLE.playCenterX, z: -4.35, r: 0.6, score: 250, impulse: 9.8, color: 0xff3ea5 },
  { id: 'biscotto', label: 'Biscotto', x: TABLE.playCenterX - 1.0, z: -3.1, r: 0.55, score: 150, impulse: 9.2, color: 0xffbe3b },
  { id: 'ciotola', label: 'Ciotola', x: TABLE.playCenterX + 1.0, z: -3.1, r: 0.55, score: 150, impulse: 9.2, color: 0x4fd1c5 },
];

export const SLINGSHOTS = [
  {
    id: 'sling-left',
    vertices: [
      { x: -3.48, z: 3.15 },
      { x: -3.48, z: 4.78 },
      { x: -2.32, z: 5.28 },
    ],
    kicker: { x1: -3.48, z1: 3.15, x2: -2.32, z2: 5.28, nx: 0.88, nz: -0.47, impulse: 9.6, score: 100 },
  },
  {
    id: 'sling-right',
    vertices: [
      { x: 2.75, z: 3.15 },
      { x: 2.75, z: 4.78 },
      { x: 1.59, z: 5.28 },
    ],
    kicker: { x1: 2.75, z1: 3.15, x2: 1.59, z2: 5.28, nx: -0.88, nz: -0.47, impulse: 9.6, score: 100 },
  },
];

export const ROLLOVERS = [
  { id: 'P', x: -1.35, z: -5.85, r: 0.28 },
  { id: 'A', x: -0.35, z: -5.95, r: 0.28 },
  { id: 'T', x: 0.65, z: -5.85, r: 0.28 },
];

// 3 Drop Target «Biscotti» sul fianco sinistro, rivolti verso il flipper destro.
// nx/nz = verso del lato buono: colpiti da dietro fanno da muro ma non cadono.
export const DROP_TARGETS = [
  { id: 0, x1: -3.22, z1: -0.25, x2: -3.12, z2: 0.35, score: 300 },
  { id: 1, x1: -3.09, z1: 0.55, x2: -2.99, z2: 1.15, score: 300 },
  { id: 2, x1: -2.96, z1: 1.35, x2: -2.86, z2: 1.95, score: 300 },
].map(t => {
  const dx = t.x2 - t.x1, dz = t.z2 - t.z1, l = Math.hypot(dx, dz);
  return { ...t, nx: dz / l, nz: -dx / l }; // normale verso destra (e un poco in alto): il lato che guarda il flipper destro
});

// Sensore Spinner nell'orbita destra («Giro in Giardino», conta in salita)
export const ORBIT_SPINNER = {
  x: 3.58,
  z: -3.75,
  r: 0.42,
  score: 350,
};

// Sensori delle orbite: un'orbita è «fatta» quando la pallina scende dall'altra parte
export const ORBIT_SENSORS = [
  { id: 'left', x: -4.35, z: -3.4, r: 0.46, dir: 1, score: 500 },   // scende nell'orbita sinistra
  { id: 'right', x: sp(-4.35), z: -3.4, r: 0.46, dir: 1, score: 500 }, // scende nell'orbita destra
];

// Rampe: percorso 3D (x, y, z) dall'imbocco all'uscita sulla corsia del flipper dello stesso lato.
// La pallina che passa la linea d'imbocco salendo abbastanza veloce la percorre; se si ferma, torna indietro.
const RAMP_PATH_LEFT = [
  [-2.48, 0.0, -1.25],
  [-2.5, 0.3, -2.3],
  [-2.7, 0.8, -3.6],
  [-3.0, 1.15, -4.8],
  [-3.3, 1.35, -5.7],
  [-3.85, 1.42, -6.05],
  [-4.35, 1.38, -5.6],
  [-4.45, 1.25, -4.4],
  [-4.45, 1.05, -2.6],
  [-4.4, 0.9, -0.6],
  [-4.35, 0.75, 1.4],
  [-4.05, 0.35, 2.4],
  [-3.78, 0.0, 2.95],
];

// Catmull-Rom uniforme: il binario fisico e il nastro disegnato usano gli stessi punti fitti
function smoothPath(pts, k = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map(c => +(0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2
        + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)).toFixed(4)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const RAMPS = [
  { id: 'left', label: 'Scala di casa', mouth: RAMP_MOUTH_LEFT, path: smoothPath(RAMP_PATH_LEFT), score: 1000, color: 0xff3ea5 },
  {
    id: 'right', label: 'Scala del giardino', mouth: RAMP_MOUTH_RIGHT,
    path: smoothPath(RAMP_PATH_LEFT.map(([x, y, z]) => [sp(x), y, z])), score: 1000, color: 0x4fd1c5,
  },
];

// Frecce luminose davanti a ogni tiro (inserti nel piano): posizione, direzione della punta, colore
export const SHOT_INSERTS = [
  { id: 'orbitLeft', x: -3.6, z: -0.75, ang: -1.96, color: 0xffbe3b },
  { id: 'rampLeft', x: -2.48, z: -0.4, ang: -1.57, color: 0xff3ea5 },
  { id: 'scoop', x: TABLE.playCenterX, z: 0.05, ang: -Math.PI / 2, color: 0xffe066 },
  { id: 'rampRight', x: sp(-2.48), z: -0.4, ang: Math.PI + 1.57, color: 0x4fd1c5 },
  { id: 'orbitRight', x: sp(-3.6), z: -0.75, ang: Math.PI + 1.96, color: 0xffbe3b },
  { id: 'drops', x: -2.3, z: 1.5, ang: Math.PI, color: 0xffd166 },
];

// Luci di stato (fase B): palline «in cuccia» sotto la scritta CUCCIA, le quattro missioni in arco
// sopra il ritratto, la Zampa Salva fra i flipper. Le accende rules.js (status), le disegna scene3d.js.
export const STATUS_LIGHTS = {
  locks: [{ x: TABLE.playCenterX - 0.3, z: 1.05 }, { x: TABLE.playCenterX + 0.3, z: 1.05 }],
  missions: [
    { id: 'biscotto', label: 'BISCOTTO', x: TABLE.playCenterX - 0.95, z: 1.68, color: 0xffbe3b },
    { id: 'giardino', label: 'GIARDINO', x: TABLE.playCenterX - 0.32, z: 1.55, color: 0x6fd36f },
    { id: 'scale', label: 'SCALE', x: TABLE.playCenterX + 0.32, z: 1.55, color: 0xff3ea5 },
    { id: 'gatto', label: 'GATTO', x: TABLE.playCenterX + 0.95, z: 1.68, color: 0x4fd1c5 },
  ],
  shootAgain: { x: TABLE.playCenterX, z: 5.95 },
};

// Posizione del piedistallo 3D di Patty seduta nell'angolo alto sinistro fuori dall'arco giocabile
export const PATTY_STATUE_SPOT = {
  x: -3.95,
  y: 0.36,
  z: -7.85,
  targetHeight: 2.58,
  yaw: 0.34,
  pitch: 0.0,
};
