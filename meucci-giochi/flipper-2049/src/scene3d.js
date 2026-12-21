import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { RectAreaLightUniformsLib } from '../vendor/RectAreaLightUniformsLib.js';

const MAX_BALLS = 3;
const BUMPER_PALETTE = ['#ff8f32', '#28d8ff', '#ff3fa4', '#ffd166', '#9d5cff', '#3df5b8'];
// Quanto pesa sul piano la luce cotta in Blender (moltiplica la scala fisica del JSON)
const PF_LIGHTMAP_GAIN = 3.0;
// Quanto pesa il riflesso planare sulla lacca del piano (già moltiplicato per Fresnel)
const PF_REFLECTION_STRENGTH = 3.0;

function modeLevel(mode, t) {
  if (mode === 'on') return 1.25;
  if (mode === 'slow') return 0.35 + 0.95 * (0.5 + 0.5 * Math.sin(t * 5.6));
  if (mode === 'blink') return Math.sin(t * 18) > 0 ? 1.65 : 0.16;
  if (mode === 'fast') return Math.sin(t * 42) > 0 ? 2.15 : 0.22;
  return 0.08;
}

export class Scene2049 {
  constructor(canvas, layout) {
    this.canvas = canvas;
    this.layout = layout;
    this.onReadyChange = null;

    this.readyFlags = {
      backdrop: false,
      playfield: false,
      cabinet: false,
      hardware: false,
      toys: false,
      shaders: false,
    };
    this._prewarmStarted = false;
    this._tmpDir = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3();

    let urlParams = null;
    try { urlParams = new URLSearchParams(location.search); } catch { /* ignore */ }
    const isQa = urlParams?.has('qa') ?? false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: isQa,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Tone mapping «Neutral» (Khronos PBR): tiene la saturazione di neon e arte del piano e comprime solo
    // le alte luci. Provati sul tavolo: ACES vira al bronzo, AgX di three.js desatura troppo questo stile.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    // Parametri di prova da URL (solo per regolare le luci): ?tm=agx|neutral|aces&exp=1.1&lm=4
    this.qaLight = {};
    try {
      const q = new URLSearchParams(location.search);
      const tm = q.get('tm');
      if (tm === 'neutral') this.renderer.toneMapping = THREE.NeutralToneMapping;
      else if (tm === 'aces') this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      else if (tm === 'agx') this.renderer.toneMapping = THREE.AgXToneMapping;
      if (q.get('exp')) this.renderer.toneMappingExposure = Number(q.get('exp'));
      if (q.get('lm')) this.qaLight.lmGain = Number(q.get('lm'));
      if (q.get('refl')) this.qaLight.refl = Number(q.get('refl'));
      if (q.get('q') === 'low' || q.get('q') === 'high') this.qaLight.quality = q.get('q');
      if (q.get('cube') === '1') this.qaLight.cube = true;
    } catch { /* ignore */ }
    // Qualità: «high» (riflesso planare + pallina a specchio vero) sui computer, «low» su telefoni e tablet
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    this.quality = this.qaLight.quality || (coarse || Math.min(window.innerWidth, window.innerHeight) < 600 ? 'low' : 'high');
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    RectAreaLightUniformsLib.init();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06080c);
    this.scene.fog = new THREE.FogExp2(0x06080c, 0.045);

