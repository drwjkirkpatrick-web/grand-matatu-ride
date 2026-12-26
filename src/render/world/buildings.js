// Building kit. v0.1–v0.2: shop-houses — the front facade (windows, balconies, shopfront,
// sign band) is painted on one canvas texture; 3D bits (awning, sign, parapet, tank) sit on
// top. v0.3 adds six archetypes: go-down warehouse, arcaded shop row, parking silo,
// glass tower, clinic and school — buildLotBuilding(lot) dispatches on lot.kind.

import * as THREE from 'three';
import { toonMat, basicMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, fitFont, signTexture } from '../textures.js';
import { lighten, darken, PALETTE } from '../../core/palette.js';
import { makeRng } from '../../core/rng.js';
import { CITY } from '../../data/city.js';
import { FACADE_COLORS, SHOP_NAMES } from '../../game/layout.js';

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


// ════════════════════════════════════════════════════════════════════════════════
// v0.3 building archetypes. Every builder fills its lot footprint (w × d, front = +Z),
// names its parts for tests/QA and is placed/rotated exactly like buildShophouse().
// ════════════════════════════════════════════════════════════════════════════════

const TEX = new Map();
function cachedTex(key, draw) {
  if (!TEX.has(key)) TEX.set(key, canvasTex(draw()));
  return TEX.get(key);
}

function corrugatedTex(base = '#8E88A8', dark = '#6A6488') {
  return cachedTex(`corr|${base}|${dark}`, () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = dark; ctx.fillRect(x, 0, 6, 128);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x + 8, 0, 3, 128);
    }
    return c;
  });
}

function curtainTex(lot) {
  const key = `curtain|${lot.id}|${lot.floors}|${lot.color}|${lot.accent}`;
  return cachedTex(key, () => {
    const W = 256, H = 512;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    const rng = makeRng(`curtain|${lot.seed}`);
    ctx.fillStyle = '#141033'; ctx.fillRect(0, 0, W, H);
    const cols = 6, rows = Math.min(16, Math.max(10, lot.floors + 2));
    const cw = W / cols, ch = H / rows;
    const glass = ['#2A3F8A', '#35499E', '#4C5FCA', '#3A5FB8'];
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#0E0A24'; ctx.fillRect(0, r * ch, W, ch * 0.2); // spandrel
      for (let col = 0; col < cols; col++) {
        const lit = rng.chance(0.16);
        ctx.fillStyle = lit ? '#FFD36E' : rng.pick(glass);
        ctx.fillRect(col * cw + 2, r * ch + ch * 0.22, cw - 4, ch * 0.72);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath(); ctx.moveTo(col * cw + 2, r * ch + ch * 0.94); ctx.lineTo(col * cw + cw * 0.55, r * ch + ch * 0.22); ctx.lineTo(col * cw + cw * 0.8, r * ch + ch * 0.22); ctx.lineTo(col * cw + cw * 0.28, r * ch + ch * 0.94); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#9AA0C8'; ctx.fillRect(0, r * ch, 3, ch); ctx.fillRect(W - 3, r * ch, 3, ch);
    }
    for (let col = 0; col <= cols; col++) { ctx.fillStyle = '#9AA0C8'; ctx.fillRect(col * cw - 1.5, 0, 3, H); }
    ctx.fillStyle = lot.accent; ctx.fillRect(0, 0, W, 12);
    return c;
  });
}

function crossTex(accent = '#D7263D') {
  return cachedTex(`cross|${accent}`, () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFF1DC'; roundRect(ctx, 4, 4, 120, 120, 18); ctx.fill();
    ctx.strokeStyle = '#1B0F38'; ctx.lineWidth = 6; roundRect(ctx, 4, 4, 120, 120, 18); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(50, 20, 28, 88);
    ctx.fillRect(20, 50, 88, 28);
    return c;
  });
}

