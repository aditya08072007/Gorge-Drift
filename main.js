import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  canvas,
  calloutEl,
  scoreEl,
  distEl,
  multEl,
  startOverlay,
  skinsOverlay,
  pauseOverlay,
  gameoverOverlay,
  finalScoreEl,
  bestScoreEl,
  finalDistEl,
  startBtn,
  skinsBtn,
  closeSkinsBtn,
  skinsGridEl,
  coinBalanceEl,
  ownedSkinsCountEl,
  shopCoinsEl,
  musicBtns,
  sfxBtns,
  pauseBtn,
  resumeBtn,
  pauseRestartBtn,
  pauseHomeBtn,
  restartBtn,
  reviveBtn,
  gameoverHomeBtn
} from './dom.js';
import {
  createSandstoneTextures,
  createSandGroundTextures,
  createSoftDustTexture,
  createSunHaloTexture,
  createRibbonTexture
} from './textures.js';
import { audioEngine } from './audio.js';
import { PAPER_SKINS, DAY_CYCLE_KEYS } from './config.js';

const rockTex = createSandstoneTextures();
const groundTex = createSandGroundTextures();
const dustSpriteTex = createSoftDustTexture();
const sunHaloTex = createSunHaloTexture();
const ribbonTex = createRibbonTexture();

// --- Scene & Sky ---
const scene = new THREE.Scene();
const FOG_COLOR = 0xe8b27e;
scene.fog = new THREE.FogExp2(FOG_COLOR, 0.0064);

const skyCanvas = document.createElement('canvas');
skyCanvas.width = 16; skyCanvas.height = 256;
const sctx = skyCanvas.getContext('2d');
const skyGrad = sctx.createLinearGradient(0, 0, 0, 256);
skyGrad.addColorStop(0.0, '#4d6585');
skyGrad.addColorStop(0.34, '#c28460');
skyGrad.addColorStop(0.68, '#f0bc87');
skyGrad.addColorStop(1.0, '#ffe8c2');
sctx.fillStyle = skyGrad;
sctx.fillRect(0, 0, 16, 256);

const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(240, 24, 16),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas), side: THREE.BackSide, fog: false })
);
scene.add(skyDome);

// --- Night Starfield ---
const starCount = 420;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(0.15 + Math.random() * 0.85);
  const r = 210;
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starField = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({ color: 0xfff6dc, size: 1.45, transparent: true, opacity: 0, depthWrite: false, fog: false })
);
scene.add(starField);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 4.8, 11.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.32, 0.65, 0.78);
composer.addPass(bloomPass);

// --- Lighting ---
const hemiLight = new THREE.HemisphereLight(0xfff0d4, 0x6e3b3b, 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffd296, 2.15);
sunLight.position.set(18, 38, -40);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 160;
const sc = 44;
sunLight.shadow.camera.left = -sc; sunLight.shadow.camera.right = sc;
sunLight.shadow.camera.top = sc; sunLight.shadow.camera.bottom = -sc;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x9bc4e2, 0.55);
rimLight.position.set(-22, 16, 25);
scene.add(rimLight);

const sunDisc = new THREE.Mesh(
  new THREE.CircleGeometry(22, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff5d6, transparent: true, opacity: 0.92, fog: false })
);
sunDisc.position.set(8, 22, -215);
scene.add(sunDisc);

const sunHaloSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: sunHaloTex, color: 0xffd599, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  })
);
sunHaloSprite.position.set(8, 22, -212);
sunHaloSprite.scale.set(150, 150, 1);
scene.add(sunHaloSprite);

// --- Materials ---
const sandMat = new THREE.MeshStandardMaterial({ map: groundTex.map, bumpMap: groundTex.bumpMap, bumpScale: 0.35, roughness: 0.92, metalness: 0.02 });
const rockMat = new THREE.MeshStandardMaterial({ map: rockTex.map, bumpMap: rockTex.bumpMap, bumpScale: 0.68, roughness: 0.9, metalness: 0.02 });
const rockDeepMat = new THREE.MeshStandardMaterial({ map: rockTex.map, bumpMap: rockTex.bumpMap, bumpScale: 0.76, color: 0xd29c7c, roughness: 0.94 });
const rockCapMat = new THREE.MeshStandardMaterial({ color: 0xdba070, roughness: 0.85 });
const paperMat = new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.42, metalness: 0.04, side: THREE.DoubleSide });

const coinRimMat = new THREE.MeshStandardMaterial({ color: 0xffcf5c, emissive: 0xc97a12, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.85 });
const coinFaceMat = new THREE.MeshStandardMaterial({ color: 0xd98a2b, emissive: 0x8f4d08, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.7 });
const coinGemMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 1.15, roughness: 0.1, metalness: 0.3 });
const coinHaloMat = new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.45, side: THREE.DoubleSide });

function createCollectibleCoin() {
  const coin = new THREE.Group();
  coin.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.12, 12, 24), coinRimMat));
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.14, 24), coinFaceMat);
  body.rotation.x = Math.PI / 2;
  coin.add(body);
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coinGemMat);
  emblem.scale.set(0.85, 1.15, 0.55);
  coin.add(emblem);
  coin.add(new THREE.Mesh(new THREE.RingGeometry(0.88, 0.94, 24), coinHaloMat));
  return coin;
}

