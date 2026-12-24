import * as THREE from 'three';

// --- Procedural Textures ---
export function createSandstoneTextures() {
  const w = 256, h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w; colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w; bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#bd7247';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  const strataColors = ['#c98356', '#a85d38', '#d99968', '#8d482a', '#c3774c', '#e2ab79', '#9b5432'];
  for (let y = 0; y < h; ) {
    const bandH = 4 + Math.floor(Math.random() * 14);
    ctx.fillStyle = strataColors[Math.floor(Math.random() * strataColors.length)];
    ctx.globalAlpha = 0.55 + Math.random() * 0.35;
    ctx.fillRect(0, y, w, bandH);

    const shade = Math.floor(55 + Math.random() * 145);
    bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bctx.fillRect(0, y, w, bandH);

    ctx.fillStyle = '#6e341c';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, y + bandH - 1, w, 1.5);
    y += bandH;
  }

  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 18 + Math.random() * 55;
    ctx.fillStyle = Math.random() > 0.5 ? '#592914' : '#f0be8c';
    ctx.fillRect(x, y, 1 + Math.random() * 2, len);
    bctx.fillStyle = '#383838';
    bctx.fillRect(x, y, 1.5, len);
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1.5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1.5);
  return { map, bumpMap };
}

export function createSandGroundTextures() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d99962';
  ctx.fillRect(0, 0, 256, 256);

  const b = document.createElement('canvas');
  b.width = 256; b.height = 256;
  const bctx = b.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 8) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 8);
    grad.addColorStop(0, 'rgba(255, 224, 180, 0.24)');
    grad.addColorStop(0.5, 'rgba(180, 108, 60, 0.18)');
    grad.addColorStop(1, 'rgba(255, 224, 180, 0.24)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 256, 8);

    const bgrad = bctx.createLinearGradient(0, y, 0, y + 8);
    bgrad.addColorStop(0, '#d8d8d8');
    bgrad.addColorStop(0.5, '#383838');
    bgrad.addColorStop(1, '#d8d8d8');
    bctx.fillStyle = bgrad;
    bctx.fillRect(0, y, 256, 8);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 26);
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 26);
  return { map, bumpMap };
}

export function createSoftDustTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255, 238, 206, 0.92)');
  grad.addColorStop(0.35, 'rgba(244, 202, 148, 0.45)');
  grad.addColorStop(0.75, 'rgba(220, 165, 108, 0.10)');
  grad.addColorStop(1.0, 'rgba(220, 165, 108, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createSunHaloTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0.0, 'rgba(255, 248, 224, 0.95)');
  grad.addColorStop(0.25, 'rgba(255, 214, 150, 0.52)');
  grad.addColorStop(0.6, 'rgba(235, 165, 105, 0.16)');
  grad.addColorStop(1.0, 'rgba(235, 165, 105, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createRibbonTexture() {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 252, 242, 0.85)');
  grad.addColorStop(0.22, 'rgba(255, 236, 200, 0.44)');
  grad.addColorStop(0.68, 'rgba(255, 220, 174, 0.12)');
  grad.addColorStop(1.0, 'rgba(255, 220, 174, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  return new THREE.CanvasTexture(c);
}