function schoolFlagTex() {
  return cachedTex('flag|school', () => {
    const c = makeCanvas(96, 64);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#14092B'; ctx.fillRect(0, 0, 96, 20);
    ctx.fillStyle = '#D7263D'; ctx.fillRect(0, 20, 96, 24);
    ctx.fillStyle = '#1E8A50'; ctx.fillRect(0, 44, 96, 20);
    ctx.fillStyle = '#FFF1DC'; ctx.fillRect(0, 18, 96, 3); ctx.fillRect(0, 43, 96, 3);
    return c;
  });
}

function B(w, h, d, mat, x, y, z, name = '', ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (ry) m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

const placeLot = (group, lot) => {
  group.position.set(lot.cx, CITY.slabHeight, lot.cz);
  group.rotation.y = lot.rotY;
  return group;
};

const CONCRETE = () => toonMat('#8B85A6');

// 1 ── Go-down warehouse: low, wide, roller shutter, crates, corrugated roof. ─────────
export function buildGodown(lot) {
  const g = new THREE.Group(); g.name = `building:godown:${lot.id}`;
  const { w, d, h } = lot;
  const bodyMat = toonMat(FACADE_COLORS[(lot.seed + 3) % FACADE_COLORS.length]);
  const roofMat = toonMat('#FFFFFF', { map: corrugatedTex('#7C76A0', '#5E5884') });
  const shutterMat = toonMat('#A4A8C0', { map: corrugatedTex('#A4A8C0', '#7C80A0') });
  const front = d / 2;
  g.add(B(w, h, d, bodyMat, 0, h / 2, 0, 'part:body'));
  // corrugated roof with a small overhang + fascia
  g.add(B(w + 0.5, 0.18, d + 0.6, roofMat, 0, h + 0.09, 0, 'roof'));
  g.add(B(w + 0.52, 0.16, 0.12, toonMat(lot.accent), 0, h + 0.05, front + 0.3));
  // roller shutter with side rails and a lintel
  const sw = Math.min(w * 0.46, 4.4);
  g.add(B(sw, 3.05, 0.14, shutterMat, -w * 0.06, 1.53, front + 0.05, 'shutter'));
  g.add(B(0.22, 3.3, 0.24, CONCRETE(), -w * 0.06 - sw / 2 - 0.11, 1.65, front + 0.08));
  g.add(B(0.22, 3.3, 0.24, CONCRETE(), -w * 0.06 + sw / 2 + 0.11, 1.65, front + 0.08));
  g.add(B(sw + 0.7, 0.26, 0.3, toonMat(lot.accent), -w * 0.06, 3.2, front + 0.1));
  // loading dock step
  g.add(B(sw + 0.6, 0.26, 1.5, CONCRETE(), -w * 0.06, 0.13, front + 0.78, 'dock'));
  // crates and sacks along the front, right side
  const crateA = toonMat('#8A6A4F'), crateB = toonMat('#C9A25B');
  const cx = w * 0.32;
  g.add(B(1.1, 0.9, 1.0, crateA, cx, 0.45, front + 0.65, 'crate'));
  g.add(B(0.9, 0.75, 0.85, crateB, cx + 0.15, 1.28, front + 0.6, 'crate'));
  g.add(B(1.0, 0.8, 0.9, crateA, cx + 1.2, 0.4, front + 0.55, 'crate'));
  g.add(B(0.8, 0.6, 0.7, toonMat(lot.accent), cx - 1.05, 0.3, front + 0.6, 'crate'));
  // office window + downpipe
  g.add(B(1.2, 0.9, 0.1, toonMat('#13203A'), w * 0.34, 2.3, front + 0.04, 'window'));
  g.add(B(1.36, 1.06, 0.06, toonMat(PALETTE.cream), w * 0.34, 2.3, front + 0.02));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h + 0.2, 6), toonMat('#5B5488'));
  pipe.position.set(w / 2 - 0.18, (h + 0.2) / 2, front + 0.1); pipe.name = 'pipe'; g.add(pipe);
  // sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.56, 5.6), 0.82), basicMat('#FFFFFF', { map: signTexture({ width: 512, height: 96, bg: '#1B0F38', accent: lot.accent, lines: [{ text: lot.shop, size: 40, color: '#FFF1DC' }], accentBar: true, border: true }) }));
  sign.position.set(-w * 0.06, 3.72, front + 0.2); sign.name = 'sign'; g.add(sign);
  return placeLot(g, lot);
}

