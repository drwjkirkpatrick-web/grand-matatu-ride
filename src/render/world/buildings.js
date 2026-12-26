// Shop-house kit: 5–8 storey Nairobi blocks. The front facade (windows, balconies,
// shopfront, sign band) is painted on a single canvas texture so each building costs
// only a handful of draw calls; 3D bits (awning, sign, parapet, water tank) sit on top.

import * as THREE from 'three';
import { toonMat, basicMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, fitFont, signTexture } from '../textures.js';
import { lighten, darken, PALETTE } from '../../core/palette.js';
import { makeRng } from '../../core/rng.js';
import { CITY } from '../../data/city.js';
import { FACADE_COLORS } from '../../game/layout.js';

const FACADE_TEX = new Map();

function facadeTexture(lot) {
  const key = `${lot.id}:${lot.variant}:${lot.floors}:${lot.color}`;
  if (FACADE_TEX.has(key)) return FACADE_TEX.get(key);
  const W = 256, H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const rng = makeRng(`facade|${lot.seed}`);
  const base = lighten(lot.color, 0.18);
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  // subtle vertical shading
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(255,255,255,0.10)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

  const groundH = 120; // pixels for the shopfront zone
  const upperH = H - groundH;
  const rows = Math.max(2, lot.floors - 1);
  const cols = lot.variant % 2 === 0 ? 3 : 4;
  const margin = 16;
  const cellW = (W - margin * 2) / cols;
  const cellH = upperH / rows;

  // floor bands
  for (let r = 0; r <= rows; r++) {
    ctx.fillStyle = withA(lot.accent, 0.4);
    ctx.fillRect(0, r * cellH - 2, W, 4);
  }
  // windows
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = margin + col * cellW + cellW * 0.16;
      const wy = r * cellH + cellH * 0.18;
      const ww = cellW * 0.68, wh = cellH * 0.58;
      ctx.fillStyle = '#FFF1DC';
      roundRect(ctx, wx - 3, wy - 3, ww + 6, wh + 6, 4); ctx.fill();
      const lit = rng.chance(0.28);
      ctx.fillStyle = lit ? '#FFD36E' : (rng.chance(0.5) ? '#13203A' : '#1C2C50');
      roundRect(ctx, wx, wy, ww, wh, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww * 0.55, wy); ctx.lineTo(wx + ww * 0.8, wy); ctx.lineTo(wx + ww * 0.25, wy + wh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFF1DC';
      ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    }
    // balconies on some floors
    if (lot.variant === 2 || lot.variant === 5 || (lot.variant === 7 && r % 2 === 0)) {
      ctx.fillStyle = darken(lot.color, 0.25);
      ctx.fillRect(margin, (r + 1) * cellH - 12, W - margin * 2, 6);
      ctx.fillStyle = withA(PALETTE.cream, 0.85);
      for (let x = margin; x < W - margin; x += 12) ctx.fillRect(x, (r + 1) * cellH - 26, 2, 16);
      ctx.fillRect(margin, (r + 1) * cellH - 28, W - margin * 2, 3);
    }
  }

  // rooftop parapet line
  ctx.fillStyle = darken(lot.color, 0.3); ctx.fillRect(0, 0, W, 10);

  // ground floor: shopfront
  const gy = H - groundH;
  ctx.fillStyle = darken(lot.color, 0.42);
  ctx.fillRect(0, gy, W, groundH);
  // sign band
  ctx.fillStyle = '#14092B';
  roundRect(ctx, 10, gy + 8, W - 20, 34, 6); ctx.fill();
  ctx.strokeStyle = lot.accent; ctx.lineWidth = 3; roundRect(ctx, 10, gy + 8, W - 20, 34, 6); ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  fitFont(ctx, lot.shop, W - 48, 24);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(lot.shop, W / 2, gy + 26);
  // shop glass + door
  ctx.fillStyle = '#0E1B30';
  roundRect(ctx, 14, gy + 52, W - 28, groundH - 64, 4); ctx.fill();
  ctx.fillStyle = '#233A5E';
  for (let i = 0; i < 4; i++) ctx.fillRect(20 + i * ((W - 40) / 4), gy + 58, (W - 40) / 4 - 6, groundH - 76);
  ctx.fillStyle = '#14092B';
  ctx.fillRect(W * 0.62, gy + 56, 40, groundH - 60); // door
  ctx.fillStyle = lot.accent;
  ctx.fillRect(W * 0.62 + 32, gy + 92, 4, 14); // handle
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(20, gy + groundH - 14); ctx.lineTo(120, gy + 54); ctx.lineTo(150, gy + 54); ctx.lineTo(50, gy + groundH - 14); ctx.closePath(); ctx.fill();

  const tex = canvasTex(c);
  FACADE_TEX.set(key, tex);
  return tex;
}