function sculptRockGeometry(radiusTop, radiusBottom, height, radialSegs = 12, heightSegs = 6) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegs, heightSegs);
  const pos = geo.attributes.position;
  const seed = Math.random() * 100;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const angle = Math.atan2(vz, vx);
    const factor = 1 + Math.sin(vy * 0.9 + seed) * 0.14 + Math.sin(angle * 3 + seed) * 0.13 + Math.cos(angle * 5 - vy * 0.4) * 0.08;
    pos.setX(i, vx * factor);
    pos.setZ(i, vz * factor);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPaperGlider() {
  const group = new THREE.Group();
  const vertices = new Float32Array([
    0, 0.05, -2.1,   -1.75, 0.16, 1.15,   -0.25, -0.05, 1.15,
    0, 0.05, -2.1,    0.25, -0.05, 1.15,    1.75, 0.16, 1.15,
    0, 0.05, -2.1,   -0.25, -0.05, 1.15,    0, -0.48, 1.15,
    0, 0.05, -2.1,    0, -0.48, 1.15,       0.25, -0.05, 1.15
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, paperMat);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

const glider = createPaperGlider();
glider.position.set(0, 3.2, 0);
scene.add(glider);

const TRAIL_SEGMENTS = 24;
function createWingTrailFor(ownerObj, localX, localY, localZ) {
  const geo = new THREE.PlaneGeometry(0.24, 1, 1, TRAIL_SEGMENTS - 1);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: ribbonTex, color: 0xfff6e3, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false
  }));
  mesh.frustumCulled = false;
  scene.add(mesh);

  const points = Array.from({ length: TRAIL_SEGMENTS }, () => new THREE.Vector3());
  const tipLocal = new THREE.Vector3(localX, localY, localZ);
  const tipWorld = new THREE.Vector3();

  function reset() {
    ownerObj.updateMatrixWorld(true);
    tipWorld.copy(tipLocal).applyMatrix4(ownerObj.matrixWorld);
    for (let i = 0; i < TRAIL_SEGMENTS; i++) points[i].set(tipWorld.x, tipWorld.y, tipWorld.z + i * 0.25);
  }

  function update(dt, currentSpeed) {
    if (!ownerObj.visible) { mesh.visible = false; return; }
    mesh.visible = true;
    ownerObj.updateMatrixWorld(true);
    tipWorld.copy(tipLocal).applyMatrix4(ownerObj.matrixWorld);
    for (let i = TRAIL_SEGMENTS - 1; i > 0; i--) {
      points[i].copy(points[i - 1]);
      points[i].z += currentSpeed * dt * 0.65;
      points[i].y -= dt * 0.22;
    }
    points[0].copy(tipWorld);
    const pos = geo.attributes.position;
    for (let i = 0; i < TRAIL_SEGMENTS; i++) {
      const p = points[i];
      const tNorm = i / (TRAIL_SEGMENTS - 1);
      const halfWidth = 0.035 + Math.sin(tNorm * Math.PI) * 0.11 * (1 - tNorm * 0.6);
      pos.setXYZ(i * 2, p.x - halfWidth, p.y, p.z);
      pos.setXYZ(i * 2 + 1, p.x + halfWidth, p.y, p.z);
    }
    pos.needsUpdate = true;
  }

  return { mesh, reset, update };
}

const leftTrail = createWingTrailFor(glider, -1.72, 0.16, 1.12);
const rightTrail = createWingTrailFor(glider, 1.72, 0.16, 1.12);
leftTrail.reset(); rightTrail.reset();

const introGlider = createPaperGlider();
introGlider.visible = false;
scene.add(introGlider);
const introLeftTrail = createWingTrailFor(introGlider, -1.72, 0.16, 1.12);
const introRightTrail = createWingTrailFor(introGlider, 1.72, 0.16, 1.12);

// --- Ground & Cliff Mesas ---
const groundGeo = new THREE.PlaneGeometry(220, 340, 36, 44);
groundGeo.rotateX(-Math.PI / 2);
const gPos = groundGeo.attributes.position;
for (let i = 0; i < gPos.count; i++) {
  const x = gPos.getX(i), z = gPos.getZ(i);
  const dune = Math.sin(x * 0.16) * 0.55 + Math.cos(z * 0.08) * 0.45;
  const wallRise = Math.abs(x) > 15 ? Math.pow(Math.abs(x) - 15, 1.15) * 0.35 : 0;
  gPos.setY(i, dune + wallRise);
}
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(groundGeo, sandMat);
ground.position.set(0, 0, -125);
ground.receiveShadow = true;
scene.add(ground);

const wallSegments = [];
const WALL_COUNT = 18;
const WALL_SPACING = 17;

function createCliffMesa(side) {
  const mesa = new THREE.Group();
  const totalH = 16 + Math.random() * 19;
  const rBase = 8.5 + Math.random() * 4.5;
  const base = new THREE.Mesh(sculptRockGeometry(rBase * 0.72, rBase * 1.15, totalH * 0.42, 12, 4), rockDeepMat);
  base.position.y = totalH * 0.21 - 2.2; base.castShadow = true; base.receiveShadow = true; mesa.add(base);
  const mid = new THREE.Mesh(sculptRockGeometry(rBase * 0.54, rBase * 0.72, totalH * 0.58, 12, 6), rockMat);
  mid.position.y = totalH * 0.62 - 2.2; mid.castShadow = true; mid.receiveShadow = true; mesa.add(mid);
  const cap = new THREE.Mesh(sculptRockGeometry(rBase * 0.58, rBase * 0.55, 1.6, 12, 2), rockCapMat);
  cap.position.y = totalH - 3.0; cap.castShadow = true; mesa.add(cap);

  const centerX = side * (24 + Math.random() * 4);
  mesa.position.x = centerX;
  const visualEdge = side === -1 ? centerX + rBase * 1.02 : centerX - rBase * 1.02;
  const safeInnerX = side === -1 ? Math.max(visualEdge, -14.5) : Math.min(visualEdge, 14.5);
  mesa.userData = { side, innerX: safeInnerX, halfZ: rBase * 0.75 };
  mesa.rotation.y = Math.random() * Math.PI * 2;
  return mesa;
}