// 2 ── Arcade: two-storey shop row with an arched colonnade veranda. ─────────────────
export function buildArcade(lot) {
  const g = new THREE.Group(); g.name = `building:arcade:${lot.id}`;
  const { w, d, h } = lot;
  const front = d / 2;
  const depth = d - 2.2;
  const bodyMat = toonMat(FACADE_COLORS[(lot.seed + 5) % FACADE_COLORS.length]);
  const trimMat = toonMat(lot.accent);
  const creamMat = toonMat(PALETTE.cream);
  const darkMat = toonMat('#2A2148');
  const glassMatD = toonMat('#13203A');
  g.add(B(w, h, depth, bodyMat, 0, h / 2, -1.1, 'part:body'));
  // veranda roof slab = 'colonnade'
  g.add(B(w, 0.3, 2.5, trimMat, 0, 3.72, front - 1.05, 'colonnade'));
  g.add(B(w + 0.2, 0.14, 0.14, creamMat, 0, 3.56, front + 0.22));
  // pillars + arches
  const n = 4, span = (w - 0.9) / n, px0 = -w / 2 + 0.45;
  for (let i = 0; i <= n; i++) {
    g.add(B(0.46, 3.56, 0.46, bodyMat, px0 + i * span, 1.78, front - 0.38, 'colonnade-pillar'));
    g.add(B(0.6, 0.28, 0.6, creamMat, px0 + i * span, 0.14, front - 0.38));
    g.add(B(0.62, 0.2, 0.62, trimMat, px0 + i * span, 3.44, front - 0.38));
  }
  for (let i = 0; i < n; i++) {
    const r = span / 2 - 0.24;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(r, 0.13, 6, 12, Math.PI), trimMat);
    arch.position.set(px0 + (i + 0.5) * span, 3.44 - r, front - 0.38);
    arch.name = 'arch'; arch.castShadow = true;
    g.add(arch);
  }
  // ground-floor shop glass behind the colonnade
  g.add(B(w - 0.9, 2.7, 0.1, glassMatD, 0, 1.5, front - 2.24, 'shopfront'));
  g.add(B(w - 0.84, 0.16, 0.14, trimMat, 0, 2.92, front - 2.22));
  g.add(B(1.0, 2.3, 0.08, darkMat, w * 0.28, 1.16, front - 2.18, 'door'));
  // upper-floor windows (two big panes with cream frames)
  for (const dx of [-w * 0.22, w * 0.22]) {
    g.add(B(w * 0.3, 1.7, 0.1, toonMat('#1C2C50'), dx, 5.75, front - 2.19, 'window'));
    g.add(B(w * 0.3 + 0.2, 1.9, 0.06, creamMat, dx, 5.75, front - 2.21));
    g.add(B(0.08, 1.7, 0.06, creamMat, dx, 5.75, front - 2.16));
  }
  g.add(B(w, 0.34, 0.18, trimMat, 0, 7.1, front - 2.2));
  // balustrade on the veranda roof
  g.add(B(w, 0.08, 0.08, creamMat, 0, 4.86, front - 0.02, 'balustrade'));
  g.add(B(w, 0.06, 0.06, creamMat, 0, 4.3, front - 0.02));
  for (let x = -w / 2 + 0.3; x <= w / 2 - 0.29; x += 0.62) g.add(B(0.07, 0.58, 0.07, creamMat, x, 4.56, front - 0.02));
  // hanging shop signs under the veranda
  const names = [lot.shop, SHOP_NAMES[(lot.seed + 5) % SHOP_NAMES.length]];
  const xs = [-w * 0.25, w * 0.08];
  names.forEach((nm, i) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.34, 3.0), 0.5), basicMat('#FFFFFF', { map: signTexture({ width: 384, height: 72, bg: '#1B0F38', accent: i ? lot.accent : PALETTE.cream, lines: [{ text: nm, size: 34, color: '#FFF1DC' }], accentBar: false, border: true }) }));
    sign.position.set(xs[i], 3.02, front - 0.05); sign.name = 'sign'; g.add(sign);
    g.add(B(0.02, 0.3, 0.02, darkMat, xs[i] - 0.6, 3.4, front - 0.05), B(0.02, 0.3, 0.02, darkMat, xs[i] + 0.6, 3.4, front - 0.05));
  });
  // roof clutter
  g.add(B(w * 0.3, 0.8, 0.5, toonMat('#3E4E86'), -w * 0.2, h + 0.4, -d * 0.12, 'tank'));
  g.add(B(w + 0.2, 0.45, 0.22, toonMat('#3A3260'), 0, h + 0.225, front - 2.3));
  return placeLot(g, lot);
}