const withA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export function buildShophouse(lot) {
  const group = new THREE.Group();
  group.name = `shophouse:${lot.id}`;
  const { w, d, h } = lot;
  const tex = facadeTexture(lot);
  const sideMat = toonMat(lighten(lot.color, 0.08));
  const backMat = toonMat(darken(lot.color, 0.15));
  const roofMat = toonMat('#2A2144');
  const frontMat = new THREE.MeshToonMaterial({
    color: new THREE.Color('#FFFFFF'), gradientMap: sideMat.gradientMap, map: tex,
    emissive: new THREE.Color('#FFD36E'), emissiveMap: tex, emissiveIntensity: 0.16,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideMat, sideMat, roofMat, roofMat, frontMat, backMat]);
  body.position.set(0, h / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = 'part:body';
  group.add(body);

  // parapet
  const parMat = toonMat(darken(lot.color, 0.3));
  const front = d / 2;
  const pFront = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.25), parMat); pFront.position.set(0, h + 0.35, front - 0.125); group.add(pFront);
  const pBack = pFront.clone(); pBack.position.z = -front + 0.125; group.add(pBack);
  for (const sx of [-1, 1]) {
    const pSide = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, d), parMat);
    pSide.position.set(sx * (w / 2 - 0.125), h + 0.35, 0);
    group.add(pSide);
  }

  // awning over the shopfront
  const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.1, 1.25), toonMat(lot.accent));
  awn.position.set(0, 3.05, front + 0.55);
  awn.rotation.x = 0.2;
  awn.castShadow = true;
  group.add(awn);
  const awnTrim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.16, 0.06), toonMat(PALETTE.cream));
  awnTrim.position.set(0, 2.86, front + 1.16);
  group.add(awnTrim);
  // awning stripes
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.2), toonMat(PALETTE.cream));
    stripe.position.set(-w * 0.3 + i * (w * 0.2), 3.1 + 0.02, front + 0.55);
    stripe.rotation.x = 0.2;
    group.add(stripe);
  }

  // projecting sign above the awning
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.62, 6.4), 0.66), basicMat('#FFFFFF', { map: signTexture({ width: 512, height: 96, bg: '#1B0F38', accent: lot.accent, lines: [{ text: lot.shop, size: 44, color: '#FFF1DC' }], accentBar: false, border: true }) }));
  sign.position.set(0, 3.9, front + 0.07);
  group.add(sign);

  // rooftop clutter: water tank, AC units, stair head
  const tankMat = toonMat('#3E4E86');
  if (lot.variant % 3 !== 1) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 12), tankMat);
    tank.position.set(w * 0.22, h + 1.1, -d * 0.18);
    tank.castShadow = true;
    const legs = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.2), toonMat('#1B1230'));
    legs.position.set(w * 0.22, h + 0.13, -d * 0.18);
    group.add(tank, legs);
  }
  if (lot.variant % 2 === 0) {
    for (let i = 0; i < 2; i++) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), toonMat('#8E88A8'));
      ac.position.set(-w * 0.25 + i * 1.3, h + 0.25 + 0, (i ? 1 : -1) * d * 0.2);
      group.add(ac);
    }
  }
  if (lot.variant === 4 || lot.variant === 6) {
    const stair = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), toonMat(darken(lot.color, 0.22)));
    stair.position.set(-w * 0.2, h + 1.1, -d * 0.15);
    stair.castShadow = true;
    group.add(stair);
  }

  group.position.set(lot.cx, CITY.slabHeight, lot.cz);
  group.rotation.y = lot.rotY;
  return group;
}