    this.cameraMode = 'play';
    this.camBasePos = new THREE.Vector3(0.0, 1.06, 1.06);
    this.camBaseTarget = new THREE.Vector3(0.0, 0.01, 0.01);
    this.camCurPos = this.camBasePos.clone();
    this.camCurTarget = this.camBaseTarget.clone();
    this.camTargetFov = 40;
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 40);
    this.camParallax = { x: 0, z: 0 };
    this.recoil = { x: 0, y: 0, z: 0 };
    this.recoilVel = { x: 0, y: 0, z: 0 };

    this.voltageSag = 0;
    this.lightShow = null;
    this.flashers = [];
    this.rainDrops = [];
    this.hazePlanes = [];
    this.hazePulse = { amber: 0, cyan: 0 };
    this.steamPool = [];
    this.sparkPool = [];
    this.causticsMat = null;
    this.causticsBoost = 0;
    this.holoGroup = null;
    this.holoRingA = null;
    this.holoRingB = null;
    this.holoCtx = null;
    this.holoTex = null;
    this.holoLabel = '6 · 10 · 21';
    this.holoSub = 'BASELINE // SECTOR 7';
    this.holoSig = '';
    this.spinnerBeacons = null;
    this.neonTubeMats = [];
    this.trailHistory = [[], [], []];

    this.ballMeshes = [];
    this.trailMeshes = [];
    this.bumperMeshes = new Map();
    this.bumperPulses = new Map();
    this.bumperStates = new Map();
    this.slingshotStates = new Map();
    this.protocolInserts = new Map();
    this.ventTimer = 0;
    this.ventIdx = 0;
    this.flipperMeshes = new Map();
    this.dropMeshes = new Map();
    this.insertHalos = new Map();
    this.spinnerMesh = null;
    this.plungerMesh = null;
    this.backdropMesh = null;
    this.dmdCtx = null;
    this.dmdTex = null;
    this.dmdLastSig = '';
    this._dmdTextSig = '';
    this._dmdLastUpload = 0;

    this._setupLights();
    this._buildBackdropAndFloor();
    this._buildPlayfieldAndGlass();
    this._buildBallsAndTrails();
    this._buildInsertHalos();
    this._buildInsertLenses();
    this._buildCabinetArt();
    this._buildProtocolRelicInserts();
    this._buildFlasherPool();
    this._buildAtmosphereFX();
    this._buildWallaceCaustics();
    this._buildHologramFX();
    this._buildSpinnerBeacons();
    this._buildDMD();
    this._setupPostProcessing();
    this._loadModels();
    this.resize();
  }

  get isReady() {
    return Object.values(this.readyFlags).every(Boolean);
  }

  getLoadProgress() {
    const keys = Object.keys(this.readyFlags);
    const done = keys.filter(k => this.readyFlags[k]).length;
    const total = keys.length;
    const pct = Math.round((done / total) * 100);
    let step = 'Caricamento sfondo e piano 2K…';
    if (this.readyFlags.shaders) step = 'Tavolo pronto';
    else if (this._prewarmStarted) step = 'Compilazione shader GPU…';
    else if (this.readyFlags.backdrop && this.readyFlags.playfield) step = 'Caricamento cabinato e hardware 3D…';
    return { done, total, pct, step, ready: this.isReady };
  }

  _markReady(key) {
    this.readyFlags[key] = true;
    const assetsReady =
      this.readyFlags.backdrop &&
      this.readyFlags.playfield &&
      this.readyFlags.cabinet &&
      this.readyFlags.hardware &&
      this.readyFlags.toys;
    if (assetsReady && !this._prewarmStarted) {
      this._prewarmStarted = true;
      this.onReadyChange?.();
      setTimeout(() => this._prewarmShaders(), 32);
      return;
    }
    this.onReadyChange?.();
  }

  _prewarmShaders() {
    try {
      this._applyMaxAnisotropy();
      const hiddenMeshes = [];
      this.scene.traverse(o => {
        if (o.isMesh && !o.visible) hiddenMeshes.push(o);
      });
      const prevCull = hiddenMeshes.map(o => o.frustumCulled);
      hiddenMeshes.forEach(o => { o.visible = true; o.frustumCulled = false; });

      this.renderer.compile(this.scene, this.camera);
      if (this.reflCam) this.renderer.compile(this.scene, this.reflCam);

      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.shadowMap.autoUpdate = false;

      // Draw pass with all hidden FX meshes visible behind #loading-screen to trigger ANGLE D3D11 PSO creation
      this._renderPlanarReflection();
      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      hiddenMeshes.forEach((o, i) => {
        o.visible = false;
        o.frustumCulled = prevCull[i];
      });

      // Clean render so the canvas behind #loading-screen has no warm-up FX visible
      this._renderPlanarReflection();
      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    } catch (err) {
      console.warn('Shader prewarm warning:', err);
    }
    this.readyFlags.shaders = true;
    this.onReadyChange?.();
  }

  // Il tavolo è inclinato e visto di sbieco: ogni texture piatta (plastiche, inserti,
  // piano, marquee) va campionata col filtro anisotropico massimo, altrimenti il mipmap
  // segue il lato più compresso e scritte e disegni si sgranano.
  _applyMaxAnisotropy() {
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    const SLOTS = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'clearcoatMap', 'clearcoatNormalMap'];
    const seen = new Set();
    this.scene.traverse(o => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) {
        for (const slot of SLOTS) {
          const tex = m[slot];
          if (!tex || !tex.isTexture || seen.has(tex)) continue;
          seen.add(tex);
          if (tex.anisotropy !== aniso) {
            tex.anisotropy = aniso;
            tex.needsUpdate = true;
          }
        }
      }
    });
  }

  _buildNeonStudioEnv(pmrem) {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x05070d);

    const disposables = [];
    const track = (geo, mat) => {
      disposables.push(geo, mat);
      return [geo, mat];
    };

    // Dark virtual arcade enclosure so chrome & clearcoat never reflect void black
    const roomGeo = new THREE.BoxGeometry(6, 4, 8);
    const roomMat = new THREE.MeshBasicMaterial({ color: 0x070a12, side: THREE.BackSide });
    track(roomGeo, roomMat);
    envScene.add(new THREE.Mesh(roomGeo, roomMat));

    const addStrip = (hex, mult, w, h, pos, lookTarget) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const col = new THREE.Color(hex).multiplyScalar(mult);
      const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
      track(geo, mat);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(lookTarget[0], lookTarget[1], lookTarget[2]);
      envScene.add(m);
    };

    // Left amber & right cyan neon bars
    addStrip(0xff8c32, 1.85, 3.6, 0.32, [-2.2, 1.05, 0.0], [0, 0.4, 0]);
    addStrip(0x28d8ff, 1.85, 3.6, 0.32, [2.2, 1.05, 0.0], [0, 0.4, 0]);
    // Upper marquee warm gold glow
    addStrip(0xffc864, 1.65, 2.2, 0.75, [0.0, 1.35, -3.2], [0, 0.3, 0]);
    // Overhead cool arcade softboxes
    addStrip(0xdceaff, 1.55, 1.6, 0.55, [0.0, 1.92, -0.55], [0, 0, -0.2]);
    addStrip(0xdceaff, 1.15, 2.2, 0.45, [0.0, 1.92, 1.15], [0, 0, 0.4]);
    // Subtle lower magenta accent
    addStrip(0xff3fa4, 1.35, 1.6, 0.35, [0.0, 0.85, 3.2], [0, 0.2, 0]);
    // Distant arcade bokeh strips
    addStrip(0xff8c32, 1.10, 0.45, 1.3, [-1.95, 1.15, -2.9], [0, 0.4, 0]);
    addStrip(0x28d8ff, 1.10, 0.45, 1.3, [1.95, 1.15, -2.9], [0, 0.4, 0]);

    const envRT = pmrem.fromScene(envScene, 0.035);
    for (const d of disposables) d.dispose();
    return envRT;
  }

  _setupLights() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envRT = this._buildNeonStudioEnv(pmrem);
    pmrem.dispose();
    this.studioEnvTex = envRT.texture;
    this.scene.environment = this.studioEnvTex;
    this.scene.environmentIntensity = 0.72;

    // Luce ambiente volutamente bassa: comandano neon, flasher e inserti
    this.hemi = new THREE.HemisphereLight(0x7c94b0, 0x18100c, 0.18);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xffe6cc, 0.46);
    this.keyLight.position.set(0.55, 1.9, 1.15);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.bias = -0.0015;
    this.keyLight.shadow.normalBias = 0.015;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.4;
    this.keyLight.shadow.camera.far = 4.5;
    this.keyLight.shadow.camera.left = -0.5;
    this.keyLight.shadow.camera.right = 0.5;
    this.keyLight.shadow.camera.top = 0.85;
    this.keyLight.shadow.camera.bottom = -0.85;
    this.scene.add(this.keyLight);

    // 4 RectAreaLight reali per riflessi lineari su clearcoat, cromo e pallina
    this.neonAmber = new THREE.RectAreaLight(0xff8c32, 4.4, 0.72, 0.025);
    this.neonAmber.position.set(-0.254, 0.068, 0.06);
    this.neonAmber.lookAt(0.0, 0.0, 0.06);
    this.scene.add(this.neonAmber);

    this.neonCyan = new THREE.RectAreaLight(0x28d8ff, 4.4, 0.72, 0.025);
    this.neonCyan.position.set(0.254, 0.068, 0.06);
    this.neonCyan.lookAt(0.0, 0.0, 0.06);
    this.scene.add(this.neonCyan);

    this.neonTop = new THREE.RectAreaLight(0xffb454, 2.8, 0.54, 0.14);
    this.neonTop.position.set(0.0, 0.40, -0.52);
    this.neonTop.lookAt(0.0, 0.0, -0.08);
    this.scene.add(this.neonTop);

    this.neonMagenta = new THREE.RectAreaLight(0xff3fa4, 3.0, 0.44, 0.09);
    this.neonMagenta.position.set(-0.01, 0.17, 0.42);
    this.neonMagenta.lookAt(-0.01, 0.0, 0.22);
    this.scene.add(this.neonMagenta);

    // Luce calda mirata su coin door & frontale mobile
    this.frontFill = new THREE.SpotLight(0xffd7a8, 1.65, 3.4, 0.65, 0.72, 1.0);
    this.frontFill.position.set(-0.22, 0.25, 1.48);
    this.frontFill.target.position.set(0.0, -0.22, 0.56);
    this.scene.add(this.frontFill);
    this.scene.add(this.frontFill.target);
    // Luci puntuali soffuse a raggio corto dedicate alle due miniature 3D (senza riflesso hotspot sul piano lucido)
    const horseSpot = new THREE.PointLight(0xffb454, 0.22, 0.14, 1.8);
    horseSpot.position.set(-0.156, 0.125, -0.092);
    this.scene.add(horseSpot);
    const uniSpot = new THREE.PointLight(0x38e0ff, 0.24, 0.14, 1.8);
    uniSpot.position.set(0.134, 0.125, -0.102);
    this.scene.add(uniSpot);
  }

  _buildBackdropAndFloor() {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      './assets/backdrop_2049.webp?v=1',
      () => this._markReady('backdrop'),
      undefined,
      () => this._markReady('backdrop'),
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xffffff,
      fog: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // Pioggia ottica a doppio strato sulle vetrate dello sfondo (stick-slip, scie curve, lieve glint cromatico sui neon)
    this.rainUniforms = { uTime: { value: 0 } };
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = this.rainUniforms.uTime;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          float h21( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
          // Singolo strato di gocce che scivolano a scatti (stick-slip) con scia curva e goccioline residue
          vec3 rainLayer( vec2 uv, float t, float cols, float rows, float seed ) {
            vec2 gv = uv * vec2( cols, rows );
            vec2 id = floor( gv );
            float cx = id.x;
            float colRand = h21( vec2( cx + seed, 4.3 + seed ) );
            if ( colRand < 0.36 ) return vec3( 0.0 );
            float sp = ( 0.032 + 0.055 * h21( vec2( cx, 9.1 + seed ) ) ) * ( 0.85 + 0.3 * colRand );
            float ph = h21( vec2( cx, 2.7 + seed ) );
            // Moto stick-slip: alterna piccole pause e brevi scatti verso il basso
            float rawT = t * sp + ph;
            float stick = floor( rawT * 6.0 ) + smoothstep( 0.18, 0.92, fract( rawT * 6.0 ) );
            float yHead = 1.0 - fract( stick / 6.0 );
            float wob = sin( uv.y * ( 26.0 + 12.0 * colRand ) + cx * 1.7 + seed ) * 0.14
                      + sin( uv.y * 59.0 - cx * 0.9 ) * 0.05;
            vec2 st = fract( gv ) - 0.5;
            float dx = ( st.x - wob * 0.45 ) / cols;
            float dy = uv.y - yHead;
            // Goccia principale a menisco verticale (piu' schiacciata in alto)
            vec2 dd = vec2( dx * 1.75, dy * ( dy > 0.0 ? 1.05 : 1.55 ) );
            float dropR = 0.0085 + 0.0045 * colRand;
            float dropMask = smoothstep( dropR, dropR * 0.25, length( dd ) );
            vec2 off = vec2( dx, dy ) * dropMask * 1.15;
            float glint = dropMask * smoothstep( 0.0, dropR * 0.8, length( dd ) );
            // Scia curva sottile che si spezza in goccioline dietro la testa
            float trailZone = step( 0.0, dy ) * ( 1.0 - smoothstep( 0.0, 0.21, dy ) );
            float trail = smoothstep( 0.0038, 0.0, abs( dx ) ) * trailZone;
            float beadCell = fract( uv.y * rows * 1.6 + colRand * 7.0 );
            float beads = smoothstep( 0.0046, 0.0012, length( vec2( dx * 1.6, ( beadCell - 0.5 ) / ( rows * 1.6 ) ) ) )
                        * trailZone * step( 0.52, h21( vec2( floor( uv.y * rows * 1.6 ), cx + seed ) ) );
            off.x += sign( dx ) * ( trail * 0.0013 + beads * 0.0022 );
            glint = max( glint, beads * 0.55 );
            return vec3( off, glint );
          }
          vec3 rainFX( vec2 uv, float t ) {
            vec2 off = vec2( 0.0 );
            float glint = 0.0;
            // Micro-condensa ferma sulla vetrata
            vec2 g = uv * vec2( 128.0, 72.0 );
            vec2 id = floor( g );
            vec2 f = fract( g ) - 0.5;
            float r = h21( id );
            if ( r > 0.72 ) {
              vec2 c = ( vec2( h21( id + 3.1 ), h21( id + 7.7 ) ) - 0.5 ) * 0.56;
              vec2 d = f - c;
              float s = 0.14 + 0.18 * h21( id + 1.3 );
              float m = smoothstep( s, s * 0.28, length( d ) );
              off += d * m * 0.011;
              glint += m * 0.28;
            }
            // Due strati di gocce mobili a scale diverse per profondita' ottica
            vec3 l1 = rainLayer( uv, t, 42.0, 4.0, 0.0 );
            vec3 l2 = rainLayer( uv + vec2( 0.37, 0.19 ), t * 0.72, 66.0, 6.0, 17.3 );
            off += l1.xy + l2.xy * 0.65;
            glint = max( glint, max( l1.z, l2.z * 0.75 ) );
            return vec3( off, glint );
          }`,
        )
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
            vec3 base0 = texture2D( map, vMapUv ).rgb;
            float lum = dot( base0, vec3( 0.299, 0.587, 0.114 ) );
            vec3 rf = rainFX( vMapUv, uTime );
            float w = 0.22 + 2.35 * lum;
            vec2 ro = rf.xy * w;
            // Lieve separazione cromatica nelle gocce davanti alle luci neon
            vec2 ca = ro * 0.18 * lum;
            float cR = texture2D( map, vMapUv + ro + ca ).r;
            float cG = texture2D( map, vMapUv + ro ).g;
            float cB = texture2D( map, vMapUv + ro - ca ).b;
            vec3 refr = vec3( cR, cG, cB );
            float spec = rf.z * ( 0.03 + 0.18 * lum );
            refr += vec3( 0.80, 0.92, 1.0 ) * spec;
            diffuseColor *= vec4( refr, 1.0 );
          #endif`,
        );
    };
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.backdropMesh.renderOrder = -20;
    this.scene.add(this.backdropMesh);

    // Ombra morbida sotto il mobile e le gambe
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(2, 3, 5, 0.88)');
    g.addColorStop(0.55, 'rgba(2, 3, 5, 0.42)');
    g.addColorStop(1, 'rgba(2, 3, 5, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const shTex = new THREE.CanvasTexture(c);
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.55),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.82, depthWrite: false }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, -0.82, 0.0);
    this.scene.add(sh);
  }

  _buildPlayfieldAndGlass() {
    let pending = 3;
    const onPart = () => {
      pending -= 1;
      if (pending <= 0) this._markReady('playfield');
    };
    const loader = new THREE.TextureLoader();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    const albedo = loader.load('./assets/playfield_2049_albedo.webp?v=10', onPart, undefined, onPart);
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = maxAniso;

    const normal = loader.load('./assets/playfield_2049_normal.webp?v=10', onPart, undefined, onPart);
    normal.anisotropy = maxAniso;

    const rough = loader.load('./assets/playfield_2049_roughness.webp?v=10');
    rough.anisotropy = maxAniso;

    const emissive = loader.load('./assets/playfield_2049_emissive.webp?v=10', onPart, undefined, onPart);
    emissive.colorSpace = THREE.SRGBColorSpace;
    emissive.anisotropy = maxAniso;

    this.pfMat = new THREE.MeshPhysicalMaterial({
      map: albedo,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: rough,
      roughness: 1.0,
      metalness: 0.08,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: emissive,
      emissiveIntensity: 0.92,
      clearcoat: 0.96,
      clearcoatRoughness: 0.05,
      clearcoatNormalMap: normal,
      clearcoatNormalScale: new THREE.Vector2(0.16, 0.16),
      envMapIntensity: 0.58,
    });

    // Light map cotta in Cycles (_blender/bake_luce_piano_2049.py): luce di neon, lampadine e plastiche
    // con rimbalzi e ombre morbide. Codificata sRGB normalizzata: la scala vera sta nel JSON accanto.
    const lightMap = loader.load('./assets/playfield_2049_light.webp?v=4', tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
    });
    lightMap.colorSpace = THREE.SRGBColorSpace;
    this.pfMat.lightMap = lightMap;
    this.pfMat.lightMapIntensity = 0;
    fetch('./assets/playfield_2049_light.json?v=4')
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        this.pfLightScale = j?.scale ?? 0.168;
        this.pfMat.lightMapIntensity = this.pfLightScale * (this.qaLight.lmGain ?? PF_LIGHTMAP_GAIN);
      })
      .catch(() => {
        this.pfLightScale = 0.168;
        this.pfMat.lightMapIntensity = this.pfLightScale * (this.qaLight.lmGain ?? PF_LIGHTMAP_GAIN);
      });

    const pf = new THREE.Mesh(
      new THREE.PlaneGeometry(this.layout.table.width, this.layout.table.length),
      this.pfMat,
    );
    pf.rotation.x = -Math.PI / 2;
    pf.receiveShadow = true;
    this.scene.add(pf);
    this.pfMesh = pf;
    this._setupPlayfieldShader();

    // Vetro protettivo fisico con riflesso Fresnel analitico del backglass, softbox superiori e micro-polvere
    const dustSize = 128;
    const dustData = new Uint8Array(dustSize * dustSize * 4);
    let dSeed = 204901;
    const dRand = () => {
      dSeed = (dSeed * 1664525 + 1013904223) >>> 0;
      return dSeed / 4294967296;
    };
    for (let i = 0; i < dustSize * dustSize; i++) {
      const fine = Math.pow(dRand(), 6.0) * 180;
      const haze = dRand() * 26;
      const v = Math.min(255, Math.round(haze + fine));
      dustData[i * 4] = v;
      dustData[i * 4 + 1] = v;
      dustData[i * 4 + 2] = v;
      dustData[i * 4 + 3] = 255;
    }
    const glassDustTex = new THREE.DataTexture(dustData, dustSize, dustSize, THREE.RGBAFormat);
    glassDustTex.wrapS = THREE.RepeatWrapping;
    glassDustTex.wrapT = THREE.RepeatWrapping;
    glassDustTex.minFilter = THREE.LinearFilter;
    glassDustTex.magFilter = THREE.LinearFilter;
    glassDustTex.needsUpdate = true;

    const glassMat = new THREE.ShaderMaterial({
      uniforms: {
        tDust: { value: glassDustTex },
        uIntensity: { value: 0.36 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D tDust;
        uniform float uIntensity;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 N = normalize(vWorldNormal);
          float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fres = 0.042 + 0.958 * pow(1.0 - ndv, 5.0);

          // Riflesso morbido del backglass/marquee nella parte alta del vetro
          vec3 R = reflect(-V, N);
          float bgBand = smoothstep(0.32, 0.96, vUv.y) * smoothstep(-0.1, 0.65, -R.z);
          vec3 marqueeGlow = mix(vec3(1.0, 0.56, 0.20), vec3(0.20, 0.84, 1.0), smoothstep(0.22, 0.78, vUv.x)) * 0.42;

          // Due strisce soffuse da plafoniere superiori
          float diag1 = exp(-pow((vUv.y - (0.72 - vUv.x * 0.32)) * 9.5, 2.0));
          float diag2 = exp(-pow((vUv.y - (0.38 - vUv.x * 0.24)) * 11.0, 2.0)) * 0.45;
          vec3 softbox = vec3(0.76, 0.88, 1.0) * (diag1 + diag2) * 0.26;

          // Bordi smussati lungo le guide laterali e la lockdown bar
          float edgeX = smoothstep(0.42, 0.498, abs(vUv.x - 0.5));
          float edgeZ = smoothstep(0.45, 0.498, abs(vUv.y - 0.5));
          float rim = max(edgeX, edgeZ) * 0.14;

          float dust = texture2D(tDust, vUv * vec2(3.5, 7.0)).r;
          vec3 col = (marqueeGlow * bgBand + softbox) * (0.28 + 0.95 * fres)
                   + vec3(0.65, 0.82, 1.0) * rim
                   + vec3(0.85, 0.92, 1.0) * dust * (0.04 + 0.08 * (diag1 + bgBand));
          col *= uIntensity;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(this.layout.table.width - 0.008, this.layout.table.length - 0.02),
      glassMat,
    );
    glass.rotation.x = -Math.PI / 2;
    glass.position.y = 0.076;
    glass.renderOrder = 8;
    this.scene.add(glass);
    this.glassMesh = glass;
  }

  // --- Shader del piano: riflesso planare (desktop) + ombra di contatto analitica (tutti) ---
  _setupPlayfieldShader() {
    const useRefl = this.quality === 'high';
    const uniforms = {
      uBallPos: {
        value: [
          new THREE.Vector4(0, 0, 0, 0),
          new THREE.Vector4(0, 0, 0, 0),
          new THREE.Vector4(0, 0, 0, 0),
        ],
      },
      uBallRadius: { value: this.layout.table.ballRadius },
    };
    if (useRefl) {
      this.reflRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
      this.reflRT.texture.generateMipmaps = false;
      this.reflCam = new THREE.PerspectiveCamera();
      this.reflCam.layers.mask = this.camera.layers.mask;
      this.reflMatrix = new THREE.Matrix4();
      this.reflClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.0026)]; // via piano, decalcomanie e pozze
      uniforms.tReflect = { value: this.reflRT.texture };
      uniforms.uReflMatrix = { value: this.reflMatrix };
      uniforms.uReflStrength = { value: this.qaLight?.refl ?? PF_REFLECTION_STRENGTH };
      uniforms.uReflTexel = { value: new THREE.Vector2(1 / 512, 1 / 512) };
      this.reflUniforms = uniforms;
    }
    this.pfUniforms = uniforms;

    const mat = this.pfMat;
    mat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec2 vPfWorldXZ;
          ${useRefl ? 'uniform mat4 uReflMatrix;\nvarying vec4 vReflCoord;' : ''}`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 pfWp = modelMatrix * vec4( transformed, 1.0 );
          vPfWorldXZ = pfWp.xz;
          ${useRefl ? 'vReflCoord = uReflMatrix * pfWp;' : ''}`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec4 uBallPos[3];
          uniform float uBallRadius;
          varying vec2 vPfWorldXZ;
          ${useRefl ? 'uniform sampler2D tReflect;\nuniform float uReflStrength;\nuniform vec2 uReflTexel;\nvarying vec4 vReflCoord;' : ''}`,
        )
        .replace(
          '#include <opaque_fragment>',
          `${useRefl ? `{
            float ndv = clamp( dot( normalize( nonPerturbedNormal ), geometryViewDir ), 0.0, 1.0 );
            float fres = 0.04 + 0.96 * pow( 1.0 - ndv, 5.0 );
            vec4 rc = vReflCoord;
            rc.xy += ( normal.xy - nonPerturbedNormal.xy ) * 0.035 * rc.w;
            vec2 ruv = rc.xy / rc.w;
            float rgh = clamp( roughnessFactor, 0.0, 1.0 );
            vec2 o = uReflTexel * ( 1.5 + rgh * 7.0 );
            vec3 refl = texture2D( tReflect, ruv ).rgb * 0.36
              + texture2D( tReflect, ruv + vec2( o.x, 0.0 ) ).rgb * 0.16
              + texture2D( tReflect, ruv - vec2( o.x, 0.0 ) ).rgb * 0.16
              + texture2D( tReflect, ruv + vec2( 0.0, o.y ) ).rgb * 0.16
              + texture2D( tReflect, ruv - vec2( 0.0, o.y ) ).rgb * 0.16;
            float inside = step( 0.0, ruv.x ) * step( ruv.x, 1.0 ) * step( 0.0, ruv.y ) * step( ruv.y, 1.0 );
            outgoingLight += refl * fres * uReflStrength * ( 1.0 - rgh * 0.65 ) * inside;
          }` : ''}
          {
            float ballSh = 1.0;
            for ( int i = 0; i < 3; i++ ) {
              if ( uBallPos[i].w > 0.5 ) {
                vec2 bd = vPfWorldXZ - uBallPos[i].xz;
                float h = max( 0.0, uBallPos[i].y - uBallRadius );
                float hAtten = exp( -h * 30.0 );
                float spread = 1.0 / ( 1.0 + h * 16.0 );
                float d2 = dot( bd, bd );
                ballSh *= ( 1.0 - 0.68 * hAtten * exp( -d2 * 2400.0 * spread ) );
              }
            }
            outgoingLight *= ballSh;
          }
          #include <opaque_fragment>`,
        );
    };
    mat.customProgramCacheKey = () => 'pf-2049-v2-' + this.quality;
    mat.needsUpdate = true;
  }

  _renderPlanarReflection() {
    if (!this.reflRT || !this.pfMesh) return;
    const cam = this.camera;
    const rc = this.reflCam;
    cam.updateMatrixWorld();
    // posizione e direzione specchiate rispetto al piano y = 0
    rc.position.set(cam.position.x, -cam.position.y, cam.position.z);
    const dir = this._tmpDir;
    cam.getWorldDirection(dir);
    const up = this._tmpUp.set(0, 1, 0).applyQuaternion(cam.quaternion);
    rc.up.set(up.x, -up.y, up.z);
    rc.lookAt(cam.position.x + dir.x, -(cam.position.y + dir.y), cam.position.z + dir.z);
    rc.fov = cam.fov;
    rc.aspect = cam.aspect;
    rc.near = cam.near;
    rc.far = cam.far;
    rc.updateProjectionMatrix();
    rc.updateMatrixWorld();
    this.reflMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.reflMatrix.multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);

    const hidden = [this.pfMesh, this.glassMesh, this.backdropMesh, ...(this.hazePlanes || []).map(h => h.mesh), ...(this.reflHide || [])].filter(Boolean);
    const wasVisible = hidden.map(o => o.visible);
    hidden.forEach(o => { o.visible = false; });
    const r = this.renderer;
    const prevTarget = r.getRenderTarget();
    const prevClip = r.clippingPlanes;
    const prevShadow = r.shadowMap.autoUpdate;
    const prevNeeds = r.shadowMap.needsUpdate;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = false;
    r.clippingPlanes = this.reflClip;
    r.setRenderTarget(this.reflRT);
    r.clear();
    r.render(this.scene, rc);
    r.setRenderTarget(prevTarget);
    r.clippingPlanes = prevClip;
    r.shadowMap.autoUpdate = prevShadow;
    r.shadowMap.needsUpdate = prevNeeds;
    hidden.forEach((o, i) => { o.visible = wasVisible[i]; });
  }

  // --- Pallina come specchio vero: cube camera che la segue -------------------
  _renderBallCube() {
    if (!this.ballCube) return;
    this.ballCubeFrame = (this.ballCubeFrame || 0) + 1;
    if (this.ballCubeFrame % 2) return; // un aggiornamento ogni due fotogrammi basta all'occhio
    const ball = this.ballMeshes.find(m => m.visible);
    if (!ball) return;
    const hide = [...this.ballMeshes, ...(this.ballStreaks || []), ...this.trailMeshes.flat(), this.glassMesh].filter(Boolean);
    const vis = hide.map(o => o.visible);
    hide.forEach(o => { o.visible = false; });
    const r = this.renderer;
    const prevShadow = r.shadowMap.autoUpdate;
    const prevNeeds = r.shadowMap.needsUpdate;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = false;
    // Sopra la pallina c'è il vetro illuminato, non il buio: come «cielo» del cubo l'ambiente HDR neon-studio
    const prevBg = this.scene.background;
    if (this.studioEnvTex) this.scene.background = this.studioEnvTex;
    this.ballCube.position.copy(ball.position);
    this.ballCube.update(r, this.scene);
    this.scene.background = prevBg;
    r.shadowMap.autoUpdate = prevShadow;
    r.shadowMap.needsUpdate = prevNeeds;
    hide.forEach((o, i) => { o.visible = vis[i]; });
  }

  _makeBallMicroScratchMaps() {
    const N = 256;
    const height = new Float32Array(N * N);
    let seed = 492049;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 72 graffi curvi gaussiani deterministici su texture continua
    for (let s = 0; s < 72; s++) {
      const cx = rand() * N;
      const cy = rand() * N;
      const ang = rand() * Math.PI * 2;
      const len = 18 + rand() * 54;
      const curv = (rand() - 0.5) * 0.45;
      const sigma = 0.75 + rand() * 0.65;
      const amp = 0.35 + rand() * 0.65;
      const steps = Math.ceil(len * 1.5);
      for (let k = 0; k <= steps; k++) {
        const t = (k / steps) - 0.5;
        const a = ang + curv * t;
        const px = cx + Math.cos(a) * t * len;
        const py = cy + Math.sin(a) * t * len;
        const ix0 = Math.floor(px) - 2;
        const iy0 = Math.floor(py) - 2;
        for (let dy = 0; dy <= 4; dy++) {
          for (let dx = 0; dx <= 4; dx++) {
            const gx = ix0 + dx;
            const gy = iy0 + dy;
            const dist2 = (gx - px) ** 2 + (gy - py) ** 2;
            const w = Math.exp(-dist2 / (2 * sigma * sigma)) * amp * (1 - Math.abs(t) * 1.4);
            if (w > 0) {
              const wx = ((gx % N) + N) % N;
              const wy = ((gy % N) + N) % N;
              height[wy * N + wx] = Math.min(1.0, height[wy * N + wx] + w * 0.42);
            }
          }
        }
      }
    }

    const roughData = new Uint8Array(N * N * 4);
    const normData = new Uint8Array(N * N * 4);
    const sampleH = (x, y) => height[((y % N) + N) % N * N + ((x % N) + N) % N];

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const idx = (y * N + x) * 4;
        const hVal = height[y * N + x];
        // roughness [0.038 .. 0.105] -> [10 .. 27]
        const rByte = Math.round((0.038 + hVal * 0.067) * 255);
        roughData[idx] = rByte;
        roughData[idx + 1] = rByte;
        roughData[idx + 2] = rByte;
        roughData[idx + 3] = 255;

        // Sobel normal
        const tl = sampleH(x - 1, y - 1);
        const t = sampleH(x, y - 1);
        const tr = sampleH(x + 1, y - 1);
        const l = sampleH(x - 1, y);
        const r = sampleH(x + 1, y);
        const bl = sampleH(x - 1, y + 1);
        const b = sampleH(x, y + 1);
        const br = sampleH(x + 1, y + 1);
        const gx = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const gy = (bl + 2 * b + br) - (tl + 2 * t + tr);
        const nx = -gx * 0.8;
        const ny = -gy * 0.8;
        const nz = 1.0;
        const inv = 1.0 / Math.hypot(nx, ny, nz);
        normData[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
        normData[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
        normData[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
        normData[idx + 3] = 255;
      }
    }

    const mkTex = data => {
      const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      return tex;
    };

    return {
      roughnessMap: mkTex(roughData),
      normalMap: mkTex(normData),
    };
  }

  _buildBallsAndTrails() {
    const r = this.layout.table.ballRadius;
    const ballGeo = new THREE.SphereGeometry(r, 32, 24);
    const { roughnessMap, normalMap } = this._makeBallMicroScratchMaps();

    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf1fa,
      metalness: 1.0,
      roughness: 1.0,
      roughnessMap,
      normalMap,
      normalScale: new THREE.Vector2(0.07, 0.07),
      envMap: this.studioEnvTex,
      envMapIntensity: 1.24,
      clearcoat: 0.72,
      clearcoatRoughness: 0.04,
    });

    this.ballGlints = [];
    this.ballGlintLight = new THREE.PointLight(0xd6e6ff, 0.085, 0.16, 2);
    this.scene.add(this.ballGlintLight);

    this.ballMat = ballMat;
    if (this.quality === 'high' && this.qaLight.cube) {
      // CubeCamera dinamico a 6 facce: opzionale solo con ?cube=1 (default usa PMREM HDR a 0 render extra/frame)
      const cubeRT = new THREE.WebGLCubeRenderTarget(128, {
        type: THREE.HalfFloatType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      });
      this.ballCube = new THREE.CubeCamera(0.004, 4, cubeRT);
      this.scene.add(this.ballCube);
      ballMat.envMap = cubeRT.texture;
      ballMat.envMapIntensity = 1.05;
      ballMat.color.set(0xeef3fa);
    }

    // Scia della pallina veloce: striscia di luce allungata nella direzione del moto (testa piena, coda che sfuma)
    const stc = document.createElement('canvas');
    stc.width = 32;
    stc.height = 256;
    const stx = stc.getContext('2d');
    const sg = stx.createLinearGradient(0, 256, 0, 0);
    sg.addColorStop(0.0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.75, 'rgba(190,235,255,0.35)');
    sg.addColorStop(1.0, 'rgba(255,255,255,0.9)');
    stx.fillStyle = sg;
    stx.fillRect(0, 0, 32, 256);
    const sw = stx.createLinearGradient(0, 0, 32, 0);
    sw.addColorStop(0, 'rgba(0,0,0,1)');
    sw.addColorStop(0.5, 'rgba(0,0,0,0)');
    sw.addColorStop(1, 'rgba(0,0,0,1)');
    stx.globalCompositeOperation = 'destination-out';
    stx.fillStyle = sw;
    stx.fillRect(0, 0, 32, 256);
    const streakTex = new THREE.CanvasTexture(stc);
    streakTex.colorSpace = THREE.SRGBColorSpace;
    this.ballStreaks = [];
    for (let i = 0; i < MAX_BALLS; i++) {
      const sm = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
      );
      sm.rotation.order = 'YXZ';
      sm.visible = false;
      sm.renderOrder = 7;
      this.scene.add(sm);
      this.ballStreaks.push(sm);
    }

    const trailGeo = new THREE.SphereGeometry(r * 0.65, 12, 10);
    for (let i = 0; i < MAX_BALLS; i++) {
      const m = new THREE.Mesh(ballGeo, ballMat);
      m.castShadow = false;
      m.visible = false;
      this.scene.add(m);
      this.ballMeshes.push(m);

      const segs = [];
      for (let s = 0; s < 7; s++) {
        const tm = new THREE.Mesh(
          trailGeo,
          new THREE.MeshBasicMaterial({
            color: i === 0 ? 0xff9f44 : 0x28d8ff,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        tm.visible = false;
        this.scene.add(tm);
        segs.push(tm);
      }
      this.trailMeshes.push(segs);
    }
  }

  _buildInsertHalos() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.42)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const haloTex = new THREE.CanvasTexture(c);
    haloTex.colorSpace = THREE.SRGBColorSpace;

    for (const ins of this.layout.inserts) {
      const sz = ins.kind === 'emblem' ? 0.095 : ins.kind === 'chevron' ? 0.052 : 0.038;
      const mat = new THREE.MeshBasicMaterial({
        map: haloTex,
        color: new THREE.Color(ins.color),
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(ins.x, 0.0016, ins.z);
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      this.insertHalos.set(ins.id, mesh);
    }
  }

  // --- Mobile: pareti laterali con grafica e cartoline del grembiule ------------
  // Tutto disegnato a codice (arte originale): skyline notturno con finestre accese e pioggia, linea neon;
  // cartoline con le regole vere del gioco. Le finestre e la linea neon sono emissive.
  _buildCabinetArt() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const mkBlade = (hex, seed) => {
      const W = 2048, H = 160;
      const ca = document.createElement('canvas');
      const ce = document.createElement('canvas');
      ca.width = ce.width = W;
      ca.height = ce.height = H;
      const a = ca.getContext('2d');
      const e = ce.getContext('2d');
      let s = seed;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      // fondo metallo spazzolato scuro con sfumatura del colore del lato
      const bg = a.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0b0d12');
      bg.addColorStop(0.7, '#141821');
      bg.addColorStop(1, '#07080b');
      a.fillStyle = bg;
      a.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) {
        a.fillStyle = `rgba(255,255,255,${0.012 + rnd() * 0.02})`;
        a.fillRect(0, rnd() * H, W, 1);
      }
      e.fillStyle = '#000';
      e.fillRect(0, 0, W, H);
      // skyline: palazzi di altezze diverse con finestre accese
      let x = 0;
      while (x < W) {
        const bw = 26 + rnd() * 70;
        const bh = 40 + rnd() * 95;
        a.fillStyle = `rgba(${18 + rnd() * 10},${20 + rnd() * 10},${28 + rnd() * 12},1)`;
        a.fillRect(x, H - bh, bw - 3, bh);
        for (let wy = H - bh + 6; wy < H - 6; wy += 7) {
          for (let wx = x + 4; wx < x + bw - 8; wx += 6) {
            if (rnd() < 0.18) {
              const warm = rnd() < 0.55;
              e.fillStyle = warm ? 'rgba(255,176,90,0.95)' : hex;
              e.fillRect(wx, wy, 3, 3);
              a.fillStyle = warm ? '#ffcf96' : '#cfefff';
              a.fillRect(wx, wy, 3, 3);
            }
          }
        }
        x += bw;
      }
      // pioggia obliqua sottile
      a.strokeStyle = 'rgba(200,220,255,0.06)';
      a.lineWidth = 1;
      for (let i = 0; i < 420; i++) {
        const rx = rnd() * W, ry = rnd() * H;
        a.beginPath();
        a.moveTo(rx, ry);
        a.lineTo(rx - 6, ry + 18);
        a.stroke();
      }
      // linea neon in alto (lungo il bordo della sponda)
      e.fillStyle = hex;
      e.fillRect(0, 8, W, 3);
      a.fillStyle = hex;
      a.fillRect(0, 8, W, 3);
      const ta = new THREE.CanvasTexture(ca);
      const te = new THREE.CanvasTexture(ce);
      ta.colorSpace = te.colorSpace = THREE.SRGBColorSpace;
      ta.anisotropy = te.anisotropy = maxAniso;
      return new THREE.MeshPhysicalMaterial({
        map: ta,
        emissiveMap: te,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.9,
        roughness: 0.32,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
    };
    const len = 1.0;
    const h = 0.066;
    for (const [sx, hex, seed] of [[-0.2795, '#ff9338', 2049], [0.2795, '#28d8ff', 6101]]) {
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(len, h), mkBlade(hex, seed));
      blade.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      blade.position.set(sx, h * 0.5, -0.06);
      blade.receiveShadow = true;
      this.scene.add(blade);
      (this.cabinetArt || (this.cabinetArt = [])).push(blade);
    }

    // Cartoline del grembiule
    const mkCard = (title, lines, hex) => {
      const W = 640, H = 240;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const x = c.getContext('2d');
      x.fillStyle = '#efe6d4';
      x.fillRect(0, 0, W, H);
      x.strokeStyle = hex;
      x.lineWidth = 10;
      x.strokeRect(8, 8, W - 16, H - 16);
      x.fillStyle = '#16120e';
      x.font = '800 34px "Bahnschrift", "Segoe UI", Arial, sans-serif';
      x.textAlign = 'center';
      x.fillText(title, W / 2, 50);
      x.font = '600 22px "Bahnschrift", "Segoe UI", Arial, sans-serif';
      x.textAlign = 'left';
      lines.forEach((l, i) => x.fillText(l, 28, 90 + i * 30));
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return new THREE.MeshPhysicalMaterial({ map: t, color: 0xcfc6b8, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    };
    const cards = [
      {
        x: -0.222, z: 0.522, hex: '#ff9338', title: 'COME SI GIOCA',
        lines: ['Molla: Spazio  ·  Flipper: A / D', 'Bersagli C-E-L-S: LOCK allo Scoop', '2 LOCK = MULTIBALL 3 palline', 'Corsie K-D-6: moltiplicatore'],
      },
      {
        x: 0.165, z: 0.522, hex: '#28d8ff', title: 'PUNTEGGI',
        lines: ['Rampa 15.000 × combo', 'Jackpot in multiball 50.000', 'Skill shot 25.000 + molt.', '3 protocolli: +100.000'],
      },
    ];
    for (const cd of cards) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.084, 0.0315), mkCard(cd.title, cd.lines, cd.hex));
      m.rotation.x = -Math.PI / 2;
      m.position.set(cd.x, 0.0335, cd.z);
      m.receiveShadow = true;
      this.scene.add(m);
      this.cabinetArt.push(m);
    }
  }

  // --- Inserti come plastica vera ------------------------------------------------
  // Lenti a filo della lacca sopra il disegno del piano, ~30% più grandi: centro caldo della lampadina,
  // bordo scuro di incasso, raggiera delle plastiche, filo di luce sul bordo, scritta in inchiostro scuro.
  _buildInsertLenses() {
    this.insertLenses = new Map();
    const PX_M = 1600 / this.layout.table.width; // pixel del piano per metro (genera_piano_2049.py)
    const S = 256;
    for (const ins of this.layout.inserts) {
      if (ins.kind === 'emblem') continue;
      const kind = ins.kind;
      const grow = kind === 'chevron' ? 1.15 : 1.3;
      // estensione del disegno originale in pixel del piano (metà lato del quadrato che lo contiene)
      const halfPx = kind === 'chevron' ? 70 : kind === 'diamond' ? 50 : kind === 'ring' ? 39 : 36;
      const sizeM = (halfPx * 2 * grow) / PX_M;
      const k = S / (halfPx * 2); // dai pixel del piano ai pixel della texture

      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const ctx = c.getContext('2d');
      const col = new THREE.Color(ins.color);
      const rgb = (f, a = 1, w = 0) => {
        const r = Math.round(255 * Math.min(1, col.r * f + w));
        const g = Math.round(255 * Math.min(1, col.g * f + w));
        const b = Math.round(255 * Math.min(1, col.b * f + w));
        return `rgba(${r},${g},${b},${a})`;
      };
      const path = () => {
        ctx.beginPath();
        if (kind === 'chevron') {
          const p = [[0, -68], [44, 28], [0, 8], [-44, 28]];
          p.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
        } else if (kind === 'diamond') {
          const p = [[0, -48], [42, 0], [0, 48], [-42, 0]];
          p.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
        } else if (kind === 'hex') {
          for (let i = 0; i < 6; i++) {
            const a = Math.PI / 6 + (i * Math.PI) / 3;
            const x = 34 * Math.cos(a) * k;
            const y = 34 * Math.sin(a) * k;
            if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          }
        } else {
          ctx.arc(0, 0, (kind === 'ring' ? 38 : 34) * k, 0, Math.PI * 2);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.translate(S / 2, S / 2);
      if (kind !== 'hex') ctx.rotate(ins.angle || 0);
      // 1. corpo: centro caldo quasi bianco → colore pieno → bordo scuro (incasso)
      path();
      ctx.save();
      ctx.clip();
      const R = S * 0.5;
      const body = ctx.createRadialGradient(0, kind === 'chevron' ? -10 * k : 0, 2, 0, 0, R * 0.9);
      body.addColorStop(0.0, rgb(1.0, 1, 0.55));
      body.addColorStop(0.28, rgb(1.0, 1, 0.18));
      body.addColorStop(0.62, rgb(0.85, 1));
      body.addColorStop(1.0, rgb(0.32, 1));
      ctx.fillStyle = body;
      ctx.fillRect(-R, -R, S, S);
      // 2. raggiera delle plastiche (prismi del diffusore)
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.stroke();
      }
      // 3. ombra d'incasso lungo il bordo interno
      path();
      ctx.lineWidth = 22;
      ctx.strokeStyle = 'rgba(0,0,0,0.42)';
      ctx.filter = 'blur(6px)';
      ctx.stroke();
      ctx.filter = 'none';
      ctx.restore();
      // 4. filo di luce sul bordo (lo spigolo della plastica sotto la lacca)
      path();
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgb(1.0, 0.9, 0.35);
      ctx.stroke();
      ctx.restore();

      // 5. scritta stampata in inchiostro scuro (solo le corte, le lunghe restano sul piano)
      const label = ins.label || '';
      if (label && label.length <= 4 && kind !== 'chevron' && kind !== 'diamond') {
        ctx.save();
        ctx.translate(S / 2, S / 2);
        const fs = label.length <= 2 ? 92 : 58;
        ctx.font = `800 ${fs}px "Bahnschrift", "Segoe UI", Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(255,248,236,0.62)';
        ctx.strokeText(label, 0, 4);
        ctx.fillStyle = 'rgba(14,10,8,0.88)';
        ctx.fillText(label, 0, 4);
        ctx.restore();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.05,
        transparent: true,
        roughness: 0.18,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(ins.x, 0.0007, ins.z);
      mesh.renderOrder = 2;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      this.insertLenses.set(ins.id, mesh);

      // Targhetta nitida per le scritte lunghe (sul piano erano piccole e sfocate, e la lente le copriva in parte):
      // fondo scuro che copre la scritta vecchia, filo del colore dell'inserto, testo grande e netto.
      if (label && (label.length > 4 || kind === 'chevron' || kind === 'diamond')) {
        const pc = document.createElement('canvas');
        pc.width = 512;
        pc.height = 112;
        const p = pc.getContext('2d');
        p.font = '800 70px "Bahnschrift", "Segoe UI", Arial, sans-serif';
        const tw = Math.min(476, p.measureText(label).width + 44);
        const x0 = (512 - tw) / 2;
        p.fillStyle = 'rgba(7,8,11,0.92)';
        p.beginPath();
        p.roundRect(x0, 8, tw, 96, 18);
        p.fill();
        p.strokeStyle = rgb(1.0, 0.85);
        p.lineWidth = 4;
        p.stroke();
        p.fillStyle = '#f6ead6';
        p.textAlign = 'center';
        p.textBaseline = 'middle';
        p.fillText(label, 256, 60, 456);
        const pt = new THREE.CanvasTexture(pc);
        pt.colorSpace = THREE.SRGBColorSpace;
        pt.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        // centro della scritta stampata sul piano (genera_piano_2049.py), in pixel del piano sotto l'inserto
        const offPx = kind === 'chevron' ? 46 : kind === 'diamond' ? 70 : 60;
        const plateW = 0.052;
        const plate = new THREE.Mesh(
          new THREE.PlaneGeometry(plateW, plateW * (112 / 512)),
          new THREE.MeshPhysicalMaterial({
            map: pt,
            emissiveMap: pt,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.45,
            roughness: 0.22,
            metalness: 0.0,
            clearcoat: 0.92,
            clearcoatRoughness: 0.05,
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2,
          }),
        );
        plate.rotation.x = -Math.PI / 2;
        plate.position.set(ins.x, 0.0008, ins.z + offPx / PX_M);
        plate.renderOrder = 2;
        this.scene.add(plate);
      }
    }
  }

  _makeRelicEmblemTexture(kind, mainHex, subHex, label) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // Alone morbido esterno
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    g.addColorStop(0.0, mainHex + 'aa');
    g.addColorStop(0.55, subHex + '44');
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Ghiera ottone + anello neon inciso
    ctx.strokeStyle = '#e8ba68';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(10, 14, 22, 0.82)';
    ctx.beginPath();
    ctx.arc(128, 128, 80, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = mainHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 74, 0, Math.PI * 2);
    ctx.stroke();

    // Iconografia interna specifica per ciascun Protocollo
    ctx.strokeStyle = '#fff3dc';
    ctx.fillStyle = mainHex;
    ctx.lineWidth = 5;
    if (kind === 'MEMORY_MAKER') {
      // Stella origami / sfera della memoria di Ana Stelline
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = k % 2 === 0 ? 46 : 19;
        const a = (k * Math.PI) / 4 - Math.PI / 2;
        const px = 128 + r * Math.cos(a);
        const py = 114 + r * Math.sin(a);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'LAS_VEGAS_DUST') {
      // Esagono arnia Las Vegas + nucleo radiante Deckard
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        const px = 128 + 42 * Math.cos(a);
        const py = 114 + 42 * Math.sin(a);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 114, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Stemma LAPD / Onda Sea Wall
      ctx.beginPath();
      ctx.moveTo(128, 68);
      ctx.lineTo(166, 114);
      ctx.lineTo(128, 156);
      ctx.lineTo(90, 114);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(98, 114);
      ctx.lineTo(158, 114);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 114, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '700 24px "Orbitron", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 128, 224);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _buildProtocolRelicInserts() {
    // 3 inserti segreti sul piano che APPAIONO e restano accesi completando ciascun Protocollo!
    const specs = [
      { id: 'MEMORY_MAKER', x: 0.058, z: 0.012, main: '#ffd166', sub: '#ff6ec7', label: 'STELLINE' },
      { id: 'LAS_VEGAS_DUST', x: -0.094, z: 0.012, main: '#ff9338', sub: '#ffd166', label: 'VEGAS 49' },
      { id: 'SEA_WALL', x: -0.021, z: 0.168, main: '#28d8ff', sub: '#9d5cff', label: 'SEA WALL' },
    ];
    for (const sp of specs) {
      const tex = this._makeRelicEmblemTexture(sp.id, sp.main, sp.sub, sp.label);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const disc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.068), mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(sp.x, 0.0020, sp.z);
      disc.visible = false;
      disc.renderOrder = 3;
      this.scene.add(disc);

      const waveMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(sp.main),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const wave = new THREE.Mesh(new THREE.RingGeometry(0.026, 0.033, 36), waveMat);
      wave.rotation.x = -Math.PI / 2;
      wave.position.set(sp.x, 0.0026, sp.z);
      wave.visible = false;
      wave.renderOrder = 4;
      this.scene.add(wave);

      this.protocolInserts.set(sp.id, {
        disc,
        mat,
        wave,
        waveMat,
        x: sp.x,
        z: sp.z,
        color: sp.main,
        unlocked: false,
        appearAnim: 0,
        waveAnim: 0,
      });
    }
  }

  syncUnlockedProtocols(completedSet) {
    for (const [id, st] of this.protocolInserts.entries()) {
      const has = completedSet && completedSet.has(id);
      if (!has) {
        st.unlocked = false;
        st.appearAnim = 0;
        st.waveAnim = 0;
        st.disc.visible = false;
        st.wave.visible = false;
      } else if (!st.unlocked) {
        this.unlockProtocolInsert(id);
      }
    }
  }

  unlockProtocolInsert(id) {
    const st = this.protocolInserts.get(id);
    if (!st) return;
    st.unlocked = true;
    st.appearAnim = Math.max(st.appearAnim, 0.01);
    st.waveAnim = 1.0;
    st.disc.visible = true;
    st.wave.visible = true;
    this.triggerFlasher(st.x, st.z, st.color, 0.75);
    this.spawnImpactFX(st.x, st.z, st.color, 10, false);
    this.spawnSteamBurst(st.x, st.z, st.color, 2, 0.095);
  }

  spawnSteamBurst(x, z, colorHex = '#88d8ff', count = 4, baseScale = 0.095) {
    let puffs = 0;
    for (const st of this.steamPool) {
      if (st.life > 0) continue;
      st.mesh.material.color.set(colorHex);
      st.mesh.position.set(x + (Math.random() - 0.5) * 0.045, 0.018, z + (Math.random() - 0.5) * 0.045);
      st.vx = (Math.random() - 0.5) * 0.075;
      st.vy = 0.09 + Math.random() * 0.08;
      st.vz = (Math.random() - 0.5) * 0.065 - 0.015;
      st.maxLife = 1.15 + Math.random() * 0.45;
      st.life = st.maxLife;
      st.baseScale = baseScale;
      st.mesh.scale.setScalar(baseScale);
      st.mesh.visible = true;
      puffs++;
      if (puffs >= count) break;
    }
  }

  _buildFlasherPool() {
    // Fumo «mirato»: un cono di luce fumosa sopra ogni flasher, visibile solo mentre il flasher è acceso
    const smoke = this._makeSmokeTexture();
    smoke.wrapS = smoke.wrapT = THREE.RepeatWrapping;
    for (let i = 0; i < 4; i++) {
      const pl = new THREE.PointLight(0xffffff, 0, 0.42, 1.4);
      pl.position.set(0, 0.06, 0);
      this.scene.add(pl);
      const tex = smoke.clone();
      tex.needsUpdate = true;
      tex.repeat.set(1.5, 1);
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.05, 0.16, 28, 1, true),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          toneMapped: false,
        }),
      );
      shaft.visible = false;
      shaft.renderOrder = 6;
      this.scene.add(shaft);
      this.flashers.push({ light: pl, life: 0, maxLife: 0.22, peak: 1.0, shaft, tex });
    }
  }

  _makeSmokeTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    const blobs = [
      [128, 128, 120, 0.55],
      [96, 112, 78, 0.35],
      [158, 136, 82, 0.32],
      [122, 158, 70, 0.25],
    ];
    for (const [bx, by, br, alpha] of blobs) {
      const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      g.addColorStop(0.0, `rgba(255,255,255,${alpha})`);
      g.addColorStop(0.45, `rgba(255,255,255,${alpha * 0.42})`);
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _buildAtmosphereFX() {
    const smokeTex = this._makeSmokeTexture();
    // Banchi di foschia neo-noir sottili e atmosferici (mai lattiginosi: la pallina resta sempre ad alto contrasto!)
    const hazeSpecs = [
      // Nebbia sabbia ambra Las Vegas (fianco sinistro)
      [-0.185, 0.024, 0.04, 0.28, 0xff8c34, 0.075, 'amber', 0.22],
      [-0.165, 0.022, 0.30, 0.26, 0xff9a42, 0.070, 'amber', -0.18],
      // Vapore pioggia ciano/magenta Joi (fianco destro)
      [0.155, 0.024, 0.04, 0.28, 0x28d8ff, 0.075, 'cyan', -0.20],
      [0.135, 0.022, 0.30, 0.26, 0xff48a8, 0.065, 'cyan', 0.19],
      // Foschia leggera attorno allo Scoop e in basso
      [-0.010, 0.026, -0.19, 0.28, 0x86c8e8, 0.026, 'cyan', 0.14],
      [-0.020, 0.020, 0.41, 0.30, 0xff9438, 0.068, 'amber', -0.16],
    ];
    for (const [x, y, z, sz, col, baseOp, side, speed] of hazeSpecs) {
      const mat = new THREE.MeshBasicMaterial({
        map: smokeTex,
        color: col,
        transparent: true,
        opacity: baseOp,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz * 0.78), mat);
      m.position.set(x, y, z);
      m.rotation.x = -Math.PI / 2 + 0.22;
      m.renderOrder = 6;
      this.scene.add(m);
      this.hazePlanes.push({
        mesh: m,
        baseX: x,
        baseY: y,
        baseZ: z,
        baseOp,
        side,
        speed,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Pool capiente (40 sbuffi) per colonne di vapore continue dalle bocchette e sugli impatti
    const steamGeo = new THREE.PlaneGeometry(1.0, 1.0);
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(
        steamGeo,
        new THREE.MeshBasicMaterial({
          map: smokeTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
      );
      m.visible = false;
      m.rotation.x = -0.68;
      m.renderOrder = 7;
      this.scene.add(m);
      this.steamPool.push({ mesh: m, life: 0, maxLife: 1.2, baseScale: 0.09, vx: 0, vy: 0, vz: 0 });
    }

    // Pool scintille neon sugli impatti
    const sparkGeo = new THREE.SphereGeometry(0.0024, 6, 4);
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(
        sparkGeo,
        new THREE.MeshBasicMaterial({
          color: 0xffaa44,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      m.visible = false;
      m.renderOrder = 9;
      this.scene.add(m);
      this.sparkPool.push({ mesh: m, life: 0, maxLife: 0.34, vx: 0, vy: 0, vz: 0 });
    }
  }

  _buildWallaceCaustics() {
    const sc = this.layout.scoop;
    this.causticsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 0.22 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBoost;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 6.5;
          float t = uTime * 0.9;
          float c1 = sin(p.x * 2.3 + sin(p.y * 1.9 + t) + t * 0.7);
          float c2 = cos(p.y * 2.6 + cos(p.x * 2.1 - t * 0.8) - t * 0.5);
          float w = pow(clamp(0.5 + 0.5 * (c1 * c2), 0.0, 1.0), 3.6);
          float d = length(vUv - 0.5);
          float mask = smoothstep(0.50, 0.10, d);
          vec3 col = mix(vec3(0.95, 0.58, 0.14), vec3(1.0, 0.86, 0.45), w);
          gl_FragColor = vec4(col * w * mask * uBoost, w * mask * uBoost);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.34), this.causticsMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(sc.x, 0.0020, sc.z - 0.01);
    m.renderOrder = 2;
    this.scene.add(m);
  }

  // --- Disco olografico piatto sul tavolo ----------------------------------------
  // Proiezione a filo del piano nella zona libera fra LOCK e i moltiplicatori: anello esterno = 3 protocolli,
  // anello di mezzo = bersagli C-E-L-S, tacche = LOCK, al centro la scritta del momento.
  // Si accende man mano che si avanza; un braccio di scansione gira sopra e a ogni progresso c'è un lampo.
  _buildHologramFX() {
    const cx = -0.021;
    const cz = 0.052;
    const R = 0.047;
    this.holoGroup = new THREE.Group();
    this.holoGroup.position.set(cx, 0.0019, cz);
    this.scene.add(this.holoGroup);

    const hc = document.createElement('canvas');
    hc.width = 512;
    hc.height = 512;
    this.holoCtx = hc.getContext('2d');
    this.holoTex = new THREE.CanvasTexture(hc);
    this.holoTex.colorSpace = THREE.SRGBColorSpace;
    this.holoTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.holoDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(R * 2, R * 2),
      new THREE.MeshBasicMaterial({
        map: this.holoTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    this.holoDisc.rotation.x = -Math.PI / 2;
    this.holoDisc.renderOrder = 5;
    this.holoGroup.add(this.holoDisc);

    // Braccio di scansione: spicchio a sfumare che ruota sopra il disco
    const sc = document.createElement('canvas');
    sc.width = 256;
    sc.height = 256;
    const sctx = sc.getContext('2d');
    for (let i = 0; i < 40; i++) {
      const a0 = -Math.PI / 2 - (i / 40) * 0.9;
      sctx.beginPath();
      sctx.moveTo(128, 128);
      sctx.arc(128, 128, 124, a0 - 0.03, a0);
      sctx.closePath();
      sctx.fillStyle = `rgba(120,236,255,${0.22 * (1 - i / 40)})`;
      sctx.fill();
    }
    const scanTex = new THREE.CanvasTexture(sc);
    scanTex.colorSpace = THREE.SRGBColorSpace;
    this.holoScan = new THREE.Mesh(
      new THREE.PlaneGeometry(R * 2, R * 2),
      new THREE.MeshBasicMaterial({ map: scanTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    this.holoScan.rotation.x = -Math.PI / 2;
    this.holoScan.position.y = 0.0002;
    this.holoScan.renderOrder = 6;
    this.holoGroup.add(this.holoScan);

    this.holoState = { protocols: [], baseline: [], locks: 0, lockLit: false, multiball: false, flash: 0 };
    this.holoLabel = 'NEON 2049';
    this.holoSub = 'SETTORE 7';
    this._drawHoloDisc();
  }

  // Chiamata da main.js a ogni sincronizzazione: ridisegna solo se qualcosa è cambiato
  setHoloProgress(completedProtocols, baselineRemaining, locks, lockLit, multiball) {
    const protocols = ['MEMORY_MAKER', 'LAS_VEGAS_DUST', 'SEA_WALL'].map(id => completedProtocols.has(id));
    const baseline = ['C', 'E', 'L', 'S'].map(k => !baselineRemaining.has(k));
    const st = this.holoState;
    if (!st) return;
    const gained =
      protocols.some((v, i) => v && !st.protocols[i]) ||
      baseline.some((v, i) => v && !st.baseline[i]) ||
      locks > st.locks || (multiball && !st.multiball);
    if (gained) st.flash = 1;
    const changed =
      protocols.join() !== st.protocols.join() || baseline.join() !== st.baseline.join() ||
      locks !== st.locks || lockLit !== st.lockLit || multiball !== st.multiball;
    Object.assign(st, { protocols, baseline, locks, lockLit, multiball });
    if (changed) this._drawHoloDisc();
  }

  setHologramText(title, sub = 'SETTORE 7') {
    this.holoLabel = String(title);
    this.holoSub = String(sub);
    this._drawHoloDisc();
  }

  _drawHoloDisc() {
    const ctx = this.holoCtx;
    if (!ctx || !this.holoTex) return;
    const st = this.holoState || { protocols: [], baseline: [], locks: 0 };
    const sig = JSON.stringify([st.protocols, st.baseline, st.locks, st.lockLit, st.multiball, this.holoLabel, this.holoSub]);
    if (sig === this.holoSig) return;
    this.holoSig = sig;
    const W = 512, C = 256;
    ctx.clearRect(0, 0, W, W);
    const arc = (r, a0, a1, color, width, glow) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(C, C, r, a0, a1);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = glow;
      }
      ctx.stroke();
      ctx.restore();
    };
    // cornice sottile e tacche di misura
    arc(250, 0, Math.PI * 2, 'rgba(110,230,255,0.55)', 3, 8);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r0 = i % 6 === 0 ? 236 : 242;
      ctx.strokeStyle = 'rgba(110,230,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
      ctx.lineTo(C + Math.cos(a) * 248, C + Math.sin(a) * 248);
      ctx.stroke();
    }
    // anello esterno: 3 protocolli (spenti = traccia sottile, completati = arco pieno luminoso)
    const PCOL = ['#ffd166', '#ff9338', '#28d8ff'];
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 2 + i * (Math.PI * 2 / 3) + 0.10;
      const a1 = a0 + Math.PI * 2 / 3 - 0.20;
      if (st.protocols[i]) arc(212, a0, a1, PCOL[i], 18, 22);
      else arc(212, a0, a1, 'rgba(255,190,110,0.34)', 7, 0);
    }
    // anello di mezzo: bersagli C-E-L-S
    const letters = ['C', 'E', 'L', 'S'];
    ctx.font = '800 30px "Bahnschrift", "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) {
      const a0 = -Math.PI * 0.75 + i * (Math.PI / 2) + 0.12;
      const a1 = a0 + Math.PI / 2 - 0.24;
      const on = st.baseline[i];
      if (on) arc(168, a0, a1, '#ff9338', 14, 18);
      else arc(168, a0, a1, 'rgba(255,147,56,0.34)', 6, 0);
      const am = (a0 + a1) / 2;
      ctx.fillStyle = on ? '#fff0d8' : 'rgba(255,200,150,0.45)';
      ctx.fillText(letters[i], C + Math.cos(am) * 136, C + Math.sin(am) * 136);
    }
    // tacche LOCK (due) + anello pieno in multiball
    for (let i = 0; i < 2; i++) {
      const lx = C + (i ? 26 : -26);
      const ly = C + 96;
      ctx.beginPath();
      ctx.arc(lx, ly, 13, 0, Math.PI * 2);
      const lit = st.multiball || i < st.locks;
      ctx.fillStyle = lit ? '#ff3fa4' : st.lockLit && i === st.locks ? 'rgba(255,63,164,0.55)' : 'rgba(255,63,164,0.16)';
      ctx.save();
      if (lit) { ctx.shadowColor = '#ff3fa4'; ctx.shadowBlur = 16; }
      ctx.fill();
      ctx.restore();
    }
    if (st.multiball) arc(118, 0, Math.PI * 2, '#28d8ff', 6, 20);
    // scritta del momento, leggibile dal giocatore (alto del canvas = lato lontano del tavolo)
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '800 50px "Bahnschrift", "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(this.holoLabel).slice(0, 14), C, C - 20, 220);
    ctx.fillStyle = '#7eeeff';
    ctx.font = '700 32px "Bahnschrift", "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(this.holoSub).slice(0, 18), C, C + 30, 220);
    this.holoTex.needsUpdate = true;
  }

  _buildSpinnerBeacons() {
    const sp = this.layout.setpieces.spinnerCar;
    const grp = new THREE.Group();
    grp.position.set(sp.x, sp.y + 0.044, sp.z);
    grp.rotation.y = sp.yaw || 0.48;
    // I lampeggianti veri stanno sul tetto dell'incrociatore (Toy_HoverCruiser): qui resta il bagliore sulla piazzola
    const under = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.07),
      new THREE.MeshBasicMaterial({
        map: this._makeSmokeTexture(),
        color: 0x28d8ff,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    under.rotation.x = -Math.PI / 2;
    under.position.y = -0.042;
    grp.add(under);
    this.scene.add(grp);
    this.spinnerBeacons = { underMat: under.material, grp };
  }

  triggerHazePulse(kind) {
    if (kind === 'vegas') this.hazePulse.amber = Math.min(1.0, this.hazePulse.amber + 0.85);
    else if (kind === 'rain') this.hazePulse.cyan = Math.min(1.0, this.hazePulse.cyan + 0.85);
    else if (kind === 'blackout') {
      this.hazePulse.amber = 1.0;
      this.hazePulse.cyan = 1.0;
      this.causticsBoost = 1.0;
    } else if (kind === 'caustics') {
      this.causticsBoost = Math.min(1.0, this.causticsBoost + 0.9);
    }
  }

  spawnImpactFX(x, z, colorHex = '#ff9338', sparkCount = 10, withSteam = false) {
    let spawned = 0;
    for (const sp of this.sparkPool) {
      if (sp.life > 0) continue;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.22 + Math.random() * 0.55;
      sp.mesh.material.color.set(colorHex);
      sp.mesh.position.set(x, 0.022, z);
      sp.vx = Math.cos(ang) * spd;
      sp.vy = 0.28 + Math.random() * 0.35;
      sp.vz = Math.sin(ang) * spd;
      sp.life = sp.maxLife * (0.7 + Math.random() * 0.45);
      sp.mesh.visible = true;
      spawned++;
      if (spawned >= sparkCount) break;
    }
    if (withSteam) {
      this.spawnSteamBurst(x, z, colorHex, 3, 0.092);
    }
  }

  _buildDMD() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 220;
    this.dmdCtx = c.getContext('2d');
    this.dmdTex = new THREE.CanvasTexture(c);
    this.dmdTex.colorSpace = THREE.SRGBColorSpace;
    this.dmdTex.minFilter = THREE.LinearFilter;
    this.dmdTex.magFilter = THREE.LinearFilter;
    this.dmdUniforms = {
      tDmd: { value: this.dmdTex },
      uTime: { value: 0 },
      uGrid: { value: new THREE.Vector2(128.0, 55.0) },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.dmdUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDmd;
        uniform float uTime;
        uniform vec2 uGrid;
        varying vec2 vUv;
        void main() {
          vec2 cell = floor(vUv * uGrid);
          vec2 cellUv = fract(vUv * uGrid);
          vec2 sampleUv = (cell + 0.5) / uGrid;
          vec2 px = 1.0 / uGrid;

          vec3 centerCol = texture2D(tDmd, sampleUv).rgb;
          vec3 bleed = (
            texture2D(tDmd, sampleUv + vec2(px.x, 0.0)).rgb +
            texture2D(tDmd, sampleUv - vec2(px.x, 0.0)).rgb +
            texture2D(tDmd, sampleUv + vec2(0.0, px.y)).rgb +
            texture2D(tDmd, sampleUv - vec2(0.0, px.y)).rgb
          ) * 0.25;

          float d = length(cellUv - 0.5);
          float ledMask = smoothstep(0.50, 0.26, d);
          float haloMask = smoothstep(0.72, 0.16, d) * 0.34;
          float scan = 0.96 + 0.04 * sin(vUv.y * uGrid.y * 6.28318 + uTime * 7.0);

          vec3 substrate = vec3(0.008, 0.011, 0.018);
          vec3 col = substrate + (centerCol * ledMask + bleed * haloMask) * scan * 1.32;
          col = min(col, vec3(1.22));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.230, 0.090), mat);
    mesh.position.set(0.0, 0.175, -0.557);
    this.scene.add(mesh);
    this.updateDMD(0, 'NEON 2049', 'BASELINE // SECTOR 7', 1, 1);
  }

  updateDMD(score, title, sub, mult, ballNum, force = false) {
    if (!this.dmdCtx || !this.dmdTex) return;
    const sig = `${score}|${title}|${sub}|${mult}|${ballNum}`;
    if (sig === this.dmdLastSig) return;
    const textSig = `${title}|${sub}|${mult}|${ballNum}`;
    const now = performance.now();
    if (!force && textSig === this._dmdTextSig && (now - this._dmdLastUpload) < 66) {
      return;
    }
    this.dmdLastSig = sig;
    this._dmdTextSig = textSig;
    this._dmdLastUpload = now;
    const ctx = this.dmdCtx;
    ctx.fillStyle = '#07090d';
    ctx.fillRect(0, 0, 512, 220);

    // Sottile griglia scanline da terminale
    ctx.strokeStyle = 'rgba(40, 216, 255, 0.09)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 220; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#c48f3e';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 212);

    ctx.fillStyle = '#ffaa44';
    ctx.font = '700 62px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(score || 0).padStart(6, '0'), 256, 84);

    ctx.fillStyle = '#4de2ff';
    ctx.font = '700 22px "Orbitron", "Segoe UI", sans-serif';
    ctx.fillText(String(title || 'NEON 2049').slice(0, 28), 256, 134);

    ctx.fillStyle = 'rgba(235, 220, 195, 0.85)';
    ctx.font = '600 18px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`BALL ${ballNum}  ·  ${mult}X  ·  ${String(sub || '').slice(0, 22)}`, 256, 180);

    this.dmdTex.needsUpdate = true;
  }

  _setupPostProcessing() {
    try {
      const w = this.canvas.clientWidth || window.innerWidth || 1280;
      const h = this.canvas.clientHeight || window.innerHeight || 720;
      const pr = this.renderer.getPixelRatio();
      const rt = new THREE.WebGLRenderTarget(
        Math.max(4, Math.floor(w * pr)),
        Math.max(4, Math.floor(h * pr)),
        {
          type: THREE.HalfFloatType,
          samples: this.quality === 'high' ? 2 : 0,
        },
      );
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      // Bloom HDR selettivo: fioriscono solo i neon e gli inserti ad alta emissione
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.34, 1.12);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
      // Rifinitura cinematografica leggera (dopo il tone mapping): vignettatura, grana pesata sulle ombre, aberrazione ai bordi
      this.filmPass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
          uGrain: { value: 0.024 },
          uVignette: { value: 0.32 },
          uAberr: { value: 0.0008 },
        },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
        fragmentShader: `
          uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette, uAberr; varying vec2 vUv;
          float rnd( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
          void main() {
            vec2 d = vUv - 0.5;
            float r2 = dot( d, d );
            vec2 off = d * r2 * uAberr * 8.0;
            vec3 col = vec3( texture2D( tDiffuse, vUv + off ).r, texture2D( tDiffuse, vUv ).g, texture2D( tDiffuse, vUv - off ).b );
            col *= 1.0 - uVignette * smoothstep( 0.18, 0.62, r2 * 1.6 );
            float lum = dot( col, vec3( 0.299, 0.587, 0.114 ) );
            float g = rnd( vUv * 997.0 + fract( uTime * 7.31 ) * 61.0 ) - 0.5;
            col += g * uGrain * ( 0.16 + 0.84 * ( 1.0 - smoothstep( 0.0, 0.28, lum ) ) );
            gl_FragColor = vec4( col, 1.0 );
          }`,
      });
      this.composer.addPass(this.filmPass);
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }
  }

  _loadModels() {
    const loader = new GLTFLoader();

    loader.load(
      './assets/cabinet_2049.glb?v=10',
      gltf => {
        gltf.scene.traverse(o => {
          if (o.isMesh) {
            o.receiveShadow = true;
            o.castShadow = true;
            // La testata non deve specchiarsi a metà piano (la scritta capovolta distrae)
            if (o.name.startsWith('Backbox') || o.name.startsWith('Speaker')) {
              (this.reflHide || (this.reflHide = [])).push(o);
            }
            if (o.name === 'Backbox_Marquee_Face' && o.material) {
              o.material.emissiveIntensity = 1.65;
            }
          }
        });
        this.scene.add(gltf.scene);
        this._markReady('cabinet');
      },
      undefined,
      () => this._markReady('cabinet'),
    );

    loader.load(
      './assets/table_hardware_2049.glb?v=21',
      gltf => {
        gltf.scene.traverse(o => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            if (o.material && o.material.name && o.material.name.includes('SilkscreenPlastics')) {
              o.material.emissiveIntensity = 1.62;
              o.material.roughness = 0.28;
              if ('clearcoat' in o.material) o.material.clearcoat = 0.20;
              if (o.material.emissive) o.material.emissive.setHex(0xffffff);
            }
            if ((o.name.includes('neonLeft') || o.name.includes('neonRight')) && o.material && o.material.emissiveIntensity > 0.5) {
              this.neonTubeMats.push({ mat: o.material, base: o.material.emissiveIntensity });
            }
            const mName = o.material?.name || '';
            if (mName.includes('DisplayGlass')) {
              // Vetro delle vetrine: solo riflessi. Una faccia sola, sennò fronte+retro sommati diventano latte
              o.material.side = THREE.FrontSide;
              o.material.opacity = 0.06;
              o.material.roughness = 0.0;
              o.material.depthWrite = false;
              o.material.envMapIntensity = 1.6;
              o.castShadow = false;
              o.renderOrder = 6;
            } else if (mName.includes('RampAcrylic')) {
              o.material.depthWrite = false;
              o.material.roughness = 0.12;
              if ('clearcoat' in o.material) o.material.clearcoat = 0.92;
              if ('clearcoatRoughness' in o.material) o.material.clearcoatRoughness = 0.06;
              if ('ior' in o.material) o.material.ior = 1.56;
              o.material.envMapIntensity = 1.55;
              o.castShadow = false;
              o.renderOrder = 4;
            }
          }
        });

        this._setupRampChasers(gltf.scene);

        // Collega i due nuovi Respingitori (Slingshot) arrotondati per rinculo e cambio colore dinamico
        for (const [idx, sl] of this.layout.slingshots.entries()) {
          const slObj = gltf.scene.getObjectByName(`Hardware_${sl.id}`);
          if (!slObj) continue;
          const glowMats = [];
          const rubberMats = [];
          slObj.traverse(c => {
            if (!c.isMesh) return;
            const mats = Array.isArray(c.material) ? c.material : [c.material];
            const cloned = mats.map(m => {
              if (!m) return m;
              const nm = m.name || '';
              if (nm.includes('SlingNeon')) {
                const cm = m.clone();
                glowMats.push(cm);
                return cm;
              }
              if (nm.includes('SlingSilicone')) {
                const cm = m.clone();
                rubberMats.push(cm);
                return cm;
              }
              return m;
            });
            c.material = Array.isArray(c.material) ? cloned : cloned[0];
          });
          const initIdx = idx === 0 ? 0 : 1;
          const initHex = BUMPER_PALETTE[initIdx];
          const kickDirX = sl.id.includes('left') ? 0.85 : -0.85;
          const kickDirZ = -0.52;
          this.slingshotStates.set(sl.id, {
            mesh: slObj,
            baseX: slObj.position.x,
            baseY: slObj.position.y,
            baseZ: slObj.position.z,
            kickDirX,
            kickDirZ,
            pulse: 0,
            glowMats,
            rubberMats,
            hueIdx: initIdx,
            hex: initHex,
            curCol: new THREE.Color(initHex),
            targetCol: new THREE.Color(initHex),
            nextShiftT: 4.0 + idx * 2.1,
            pool: this._makeLightPool(
              (sl.pts[0][0] + sl.pts[1][0] + sl.pts[2][0]) / 3,
              (sl.pts[0][1] + sl.pts[1][1] + sl.pts[2][1]) / 3,
              0.15, 0.17, initHex,
            ),
          });
        }

        this.scene.add(gltf.scene);
        this._markReady('hardware');
      },
      undefined,
      () => this._markReady('hardware'),
    );

    loader.load(
      './assets/dynamic_toys_2049.glb?v=19',
      gltf => {
        const byName = new Map();
        gltf.scene.traverse(o => {
          if (o.name) byName.set(o.name, o);
        });

        const prep = root => {
          root.traverse(c => {
            if (c.isMesh) {
              c.castShadow = true;
              c.receiveShadow = true;
            }
          });
        };

        // 3 Jet Bumper sfaccettati Voight-Kampff con materiali clonati per cambio colore dinamico
        const bNames = ['Toy_Bumper_Amber', 'Toy_Bumper_Cyan', 'Toy_Bumper_Magenta'];
        this.layout.bumpers.forEach((bm, idx) => {
          const tpl = byName.get(bNames[idx % bNames.length]);
          if (tpl) {
            const inst = tpl.clone();
            inst.position.set(bm.x, 0.0, bm.z);
            const glowMats = [];
            const jewelMats = [];
            inst.traverse(c => {
              if (!c.isMesh) return;
              c.castShadow = true;
              c.receiveShadow = true;
              const mats = Array.isArray(c.material) ? c.material : [c.material];
              const cloned = mats.map(m => {
                if (!m) return m;
                const mName = m.name || '';
                if (mName.includes('Neon')) {
                  const cm = m.clone();
                  glowMats.push(cm);
                  return cm;
                }
                if (mName.includes('Acrylic')) {
                  const cm = m.clone();
                  jewelMats.push(cm);
                  return cm;
                }
                return m;
              });
              c.material = Array.isArray(c.material) ? cloned : cloned[0];
            });
            const initHex = BUMPER_PALETTE[idx % BUMPER_PALETTE.length];
            this.scene.add(inst);
            this.bumperMeshes.set(bm.id, inst);
            this.bumperPulses.set(bm.id, 0);
            this.bumperStates.set(bm.id, {
              glowMats,
              jewelMats,
              hueIdx: idx % BUMPER_PALETTE.length,
              hex: initHex,
              curCol: new THREE.Color(initHex),
              targetCol: new THREE.Color(initHex),
              nextShiftT: 3.6 + idx * 1.5,
              pool: this._makeLightPool(bm.x, bm.z, 0.16, 0.16, initHex),
            });
          }
        });

        // 2 Flipper neon: materiali clonati per flipper, colore vivo + pozza di luce + scia dello scatto
        for (const fl of this.layout.flippers) {
          const tpl = byName.get(fl.id === 'left' ? 'Toy_Flipper_L' : 'Toy_Flipper_R');
          if (tpl) {
            const inst = tpl.clone();
            inst.position.set(fl.pivotX, 0.0, fl.pivotZ);
            prep(inst);
            this.scene.add(inst);
            this.flipperMeshes.set(fl.id, inst);
            this._setupFlipperNeon(fl, inst);
          }
        }

        // Incrociatore sospeso sulla piazzola (pezzo mobile: galleggia e ha luci vive)
        const carTpl = byName.get('Toy_HoverCruiser');
        if (carTpl) {
          const inst = carTpl.clone();
          prep(inst);
          this._setupCruiser(inst);
        }

        // 4 Drop Target BASELINE con targhetta serigrafata C-E-L-S sul fronte
        const dtTpl = byName.get('Toy_DropTarget');
        if (dtTpl) {
          for (const dt of this.layout.dropTargets) {
            const inst = dtTpl.clone();
            inst.position.set(dt.x, 0.0, dt.z);
            inst.rotation.y = Math.atan2(dt.nx, dt.nz);
            const decal = this._makeDropTargetDecal(dt.label || '');
            if (decal) inst.add(decal);
            prep(inst);
            this.scene.add(inst);
            this.dropMeshes.set(dt.id, inst);
          }
        }

        // Spinner Blade
        const spTpl = byName.get('Toy_SpinnerBlade');
        if (spTpl) {
          const inst = spTpl.clone();
          inst.position.set(this.layout.spinner.x, 0.0, this.layout.spinner.z);
          prep(inst);
          this.scene.add(inst);
          this.spinnerMesh = inst;
        }

        // Plunger
        const plTpl = byName.get('Toy_Plunger');
        if (plTpl) {
          const inst = plTpl.clone();
          inst.position.set(this.layout.plunger.x, 0.0, this.layout.plunger.restZ);
          prep(inst);
          this.scene.add(inst);
          this.plungerMesh = inst;
        }

        this._markReady('toys');
      },
      undefined,
      () => this._markReady('toys'),
    );
  }

  _makeDropTargetDecal(label) {
    if (!label) return null;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#120d0a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#ff9a3c';
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, 112, 112);
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 96, 96);

    ctx.fillStyle = '#ffe3b3';
    ctx.font = '800 76px "Bahnschrift", "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ff8c28';
    ctx.shadowBlur = 10;
    ctx.fillText(String(label).slice(0, 2), 64, 68);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.75,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.90,
      clearcoatRoughness: 0.06,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.020, 0.020), mat);
    m.position.set(0.0, 0.0125, 0.0040);
    return m;
  }

  triggerFlasher(x, z, colorHex, strength = 1.0) {
    this.voltageSag = Math.min(0.42, this.voltageSag + 0.14 * strength);
    let slot = this.flashers.find(f => f.life <= 0);
    if (!slot) slot = this.flashers[0];
    slot.light.color.set(colorHex);
    slot.light.position.set(x, 0.065, z);
    if (slot.shaft) {
      slot.shaft.material.color.set(colorHex);
      slot.shaft.position.set(x, 0.08, z);
      slot.shaft.rotation.y = Math.random() * Math.PI * 2;
    }
    slot.peak = 1.45 * strength;
    slot.life = slot.maxLife;
  }

  // --- Inseguitore di luce sulle strisce LED delle rampe ---------------------
  // Le strisce `RampLED*` hanno UV u = 0..1 lungo la rampa: una texture a impulsi ripetuta scorre su u.
  _setupRampChasers(root) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 4;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 256, 4);
    // un impulso con la coda: testa piena, sfuma all'indietro
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.00, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.25)');
    g.addColorStop(0.90, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.97, 'rgba(255,255,255,1.0)');
    g.addColorStop(1.00, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 4);
    const base = new THREE.CanvasTexture(c);
    base.colorSpace = THREE.SRGBColorSpace;
    base.wrapS = THREE.RepeatWrapping;
    base.wrapT = THREE.ClampToEdgeWrapping;

    this.rampChasers = new Map();
    const byMat = new Map();
    root.traverse(o => {
      if (!o.isMesh || !o.material?.name?.includes('RampLED')) return;
      const key = o.material.name.includes('Amber') ? 'las_vegas' : 'rain_district';
      if (!byMat.has(key)) {
        const tex = base.clone();
        tex.needsUpdate = true;
        tex.repeat.set(5, 1);
        const m = o.material.clone();
        const col = m.emissive ? m.emissive.clone() : new THREE.Color(0xffffff);
        m.emissiveMap = tex;
        m.emissive = col;
        m.color.setRGB(0.02, 0.02, 0.025);
        m.toneMapped = false;
        byMat.set(key, { mat: m, tex, speed: 0.35, boost: 0 });
      }
      o.material = byMat.get(key).mat;
    });
    this.rampChasers = byMat;
  }

  triggerRampChaser(id) {
    const ch = this.rampChasers?.get(id);
    if (ch) ch.boost = 1;
  }

  _updateRampChasers(dt) {
    if (!this.rampChasers) return;
    const lvl = Math.max(0.15, this._neonScale ?? 1);
    for (const ch of this.rampChasers.values()) {
      ch.boost = Math.max(0, ch.boost - dt * 0.55);
      // verso: dall'imbocco (u = 0) all'uscita, come la pallina
      ch.tex.offset.x -= dt * (ch.speed + ch.boost * 3.2);
      ch.mat.emissiveIntensity = (1.1 + ch.boost * 2.8) * lvl;
    }
  }

  // --- Pozze di luce dal vivo ------------------------------------------------
  // La luce degli oggetti che cambiano colore non si può cuocere: la fa una macchia additiva
  // sul piano, col colore e l'intensità del momento (bumper, slingshot; i flipper hanno la loro).
  _poolTexture() {
    if (this._poolTex) return this._poolTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 63);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.62)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    g.addColorStop(0.78, 'rgba(255,255,255,0.05)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    this._poolTex = new THREE.CanvasTexture(c);
    this._poolTex.colorSpace = THREE.SRGBColorSpace;
    return this._poolTex;
  }

  _makeLightPool(x, z, w, h, hex) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: this._poolTexture(),
        color: new THREE.Color(hex),
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.0014, z);
    mesh.renderOrder = 2;
    this.scene.add(mesh);
    return mesh;
  }

  // --- Flipper neon -------------------------------------------------------
  // Ogni flipper ha: tubo/barra/iride `FlipperNeon`, gomma `FlipperSilicone`,
  // una pozza di luce additiva sotto (figlia del flipper, ruota con lui) e una
  // scia a ventaglio fra l'angolo di riposo e quello attivo, accesa solo durante lo scatto.
  _flipperGlowTexture() {
    if (this._flGlowTex) return this._flGlowTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.translate(128, 48);
    ctx.scale(1, 0.375);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 128);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-128, -128, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._flGlowTex = tex;
    return tex;
  }

  _setupFlipperNeon(fl, inst) {
    const neonMats = [];
    const siliconeMats = [];
    inst.traverse(c => {
      if (!c.isMesh) return;
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      const cloned = mats.map(m => {
        if (!m) return m;
        const nm = m.name || '';
        if (nm.includes('FlipperNeon')) {
          const cm = m.clone();
          neonMats.push(cm);
          return cm;
        }
        if (nm.includes('FlipperSilicone')) {
          const cm = m.clone();
          siliconeMats.push(cm);
          return cm;
        }
        return m;
      });
      c.material = Array.isArray(c.material) ? cloned : cloned[0];
    });

    const len = fl.length;
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(len + 0.075, 0.062),
      new THREE.MeshBasicMaterial({
        map: this._flipperGlowTexture(),
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(len * 0.45, 0.0016, 0);
    pool.renderOrder = 3;
    inst.add(pool);

    // Scia a ventaglio: N spicchi fra angolo di riposo e attivo, intensità per vertice aggiornata ogni frame
    const N = 28;
    const a0 = THREE.MathUtils.degToRad(Math.min(fl.restAngleDeg, fl.activeAngleDeg));
    const a1 = THREE.MathUtils.degToRad(Math.max(fl.restAngleDeg, fl.activeAngleDeg));
    // Tre anelli (interno, picco verso la punta, esterno a zero) così la scia non ha bordi netti
    const RADII = [fl.baseRadius * 0.9, len * 0.82, len + fl.tipRadius * 2.4];
    const R = RADII.length;
    const pos = new Float32Array((N + 1) * R * 3);
    const col = new Float32Array((N + 1) * R * 3);
    const angles = new Float32Array(N + 1);
    const idx = [];
    for (let i = 0; i <= N; i++) {
      const a = a0 + (a1 - a0) * (i / N);
      angles[i] = a;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let r = 0; r < R; r++) pos.set([ca * RADII[r], 0, sa * RADII[r]], (i * R + r) * 3);
      if (i < N) {
        for (let r = 0; r < R - 1; r++) {
          const k = i * R + r;
          idx.push(k, k + R, k + 1, k + 1, k + R, k + R + 1);
        }
      }
    }
    const sweepGeo = new THREE.BufferGeometry();
    sweepGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sweepGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    sweepGeo.setIndex(idx);
    const sweep = new THREE.Mesh(
      sweepGeo,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    );
    sweep.position.set(fl.pivotX, 0.0122, fl.pivotZ);
    sweep.renderOrder = 5;
    sweep.frustumCulled = false;
    this.scene.add(sweep);

    const hueIdx = fl.id === 'left' ? 0 : 1; // ambra a sinistra, ciano a destra come i lati del tavolo
    const hex = BUMPER_PALETTE[hueIdx];
    if (!this.flipperStates) this.flipperStates = new Map();
    this.flipperStates.set(fl.id, {
      neonMats,
      siliconeMats,
      pool,
      sweep,
      angles,
      hueIdx,
      curCol: new THREE.Color(hex),
      targetCol: new THREE.Color(hex),
      phase: hueIdx * 1.9,
      pulse: 0,
      hitCooldown: 0,
      lagAngle: null,
      sweepEnergy: 0,
    });
  }

  // Chiamata da main.js sull'evento fisico `flipperHit`: lampo bianco-caldo e colore successivo.
  // La fisica emette l'evento a ogni sotto-passo di contatto: il cooldown ne fa un colpo solo.
  triggerFlipperHit(id) {
    const st = this.flipperStates?.get(id);
    if (!st || st.hitCooldown > 0) return null;
    st.hitCooldown = 0.18;
    st.pulse = 1;
    st.hueIdx = (st.hueIdx + 1) % BUMPER_PALETTE.length;
    st.targetCol.set(BUMPER_PALETTE[st.hueIdx]);
    st.curCol.copy(st.targetCol).lerp(this._white || (this._white = new THREE.Color(0xffffff)), 0.6);
    return BUMPER_PALETTE[st.hueIdx];
  }

  _updateFlippersNeon(dt, tSec, phys) {
    if (!this.flipperStates) return;
    const neonScale = this._neonScale ?? 1;
    const white = this._white || (this._white = new THREE.Color(0xffffff));
    const tmp = this._tmpCol || (this._tmpCol = new THREE.Color());
    for (const fl of phys.flippers) {
      const st = this.flipperStates.get(fl.id);
      if (!st) continue;
      // Il colore cambia solo quando il flipper colpisce davvero la pallina (triggerFlipperHit)
      if (st.hitCooldown > 0) st.hitCooldown = Math.max(0, st.hitCooldown - dt);
      st.curCol.lerp(st.targetCol, Math.min(1, dt * 7.0));
      st.pulse = Math.max(0, st.pulse - dt * 3.2);

      const dead = phys.tilted ? 0.18 : 1;
      const breathe = 0.5 + 0.5 * Math.sin(tSec * 1.7 + st.phase);
      const lvl = Math.max(0.12, neonScale) * dead;
      const hot = st.pulse * st.pulse;

      tmp.copy(st.curCol).lerp(white, hot * 0.45);
      for (const m of st.neonMats) {
        m.color.copy(tmp);
        if (m.emissive) m.emissive.copy(tmp);
        m.emissiveIntensity = (1.75 + breathe * 0.35 + hot * 2.6) * lvl;
      }
      for (const m of st.siliconeMats) {
        m.color.copy(st.curCol).multiplyScalar(0.42).lerp(white, 0.06);
        if (m.emissive) m.emissive.copy(st.curCol);
        m.emissiveIntensity = (0.26 + breathe * 0.07 + hot * 1.0) * lvl;
      }
      st.pool.material.color.copy(st.curCol);
      st.pool.material.opacity = (0.26 + breathe * 0.06 + hot * 0.55) * lvl;

      // Scia: illumina lo spicchio fra l'angolo attuale e un angolo «in ritardo» che lo insegue
      if (st.lagAngle === null) st.lagAngle = fl.angle;
      const swing = Math.abs(fl.omega);
      if (swing > 4) st.sweepEnergy = Math.min(1, st.sweepEnergy + dt * 14);
      else st.sweepEnergy = Math.max(0, st.sweepEnergy - dt * 5.5);
      st.lagAngle += (fl.angle - st.lagAngle) * Math.min(1, dt * 9);
      const lo = Math.min(fl.angle, st.lagAngle);
      const hi = Math.max(fl.angle, st.lagAngle);
      const span = Math.max(1e-3, hi - lo);
      const colAttr = st.sweep.geometry.attributes.color;
      const arr = colAttr.array;
      const e = st.sweepEnergy * lvl;
      const RING_GAIN = [0.06, 0.62, 0.0];
      for (let i = 0; i < st.angles.length; i++) {
        const a = st.angles[i];
        let w = 0;
        if (e > 0.002) {
          // più luce sulla paletta, sfuma con dolcezza verso la coda della scia e oltre la paletta
          const fromBlade = Math.abs(a - fl.angle);
          const behind = (a - fl.angle) * (st.lagAngle - fl.angle) >= 0;
          const reach = behind ? span + 0.05 : 0.05;
          const t = Math.max(0, 1 - fromBlade / reach);
          w = t * t * (3 - 2 * t) * e;
        }
        for (let r = 0; r < RING_GAIN.length; r++) {
          const g = w * RING_GAIN[r];
          const o = (i * RING_GAIN.length + r) * 3;
          arr[o] = tmp.r * g; arr[o + 1] = tmp.g * g; arr[o + 2] = tmp.b * g;
        }
      }
      colAttr.needsUpdate = true;
      st.sweep.visible = e > 0.002;
    }
  }

  // --- Incrociatore sospeso ----------------------------------------------
  _setupCruiser(inst) {
    const sp = this.layout.setpieces.spinnerCar;
    const byMat = {};
    inst.traverse(c => {
      if (!c.isMesh) return;
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      const cloned = mats.map(m => {
        const nm = m?.name || '';
        const key = ['CarBeaconA', 'CarBeaconB', 'CarNeon', 'CarThrust', 'CarCanopy', 'CarHeadlight', 'CarTail'].find(k => nm.includes(k));
        if (!key) return m;
        if (!byMat[key]) byMat[key] = m.clone();
        return byMat[key];
      });
      c.material = Array.isArray(c.material) ? cloned : cloned[0];
    });
    inst.position.set(sp.x, sp.y, sp.z);
    inst.rotation.y = -(sp.yaw || 0.48);
    this.scene.add(inst);
    this.cruiser = {
      mesh: inst,
      baseY: sp.y,
      baseYaw: inst.rotation.y,
      mats: byMat,
      neonCol: new THREE.Color(BUMPER_PALETTE[1]),
      neonTarget: new THREE.Color(BUMPER_PALETTE[1]),
      hueIdx: 1,
      nextShiftT: 4.0,
    };
  }

  _updateCruiser(dt, tSec, wave) {
    const cr = this.cruiser;
    if (!cr) return;
    const lvl = Math.max(0.15, this._neonScale ?? 1);

    // Galleggiamento: su e giù, rollio e beccheggio lenti e sfasati
    cr.mesh.position.y = cr.baseY + 0.0024 * Math.sin(tSec * 1.25) + 0.0008 * Math.sin(tSec * 3.1);
    cr.mesh.rotation.x = 0.018 * Math.sin(tSec * 0.9 + 1.2);
    cr.mesh.rotation.z = 0.022 * Math.sin(tSec * 1.1);
    cr.mesh.rotation.y = cr.baseYaw + 0.02 * Math.sin(tSec * 0.37);

    const m = cr.mats;
    // Lampeggianti alternati a doppio colpo, come le barre luminose vere
    const phase = (tSec * 1.6) % 1;
    const dbl = t => (t < 0.08 || (t > 0.16 && t < 0.24) ? 1 : 0);
    const a = dbl(phase);
    const b = dbl((phase + 0.5) % 1);
    if (m.CarBeaconA) m.CarBeaconA.emissiveIntensity = (0.25 + 4.2 * a) * lvl;
    if (m.CarBeaconB) m.CarBeaconB.emissiveIntensity = (0.25 + 4.2 * b) * lvl;

    // Strisce neon: stessa palette del tavolo, scorrono lente
    if (tSec >= cr.nextShiftT) {
      cr.hueIdx = (cr.hueIdx + 1) % BUMPER_PALETTE.length;
      cr.neonTarget.set(BUMPER_PALETTE[cr.hueIdx]);
      cr.nextShiftT = tSec + 6.5;
    }
    cr.neonCol.lerp(cr.neonTarget, Math.min(1, dt * 1.6));
    if (m.CarNeon) {
      m.CarNeon.color.copy(cr.neonCol);
      m.CarNeon.emissive?.copy(cr.neonCol);
      m.CarNeon.emissiveIntensity = 2.1 * lvl;
    }
    // Bocche delle ventole: pulsano col regime dei motori (più vive quando gira lo spinner)
    if (m.CarThrust) m.CarThrust.emissiveIntensity = (2.0 + 0.5 * Math.abs(wave) + 0.25 * Math.sin(tSec * 23)) * lvl;
    if (m.CarCanopy) m.CarCanopy.emissiveIntensity = (0.30 + 0.06 * Math.sin(tSec * 2.3)) * lvl;
    if (m.CarHeadlight) m.CarHeadlight.emissiveIntensity = 3.2 * lvl;
    if (m.CarTail) m.CarTail.emissiveIntensity = 1.8 * lvl;
  }

  triggerBumperPulse(id) {
    this.bumperPulses.set(id, 1.0);
    const st = this.bumperStates.get(id);
    if (st) {
      st.hueIdx = (st.hueIdx + 1) % BUMPER_PALETTE.length;
      st.hex = BUMPER_PALETTE[st.hueIdx];
      st.targetCol.set(st.hex);
      st.curCol.set(st.hex);
      return st.hex;
    }
    return null;
  }

  triggerSlingshotPulse(id) {
    const st = this.slingshotStates.get(id);
    if (!st) return null;
    st.pulse = 1.0;
    st.hueIdx = (st.hueIdx + 1) % BUMPER_PALETTE.length;
    st.hex = BUMPER_PALETTE[st.hueIdx];
    st.targetCol.set(st.hex);
    st.curCol.set(st.hex);
    return st.hex;
  }

  triggerRecoil(ix, iy, iz) {
    this.recoilVel.x += ix;
    this.recoilVel.y += iy;
    this.recoilVel.z += iz;
  }

  triggerLightShow(name, dur = 1.2) {
    this.lightShow = { name, t: 0, dur };
  }

  setCameraMode(mode, instant = false) {
    if (mode === 'play' || mode === 'cabinet' || mode === 'show') {
      this.cameraMode = mode;
      this.applyCameraPreset(instant);
    }
  }

  cycleCameraMode() {
    const order = ['play', 'cabinet', 'show'];
    const labels = { play: 'Gioco', cabinet: 'Intero', show: '3/4' };
    const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.setCameraMode(next, false);
    return labels[next];
  }

  applyCameraPreset(instant = false) {
    const aspect = this.camera.aspect || 1.6;
    const mobile = aspect < 0.85;
    if (this.cameraMode === 'cabinet') {
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(47 + (0.85 - aspect) * 26, 47, 58);
        this.camBasePos.set(0.0, 1.52, 1.56);
        this.camBaseTarget.set(0.0, 0.03, -0.05);
      } else {
        this.camTargetFov = 44;
        this.camBasePos.set(0.0, 1.54, 1.62);
        this.camBaseTarget.set(0.0, 0.02, -0.05);
      }
    } else if (this.cameraMode === 'show') {
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(49 + (0.85 - aspect) * 26, 49, 60);
        this.camBasePos.set(0.18, 1.56, 1.62);
        this.camBaseTarget.set(0.0, 0.02, -0.05);
      } else {
        this.camTargetFov = 44;
        this.camBasePos.set(0.26, 1.58, 1.68);
        this.camBaseTarget.set(0.0, 0.00, -0.05);
      }
    } else {
      // Visuale predefinita 'play': stretta sul solo piano di gioco (~90% dell'altezza utile sia su desktop sia su mobile portrait)
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(45 + (0.85 - aspect) * 21, 45, 54);
        this.camBasePos.set(0.0, 1.46, 0.60);
        this.camBaseTarget.set(0.0, 0.01, 0.015);
      } else {
        this.camTargetFov = 42;
        this.camBasePos.set(0.0, 0.86, 0.88);
        this.camBaseTarget.set(0.0, 0.01, 0.145);
      }
    }
    if (instant) {
      this.camCurPos.copy(this.camBasePos);
      this.camCurTarget.copy(this.camBaseTarget);
      this.camera.fov = this.camTargetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  setQaCamera(mode) {
    if (mode === 'closeup') {
      this.camBasePos.set(0.0, 0.62, 0.58);
      this.camBaseTarget.set(-0.01, 0.01, -0.06);
      this.camTargetFov = 36;
      this.camCurPos.copy(this.camBasePos);
      this.camCurTarget.copy(this.camBaseTarget);
      this.camera.fov = 36;
      this.camera.updateProjectionMatrix();
    } else if (mode === 'plunger') {
      this.camBasePos.set(0.18, 0.24, 0.64);
      this.camBaseTarget.set(0.247, 0.015, 0.480);
      this.camTargetFov = 30;
      this.camCurPos.copy(this.camBasePos);
      this.camCurTarget.copy(this.camBaseTarget);
      this.camera.fov = 30;
      this.camera.updateProjectionMatrix();
    } else {
      if (mode === 'play' || mode === 'cabinet' || mode === 'show') {
        this.cameraMode = mode;
      }
      this.applyCameraPreset(true);
    }
  }

  update(dt, tSec, phys, lightsMap) {
    // Aggiorna palle + rotazione quaternion + ombra analitica nel piano + luce riflesso + scia
    if (this.ballGlintLight) {
      const b0 = phys.balls[0];
      if (b0) {
        this.ballGlintLight.position.set(b0.x, b0.y + 0.014, b0.z);
        this.ballGlintLight.intensity = 0.085;
      } else {
        this.ballGlintLight.intensity = 0;
      }
    }
    for (let i = 0; i < MAX_BALLS; i++) {
      const m = this.ballMeshes[i];
      const b = phys.balls[i];
      if (!b) {
        m.visible = false;
        if (this.pfUniforms?.uBallPos?.value[i]) {
          this.pfUniforms.uBallPos.value[i].set(0, 0, 0, 0);
        }
        this.trailHistory[i].length = 0;
        for (const tm of this.trailMeshes[i]) tm.visible = false;
        if (this.ballStreaks?.[i]) this.ballStreaks[i].visible = false;
        continue;
      }
      m.visible = true;
      m.position.set(b.x, b.y, b.z);
      m.quaternion.set(b.quat[0], b.quat[1], b.quat[2], b.quat[3]);
      if (this.pfUniforms?.uBallPos?.value[i]) {
        this.pfUniforms.uBallPos.value[i].set(b.x, b.y, b.z, 1);
      }

      const spd = Math.hypot(b.vx, b.vz);
      const hist = this.trailHistory[i];
      hist.unshift({ x: b.x, y: b.y, z: b.z });
      if (hist.length > 7) hist.pop();
      // Scia luminosa sopra 1,5 m/s: si allunga con la velocità, sul piano (in rampa restano le perle)
      const streak = this.ballStreaks?.[i];
      const fast = !b.onRamp && spd > 1.5;
      if (streak) {
        streak.visible = fast;
        if (fast) {
          const k = Math.min(1, (spd - 1.5) / 1.6);
          const len = 0.018 + k * 0.075;
          const r = this.layout.table.ballRadius;
          streak.scale.set(r * 2.1, len, 1);
          streak.rotation.set(-Math.PI / 2, Math.atan2(-b.vx, -b.vz), 0);
          streak.position.set(b.x - (b.vx / spd) * len * 0.5, b.y, b.z - (b.vz / spd) * len * 0.5);
          streak.material.opacity = 0.45 + 0.55 * k;
        }
      }
      const showTrail = b.onRamp;
      for (let s = 0; s < this.trailMeshes[i].length; s++) {
        const tm = this.trailMeshes[i][s];
        const hp = hist[s + 1];
        if (!showTrail || !hp) {
          tm.visible = false;
        } else {
          tm.visible = true;
          tm.position.set(hp.x, hp.y, hp.z);
          const fade = 1 - s / 7;
          tm.scale.setScalar(0.72 * fade);
          tm.material.opacity = 0.24 * fade;
        }
      }
    }

    // Flippers
    for (const fl of phys.flippers) {
      const mesh = this.flipperMeshes.get(fl.id);
      if (mesh) mesh.rotation.y = -fl.angle;
    }
    this._updateFlippersNeon(dt, tSec, phys);
    this._updateRampChasers(dt);

    // Drop targets
    for (const dtObj of phys.dropTargets) {
      const mesh = this.dropMeshes.get(dtObj.id);
      if (mesh) {
        const targetY = dtObj.up ? 0.0 : -0.024;
        mesh.position.y += (targetY - mesh.position.y) * Math.min(1, dt * 22);
      }
    }

    // Spinner & Plunger
    if (this.spinnerMesh) {
      this.spinnerMesh.rotation.x = phys.spinnerAngle;
    }
    if (this.plungerMesh) {
      this.plungerMesh.position.z = this.layout.plunger.restZ + phys.plungerPull * this.layout.plunger.maxPull;
    }

    // Bumper pulse + cambio colore dinamico (sia ai colpi sia periodicamente nel tempo)
    for (const [id, mesh] of this.bumperMeshes.entries()) {
      let pulse = this.bumperPulses.get(id) || 0;
      if (pulse > 0) {
        pulse = Math.max(0, pulse - dt * 6.5);
        this.bumperPulses.set(id, pulse);
      }
      const s = 1 + pulse * 0.14;
      mesh.scale.set(s, 1 + pulse * 0.10, s);
      mesh.position.y = -pulse * 0.0035;

      const st = this.bumperStates.get(id);
      if (st) {
        if (tSec >= st.nextShiftT) {
          st.hueIdx = (st.hueIdx + 1) % BUMPER_PALETTE.length;
          st.hex = BUMPER_PALETTE[st.hueIdx];
          st.targetCol.set(st.hex);
          st.nextShiftT = tSec + 4.2 + (st.hueIdx % 3) * 0.9;
        }
        st.curCol.lerp(st.targetCol, Math.min(1, dt * 5.5));
        const glowInt = 1.32 + pulse * 1.15;
        for (const gm of st.glowMats) {
          gm.color.copy(st.curCol);
          if (gm.emissive) gm.emissive.copy(st.curCol);
          gm.emissiveIntensity = glowInt;
        }
        for (const jm of st.jewelMats) {
          jm.color.copy(st.curCol).multiplyScalar(0.32);
          if (jm.emissive) jm.emissive.copy(st.curCol);
          jm.emissiveIntensity = 0.34 + pulse * 0.65;
        }
        if (st.pool) {
          st.pool.material.color.copy(st.curCol);
          st.pool.material.opacity = (0.20 + pulse * 0.55) * Math.max(0.12, this._neonScale ?? 1);
          st.pool.scale.setScalar(1 + pulse * 0.18);
        }
      }
    }

    // Respingitori (Slingshot) pulse + cambio colore dinamico (ai colpi e periodicamente nel tempo)
    for (const st of this.slingshotStates.values()) {
      if (st.pulse > 0) {
        st.pulse = Math.max(0, st.pulse - dt * 8.5);
      }
      st.mesh.position.set(
        st.baseX + st.kickDirX * st.pulse * 0.0032,
        st.baseY + st.pulse * 0.0018,
        st.baseZ + st.kickDirZ * st.pulse * 0.0032,
      );
      if (tSec >= st.nextShiftT) {
        st.hueIdx = (st.hueIdx + 1) % BUMPER_PALETTE.length;
        st.hex = BUMPER_PALETTE[st.hueIdx];
        st.targetCol.set(st.hex);
        st.nextShiftT = tSec + 4.8 + (st.hueIdx % 2) * 1.1;
      }
      st.curCol.lerp(st.targetCol, Math.min(1, dt * 5.0));
      const glowInt = 1.25 + st.pulse * 1.35;
      for (const gm of st.glowMats) {
        gm.color.copy(st.curCol);
        if (gm.emissive) gm.emissive.copy(st.curCol);
        gm.emissiveIntensity = glowInt;
      }
      for (const rm of st.rubberMats) {
        rm.color.copy(st.curCol).lerp(new THREE.Color(0xffffff), 0.18);
        if (rm.emissive) rm.emissive.copy(st.curCol);
        rm.emissiveIntensity = 0.52 + st.pulse * 0.90;
      }
      if (st.pool) {
        st.pool.material.color.copy(st.curCol);
        st.pool.material.opacity = (0.16 + st.pulse * 0.6) * Math.max(0.12, this._neonScale ?? 1);
      }
    }

    // Insert halos & light show
    if (this.lightShow) {
      this.lightShow.t += dt;
      if (this.lightShow.t >= this.lightShow.dur) this.lightShow = null;
    }
    // Attract mode (in attesa o a fine partita): giochi di luce sugli inserti che cambiano ogni 7 secondi
    const attractPat = this.attract ? Math.floor(tSec / 7) % 3 : -1;
    for (const [id, halo] of this.insertHalos.entries()) {
      const mode = lightsMap?.[id] || 'off';
      let level = modeLevel(mode, tSec);
      if (attractPat >= 0) {
        const px = halo.position.x, pz = halo.position.z;
        let w;
        if (attractPat === 0) w = 0.5 + 0.5 * Math.sin(tSec * 4.2 + pz * 16); // onda che sale dal fondo
        else if (attractPat === 1) w = 0.5 + 0.5 * Math.sin(tSec * 3.4 - px * 22); // da sinistra a destra
        else w = Math.sin(tSec * 9 + (px * 97 + pz * 61) * 13) > 0.55 ? 1 : 0.1; // scintille casuali
        level = 0.08 + 1.9 * w * w;
      }
      if (this.lightShow) {
        level = Math.max(level, 0.8 + 0.9 * (0.5 + 0.5 * Math.sin(this.lightShow.t * 28 + halo.position.z * 9)));
      }
      halo.material.opacity = Math.min(0.88, 0.08 + level * 0.32);
      const sc = 0.92 + level * 0.14;
      halo.scale.setScalar(sc);
      const lens = this.insertLenses?.get(id);
      if (lens) {
        const lv = Math.min(2.2, level);
        const on = Math.min(1, lv / 1.25);
        // spento = plastica colorata non illuminata; acceso = si accende dal centro
        lens.material.color.setScalar(0.46 + 0.34 * on);
        lens.material.emissiveIntensity = (0.10 + lv * 1.0) * Math.max(0.12, this._neonScale ?? 1);
      }
    }

    // Flasher decay, Voltage Sag & vero Blackout EMP
    if (this.voltageSag > 0) {
      this.voltageSag = Math.max(0, this.voltageSag - dt * 2.6);
    }
    let giScale = 1 - this.voltageSag;
    let neonScale = 0.78 + 0.22 * giScale;
    if (this.lightShow?.name === 'blackout') {
      if (this.lightShow.t < 0.34) {
        giScale *= 0.12;
        neonScale *= 0.10;
      } else {
        const pulse = 0.65 + 0.55 * Math.sin(this.lightShow.t * 32);
        neonScale *= pulse;
      }
    }
    this.hemi.intensity = 0.18 * giScale;
    this.keyLight.intensity = 0.46 * giScale;
    if (this.frontFill) this.frontFill.intensity = 1.65 * (0.55 + 0.45 * giScale);
    this.neonAmber.intensity = 4.4 * neonScale;
    this.neonCyan.intensity = 4.4 * neonScale;
    this.neonTop.intensity = 2.8 * (0.55 + 0.45 * neonScale);
    this.neonMagenta.intensity = 3.0 * neonScale;
    this._neonScale = neonScale;
    // Sfarfallio dei tubi neon: ogni tanto uno balbetta per un attimo, come un neon vero che invecchia
    const fl = this.neonFlicker || (this.neonFlicker = { next: tSec + 7, idx: 0, start: -1, dur: 0 });
    if (tSec >= fl.next && this.neonTubeMats.length) {
      fl.idx = Math.floor(Math.random() * this.neonTubeMats.length);
      fl.start = tSec;
      fl.dur = 0.25 + Math.random() * 0.45;
      fl.next = tSec + 9 + Math.random() * 14;
    }
    this.neonTubeMats.forEach((nt, i) => {
      let k = 1;
      if (i === fl.idx && tSec - fl.start < fl.dur) {
        const u = (tSec - fl.start) * 37;
        k = Math.sin(u) * Math.sin(u * 2.3) > 0.1 ? 1 : 0.18;
      }
      nt.mat.emissiveIntensity = nt.base * Math.max(0.10, neonScale) * k;
    });
    if (this.rainUniforms) this.rainUniforms.uTime.value = tSec;
    if (this.dmdUniforms) this.dmdUniforms.uTime.value = tSec;
    if (this.filmPass) this.filmPass.uniforms.uTime.value = tSec;

    for (const f of this.flashers) {
      if (f.life > 0) {
        f.life = Math.max(0, f.life - dt);
        const k = f.life / f.maxLife;
        f.light.intensity = f.peak * k * k;
        if (f.shaft) {
          f.shaft.visible = true;
          f.shaft.material.opacity = Math.min(0.32, 0.20 * f.peak) * k;
          f.tex.offset.y -= dt * 0.9;
          f.tex.offset.x += dt * 0.15;
        }
      } else {
        f.light.intensity = 0;
        if (f.shaft) f.shaft.visible = false;
      }
    }

    // Foschia volumetrica animata sul piano + bocchette di vapore continue + inserti Protocollo sbloccati
    if (this.hazePulse.amber > 0) this.hazePulse.amber = Math.max(0, this.hazePulse.amber - dt * 0.65);
    if (this.hazePulse.cyan > 0) this.hazePulse.cyan = Math.max(0, this.hazePulse.cyan - dt * 0.65);
    for (const hp of this.hazePlanes) {
      const boost = hp.side === 'amber' ? this.hazePulse.amber : this.hazePulse.cyan;
      hp.mesh.position.x = hp.baseX + Math.sin(tSec * 0.42 + hp.phase) * 0.028;
      hp.mesh.position.z = hp.baseZ + Math.cos(tSec * 0.31 + hp.phase) * 0.022;
      hp.mesh.rotation.z = tSec * hp.speed * 0.22;
      hp.mesh.material.opacity = Math.min(0.13, (hp.baseOp + boost * 0.045) * (0.55 + 0.45 * neonScale));
    }

    // Emettitore periodico di sbuffi discreti di fumo/vapore dalle bocchette sul tavolo
    this.ventTimer -= dt;
    if (this.ventTimer <= 0) {
      this.ventTimer = 0.52;
      const vents = [
        [0.012, -0.148, '#8ad8f8', 0.078],
        [-0.182, -0.345, '#ff9c44', 0.075],
        [-0.200, 0.285, '#ff8e36', 0.080],
        [0.175, 0.285, '#38dcff', 0.080],
      ];
      const [vx, vz, vc, vs] = vents[this.ventIdx % vents.length];
      this.ventIdx += 1;
      this.spawnSteamBurst(vx, vz, vc, 1, vs);
    }

    for (const st of this.steamPool) {
      if (st.life <= 0) continue;
      st.life -= dt;
      if (st.life <= 0) {
        st.mesh.visible = false;
      } else {
        const p = 1 - st.life / st.maxLife;
        st.mesh.position.x += st.vx * dt;
        st.mesh.position.y += st.vy * dt;
        st.mesh.position.z += st.vz * dt;
        const sc = (st.baseScale || 0.08) * (0.75 + p * 1.35);
        st.mesh.scale.setScalar(sc);
        const env = Math.sin(Math.min(1, p) * Math.PI);
        st.mesh.material.opacity = env * 0.17;
      }
    }

    // Animazione inserti segreti dei Protocolli sbloccati sul piano
    for (const pr of this.protocolInserts.values()) {
      if (!pr.unlocked) continue;
      pr.appearAnim = Math.min(1, pr.appearAnim + dt * 2.2);
      const pulse = 0.82 + 0.18 * Math.sin(tSec * 4.2 + pr.x * 12);
      pr.mat.opacity = pr.appearAnim * 0.94 * pulse;
      pr.disc.scale.setScalar(0.65 + 0.35 * pr.appearAnim);
      if (pr.waveAnim > 0) {
        pr.waveAnim = Math.max(0, pr.waveAnim - dt * 1.25);
        const wp = 1 - pr.waveAnim;
        pr.wave.scale.setScalar(0.8 + wp * 2.8);
        pr.waveMat.opacity = pr.waveAnim * 0.78;
      } else {
        pr.wave.visible = false;
      }
    }

    for (const sp of this.sparkPool) {
      if (sp.life <= 0) continue;
      sp.life -= dt;
      if (sp.life <= 0) {
        sp.mesh.visible = false;
      } else {
        sp.vy -= 1.8 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y = Math.max(0.004, sp.mesh.position.y + sp.vy * dt);
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.material.opacity = Math.min(1, (sp.life / sp.maxLife) * 1.15);
      }
    }

    // Caustiche d'acqua dorate Wallace
    if (this.causticsBoost > 0) this.causticsBoost = Math.max(0, this.causticsBoost - dt * 0.45);
    if (this.causticsMat) {
      this.causticsMat.uniforms.uTime.value = tSec;
      this.causticsMat.uniforms.uBoost.value = (0.20 + this.causticsBoost * 0.42) * Math.max(0.25, neonScale);
    }

    // Disco olografico piatto: scansione che gira, tremolio da proiezione, lampo sui progressi
    if (this.holoGroup) {
      const hs = this.holoState;
      if (hs && hs.flash > 0) hs.flash = Math.max(0, hs.flash - dt * 1.6);
      const fl = hs ? hs.flash : 0;
      this.holoScan.rotation.z = -tSec * 1.6;
      const flicker = Math.sin(tSec * 37) > 0.95 ? 0.55 : 1.0;
      const lvl = Math.max(0.15, neonScale);
      this.holoDisc.material.opacity = (0.95 + 0.08 * Math.sin(tSec * 5.3) + fl * 0.6) * flicker * lvl;
      this.holoScan.material.opacity = (0.8 + fl) * lvl;
      this.holoGroup.scale.setScalar(1 + fl * 0.05);
    }

    // Incrociatore sospeso: lampeggianti (più veloci quando gira lo spinner dell'orbita), ventole, galleggiamento
    {
      const rate = 4.2 + Math.min(20, Math.abs(phys.spinnerOmega) * 0.35);
      const wave = Math.sin(tSec * rate);
      if (this.spinnerBeacons) {
        this.spinnerBeacons.underMat.opacity = (0.16 + 0.08 * Math.abs(wave)) * Math.max(0.2, this._neonScale ?? 1);
      }
      this._updateCruiser(dt, tSec, wave);
    }

    // Parallasse morbido sulla palla + rinculo elastico camera
    const focus = phys.balls[0];
    const targetPx = focus ? THREE.MathUtils.clamp(focus.x * 0.085, -0.028, 0.028) : 0;
    const targetPz = focus ? THREE.MathUtils.clamp(focus.z * 0.045, -0.025, 0.025) : 0;
    this.camParallax.x += (targetPx - this.camParallax.x) * Math.min(1, dt * 4.5);
    this.camParallax.z += (targetPz - this.camParallax.z) * Math.min(1, dt * 4.5);

    const kSpring = 155;
    const cDamp = 16;
    for (const ax of ['x', 'y', 'z']) {
      const a = -kSpring * this.recoil[ax] - cDamp * this.recoilVel[ax];
      this.recoilVel[ax] += a * dt;
      this.recoil[ax] += this.recoilVel[ax] * dt;
    }

    const camLerp = Math.min(1, dt * 8.0);
    this.camCurPos.lerp(this.camBasePos, camLerp);
    this.camCurTarget.lerp(this.camBaseTarget, camLerp);
    if (Math.abs(this.camera.fov - this.camTargetFov) > 0.02) {
      this.camera.fov += (this.camTargetFov - this.camera.fov) * camLerp;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      this.camCurPos.x + this.camParallax.x + this.recoil.x + phys.tiltX * 0.28,
      this.camCurPos.y + this.recoil.y,
      this.camCurPos.z + this.camParallax.z + this.recoil.z + phys.tiltZ * 0.22,
    );
    this.camera.lookAt(
      this.camCurTarget.x + this.camParallax.x * 0.35 + phys.tiltX * 0.14,
      this.camCurTarget.y,
      this.camCurTarget.z + this.camParallax.z * 0.35 + phys.tiltZ * 0.12,
    );

    // Mantieni lo sfondo sempre perpendicolare davanti alla camera dietro il mobile
    if (this.backdropMesh) {
      const dir = this._tmpDir;
      this.camera.getWorldDirection(dir);
      const dist = 6.5;
      this.backdropMesh.position.copy(this.camera.position).addScaledVector(dir, dist);
      this.backdropMesh.lookAt(this.camera.position);
      const hVis = 2 * dist * Math.tan((this.camera.fov * Math.PI) / 360);
      const wVis = hVis * this.camera.aspect;
      const imgAspect = 16 / 9;
      let sx = wVis * 1.04;
      let sy = hVis * 1.04;
      if (wVis / hVis < imgAspect) {
        sx = sy * imgAspect;
      } else {
        sy = sx / imgAspect;
      }
      this.backdropMesh.scale.set(sx, sy, 1);
    }

    this._renderBallCube();
    this._renderPlanarReflection();
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.applyCameraPreset(true);
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.setSize(w, h);
    if (this.reflRT && this.reflUniforms) {
      const pr = this.renderer.getPixelRatio();
      const rw = Math.max(4, Math.floor(w * pr * 0.5));
      const rh = Math.max(4, Math.floor(h * pr * 0.5));
      this.reflRT.setSize(rw, rh);
      this.reflUniforms.uReflTexel.value.set(1 / rw, 1 / rh);
    }
  }
}
