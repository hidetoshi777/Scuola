import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { EffectComposer } from '../vendor/EffectComposer.js';
import { RenderPass } from '../vendor/RenderPass.js';
import { UnrealBloomPass } from '../vendor/UnrealBloomPass.js';
import { OutputPass } from '../vendor/OutputPass.js';
import {
  TABLE,
  WALL_SEGMENTS,
  ONE_WAY_GATE,
  FLIPPERS,
  BUMPERS,
  SLINGSHOTS,
  ROLLOVERS,
  DROP_TARGETS,
  ORBIT_SPINNER,
  PATTY_STATUE_SPOT,
  RAMPS,
  SCOOP,
  SHOT_INSERTS,
  STATUS_LIGHTS,
} from './table-layout.js';

const MAX_BALLS_3D = 3;
// luminosità degli inserti per modo (rules.js -> lights): acceso fisso, lento, lampeggio, veloce
function modeLevel(mode, t) {
  if (mode === 'on') return 1.35;
  if (mode === 'slow') return Math.sin(t * 6.3) > 0 ? 1.55 : 0.28;
  if (mode === 'blink') return Math.sin(t * 20) > 0 ? 1.85 : 0.24;
  if (mode === 'fast') return Math.sin(t * 46) > 0 ? 2.25 : 0.36;
  return 0.20;
}