for (let i = 0; i < WALL_COUNT; i++) {
  const z = -i * WALL_SPACING + 12;
  const l = createCliffMesa(-1); l.position.z = z; scene.add(l); wallSegments.push(l);
  const r = createCliffMesa(1);  r.position.z = z; scene.add(r); wallSegments.push(r);
}

// --- Dust & Motes ---
const dustCount = 210;
const dustPos = new Float32Array(dustCount * 3);
const dustDrift = new Float32Array(dustCount);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 46;
  dustPos[i * 3 + 1] = Math.random() * 14 + 0.4;
  dustPos[i * 3 + 2] = -Math.random() * 185;
  dustDrift[i] = (Math.random() - 0.5) * 2.2;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustPuffs = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustSpriteTex, color: 0xffe4bd, size: 1.9, transparent: true, opacity: 0.38, depthWrite: false }));
scene.add(dustPuffs);

const moteCount = 160;
const motePos = new Float32Array(moteCount * 3);
for (let i = 0; i < moteCount; i++) {
  motePos[i * 3] = (Math.random() - 0.5) * 38;
  motePos[i * 3 + 1] = Math.random() * 13 + 0.5;
  motePos[i * 3 + 2] = -Math.random() * 170;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const dustMotes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: dustSpriteTex, color: 0xfff5de, size: 0.42, transparent: true, opacity: 0.65, depthWrite: false }));
scene.add(dustMotes);

// --- Obstacles & Coins ---
const obstacles = [];
const stars = [];

function spawnObstacle(zPos) {
  const roll = Math.random();
  const group = new THREE.Group();
  group.position.z = zPos;

  if (roll < 0.7) {
    const radius = 1.6 + Math.random() * 1.1;
    const height = 10 + Math.random() * 8;
    const base = new THREE.Mesh(sculptRockGeometry(radius * 0.85, radius * 1.25, height * 0.3, 12, 3), rockDeepMat);
    base.position.y = height * 0.15; base.castShadow = true; base.receiveShadow = true; group.add(base);
    const shaft = new THREE.Mesh(sculptRockGeometry(radius * 0.64, radius * 0.85, height * 0.7, 12, 6), rockMat);
    shaft.position.y = height * 0.6; shaft.castShadow = true; shaft.receiveShadow = true; group.add(shaft);
    const cap = new THREE.Mesh(sculptRockGeometry(radius * 0.82, radius * 0.72, 1.35, 12, 2), rockCapMat);
    cap.position.y = height + 0.1; cap.castShadow = true; group.add(cap);
    group.position.x = (Math.random() - 0.5) * 18;
    group.userData = { type: 'pillar', radius: radius * 0.82, height, nearMissed: false };
  } else {
    const archRadius = 12.5, archTube = 1.85, archCenterY = -2.2, archDepth = 3.7;
    const archGeo = new THREE.TorusGeometry(archRadius, archTube, 10, 22, Math.PI);
    const aPos = archGeo.attributes.position;
    const seed = Math.random() * 50;
    for (let i = 0; i < aPos.count; i++) {
      const x = aPos.getX(i), y = aPos.getY(i), z = aPos.getZ(i);
      const n = Math.sin(x * 0.45 + seed) * 0.25 + Math.cos(z * 0.8 + seed) * 0.18;
      aPos.setY(i, y + n); aPos.setZ(i, z + n * 0.6);
    }
    archGeo.computeVertexNormals();
    const archMesh = new THREE.Mesh(archGeo, rockMat);
    archMesh.position.y = archCenterY; archMesh.castShadow = true; archMesh.receiveShadow = true;
    group.add(archMesh);
    group.userData = { type: 'arch', radius: archRadius, tube: archTube, centerY: archCenterY, halfDepth: archDepth * 0.5 + 1.5, nearMissed: false };
  }

  scene.add(group);
  obstacles.push(group);

  if (Math.random() < 0.72) {
    const coin = createCollectibleCoin();
    coin.position.set((Math.random() - 0.5) * 16, 2.2 + Math.random() * 3.8, zPos - 11);
    scene.add(coin);
    stars.push(coin);
  }
}

// --- State ---
let gameState = 'menu';
let speed = 29, distance = 0, score = 0, multiplier = 1, multiplierTimer = 0;
let bestScore = parseInt(localStorage.getItem('paper_glide_best') || '0', 10) || 0;
let hasRevived = false, spawnTimer = 0, launchTimeout = null, introRevealTimer = null, calloutTimer = null;
let introDiveActive = false, introDiveProgress = 0, fovPunch = 0;
let lastNearMissTime = -999, nearMissTimestamps = [];
const INTRO_DIVE_DURATION = 1.15;

const keys = {};
const targetPos = { x: 0, y: 3.2 };
const WALL_LIMIT_X = 11.4, WING_HIT_RADIUS = 0.85;
let isPointerDown = false;
const clock = new THREE.Clock();

function tryNearMiss(obs, elapsed) {
  if (obs.userData.nearMissed) return;
  if (elapsed - lastNearMissTime < 4.5) return;
  nearMissTimestamps = nearMissTimestamps.filter((ts) => elapsed - ts < 15);
  if (nearMissTimestamps.length >= 3) return;

  obs.userData.nearMissed = true;
  lastNearMissTime = elapsed;
  nearMissTimestamps.push(elapsed);

  const bonus = 150 * multiplier;
  score += bonus;
  audioEngine.playNearMiss();
  calloutEl.textContent = `NEAR MISS +${bonus}`;
  calloutEl.classList.add('show');
  fovPunch = 1.6;
  if (calloutTimer) clearTimeout(calloutTimer);
  calloutTimer = setTimeout(() => calloutEl.classList.remove('show'), 650);
}