// 3 ── Parking silo: open concrete decks, columns, ramp, parked cars. ────────────────
export function buildParkingSilo(lot) {
  const g = new THREE.Group(); g.name = `building:silo:${lot.id}`;
  const { w, d, h } = lot;
  const front = d / 2;
  const conc = toonMat('#7D7798');
  const deckMat = toonMat('#8F89AC');
  const accent = toonMat(lot.accent);
  const cream = toonMat(PALETTE.cream);
  // ground slab
  g.add(B(w, 0.12, d, conc, 0, 0.06, 0, 'floor'));
  // decks at 4 / 8 / 12 (roof deck) = three 'deck' slabs
  for (const y of [4, 8, 12]) {
    g.add(B(w, 0.3, d, deckMat, 0, y, 0, 'deck'));
    g.add(B(w + 0.1, 0.12, 0.12, accent, 0, y + 0.1, front + 0.02));
    g.add(B(w, 0.38, 0.18, cream, 0, y + 0.32, front - 0.09, 'parapet'));
    g.add(B(w, 0.55, 0.18, cream, 0, y + 0.42, -front + 0.09, 'parapet'));
    for (const sx of [-1, 1]) g.add(B(0.18, 0.55, d, cream, sx * (w / 2 - 0.09), y + 0.42, 0, 'parapet'));
  }
  // columns (full height, 2 rows × 3)
  for (const sz of [-d * 0.28, d * 0.28]) for (const sx of [-w * 0.36, 0, w * 0.36]) {
    g.add(B(0.42, h, 0.42, conc, sx, h / 2, sz, 'column'));
  }
  // stair / lift core at the back-left
  g.add(B(2.3, h + 0.6, 2.3, toonMat('#4A4172'), -w / 2 + 1.35, (h + 0.6) / 2, -d / 2 + 1.35, 'core'));
  g.add(B(0.9, 2.1, 0.08, toonMat('#141033'), -w / 2 + 1.35, 1.1, -d / 2 + 2.52));
  // ramp up to the first deck along the right-hand side
  const ramp = B(3.0, 0.24, 6.6, conc, w * 0.28, 2.05, front - 3.5, 'ramp');
  ramp.rotation.x = 0.56;
  g.add(ramp);
  g.add(B(0.12, 0.9, 6.6, accent, w * 0.28 + 1.5, 2.2, front - 3.5));
  // parked cars on decks 1 and 2
  const carCols = ['#FF4FA0', '#19C3C0', '#FFD36E', '#4C5FCA', '#FF7A45', '#813DBB'];
  let ci = 0;
  for (const y of [4.15, 8.15]) for (const sx of [-w * 0.2, w * 0.16]) {
    const car = new THREE.Group(); car.name = 'car';
    const cm = toonMat(carCols[(ci + lot.seed) % carCols.length]);
    car.add(B(1.7, 0.46, 3.5, cm, 0, 0.5, 0, 'car-body'));
    car.add(B(1.5, 0.44, 1.8, cm, 0, 0.95, -0.15, 'car-cabin'));
    car.add(B(1.44, 0.3, 1.6, toonMat('#13203A'), 0, 0.99, -0.15, 'car-glass'));
    for (const wx of [-0.86, 0.86]) for (const wz of [-1.1, 1.1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), toonMat('#150D24'));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.3, wz); car.add(wheel);
    }
    car.position.set(sx, y, (ci % 2 ? 0.3 : 0.14) * d);
    car.rotation.y = ci % 2 ? Math.PI / 2 : 0;
    g.add(car); ci++;
  }
  // sign above the front parapet
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.5, 4.8), 0.8), basicMat('#FFFFFF', { map: signTexture({ width: 448, height: 80, bg: '#1B0F38', accent: lot.accent, lines: [{ text: `CITY PARKING · 24H`, size: 32, color: '#FFF1DC' }], accentBar: false, border: true }) }));
  sign.position.set(0, h + 1.25, front + 0.05); sign.name = 'sign'; g.add(sign);
  for (const sx of [-1.5, 1.5]) g.add(B(0.1, 1.3, 0.1, conc, sx, h + 0.65, front - 0.1));
  return placeLot(g, lot);
}