export class PinballScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.pattyLoaded = false;
    this.toysLoaded = false;
    this.cabinetLoaded = false;
    this.playfieldLoaded = false;
    this.pattyAnchor = null;
    this.pattyBaseY = PATTY_STATUE_SPOT.y;
    this.pattyJumpTimer = 0;
    this.pattyJumpStrength = 0;
    this.particles = [];
    this.trailHistory = [];
    this.show = null; // spettacolo di luci in corso: { name, t, dur }
    this.composer = null;
    this.bloomPass = null;
    this.onReadyChange = null;
    this.backdropLoaded = false;

    this.camBasePos = new THREE.Vector3(0.0, 21.8, 17.8);
    this.camBaseTarget = new THREE.Vector3(0.0, 0.25, -0.35);
    this.camParallax = { x: 0, z: 0 };
    this.recoil = { x: 0, y: 0, z: 0 };
    this.recoilVel = { x: 0, y: 0, z: 0 };

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x110906);
    this.scene.fog = new THREE.FogExp2(0x110906, 0.0025);

    this.camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.5, 140);

    this.setupEnvironmentAndLights();
    this.buildBackdropAndFloor();
    this.buildPlayfieldAndRails();
    this.buildDynamicTableParts();
    this.setupPostProcessing();
    this.loadCabinet();
    this.loadPattyStatue();
    this.loadPinballToys();
    this.resize();
  }

  setupEnvironmentAndLights() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    // Carica il panorama equirettangolare Cycles interno di Casa di Silvia per riflessi reali
    const texLoader = new THREE.TextureLoader();
    texLoader.load(
      './assets/casa_silvia_env.webp?v=4',
      envTex => {
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        envTex.colorSpace = THREE.SRGBColorSpace;
        const rt = pmrem.fromEquirectangular(envTex);
        this.scene.environment = rt.texture;
        this.scene.environmentIntensity = 0.68;
        envTex.dispose();
        pmrem.dispose();
      },
      undefined,
      () => {
        const roomEnv = new RoomEnvironment();
        this.scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
        this.scene.environmentIntensity = 0.34;
        roomEnv.dispose();
        pmrem.dispose();
      },
    );

    const hemi = new THREE.HemisphereLight(0xffe5c4, 0x26130a, 0.44);
    this.scene.add(hemi);
    this.hemi = hemi;

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 0.94);
    keyLight.position.set(5.2, 16, 8.2);
    keyLight.castShadow = true;
    keyLight.shadow.bias = -0.002;
    keyLight.shadow.normalBias = 0.04;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -11;
    this.scene.add(keyLight);
    this.keyLight = keyLight;

    const rimLight = new THREE.DirectionalLight(0xff7ac4, 0.34);
    rimLight.position.set(-12, 13, 2);
    this.scene.add(rimLight);

    // Luce frontale calda per far leggere la venatura del noce su fronte cassone, doghe della testata e gambe in ottone
    const frontFill = new THREE.DirectionalLight(0xffdfb8, 0.78);
    frontFill.position.set(2.0, 9.0, 18.0);
    this.scene.add(frontFill);

    // Luce dedicata morbida e frontale mirata a testa/petto di Patty (senza hotspot sul piedistallo)
    this.pattySpot = new THREE.SpotLight(0xfff4df, 2.6, 16, 0.50, 0.72, 0);
    this.pattySpot.position.set(-2.4, 5.8, -3.4);
    this.pattySpot.target.position.set(PATTY_STATUE_SPOT.x, PATTY_STATUE_SPOT.y + 1.45, PATTY_STATUE_SPOT.z);
    this.scene.add(this.pattySpot);
    this.scene.add(this.pattySpot.target);

    this.pattyFill = new THREE.PointLight(0xffebd4, 2.8, 6.5, 0);
    this.pattyFill.position.set(PATTY_STATUE_SPOT.x + 1.15, PATTY_STATUE_SPOT.y + 2.05, PATTY_STATUE_SPOT.z + 2.4);
    this.scene.add(this.pattyFill);

    // Leggero bagliore ambrato sullo speaker destro della testata
    const speakerLight = new THREE.PointLight(0xffa838, 1.15, 3.6, 1.4);
    speakerLight.position.set(3.55, 1.34, -8.85);
    this.scene.add(speakerLight);

    this.feverLight = new THREE.PointLight(0xff3ea5, 0, 18);
    this.feverLight.position.set(-0.35, 3.8, -1.5);
    this.scene.add(this.feverLight);
  }

  setupPostProcessing() {
    try {
      const w = this.canvas.clientWidth || window.innerWidth || 720;
      const h = this.canvas.clientHeight || window.innerHeight || 1280;
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.32, 0.35, 1.26);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }
  }

  makeRadialShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(6, 3, 2, 0.72)');
    g.addColorStop(0.5, 'rgba(6, 3, 2, 0.34)');
    g.addColorStop(1, 'rgba(6, 3, 2, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  makeGlassSheenTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#080605';
    ctx.fillRect(0, 0, 256, 256);
    // Riflesso diagonale morbido sul vetro (evita l'angolo alto sinistro dov'è seduta Patty)
    const g = ctx.createLinearGradient(60, 10, 230, 240);
    g.addColorStop(0, 'rgba(255, 232, 196, 0.0)');
    g.addColorStop(0.42, 'rgba(255, 232, 196, 0.0)');
    g.addColorStop(0.54, 'rgba(255, 224, 180, 0.14)');
    g.addColorStop(0.64, 'rgba(255, 236, 210, 0.04)');
    g.addColorStop(1, 'rgba(255, 232, 196, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  buildBackdropAndFloor() {
    const texLoader = new THREE.TextureLoader();
    const backdropTex = texLoader.load(
      './assets/casa_silvia_backdrop.webp?v=4',
      () => {
        this.backdropLoaded = true;
        this.onReadyChange?.();
      },
      undefined,
      () => {
        this.backdropLoaded = true;
        this.onReadyChange?.();
      },
    );
    backdropTex.colorSpace = THREE.SRGBColorSpace;
    this.backdropAspect = 16 / 9;

    const backdropMat = new THREE.MeshBasicMaterial({
      map: backdropTex,
      color: 0xffffff,
      fog: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMat);
    this.backdropMesh.renderOrder = -10;
    this.scene.add(this.backdropMesh);

    // Ombra morbida di contatto sotto le gambe del mobile sul parquet di Casa Silvia
    const radTex = this.makeRadialShadowTexture();
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 25),
      new THREE.MeshBasicMaterial({
        map: radTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -6.86, 0.0);
    this.scene.add(floorShadow);

    for (const lx of [-5.22, 5.22]) {
      const footShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 2.4),
        new THREE.MeshBasicMaterial({
          map: radTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        }),
      );
      footShadow.rotation.x = -Math.PI / 2;
      footShadow.position.set(lx, -6.85, 9.32);
      this.scene.add(footShadow);
    }
  }

  buildPlayfieldAndRails() {
    let pendingPf = 2;
    const onPfPart = () => {
      pendingPf -= 1;
      if (pendingPf <= 0) {
        this.playfieldLoaded = true;
        this.onReadyChange?.();
      }
    };
    const texLoader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    const albedoTex = texLoader.load('./assets/playfield_dark_albedo.webp?v=4', onPfPart, undefined, onPfPart);
    albedoTex.colorSpace = THREE.SRGBColorSpace;
    albedoTex.anisotropy = maxAniso;

    // Normal map e roughness map vanno lasciate in spazio lineare (niente SRGBColorSpace)
    const normalTex = texLoader.load('./assets/playfield_normal.webp?v=4', onPfPart, undefined, onPfPart);
    normalTex.anisotropy = maxAniso;

    const roughTex = texLoader.load('./assets/playfield_roughness.webp?v=4');
    roughTex.anisotropy = maxAniso;

    const emissiveTex = texLoader.load('./assets/playfield_emissive.webp?v=4');
    emissiveTex.colorSpace = THREE.SRGBColorSpace;
    emissiveTex.anisotropy = maxAniso;

    const pfMat = new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.50, 0.50),
      roughnessMap: roughTex,
      roughness: 1.0,
      metalness: 0.04,
      // luce neutra: i colori (rosa, turchese, oro) stanno già nella mappa generata da _blender/genera_piano.py
      emissive: new THREE.Color(0xffffff),
      emissiveMap: emissiveTex,
      emissiveIntensity: 0.90,
      clearcoat: 0.94,
      clearcoatRoughness: 0.07,
      clearcoatNormalMap: normalTex,
      clearcoatNormalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 0.56,
    });
    this.pfMat = pfMat;
    const pfMesh = new THREE.Mesh(new THREE.PlaneGeometry(TABLE.width, TABLE.height), pfMat);
    pfMesh.rotation.x = -Math.PI / 2;
    pfMesh.receiveShadow = true;
    this.scene.add(pfMesh);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xebb95e, roughness: 0.22, metalness: 0.90 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe6f1f8, roughness: 0.12, metalness: 0.95 });

    for (const seg of WALL_SEGMENTS) {
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.01) continue;
      const h = seg.kind === 'arch' || seg.kind === 'wall' ? 0.44 : seg.kind === 'scoopWall' ? 0.36 : 0.28;
      const thick = seg.kind === 'laneWall' ? 0.075 : 0.105;
      const mat = seg.kind === 'rail' || seg.kind === 'rampWall' ? railMat : brassMat;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, thick), mat);
      mesh.position.set((seg.x1 + seg.x2) / 2, h / 2, (seg.z1 + seg.z2) / 2);
      mesh.rotation.y = -Math.atan2(dz, dx);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    }

    // Wireform cromati
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.52, 0.42, -5.2),
      new THREE.Vector3(3.45, 0.56, -7.25),
      new THREE.Vector3(0.40, 0.58, -8.35),
      new THREE.Vector3(-2.30, 0.52, -7.60),
    ]);
    const wireMesh = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 36, 0.052, 10, false), railMat);
    wireMesh.castShadow = true;
    this.scene.add(wireMesh);

    const orbitWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.45, 0.44, -6.30),
      new THREE.Vector3(3.15, 0.48, -4.95),
      new THREE.Vector3(3.18, 0.44, -2.55),
    ]);
    const orbitWireMesh = new THREE.Mesh(new THREE.TubeGeometry(orbitWireCurve, 22, 0.048, 10, false), railMat);
    this.scene.add(orbitWireMesh);
    const mirrorX = x => 2 * TABLE.playCenterX - x;
    const orbitWireLeft = new THREE.CatmullRomCurve3(orbitWireCurve.points.map(p => new THREE.Vector3(mirrorX(p.x), p.y, p.z)));
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(orbitWireLeft, 22, 0.048, 10, false), railMat));

    this.buildRamps(railMat);
    this.buildScoop();

    // Neon interni arco & fianchi
    this.archNeonMat = new THREE.MeshStandardMaterial({
      color: 0xffbe3b,
      emissive: 0xff9b1a,
      emissiveIntensity: 1.95,
      roughness: 0.2,
    });
    const archNeonPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      archNeonPts.push(new THREE.Vector3(0.04 + Math.cos(a) * 4.72, 0.08, -4.6 + Math.sin(a) * 3.92));
    }
    this.scene.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archNeonPts), 40, 0.042, 8, false),
      this.archNeonMat,
    ));

    this.sideNeonMat = new THREE.MeshStandardMaterial({
      color: 0xff3ea5,
      emissive: 0xff3ea5,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    });
    for (const sx of [-4.72, 4.02]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 9.6), this.sideNeonMat);
      strip.position.set(sx, 0.14, 0.4);
      this.scene.add(strip);
    }

    // Inserti luminosi a freccia davanti a ogni tiro: si accendono a giro in attesa e lampeggiano sul tiro fatto
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.34);
    arrowShape.lineTo(0.24, 0.02);
    arrowShape.lineTo(0.1, 0.02);
    arrowShape.lineTo(0.1, -0.3);
    arrowShape.lineTo(-0.1, -0.3);
    arrowShape.lineTo(-0.1, 0.02);
    arrowShape.lineTo(-0.24, 0.02);
    arrowShape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(arrowShape);
    arrowGeo.rotateX(-Math.PI / 2);
    this.shotInserts = SHOT_INSERTS.map(ins => {
      const mat = new THREE.MeshStandardMaterial({
        color: ins.color,
        emissive: ins.color,
        emissiveIntensity: 0.3,
        roughness: 0.18,
        transparent: true,
        opacity: 0.92,
      });
      const m = new THREE.Mesh(arrowGeo, mat);
      m.position.set(ins.x, 0.014, ins.z);
      // la forma punta verso -Z: si gira verso la direzione del tiro
      m.rotation.y = -ins.ang - Math.PI / 2;
      this.scene.add(m);
      return { id: ins.id, mat };
    });

    // Luci di stato: palline in cuccia (zampe), missioni (dischi colorati), Zampa Salva
    const disco = (x, z, r, color) => {
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, roughness: 0.2, transparent: true, opacity: 0.95 });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.02, 24), mat);
      m.position.set(x, 0.012, z);
      this.scene.add(m);
      return mat;
    };
    this.lockLights = STATUS_LIGHTS.locks.map(l => disco(l.x, l.z, 0.13, 0xffe066));
    this.missionLights = STATUS_LIGHTS.missions.map(l => disco(l.x, l.z, 0.17, l.color));
    this.shootAgainLight = disco(STATUS_LIGHTS.shootAgain.x, STATUS_LIGHTS.shootAgain.z - 0.04, 0.2, 0xffd27a);

    // Gate unidirezionale
    const gdx = ONE_WAY_GATE.x2 - ONE_WAY_GATE.x1;
    const gdz = ONE_WAY_GATE.z2 - ONE_WAY_GATE.z1;
    const gateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.hypot(gdx, gdz), 0.14, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.2, metalness: 0.9, transparent: true, opacity: 0.72 }),
    );
    gateMesh.position.set((ONE_WAY_GATE.x1 + ONE_WAY_GATE.x2) / 2, 0.34, (ONE_WAY_GATE.z1 + ONE_WAY_GATE.z2) / 2);
    gateMesh.rotation.y = -Math.atan2(gdz, gdx);
    this.scene.add(gateMesh);

    // Bordo LED discreto attorno al balconcino di Patty (sotto la soglia di bloom per zero aloni bianchi)
    this.pattyRingLed = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.028, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff9a2e, emissiveIntensity: 0.42, roughness: 0.52 }),
    );
    this.pattyRingLed.rotation.x = Math.PI / 2;
    this.pattyRingLed.position.set(PATTY_STATUE_SPOT.x, 0.35, PATTY_STATUE_SPOT.z);
    this.scene.add(this.pattyRingLed);

    // Lastra di vetro protettivo inclinato con leggero riflesso obliquo del salotto
    const glassSheen = this.makeGlassSheenTexture();
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8ef,
      map: glassSheen,
      transparent: true,
      opacity: 0.065,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 0.85,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(new THREE.PlaneGeometry(TABLE.width - 0.14, TABLE.height - 0.18), glassMat);
    glassMesh.rotation.x = -Math.PI / 2 + 0.022;
    glassMesh.position.set(0, 1.92, 0.05); // sopra le rampe (fino a 1,42 + pallina)
    glassMesh.renderOrder = 3;
    this.scene.add(glassMesh);
  }

  buildRamps(railMat) {
    // Rampa = nastro di plastica colorata trasparente con due sponde, bordi cromati e pilastrini.
    // Il binario fisico è RAMPS[i].path (y = piano di rotolamento): la grafica lo segue esattamente.
    this.rampMats = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (const rp of RAMPS) {
      const pts = rp.path.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const curve = new THREE.CatmullRomCurve3(pts); // i punti sono già fitti (smoothPath nel layout)
      const N = 140, halfW = 0.3, lip = 0.2;
      const pos = [], idx = [];
      const edgeL = [], edgeR = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const p = curve.getPointAt(u);
        const t = curve.getTangentAt(u);
        const side = new THREE.Vector3().crossVectors(t, up).normalize();
        const a = p.clone().addScaledVector(side, -halfW);
        const b = p.clone().addScaledVector(side, halfW);
        // 4 vertici per sezione: sponda sinistra alta, fondo sinistro, fondo destro, sponda destra alta
        pos.push(a.x, a.y + lip, a.z, a.x, a.y, a.z, b.x, b.y, b.z, b.x, b.y + lip, b.z);
        edgeL.push(new THREE.Vector3(a.x, a.y + lip, a.z));
        edgeR.push(new THREE.Vector3(b.x, b.y + lip, b.z));
        if (i < N) {
          const k = i * 4;
          for (const [c0, c1] of [[0, 1], [1, 2], [2, 3]]) {
            idx.push(k + c0, k + c1, k + 4 + c1, k + c0, k + 4 + c1, k + 4 + c0);
          }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: rp.color,
        emissiveIntensity: 0.04,
        roughness: 0.12,
        metalness: 0.0,
        transmission: 0.0,
        transparent: true,
        opacity: 0.13,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
        envMapIntensity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ribbon = new THREE.Mesh(geo, mat);
      ribbon.renderOrder = 2;
      this.scene.add(ribbon);
      for (const edge of [edgeL, edgeR]) {
        const c = new THREE.CatmullRomCurve3(edge);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(c, N, 0.03, 8, false), railMat);
        tube.castShadow = true;
        this.scene.add(tube);
      }
      // pilastrini collegati dal piano fino al bordo superiore cromato (q.y + lip)
      for (let u = 0.12; u < 0.95; u += 0.11) {
        const p = curve.getPointAt(u);
        if (p.y < 0.35) continue;
        const t = curve.getTangentAt(u);
        const side = new THREE.Vector3().crossVectors(t, up).normalize();
        const postH = p.y + lip;
        for (const s of [-1, 1]) {
          const q = p.clone().addScaledVector(side, s * (halfW + 0.02));
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, postH, 8), railMat);
          post.position.set(q.x, postH / 2, q.z);
          post.castShadow = true;
          this.scene.add(post);
        }
      }
      this.rampMats.push(mat);
    }
  }

  buildScoop() {
    // Casetta della Cuccia sopra le pareti a U, porta verso i flipper (sostituita dal modello Blender se c'è)
    const g = new THREE.Group();
    g.position.set(SCOOP.x, 0, (SCOOP.zBack + SCOOP.zFront) / 2 - 0.12);
    const w = SCOOP.halfW * 2 + 0.16, d = SCOOP.zFront - SCOOP.zBack + 0.2;
    const wood = new THREE.MeshStandardMaterial({ color: 0xc9874a, roughness: 0.62 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xb8432d, roughness: 0.45 });
    const hole = new THREE.MeshStandardMaterial({ color: 0x120804, roughness: 1 });
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), wood);
    walls.position.y = 0.275;
    const door = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24, 0, Math.PI), hole);
    door.position.set(0, 0.0, d / 2 + 0.002);
    const doorLow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.26), hole);
    doorLow.position.set(0, 0.13, d / 2 + 0.002);
    door.position.y = 0.26;
    const roof = new THREE.Group();
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w / 2 + 0.16, 0.05, d + 0.16), roofMat);
      r.position.set(s * w / 4, 0.68, 0);
      r.rotation.z = -s * 0.55;
      r.castShadow = true;
      roof.add(r);
    }
    g.add(walls, door, doorLow, roof);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.scene.add(g);
    this.scoopGroup = g;
    // modello Blender (_blender/cuccia.py): se c'è prende il posto della casetta disegnata qui
    new GLTFLoader().load('./assets/pinball_cuccia.glb', gltf => {
      const toy = gltf.scene;
      toy.scale.setScalar(0.8); // largo come le pareti fisiche della buca (1,0 + spessori)
      toy.position.z = 0.06;
      toy.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.clear();
      g.add(toy);
    }, undefined, () => {});
    this.scoopLight = new THREE.PointLight(0xffd27a, 0.0, 3.2);
    this.scoopLight.position.set(SCOOP.x, 0.5, SCOOP.zFront + 0.2);
    this.scene.add(this.scoopLight);
  }

  buildDynamicTableParts() {
    // Pallina cromata lucente + ombra morbida a contatto + luce + scia
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.05,
      envMapIntensity: 2.6,
    });
    this.ballMesh = new THREE.Mesh(new THREE.SphereGeometry(TABLE.ballRadius, 28, 20), ballMat);
    this.ballMesh.castShadow = true;
    this.ballMesh.position.set(TABLE.shooterLaneCenterX, TABLE.ballRadius, TABLE.plungerRestZ - TABLE.ballRadius);
    this.scene.add(this.ballMesh);

    this.ballShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(TABLE.ballRadius * 2.9, TABLE.ballRadius * 2.9),
      new THREE.MeshBasicMaterial({ map: this.makeRadialShadowTexture(), transparent: true, depthWrite: false }),
    );
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.ballShadow.position.set(this.ballMesh.position.x, 0.012, this.ballMesh.position.z + 0.04);
    this.scene.add(this.ballShadow);

    this.ballLight = new THREE.PointLight(0x88f7ff, 1.25, 3.8, 1.4);
    this.ballLight.position.set(this.ballMesh.position.x, 0.55, this.ballMesh.position.z);
    this.scene.add(this.ballLight);

    // multiball: altre due palline uguali (ombra e luce comprese)
    this.extraBalls = [];
    for (let i = 1; i < MAX_BALLS_3D; i++) {
      const m = this.ballMesh.clone();
      const sh = this.ballShadow.clone();
      const li = new THREE.PointLight(0x88f7ff, 0.9, 3.2, 1.4);
      m.visible = sh.visible = false;
      li.intensity = 0;
      this.scene.add(m, sh, li);
      this.extraBalls.push({ mesh: m, shadow: sh, light: li });
    }

    this.trailMeshes = [];
    const trailGeo = new THREE.SphereGeometry(TABLE.ballRadius * 0.72, 10, 8);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        trailGeo,
        new THREE.MeshBasicMaterial({ color: 0x7ce8ff, transparent: true, opacity: 0, depthWrite: false }),
      );
      m.visible = false;
      this.scene.add(m);
      this.trailMeshes.push(m);
    }

    // Molla Plunger
    this.plungerGroup = new THREE.Group();
    this.plungerGroup.position.set(TABLE.shooterLaneCenterX, 0.2, TABLE.plungerRestZ);
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.9, 14),
      new THREE.MeshStandardMaterial({ color: 0xd9e1e8, metalness: 0.9, roughness: 0.2 }),
    );
    rod.rotation.x = Math.PI / 2;
    rod.position.z = 0.45;
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0xff3ea5, emissive: 0xff3ea5, emissiveIntensity: 1.2, roughness: 0.3 }),
    );
    tip.rotation.x = Math.PI / 2;
    this.plungerGroup.add(rod, tip);
    this.scene.add(this.plungerGroup);

    // Flipper
    this.flipperGroups = FLIPPERS.map(f => {
      const group = new THREE.Group();
      group.position.set(f.pivotX, 0.04, f.pivotZ);
      const fallback = new THREE.Mesh(
        new THREE.BoxGeometry(f.length, 0.22, f.radiusBase * 1.4),
        new THREE.MeshStandardMaterial({ color: 0xfff5de, roughness: 0.28 }),
      );
      fallback.position.set(f.length / 2, 0.12, 0);
      group.add(fallback);
      group.rotation.y = -f.restAngle;
      this.scene.add(group);
      return group;
    });

    // 3 Pop Bumper (anello neon sottile raso-piano e luce calibrata per far risaltare i modelli 3D HD)
    this.bumperGroups = BUMPERS.map(b => {
      const g = new THREE.Group();
      g.position.set(b.x, 0, b.z);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(b.r * 0.78, b.r * 0.88, 0.04, 32),
        new THREE.MeshStandardMaterial({ color: 0x1c100a, roughness: 0.45 }),
      );
      base.position.y = 0.02;

      const ringMat = new THREE.MeshStandardMaterial({
        color: b.color,
        emissive: b.color,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(b.r * 1.03, 0.036, 12, 42), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.038;

      const toyMount = new THREE.Group();
      toyMount.position.y = 0.04;
      const fallbackCap = new THREE.Mesh(
        new THREE.CylinderGeometry(b.r * 0.85, b.r * 0.72, 0.24, 22),
        new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.25 }),
      );
      fallbackCap.position.y = 0.14;
      toyMount.add(fallbackCap);

      const light = new THREE.PointLight(b.color, 0.55, 3.0);
      light.position.y = 0.28;
      g.add(base, ring, toyMount, light);

      this.scene.add(g);
      return { group: g, toyMount, ringMat, light };
    });

    // 2 Slingshot
    this.slingMeshes = SLINGSHOTS.map(sl => {
      const v = sl.vertices;
      const cx = (v[0].x + v[1].x + v[2].x) / 3;
      const cz = (v[0].z + v[1].z + v[2].z) / 3;

      const shape = new THREE.Shape();
      shape.moveTo(v[0].x, -v[0].z);
      shape.lineTo(v[1].x, -v[1].z);
      shape.lineTo(v[2].x, -v[2].z);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.20, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xff7b3a,
        emissive: 0xff3b94,
        emissiveIntensity: 0.42,
        roughness: 0.30,
        transparent: true,
        opacity: 0.84,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.02;
      this.scene.add(mesh);

      const light = new THREE.PointLight(0xff5ea8, 0.45, 2.8);
      light.position.set(cx, 0.14, cz);
      this.scene.add(light);

      return { mesh, mat, light };
    });

    // 3 Rollover LED P-A-T
    this.rolloverLeds = ROLLOVERS.map(ro => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x5c3e24,
        emissive: 0xffbe3b,
        emissiveIntensity: 0.45,
      });
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(ro.r * 0.72, ro.r * 0.72, 0.03, 20), mat);
      disc.position.set(ro.x, 0.015, ro.z);
      this.scene.add(disc);
      return mat;
    });

    // 3 Drop Target ("Biscotti Cucina")
    this.dropGroups = DROP_TARGETS.map(t => {
      const dx = t.x2 - t.x1;
      const dz = t.z2 - t.z1;
      const len = Math.hypot(dx, dz);
      const g = new THREE.Group();
      g.position.set((t.x1 + t.x2) / 2, 0, (t.z1 + t.z2) / 2);
      g.rotation.y = -Math.atan2(dz, dx);

      const fallback = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.40, 0.13),
        new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff8c1a, emissiveIntensity: 0.95, roughness: 0.28 }),
      );
      fallback.position.y = 0.20;
      g.add(fallback);
      this.scene.add(g);
      return g;
    });

    // Spinner meccanico in ottone/cromo nell'orbita destra
    this.spinnerPivot = new THREE.Group();
    this.spinnerPivot.position.set(ORBIT_SPINNER.x, 0.42, ORBIT_SPINNER.z);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.30, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffe0a6, emissive: 0xffb84d, emissiveIntensity: 0.18, metalness: 0.85, roughness: 0.20 }),
    );
    this.spinnerPivot.add(blade);
    this.scene.add(this.spinnerPivot);

    // Particelle
    const sparkGeo = new THREE.SphereGeometry(0.055, 6, 6);
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.8) }));
      m.visible = false;
      this.scene.add(m);
      this.particles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0 });
    }
  }

  loadCabinet() {
    const loader = new GLTFLoader();
    loader.load(
      './assets/pinball_cabinet.glb?v=4',
      gltf => {
        gltf.scene.traverse(obj => {
          if (obj.isMesh) {
            obj.receiveShadow = true;
            if (obj.name === 'Backbox_Marquee_Face' && obj.material) {
              obj.material.emissiveIntensity = 1.35;
            }
          }
        });
        this.scene.add(gltf.scene);
        this.cabinetLoaded = true;
        this.onReadyChange?.();
      },
      undefined,
      () => {
        this.cabinetLoaded = true;
        this.onReadyChange?.();
      },
    );
  }

  loadPattyStatue() {
    const loader = new GLTFLoader();
    const mountModel = gltf => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);

      const scale = PATTY_STATUE_SPOT.targetHeight / Math.max(size.y, 0.001);
      model.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = new THREE.Vector3();
      scaledBox.getCenter(scaledCenter);

      model.position.x -= scaledCenter.x;
      model.position.z -= scaledCenter.z;
      model.position.y -= scaledBox.min.y;

      model.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = false;
          if (obj.material) {
            const toLambert = m => {
              const lift = new THREE.Color().setRGB(1.9, 1.52, 1.22);
              return new THREE.MeshLambertMaterial({
                map: m.map || null,
                color: lift,
                emissive: new THREE.Color(0xffd6ad),
                emissiveMap: m.map || null,
                emissiveIntensity: 0.72,
              });
            };
            obj.material = Array.isArray(obj.material)
              ? obj.material.map(toLambert)
              : toLambert(obj.material);
          }
        }
      });

      const anchor = new THREE.Group();
      anchor.position.set(PATTY_STATUE_SPOT.x, this.pattyBaseY, PATTY_STATUE_SPOT.z);
      anchor.rotation.order = 'YXZ';
      anchor.rotation.y = PATTY_STATUE_SPOT.yaw;
      anchor.rotation.x = PATTY_STATUE_SPOT.pitch ?? 0;
      anchor.add(model);

      this.scene.add(anchor);
      this.pattyAnchor = anchor;
      this.pattyLoaded = true;
      this.onReadyChange?.();
    };

    loader.load(
      './assets/Patty_Seated_3D.glb',
      mountModel,
      undefined,
      () => {
        loader.load('./assets/Patty_HF_3D.glb', mountModel, undefined, () => {
          this.pattyLoaded = true;
          this.onReadyChange?.();
        });
      },
    );
  }

  loadPinballToys() {
    const loader = new GLTFLoader();
    loader.load(
      './assets/pinball_toys.glb?v=4',
      gltf => {
        const byName = new Map();
        gltf.scene.traverse(obj => {
          if (obj.name) byName.set(obj.name, obj);
        });

        const enableShadows = root => {
          root.traverse(c => {
            if (c.isMesh) {
              c.castShadow = true;
              c.receiveShadow = true;
            }
          });
        };

        const bumperNames = ['Toy_Elefantino', 'Toy_Biscotto', 'Toy_Ciotola'];
        for (let i = 0; i < 3; i++) {
          const src = byName.get(bumperNames[i]);
          if (src) {
            const clone = src.clone();
            clone.position.set(0, 0, 0);
            // giocattoli modellati per r 0,55 / 0,49: scalano col raggio del layout
            clone.scale.setScalar(i === 0 ? 1.08 * (BUMPERS[0].r / 0.55) : 1.02 * (BUMPERS[i].r / 0.49));
            enableShadows(clone);
            this.bumperGroups[i].toyMount.clear();
            this.bumperGroups[i].toyMount.add(clone);
          }
        }

        const flipSrc = byName.get('Toy_Flipper');
        if (flipSrc) {
          for (const g of this.flipperGroups) {
            const clone = flipSrc.clone();
            clone.position.set(0, 0, 0);
            enableShadows(clone);
            g.clear();
            g.add(clone);
          }
        }

        const dropSrc = byName.get('Toy_DropBiscuit');
        if (dropSrc) {
          for (const g of this.dropGroups) {
            const clone = dropSrc.clone();
            clone.position.set(0, 0, 0);
            clone.scale.setScalar(1.1);
            enableShadows(clone);
            g.clear();
            g.add(clone);
          }
        }

        const slingNames = ['Toy_SlingshotCap_L', 'Toy_SlingshotCap_R'];
        for (let i = 0; i < slingNames.length; i++) {
          const src = byName.get(slingNames[i]);
          if (src) {
            const clone = src.clone();
            clone.position.set(0, 0, 0);
            enableShadows(clone);
            this.scene.add(clone);
            if (this.slingMeshes[i]) {
              // Riduce il triangolo emissivo a un cuscinetto raso-piano sotto le colonnine e la calotta acrilica
              this.slingMeshes[i].mesh.scale.y = 0.22;
              this.slingMeshes[i].mat.opacity = 0.60;
            }
          }
        }

        this.toysLoaded = true;
        this.onReadyChange?.();
      },
      undefined,
      () => {
        this.toysLoaded = true;
        this.onReadyChange?.();
      },
    );
  }

  // Spettacoli di luce: 'jackpot' (onda), 'multiball' (tutto veloce), 'mission' (onda lenta), 'drain' (buio e risalita)
  lightShow(name) {
    const dur = { jackpot: 1.6, multiball: 2.6, mission: 1.4, drain: 1.3, wizard: 3.0 }[name] || 1.2;
    this.show = { name, t: 0, dur };
  }

  showLevel(sh, i, n, t, base) {
    if (sh.name === 'drain') return 0.05;
    if (sh.name === 'multiball' || sh.name === 'wizard') return Math.sin(t * 40 + i) > 0 ? 3.4 : 0.4;
    const vel = sh.name === 'jackpot' ? 10 : 5;
    const fase = (sh.t * vel) % (n + 2);
    return Math.abs(fase - i) < 0.9 ? 3.6 : Math.max(0.2, base * 0.4);
  }

  triggerPattyJump(strength = 1) {
    this.pattyJumpTimer = 0.55;
    this.pattyJumpStrength = Math.max(this.pattyJumpStrength, strength);
  }

  triggerRecoil(ix = 0, iy = 0, iz = 0) {
    this.recoilVel.x = Math.max(-6, Math.min(6, this.recoilVel.x + ix));
    this.recoilVel.y = Math.max(-6, Math.min(6, this.recoilVel.y + iy));
    this.recoilVel.z = Math.max(-6, Math.min(6, this.recoilVel.z + iz));
  }

  spawnSparks(x, z, colorHex = 0xffbe3b, count = 10) {
    const hdrColor = new THREE.Color(colorHex).multiplyScalar(2.4);
    let spawned = 0;
    for (const p of this.particles) {
      if (p.life > 0) continue;
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 4.5;
      p.mesh.position.set(x, 0.25, z);
      p.mesh.material.color.copy(hdrColor);
      p.mesh.visible = true;
      p.vx = Math.cos(a) * spd;
      p.vy = 2.0 + Math.random() * 3.5;
      p.vz = Math.sin(a) * spd;
      p.life = 0.45 + Math.random() * 0.25;
      spawned++;
      if (spawned >= count) break;
    }
  }

  projectToScreen(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
    };
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    if (this.composer) {
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.composer.setSize(w, h);
    }
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;

    if (aspect >= 1.05) {
      // Desktop widescreen: inquadra tutto il mobile (dalla testata ai piedini delle gambe) col salotto ai lati
      this.camBasePos.set(0.0, 21.6, 20.8);
      this.camBaseTarget.set(0.0, -0.75, 0.25);
      this.camera.fov = aspect < 1.35 ? 50 : 46;
    } else {
      // Portrait / smartphone: abbassa leggermente la testata sotto HUD/callout e lascia margine ai lati
      this.camBasePos.set(-0.06, 22.4, 17.6);
      this.camBaseTarget.set(-0.05, -0.45, -0.65);
      const zoomFactor = aspect < 0.64 ? 0.64 / Math.max(0.42, aspect) : 1.0;
      this.camera.fov = Math.min(62, 46 * zoomFactor);
    }
    this.camera.updateProjectionMatrix();

    if (this.backdropMesh) {
      const forward = new THREE.Vector3().subVectors(this.camBaseTarget, this.camBasePos).normalize();
      const dist = 46;
      const vH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
      const vW = vH * aspect;
      const imgAspect = this.backdropAspect || 16 / 9;
      let planeW;
      let planeH;
      if (aspect >= imgAspect) {
        planeW = vW * 1.28;
        planeH = planeW / imgAspect;
      } else {
        planeH = vH * 1.28;
        planeW = planeH * imgAspect;
      }
      this.backdropMesh.scale.set(planeW, planeH, 1);
      this.backdropMesh.position.copy(this.camBasePos).addScaledVector(forward, dist);
      // Object3D.lookAt orienta +Z verso il bersaglio: puntiamo verso la camera così la faccia anteriore è visibile
      const dummy = new THREE.Object3D();
      dummy.position.copy(this.backdropMesh.position);
      dummy.lookAt(this.camBasePos);
      this.backdropMesh.quaternion.copy(dummy.quaternion);
    }
  }

  render(sim, dt, nowSec) {
    const by = sim.ball.y || 0;
    const inScoop = sim.ball.captured > 0;
    this.ballMesh.visible = !inScoop;
    this.ballShadow.visible = !inScoop;
    this.ballMesh.position.set(sim.ball.x, TABLE.ballRadius + by, sim.ball.z);
    this.ballShadow.position.set(sim.ball.x, by + 0.012, sim.ball.z + 0.04);
    this.ballLight.position.set(sim.ball.x, 0.55 + by, sim.ball.z);

    const balls = sim.balls || [sim.ball];
    for (let i = 0; i < this.extraBalls.length; i++) {
      const e = this.extraBalls[i];
      const b = balls[i + 1];
      const vis = Boolean(b) && !(b.captured > 0);
      e.mesh.visible = e.shadow.visible = vis;
      e.light.intensity = vis ? 0.9 : 0;
      if (!vis) continue;
      const y = b.y || 0;
      e.mesh.position.set(b.x, TABLE.ballRadius + y, b.z);
      e.shadow.position.set(b.x, y + 0.012, b.z + 0.04);
      e.light.position.set(b.x, 0.55 + y, b.z);
    }

    const speed = Math.hypot(sim.ball.vx, sim.ball.vz);
    this.trailHistory.unshift({ x: sim.ball.x, y: by, z: sim.ball.z });
    if (this.trailHistory.length > this.trailMeshes.length) this.trailHistory.length = this.trailMeshes.length;
    const trailVis = speed > 6.5 && sim.phase === 'playing' ? Math.min(1, (speed - 6.5) / 10) : 0;
    for (let i = 0; i < this.trailMeshes.length; i++) {
      const tm = this.trailMeshes[i];
      const pt = this.trailHistory[i];
      if (!pt || trailVis <= 0.02 || i === 0) {
        tm.visible = false;
      } else {
        const fade = (1 - i / this.trailMeshes.length) * trailVis;
        tm.visible = true;
        tm.position.set(pt.x, TABLE.ballRadius * 0.9 + (pt.y || 0), pt.z);
        tm.scale.setScalar(Math.max(0.25, 0.95 - i * 0.09));
        tm.material.opacity = fade * 0.52;
      }
    }

    this.plungerGroup.position.z = TABLE.plungerRestZ + sim.plungerPower * 0.72;

    for (let i = 0; i < this.flipperGroups.length; i++) {
      this.flipperGroups[i].rotation.y = -sim.flipperAngles[i];
    }

    for (let i = 0; i < this.bumperGroups.length; i++) {
      const f = sim.bumperFlash[i];
      const bg = this.bumperGroups[i];
      bg.group.scale.setScalar(1 + f * 0.14);
      bg.ringMat.emissiveIntensity = 1.35 + f * 1.45 + (sim.feverTime > 0 ? 0.45 : 0);
      bg.light.intensity = 0.55 + f * 1.75;
    }

    for (let i = 0; i < this.slingMeshes.length; i++) {
      const f = sim.slingFlash[i];
      this.slingMeshes[i].mat.emissiveIntensity = 0.35 + f * 1.10;
      this.slingMeshes[i].light.intensity = 0.45 + f * 1.40;
    }

    // P-A-T: accese le corsie fatte; la corsia del tiro di precisione lampeggia veloce finché la pallina è sulla molla
    const skillTarget = sim.rules && sim.rules.status ? sim.rules.status.skillTarget : null;
    for (let i = 0; i < this.rolloverLeds.length; i++) {
      this.rolloverLeds[i].emissiveIntensity = skillTarget === i ? modeLevel('fast', nowSec) : sim.rolloverLit[i] ? 2.6 : 0.35;
    }

    // inserti: comandati dalle regole (rules.js -> lights); giro d'attesa solo fuori partita; lampo sul tiro fatto
    const rules = sim.rules || { lights: {}, status: {} };
    const L = rules.lights || {};
    const st = rules.status || {};
    const flash = sim.shotFlash || {};
    const attesa = sim.phase !== 'playing';
    const chase = Math.floor(nowSec * (sim.feverTime > 0 ? 9.0 : 3.0)) % this.shotInserts.length;
    const sh = this.show;
    if (sh) { sh.t += dt; if (sh.t >= sh.dur) this.show = null; }
    for (let i = 0; i < this.shotInserts.length; i++) {
      const ins = this.shotInserts[i];
      let lv = attesa ? (i === chase ? 2.2 : 0.25) : modeLevel(L[ins.id], nowSec);
      if (flash[ins.id]) lv = Math.max(lv, Math.sin(nowSec * 28) > 0 ? 3.4 : 1.2);
      if (sh) lv = this.showLevel(sh, i, this.shotInserts.length, nowSec, lv);
      ins.mat.emissiveIntensity = lv;
    }
    for (let i = 0; i < this.lockLights.length; i++) {
      const acceso = (st.locks || 0) > i, prossimo = st.lockLit && (st.locks || 0) === i;
      this.lockLights[i].emissiveIntensity = acceso ? 2.4 : prossimo ? modeLevel('blink', nowSec) : 0.12;
    }
    const fatte = st.missionsDone || [];
    for (let i = 0; i < this.missionLights.length; i++) {
      const corrente = st.mission && STATUS_LIGHTS.missions[i].id && i === fatte.findIndex(f => !f);
      let lv = fatte[i] ? 2.0 : corrente ? modeLevel('blink', nowSec) : st.missionReady && i === fatte.findIndex(f => !f) ? modeLevel('slow', nowSec) : 0.12;
      if (st.wizard) lv = modeLevel('fast', nowSec + i * 0.07);
      if (sh) lv = this.showLevel(sh, i, this.missionLights.length, nowSec, lv);
      this.missionLights[i].emissiveIntensity = lv;
    }
    const save = sim.ballSaveTime || 0;
    this.shootAgainLight.emissiveIntensity = save > 2 ? 1.2 : save > 0 ? modeLevel('fast', nowSec) : 0.12;
    // luci generali: si abbassano quando si perde la pallina (spettacolo «drain»)
    const gi = sh && sh.name === 'drain' ? 0.35 + 0.65 * Math.min(1, sh.t / sh.dur) ** 2 : 1;
    this.hemi.intensity = 0.44 * gi;
    this.keyLight.intensity = 0.94 * gi;
    this.pfMat.emissiveIntensity = 0.85 * gi;
    for (let i = 0; i < this.rampMats.length; i++) {
      const onThis = sim.ball.onRamp && sim.ball.onRamp.idx === i;
      const made = flash[i === 0 ? 'rampLeft' : 'rampRight'] || 0;
      this.rampMats[i].emissiveIntensity = 0.04 + (onThis ? 0.32 : 0) + made * 0.40;
    }
    this.scoopLight.intensity = inScoop ? 2.2 + Math.sin(nowSec * 16) * 0.8 : (flash.scoop ? 1.2 : 0);

    for (let i = 0; i < this.dropGroups.length; i++) {
      const targetY = sim.dropDown[i] ? -0.34 : 0;
      this.dropGroups[i].position.y += (targetY - this.dropGroups[i].position.y) * Math.min(1, dt * 18);
    }

    this.spinnerPivot.rotation.x = sim.spinnerAngle;

    if (sim.feverTime > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 12);
      this.feverLight.intensity = 1.6 + pulse * 1.4;
      this.pattyRingLed.material.emissiveIntensity = 2.2 + pulse * 1.1;
      this.archNeonMat.emissive.setHex(0xff3ea5);
      this.archNeonMat.emissiveIntensity = 2.1 + pulse * 0.9;
      this.sideNeonMat.emissiveIntensity = 2.2 + pulse * 0.9;
    } else {
      this.feverLight.intensity = 0;
      this.pattyRingLed.material.emissiveIntensity = 1.25;
      this.archNeonMat.emissive.setHex(0xff9b1a);
      this.archNeonMat.emissiveIntensity = 1.35;
      this.sideNeonMat.emissiveIntensity = 0.95;
    }

    if (this.pattyAnchor) {
      let jumpOffset = 0;
      if (this.pattyJumpTimer > 0) {
        this.pattyJumpTimer = Math.max(0, this.pattyJumpTimer - dt);
        const phase = 1 - this.pattyJumpTimer / 0.55;
        jumpOffset = Math.sin(phase * Math.PI) * 0.55 * this.pattyJumpStrength;
      } else {
        this.pattyJumpStrength = 0;
      }
      const idleBob = Math.sin(nowSec * 2.6) * 0.025;
      const idleYaw = Math.sin(nowSec * 1.4) * 0.08;
      this.pattyAnchor.position.y = this.pattyBaseY + idleBob + jumpOffset;
      this.pattyAnchor.rotation.y = PATTY_STATUE_SPOT.yaw + idleYaw;
    }

    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 9.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(Math.max(0.1, p.life * 1.6));
    }

    // Telecamera con parallasse morbida verso la pallina + rinculo elastico sui colpi + shake
    const cDt = Math.min(0.033, Math.max(0.001, dt));
    const targetPx = Math.max(-0.42, Math.min(0.42, sim.ball.x * 0.075));
    const targetPz = Math.max(-0.65, Math.min(0.65, sim.ball.z * 0.065));
    const pLerp = 1 - Math.exp(-5.5 * cDt);
    this.camParallax.x += (targetPx - this.camParallax.x) * pLerp;
    this.camParallax.z += (targetPz - this.camParallax.z) * pLerp;

    const springK = 190;
    const springDamp = 18;
    for (const axis of ['x', 'y', 'z']) {
      const acc = -springK * this.recoil[axis] - springDamp * this.recoilVel[axis];
      this.recoilVel[axis] += acc * cDt;
      this.recoil[axis] += this.recoilVel[axis] * cDt;
    }

    const shakeX = (Math.random() - 0.5) * sim.shake * 0.18;
    const shakeY = (Math.random() - 0.5) * sim.shake * 0.14;
    this.camera.position.set(
      this.camBasePos.x + this.camParallax.x + this.recoil.x + shakeX,
      this.camBasePos.y + this.recoil.y + shakeY,
      this.camBasePos.z + this.camParallax.z + this.recoil.z,
    );
    this.camera.lookAt(
      this.camBaseTarget.x + this.camParallax.x * 0.35 + this.recoil.x * 0.25,
      this.camBaseTarget.y,
      this.camBaseTarget.z + this.camParallax.z * 0.45,
    );

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