let totalCoins = parseInt(localStorage.getItem('paper_glide_coins') || '0', 10) || 0;
let unlockedSkins = ['ivory'];
try {
  const saved = JSON.parse(localStorage.getItem('paper_glide_unlocked') || '["ivory"]');
  if (Array.isArray(saved) && saved.length > 0) unlockedSkins = saved;
} catch (_) { unlockedSkins = ['ivory']; }
if (!unlockedSkins.includes('ivory')) unlockedSkins.unshift('ivory');
let equippedSkinId = localStorage.getItem('paper_glide_skin') || 'ivory';
let runCoins = 0;

function updateCoinUI() {
  coinBalanceEl.textContent = totalCoins;
  shopCoinsEl.textContent = totalCoins;
  ownedSkinsCountEl.textContent = unlockedSkins.length;
}

const _cB = new THREE.Color();
let dayCyclePhase = 0, coinBaseEmissive = 1.15;

function updateDayNightCycle(dt, elapsed) {
  const cycleRate = gameState === 'playing' && !crashPending ? (speed * dt) / 5500 : dt * 0.0025;
  dayCyclePhase = (dayCyclePhase + cycleRate) % 1;

  let k0 = DAY_CYCLE_KEYS[0], k1 = DAY_CYCLE_KEYS[1];
  for (let i = 0; i < DAY_CYCLE_KEYS.length - 1; i++) {
    if (dayCyclePhase >= DAY_CYCLE_KEYS[i].t && dayCyclePhase <= DAY_CYCLE_KEYS[i + 1].t) {
      k0 = DAY_CYCLE_KEYS[i]; k1 = DAY_CYCLE_KEYS[i + 1]; break;
    }
  }
  const alpha = THREE.MathUtils.smoothstep((dayCyclePhase - k0.t) / Math.max(0.0001, k1.t - k0.t), 0, 1);

  scene.fog.color.setHex(k0.fog).lerp(_cB.setHex(k1.fog), alpha);
  renderer.setClearColor(scene.fog.color, 1);
  sunLight.color.setHex(k0.sunColor).lerp(_cB.setHex(k1.sunColor), alpha);
  sunLight.intensity = THREE.MathUtils.lerp(k0.sunIntensity, k1.sunIntensity, alpha);
  hemiLight.color.setHex(k0.hemiSky).lerp(_cB.setHex(k1.hemiSky), alpha);
  hemiLight.groundColor.setHex(k0.hemiGround).lerp(_cB.setHex(k1.hemiGround), alpha);
  hemiLight.intensity = THREE.MathUtils.lerp(k0.hemiIntensity, k1.hemiIntensity, alpha);
  sunDisc.material.color.setHex(k0.sunDisc).lerp(_cB.setHex(k1.sunDisc), alpha);
  sunDisc.material.opacity = THREE.MathUtils.lerp(k0.sunOpacity, k1.sunOpacity, alpha);
  sunHaloSprite.material.color.copy(sunDisc.material.color);
  sunHaloSprite.material.opacity = sunDisc.material.opacity * 0.75;
  skyDome.material.color.setHex(k0.skyMid).lerp(_cB.setHex(k1.skyMid), alpha);
  renderer.toneMappingExposure = THREE.MathUtils.lerp(k0.exposure, k1.exposure, alpha);
  bloomPass.strength = THREE.MathUtils.lerp(k0.bloom, k1.bloom, alpha);
  coinBaseEmissive = THREE.MathUtils.lerp(k0.coinEmissive, k1.coinEmissive, alpha);
  coinGemMat.emissiveIntensity = coinBaseEmissive;

  const starTarget = THREE.MathUtils.lerp(k0.stars, k1.stars, alpha);
  starField.material.opacity = starTarget * (0.85 + Math.sin(elapsed * 2.6) * 0.15);
}

// --- Crash FX ---
let crashTimer = 0, crashPending = false, shakeIntensity = 0, hitstopTimer = 0;
const crashDir = new THREE.Vector3();
const crashFlashEl = document.createElement('div');
crashFlashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at center,rgba(255,148,96,0.72),rgba(92,20,12,0.45));z-index:15;transition:opacity 0.35s ease-out;';
document.body.appendChild(crashFlashEl);

const scrapGeo = new THREE.PlaneGeometry(0.68, 0.22, 2, 1);
const scrapMat = new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide });
const debris = [];

function applySkin(skinId) {
  const skin = PAPER_SKINS.find((s) => s.id === skinId) || PAPER_SKINS[0];
  equippedSkinId = skin.id;
  localStorage.setItem('paper_glide_skin', equippedSkinId);
  paperMat.color.setHex(skin.paper); paperMat.metalness = skin.metal; paperMat.roughness = skin.rough;
  scrapMat.color.setHex(skin.paper);
  [leftTrail, rightTrail, introLeftTrail, introRightTrail].forEach((tr) => { tr.mesh.material.color.setHex(skin.trail); });
  renderSkinsShop();
}

function renderSkinsShop() {
  updateCoinUI();
  skinsGridEl.innerHTML = '';
  PAPER_SKINS.forEach((skin) => {
    const owned = unlockedSkins.includes(skin.id), active = equippedSkinId === skin.id;
    const card = document.createElement('div'); card.className = 'skin-card';
    const swatch = document.createElement('div'); swatch.className = 'skin-swatch';
    const pHex = `#${skin.paper.toString(16).padStart(6, '0')}`, tHex = `#${skin.trail.toString(16).padStart(6, '0')}`;
    swatch.style.background = pHex; swatch.style.boxShadow = `0 0 18px ${tHex}`;
    const name = document.createElement('div'); name.className = 'skin-name'; name.textContent = skin.name;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn skin-btn';
    btn.textContent = active ? 'Equipped' : owned ? 'Equip' : `Buy (${skin.cost})`;
    btn.disabled = active || (!owned && totalCoins < skin.cost);
    btn.style.opacity = btn.disabled && !active ? '0.5' : '1';
    btn.addEventListener('click', () => {
      audioEngine.playClick();
      if (owned) applySkin(skin.id);
      else if (totalCoins >= skin.cost) {
        totalCoins -= skin.cost; unlockedSkins.push(skin.id);
        localStorage.setItem('paper_glide_coins', totalCoins);
        localStorage.setItem('paper_glide_unlocked', JSON.stringify(unlockedSkins));
        applySkin(skin.id);
      }
    });
    card.append(swatch, name, btn); skinsGridEl.appendChild(card);
  });
}