// 4 ── Glass tower: curtain-wall high-rise with lit windows after dark. ───────────────
export function buildTower(lot) {
  const g = new THREE.Group(); g.name = `building:tower:${lot.id}`;
  const { w, d, h } = lot;
  const front = d / 2;
  const tex = curtainTex(lot);
  const glassMat = new THREE.MeshToonMaterial({
    color: new THREE.Color('#FFFFFF'), gradientMap: toonMat('#FFFFFF').gradientMap, map: tex,
    emissive: new THREE.Color('#FFD36E'), emissiveMap: tex, emissiveIntensity: 0.05,
  });
  g.userData.nightMats = [glassMat];
  const roofMat = toonMat('#221A44');
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [glassMat, glassMat, roofMat, roofMat, glassMat, glassMat]);
  body.position.set(0, h / 2, 0); body.castShadow = true; body.receiveShadow = true; body.name = 'curtain';
  g.add(body);
  // corner pilasters
  const pil = toonMat('#C9C6E4');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(B(0.5, h + 0.4, 0.5, pil, sx * (w / 2 - 0.05), (h + 0.4) / 2, sz * (d / 2 - 0.05), 'pilaster'));
  // crown band + parapet
  g.add(B(w + 0.7, 0.6, d + 0.7, toonMat(lot.accent), 0, h + 0.3, 0, 'crown'));
  g.add(B(w * 0.7, 0.5, d * 0.7, toonMat('#2A2148'), 0, h + 0.85, 0));
  // rooftop mast + beacon
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 7.5, 8), pil);
  mast.position.set(w * 0.14, h + 4.5, -d * 0.1); mast.name = 'mast'; mast.castShadow = true; g.add(mast);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), basicMat('#FF4FA0'));
  beacon.position.set(w * 0.14, h + 8.35, -d * 0.1); beacon.name = 'beacon'; g.add(beacon);
  // lobby: dark glass, entrance canopy on two posts
  g.add(B(w * 0.42, 3.9, 0.35, toonMat('#141033'), 0, 1.95, front + 0.16, 'lobby'));
  g.add(B(w * 0.5, 0.26, 2.4, toonMat(lot.accent), 0, 4.25, front + 1.2));
  for (const sx of [-1, 1]) g.add(B(0.16, 4.2, 0.16, pil, sx * w * 0.22, 2.1, front + 2.25));
  g.add(B(w * 0.5, 0.16, 2.46, toonMat(PALETTE.cream), 0, 4.4, front + 1.2));
  return placeLot(g, lot);
}