function spawnCrashDebris(origin) {
  for (let i = 0; i < 20; i++) {
    const scrap = new THREE.Mesh(scrapGeo, scrapMat);
    scrap.position.set(origin.x + (Math.random() - 0.5) * 1.7, origin.y + (Math.random() - 0.5) * 0.55, origin.z + (Math.random() - 0.5) * 1.3);
    scrap.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    scene.add(scrap);
    debris.push({ mesh: scrap, vel: new THREE.Vector3((Math.random() - 0.5) * 11, 1.2 + Math.random() * 5.2, 3.5 + Math.random() * 9.5), flutterPhase: Math.random() * Math.PI * 2, flutterSpeed: 8 + Math.random() * 8, life: 1.15 + Math.random() * 0.45, isDust: false });
  }
  for (let i = 0; i < 16; i++) {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustSpriteTex, color: i % 2 === 0 ? 0xffb37c : 0xffe4bd, transparent: true, opacity: 0.88, depthWrite: false }));
    puff.position.copy(origin); puff.scale.setScalar(1.6 + Math.random() * 1.9); scene.add(puff);
    debris.push({ mesh: puff, vel: new THREE.Vector3((Math.random() - 0.5) * 14, 1.2 + Math.random() * 5.5, 3.5 + Math.random() * 9), flutterPhase: 0, flutterSpeed: 0, life: 0.82 + Math.random() * 0.35, isDust: true });
  }
}

function clearCrashDebris() {
  debris.forEach((d) => scene.remove(d.mesh)); debris.length = 0;
  crashFlashEl.style.opacity = '0'; crashPending = false; crashTimer = 0; hitstopTimer = 0; shakeIntensity = 0;
  glider.scale.set(1, 1, 1);
}

function playHomeIntro() {
  if (introRevealTimer) clearTimeout(introRevealTimer);
  startOverlay.classList.remove('hidden', 'launching', 'revealed', 'intro-playing');
  skinsOverlay.classList.add('hidden');
  void startOverlay.offsetWidth;
  startOverlay.classList.add('intro-playing');

  introDiveActive = true; introDiveProgress = 0;
  introGlider.visible = true;
  introGlider.position.set(-1.2, 5.1, camera.position.z - 2.4);
  introGlider.rotation.set(0.28, -0.06, -0.08);
  introGlider.scale.setScalar(3.35);
  introLeftTrail.reset(); introRightTrail.reset();
  audioEngine.playIntro();
  introRevealTimer = setTimeout(() => startOverlay.classList.add('revealed'), 640);
}

const unlockIntroOnce = () => {
  audioEngine.unlock();
  if (gameState === 'menu' && introDiveActive) audioEngine.playIntro();
  window.removeEventListener('pointerdown', unlockIntroOnce);
  window.removeEventListener('keydown', unlockIntroOnce);
};
window.addEventListener('pointerdown', unlockIntroOnce, { once: true });
window.addEventListener('keydown', unlockIntroOnce, { once: true });

function goToHome() {
  audioEngine.playClick();
  if (launchTimeout) clearTimeout(launchTimeout);
  if (introRevealTimer) clearTimeout(introRevealTimer);
  introDiveActive = false; introGlider.visible = false; introLeftTrail.mesh.visible = false; introRightTrail.mesh.visible = false;
  clearCrashDebris(); clearEntities(); isPointerDown = false;
  Object.keys(keys).forEach((k) => { keys[k] = false; });

  gameState = 'menu'; speed = 29; distance = 0; score = 0; multiplier = 1; multiplierTimer = 0; runCoins = 0; dayCyclePhase = 0;
  scoreEl.textContent = '0'; distEl.textContent = '0m'; multEl.textContent = 'x1';
  glider.position.set(0, 3.2, 0); glider.rotation.set(0, 0, 0); glider.scale.set(1, 1, 1);
  targetPos.x = 0; targetPos.y = 3.2; leftTrail.reset(); rightTrail.reset();

  pauseOverlay.classList.add('hidden'); gameoverOverlay.classList.add('hidden'); skinsOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden', 'launching', 'intro-playing'); startOverlay.classList.add('revealed');
  syncHudPauseButton(); updateCoinUI();
}

function syncHudPauseButton() {
  pauseBtn.style.display = gameState === 'playing' || gameState === 'paused' ? 'inline-flex' : 'none';
  pauseBtn.style.alignItems = 'center'; pauseBtn.style.justifyContent = 'center';
  pauseBtn.textContent = gameState === 'paused' ? '▶' : 'II';
}

function pauseGame() {
  if (gameState !== 'playing') return;
  audioEngine.playClick(); gameState = 'paused'; isPointerDown = false;
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  pauseOverlay.classList.remove('hidden'); syncHudPauseButton();
}

function resumeGame() {
  if (gameState !== 'paused') return;
  audioEngine.playClick(); gameState = 'playing'; pauseOverlay.classList.add('hidden');
  clock.getDelta(); syncHudPauseButton();
}

function togglePause() { if (gameState === 'playing') pauseGame(); else if (gameState === 'paused') resumeGame(); }

window.addEventListener('keydown', (e) => {
  audioEngine.unlock();
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!skinsOverlay.classList.contains('hidden')) {
      audioEngine.playClick(); skinsOverlay.classList.add('hidden'); startOverlay.classList.remove('hidden'); startOverlay.classList.add('revealed'); return;
    }
    if (gameState === 'playing' || gameState === 'paused') { e.preventDefault(); togglePause(); }
    return;
  }
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function updatePointer(clientX, clientY) {
  if (gameState !== 'playing') return;
  const nx = (clientX / window.innerWidth) * 2 - 1, ny = -(clientY / window.innerHeight) * 2 + 1;
  targetPos.x = THREE.MathUtils.clamp(nx * 12, -WALL_LIMIT_X, WALL_LIMIT_X);
  targetPos.y = THREE.MathUtils.clamp(ny * 4 + 4.2, 1.3, 8.2);
}

window.addEventListener('pointerdown', (e) => { audioEngine.unlock(); if (gameState !== 'playing') return; isPointerDown = true; updatePointer(e.clientX, e.clientY); });
window.addEventListener('pointermove', (e) => { if (isPointerDown) updatePointer(e.clientX, e.clientY); });
window.addEventListener('pointerup', () => { isPointerDown = false; });

function clearEntities() {
  obstacles.forEach((o) => scene.remove(o)); obstacles.length = 0;
  stars.forEach((s) => scene.remove(s)); stars.length = 0;
}

function startGame() {
  audioEngine.playClick();
  if (launchTimeout) clearTimeout(launchTimeout);
  if (introRevealTimer) clearTimeout(introRevealTimer);
  introDiveActive = false; introGlider.visible = false; introLeftTrail.mesh.visible = false; introRightTrail.mesh.visible = false;
  clearCrashDebris(); clearEntities();

  gameState = 'playing'; speed = 29; distance = 0; score = 0; multiplier = 1; multiplierTimer = 0;
  runCoins = 0; hasRevived = false; spawnTimer = 0; dayCyclePhase = 0; fovPunch = 0;
  lastNearMissTime = -999; nearMissTimestamps = [];

  glider.position.set(0, 3.2, 0); glider.rotation.set(0, 0, 0);
  targetPos.x = 0; targetPos.y = 3.2; leftTrail.reset(); rightTrail.reset();
  for (let z = -55; z >= -185; z -= 26) spawnObstacle(z);

  startOverlay.classList.remove('launching', 'intro-playing', 'revealed');
  startOverlay.classList.add('hidden'); skinsOverlay.classList.add('hidden'); pauseOverlay.classList.add('hidden'); gameoverOverlay.classList.add('hidden');
  reviveBtn.style.display = 'inline-block'; clock.getDelta(); syncHudPauseButton();
}

function triggerGameOver() {
  if (gameState === 'gameover' || crashPending) return;
  crashPending = true; crashTimer = 0.85; hitstopTimer = 0.075; shakeIntensity = 1.15; isPointerDown = false;
  crashDir.set(glider.position.x >= 0 ? -1.1 : 1.1, -0.65, 0.55).normalize();
  glider.scale.set(0.88, 0.9, 0.78);
  spawnCrashDebris(glider.position); audioEngine.playCrash();
  crashFlashEl.style.opacity = '0.88'; requestAnimationFrame(() => { crashFlashEl.style.opacity = '0'; });
  syncHudPauseButton();
}

function finalizeGameOver() {
  gameState = 'gameover'; crashPending = false;
  const roundedScore = Math.floor(score);
  if (roundedScore > bestScore) { bestScore = roundedScore; localStorage.setItem('paper_glide_best', bestScore); }
  totalCoins += runCoins; localStorage.setItem('paper_glide_coins', totalCoins); runCoins = 0; updateCoinUI();
  finalScoreEl.textContent = roundedScore; bestScoreEl.textContent = bestScore; finalDistEl.textContent = `${Math.floor(distance)}m`;
  pauseOverlay.classList.add('hidden'); gameoverOverlay.classList.remove('hidden');
  if (hasRevived) reviveBtn.style.display = 'none'; syncHudPauseButton();
}

function revivePlayer() {
  audioEngine.playClick(); clearCrashDebris(); hasRevived = true; gameState = 'playing'; gameoverOverlay.classList.add('hidden');
  glider.position.set(0, 3.2, 0); glider.rotation.set(0, 0, 0); targetPos.x = 0; targetPos.y = 3.2;
  leftTrail.reset(); rightTrail.reset();
  for (let i = obstacles.length - 1; i >= 0; i--) { if (obstacles[i].position.z > -45) { scene.remove(obstacles[i]); obstacles.splice(i, 1); } }
  clock.getDelta(); syncHudPauseButton();
}

musicBtns.forEach((btn) => btn.addEventListener('click', (e) => { e.stopPropagation(); audioEngine.toggleMusic(); }));
sfxBtns.forEach((btn) => btn.addEventListener('click', (e) => { e.stopPropagation(); audioEngine.toggleSfx(); }));
startBtn.addEventListener('click', () => { audioEngine.playClick(); startOverlay.classList.add('launching'); launchTimeout = setTimeout(() => { startOverlay.classList.remove('launching'); startGame(); }, 260); });
skinsBtn.addEventListener('click', (e) => { e.stopPropagation(); audioEngine.playClick(); if (introRevealTimer) clearTimeout(introRevealTimer); renderSkinsShop(); startOverlay.classList.add('hidden'); skinsOverlay.classList.remove('hidden'); });
closeSkinsBtn.addEventListener('click', (e) => { e.stopPropagation(); audioEngine.playClick(); skinsOverlay.classList.add('hidden'); startOverlay.classList.remove('hidden'); startOverlay.classList.add('revealed'); });
pauseBtn.addEventListener('click', togglePause); resumeBtn.addEventListener('click', resumeGame);
pauseRestartBtn.addEventListener('click', startGame); pauseHomeBtn.addEventListener('click', goToHome);
restartBtn.addEventListener('click', startGame); reviveBtn.addEventListener('click', revivePlayer); gameoverHomeBtn.addEventListener('click', goToHome);