// 5 ── Clinic: cream block, teal bands, red-cross sign, canopy, benches. ─────────────
export function buildClinic(lot) {
  const g = new THREE.Group(); g.name = `building:clinic:${lot.id}`;
  const { w, d, h } = lot;
  const front = d / 2;
  const wall = toonMat('#F1E9DA');
  const teal = toonMat('#19C3C0');
  const cream = toonMat(PALETTE.cream);
  const dark = toonMat('#13203A');
  g.add(B(w, h, d, wall, 0, h / 2, 0, 'part:body'));
  for (const y of [4.05, 8.05]) g.add(B(w + 0.14, 0.5, d + 0.14, teal, 0, y, 0, 'band'));
  g.add(B(w + 0.3, 0.34, d + 0.3, toonMat(darken('#F1E9DA', 0.18)), 0, h + 0.17, 0, 'roof'));
  // windows: two upper rows × three columns + two ground-floor side windows
  for (const y of [5.95, 9.95]) for (const dx of [-w * 0.3, 0, w * 0.3]) {
    g.add(B(1.1, 1.4, 0.08, dark, dx, y, front + 0.03, 'window'));
    g.add(B(1.32, 1.62, 0.05, cream, dx, y, front + 0.01));
  }
  for (const dx of [-w * 0.32, w * 0.32]) {
    g.add(B(1.1, 1.3, 0.08, dark, dx, 2.1, front + 0.03, 'window'));
    g.add(B(1.32, 1.52, 0.05, cream, dx, 2.1, front + 0.01));
  }
  // door + canopy on two posts
  g.add(B(1.3, 2.5, 0.1, toonMat('#2A2148'), 0, 1.25, front + 0.04, 'door'));
  g.add(B(4.6, 0.22, 2.3, teal, 0, 3.28, front + 1.05, 'canopy'));
  g.add(B(4.62, 0.1, 0.1, cream, 0, 3.12, front + 2.2));
  for (const sx of [-1.95, 1.95]) g.add(B(0.14, 3.2, 0.14, cream, sx, 1.6, front + 2.1));
  // sign on the canopy front
  const clinicName = ['CITY CLINIC', 'TAO HEALTH', 'JAMII CLINIC', 'NEEMA MEDICAL'][lot.seed % 4];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.5, 4.2), 0.58), basicMat('#FFFFFF', { map: signTexture({ width: 448, height: 72, bg: '#19C3C0', fg: '#14092B', accent: '#FFF1DC', lines: [{ text: `CLINIC · ${clinicName}`, size: 32, color: '#14092B' }], accentBar: false, border: true }) }));
  sign.position.set(0, 3.52, front + 2.24); sign.name = 'sign'; g.add(sign);
  // red cross on a rooftop frame
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.65), basicMat('#FFFFFF', { map: crossTex() }));
  cross.position.set(w * 0.2, h + 1.4, front - 0.6); cross.name = 'cross'; g.add(cross);
  for (const sx of [-0.55, 0.55]) g.add(B(0.08, 1.4, 0.08, toonMat('#8B85A6'), w * 0.2 + sx, h + 0.55, front - 0.63));
  // benches under the canopy + water tank
  for (const dx of [-2.2, 2.2]) {
    g.add(B(1.4, 0.1, 0.42, toonMat('#8A6A4F'), dx, 0.5, front + 0.9, 'bench'));
    for (const lx of [-0.55, 0.55]) g.add(B(0.1, 0.44, 0.38, toonMat('#14092B'), dx + lx, 0.22, front + 0.9));
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.5, 12), toonMat('#3E4E86'));
  tank.position.set(-w * 0.24, h + 0.95, -d * 0.15); tank.castShadow = true; tank.name = 'tank'; g.add(tank);
  return placeLot(g, lot);
}