function animate() {
  requestAnimationFrame(animate);
  const rawDt = clock.getDelta();
  const dt = gameState === 'paused' ? 0 : Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;

  if (gameState !== 'paused') {
    updateDayNightCycle(dt, t);
    audioEngine.updateMusicMix(Math.max(0, (speed - 29) / 35), gameState, crashPending);

    const dArr = dustGeo.attributes.position.array, dSpeed = gameState === 'playing' && !crashPending ? speed * 1.15 : 8;
    for (let i = 0; i < dustCount; i++) {
      dArr[i * 3] += dustDrift[i] * dt + Math.sin(t + i) * 0.25 * dt; dArr[i * 3 + 2] += dSpeed * dt;
      if (dArr[i * 3 + 2] > 20) { dArr[i * 3 + 2] = -185; dArr[i * 3] = (Math.random() - 0.5) * 46; }
    }
    dustGeo.attributes.position.needsUpdate = true;

    const mArr = moteGeo.attributes.position.array, mSpeed = gameState === 'playing' && !crashPending ? speed * 1.45 : 12;
    for (let i = 0; i < moteCount; i++) { mArr[i * 3 + 2] += mSpeed * dt; if (mArr[i * 3 + 2] > 18) mArr[i * 3 + 2] = -170; }
    moteGeo.attributes.position.needsUpdate = true;
  }

  if (gameState === 'playing' && !crashPending) {
    speed = Math.min(64, speed + dt * 0.7);
    distance += speed * dt * 0.35;
    score += speed * dt * 0.65 * multiplier;
    if (multiplierTimer > 0) { multiplierTimer -= dt; if (multiplierTimer <= 0) multiplier = 1; }

    const steerSpeed = 16.5;
    if (keys['ArrowLeft'] || keys['KeyA']) targetPos.x -= steerSpeed * dt;
    if (keys['ArrowRight'] || keys['KeyD']) targetPos.x += steerSpeed * dt;
    if (keys['ArrowUp'] || keys['KeyW']) targetPos.y += steerSpeed * 0.72 * dt;
    if (keys['ArrowDown'] || keys['KeyS']) targetPos.y -= steerSpeed * 0.72 * dt;
    targetPos.x = THREE.MathUtils.clamp(targetPos.x, -WALL_LIMIT_X, WALL_LIMIT_X);
    targetPos.y = THREE.MathUtils.clamp(targetPos.y, 1.3, 8.2);

    const prevX = glider.position.x, prevY = glider.position.y;
    glider.position.x = THREE.MathUtils.lerp(glider.position.x, targetPos.x, dt * 8.5);
    glider.position.y = THREE.MathUtils.lerp(glider.position.y, targetPos.y, dt * 8.5);
    const vx = (glider.position.x - prevX) / Math.max(dt, 0.0001), vy = (glider.position.y - prevY) / Math.max(dt, 0.0001);
    glider.rotation.z = THREE.MathUtils.lerp(glider.rotation.z, -vx * 0.065, dt * 10);
    glider.rotation.x = THREE.MathUtils.lerp(glider.rotation.x, vy * 0.045, dt * 10);
    leftTrail.update(dt, speed); rightTrail.update(dt, speed);

    let hitWall = Math.abs(glider.position.x) > WALL_LIMIT_X + 0.05;
    if (!hitWall) {
      for (let i = 0; i < wallSegments.length; i++) {
        const wall = wallSegments[i], { side, innerX, halfZ } = wall.userData;
        if (Math.abs(wall.position.z - glider.position.z) < halfZ + 1.0) {
          if (side === -1 && glider.position.x - WING_HIT_RADIUS <= innerX) { glider.position.x = innerX + WING_HIT_RADIUS; hitWall = true; break; }
          if (side === 1 && glider.position.x + WING_HIT_RADIUS >= innerX) { glider.position.x = innerX - WING_HIT_RADIUS; hitWall = true; break; }
        }
      }
    }

    if (hitWall) {
      triggerGameOver();
    } else {
      fovPunch = THREE.MathUtils.lerp(fovPunch, 0, dt * 7);
      const targetFov = 60 + ((speed - 29) / 35) * 14 + fovPunch;
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 5);
      camera.updateProjectionMatrix();
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, glider.position.x * 0.45, dt * 5);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, glider.position.y * 0.42 + 3.3, dt * 5);
      camera.lookAt(glider.position.x * 0.3, glider.position.y * 0.6 + 1.1, -22);

      wallSegments.forEach((wall) => { wall.position.z += speed * dt; if (wall.position.z > 22) wall.position.z -= WALL_COUNT * WALL_SPACING; });

      spawnTimer += speed * dt;
      if (spawnTimer > 24) { spawnTimer = 0; spawnObstacle(-188); }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i]; obs.position.z += speed * dt;
        if (obs.userData.type === 'pillar') {
          const dz = Math.abs(obs.position.z - glider.position.z), dx = Math.abs(obs.position.x - glider.position.x);
          if (dz < 1.8 && dx < obs.userData.radius + 0.6 && glider.position.y < obs.userData.height) { triggerGameOver(); break; }
          if (obs.position.z > glider.position.z + 1.2 && dx < obs.userData.radius + 1.35 && glider.position.y < obs.userData.height) {
            tryNearMiss(obs, t);
          }
        } else if (obs.userData.type === 'arch') {
          const dz = Math.abs(obs.position.z - glider.position.z);
          if (dz < obs.userData.halfDepth) {
            const { radius, tube, centerY } = obs.userData;
            const distFromCenter = Math.hypot(glider.position.x - obs.position.x, glider.position.y - centerY);
            if (glider.position.y >= centerY && distFromCenter >= radius - tube - 0.55 && distFromCenter <= radius + tube + 0.55) { triggerGameOver(); break; }
          }
        }
        if (obs.position.z > 20) { scene.remove(obs); obstacles.splice(i, 1); }
      }

      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i]; s.position.z += speed * dt; s.rotation.y += dt * 3.4; s.position.y += Math.sin(t * 4 + i) * 0.008;
        if (s.position.distanceTo(glider.position) < 2.25) {
          runCoins += 1; score += 100 * multiplier; multiplier = Math.min(8, multiplier + 1); multiplierTimer = 5;
          audioEngine.playCoin(multiplier); scene.remove(s); stars.splice(i, 1); continue;
        }
        if (s.position.z > 15) { scene.remove(s); stars.splice(i, 1); }
      }

      scoreEl.textContent = Math.floor(score); distEl.textContent = `${Math.floor(distance)}m`; multEl.textContent = `x${multiplier}`;
    }
  } else if (gameState !== 'paused' && !crashPending) {
    if (introDiveActive) {
      introDiveProgress = Math.min(1, introDiveProgress + dt / INTRO_DIVE_DURATION);
      const eased = 1 - Math.pow(1 - introDiveProgress, 2.8), startZ = camera.position.z - 2.4;
      introGlider.position.set(THREE.MathUtils.lerp(-1.2, 0.4, eased) + Math.sin(introDiveProgress * Math.PI) * 0.65, THREE.MathUtils.lerp(5.1, 3.2, eased), THREE.MathUtils.lerp(startZ, -44, eased));
      introGlider.rotation.set(THREE.MathUtils.lerp(0.28, -0.06, eased), THREE.MathUtils.lerp(-0.06, 0.04, eased), Math.sin(introDiveProgress * Math.PI * 2) * 0.16);
      introGlider.scale.setScalar(THREE.MathUtils.lerp(3.4, 0.48, Math.pow(introDiveProgress, 0.72)));
      introLeftTrail.update(dt, 52); introRightTrail.update(dt, 52);
      const recoil = Math.sin(Math.min(1, introDiveProgress * 2.2) * Math.PI) * 0.22;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, recoil * 0.7, dt * 8);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 4.8 - recoil * 0.5, dt * 8);
      camera.lookAt(0, 3.3, -24);
      if (introDiveProgress >= 1) { introDiveActive = false; introGlider.visible = false; introLeftTrail.mesh.visible = false; introRightTrail.mesh.visible = false; }
    } else {
      const swayX = Math.sin(t * 0.55) * 2.6;
      glider.position.x = THREE.MathUtils.lerp(glider.position.x, swayX, dt * 3);
      glider.position.y = 3.4 + Math.sin(t * 1.9) * 0.36;
      glider.rotation.z = THREE.MathUtils.lerp(glider.rotation.z, -Math.cos(t * 0.55) * 0.18, dt * 5);
      glider.rotation.x = Math.sin(t * 1.2) * 0.04;
      leftTrail.update(dt, 14); rightTrail.update(dt, 14);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, Math.sin(t * 0.32) * 3.8, dt * 2.5);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 4.6 + Math.cos(t * 0.48) * 0.55, dt * 2.5);
      camera.lookAt(glider.position.x * 0.25, glider.position.y * 0.65 + 1.0, -24);
    }
  }

  if (gameState !== 'paused') {
    if (hitstopTimer > 0) hitstopTimer = Math.max(0, hitstopTimer - rawDt);
    else if (crashPending) {
      crashTimer -= rawDt;
      glider.position.x += crashDir.x * rawDt * 6.0; glider.position.y = Math.max(0.45, glider.position.y - rawDt * 5.2); glider.position.z += crashDir.z * rawDt * 6.5;
      glider.rotation.x = THREE.MathUtils.lerp(glider.rotation.x, 0.85, rawDt * 6.5); glider.rotation.z += Math.sin(t * 22) * rawDt * 3.2;
      if (crashTimer <= 0) finalizeGameOver();
    }
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i]; d.life -= rawDt;
      if (!d.isDust) {
        d.vel.multiplyScalar(Math.pow(0.28, rawDt)); d.vel.y = Math.max(-2.6, d.vel.y - 4.5 * rawDt); d.vel.x += Math.sin(t * d.flutterSpeed + d.flutterPhase) * 2.2 * rawDt;
        d.mesh.position.addScaledVector(d.vel, rawDt); d.mesh.rotation.x = Math.sin(t * d.flutterSpeed + d.flutterPhase) * 0.9; d.mesh.rotation.z = Math.cos(t * (d.flutterSpeed * 0.8) + d.flutterPhase) * 0.85;
        d.mesh.material.opacity = Math.min(1, d.life * 1.1); d.mesh.material.transparent = true;
      } else {
        d.vel.multiplyScalar(Math.pow(0.18, rawDt)); d.mesh.position.addScaledVector(d.vel, rawDt); d.mesh.scale.multiplyScalar(1 + rawDt * 1.5); d.mesh.material.opacity = Math.max(0, d.life * 0.85);
      }
      if (d.life <= 0) { scene.remove(d.mesh); debris.splice(i, 1); }
    }
    if (shakeIntensity > 0.001) {
      camera.position.x += (Math.random() - 0.5) * shakeIntensity; camera.position.y += (Math.random() - 0.5) * shakeIntensity;
      shakeIntensity = THREE.MathUtils.lerp(shakeIntensity, 0, Math.min(1, rawDt * 10));
    }
  }

  composer.render();
}

applySkin(equippedSkinId);
syncHudPauseButton();
playHomeIntro();
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.resolution.set(window.innerWidth, window.innerHeight);
});