// 6 ── School: long two-storey block, big windows, porch bell, sign and flagpole. ────
export function buildSchool(lot) {
  const g = new THREE.Group(); g.name = `building:school:${lot.id}`;
  const { w, d, h } = lot;
  const front = d / 2;
  const wall = toonMat('#F0D9B0');
  const trim = toonMat(lot.accent);
  const cream = toonMat(PALETTE.cream);
  const dark = toonMat('#13203A');
  g.add(B(w, h, d, wall, 0, h / 2, 0, 'part:body'));
  g.add(B(w + 0.5, 0.3, d + 0.6, toonMat('#8A4A5A'), 0, h + 0.15, 0, 'roof'));
  g.add(B(w + 0.52, 0.2, 0.14, trim, 0, h + 0.05, front + 0.28));
  // big classroom windows: two floors × four bays (outer bays only, centre is the porch)
  for (const y of [2.2, 5.9]) for (const dx of [-w * 0.36, -w * 0.2, w * 0.2, w * 0.36]) {
    g.add(B(w * 0.13, 1.55, 0.08, dark, dx, y, front + 0.03, 'window'));
    g.add(B(w * 0.13 + 0.22, 1.77, 0.05, cream, dx, y, front + 0.01));
    g.add(B(0.07, 1.55, 0.05, cream, dx, y, front + 0.06));
  }
  // central porch with pediment, door, bell and sign
  g.add(B(3.4, 4.5, 1.5, toonMat(FACADE_COLORS[(lot.seed + 7) % FACADE_COLORS.length]), 0, 2.25, front + 0.75, 'porch'));
  g.add(B(3.9, 0.4, 1.8, trim, 0, 4.65, front + 0.75, 'pediment'));
  g.add(B(3.0, 0.34, 1.3, toonMat('#8A4A5A'), 0, 4.95, front + 0.75));
  g.add(B(1.3, 2.5, 0.1, toonMat('#2A2148'), 0, 1.25, front + 1.52, 'door'));
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 0.36, 10), toonMat('#FFD36E'));
  bell.position.set(0, 4.28, front + 1.4); bell.name = 'bell'; g.add(bell);
  const schoolName = ['NAIROBI PRIMARY', 'UHURU PRIMARY', 'ELIMU ACADEMY', 'JAMHURI SCHOOL'][lot.seed % 4];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.62), basicMat('#FFFFFF', { map: signTexture({ width: 384, height: 84, bg: '#1B0F38', accent: lot.accent, lines: [{ text: `SCHOOL · ${schoolName}`, size: 30, color: '#FFF1DC' }], accentBar: true, border: true }) }));
  sign.position.set(0, 5.55, front + 0.06); sign.name = 'sign'; g.add(sign);
  // flagpole with the flag
  const px = w * 0.46, pz = front + 1.6;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 6.6, 8), toonMat('#C6CAE0'));
  pole.position.set(px, 3.3, pz); pole.name = 'flagpole'; pole.castShadow = true; g.add(pole);
  g.add(B(0.5, 0.22, 0.5, toonMat('#8B85A6'), px, 0.11, pz));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.7), new THREE.MeshBasicMaterial({ map: schoolFlagTex(), side: THREE.DoubleSide, toneMapped: false }));
  flag.position.set(px + 0.6, 5.85, pz); flag.rotation.y = -0.3; flag.name = 'flag'; g.add(flag);
  // name board on the roof edge is the sign; add a small stair head
  g.add(B(2.0, 1.8, 2.0, toonMat('#3A3260'), -w * 0.32, h + 1.0, -d * 0.2, 'stairhead'));
  return placeLot(g, lot);
}

// Dispatch on lot.kind. Returns a group placed at (cx, slabHeight, cz) rotated by lot.rotY.
export function buildLotBuilding(lot) {
  const kind = lot.kind || 'shophouse';
  const fn = { shophouse: buildShophouse, godown: buildGodown, arcade: buildArcade, silo: buildParkingSilo, tower: buildTower, clinic: buildClinic, school: buildSchool }[kind] || buildShophouse;
  const g = fn(lot);
  g.userData = { ...(g.userData || {}), kind, lotId: lot.id };
  return g;
}

// QA/debug summary: named parts + mesh/triangle counts for a lot building.
export function buildingSummary(group) {
  const parts = {};
  let meshes = 0, tris = 0;
  group.traverse((o) => {
    if (o === group) return;
    if (o.name) {
      const n = o.name.startsWith('part:') ? null : o.name.split(':')[0];
      if (n) parts[n] = (parts[n] || 0) + 1;
    }
    if (o.isMesh) {
      meshes++;
      const g = o.geometry;
      tris += g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    }
  });
  return { name: group.name, kind: group.userData?.kind || null, meshes, triangles: Math.round(tris), parts };
}
