// v0.2 world extras — five clusters of new objects placed from src/game/extrasPlan.js:
//   1. market   : produce stalls, mkokoteni handcarts, a water bowser, juicer & coconut stands
//   2. service  : matatu tyre-repair & wash bay (half-built matatu shell on stands, tyres, drums…)
//   3. bridge   : pedestrian footbridge over Tom Mboya Street at z = -63
//   4. civic    : roundabout monument, four-faced clock pillar, four flagpoles
//   5. court    : street-food court with grill smoke, tables and string lights (bulbs at night)
// Static parts are merged by bakeStatic(); anything animated is named 'smoke' | 'flag' |
// 'clock-hand' and skipped by the baker.

import * as THREE from 'three';
import { toonMat, basicMat, glassMat } from '../materials.js';
import { makeCanvas, canvasTex, signTexture } from '../textures.js';
import { CITY } from '../../data/city.js';
import { EXTRAS, extrasSolids } from '../../game/extrasPlan.js';

const CREAM = '#FFF1DC';
const INK = '#14092B';

function stripeTexture(a, b = CREAM, n = 8) {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? b : a;
    ctx.fillRect((i * 256) / n, 0, 256 / n + 1, 128);
  }
  // scalloped lower edge
  ctx.fillStyle = '#14092B22';
  ctx.fillRect(0, 118, 256, 10);
  return canvasTex(c);
}

function clockDialTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF6E6';
  ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 12; ctx.strokeStyle = '#1B0F38';
  ctx.beginPath(); ctx.arc(128, 128, 116, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#1B0F38';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 82 : 94, r1 = 106;
    ctx.lineWidth = i % 3 === 0 ? 12 : 7;
    ctx.beginPath();
    ctx.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0);
    ctx.lineTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1);
    ctx.stroke();
  }
  ctx.fillStyle = '#FF4FA0';
  ctx.beginPath(); ctx.arc(128, 128, 10, 0, Math.PI * 2); ctx.fill();
  return canvasTex(c);
}

function flagTexture() {
  const c = makeCanvas(256, 160);
  const ctx = c.getContext('2d');
  const bands = [['#14092B', 38], ['#FFF1DC', 8], ['#D7263D', 38], ['#FFF1DC', 8], ['#1E8A50', 38], ['#FFF1DC', 8], ['#14092B', 22]];
  let y = 0;
  for (const [col, h] of bands) { ctx.fillStyle = col; ctx.fillRect(0, y, 256, h); y += h; }
  ctx.fillStyle = '#FFF1DC';
  ctx.beginPath(); ctx.ellipse(128, 92, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D7263D';
  ctx.beginPath(); ctx.moveTo(128, 74); ctx.lineTo(148, 104); ctx.lineTo(108, 104); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14092B'; ctx.fillRect(124, 80, 8, 26);
  return canvasTex(c);
}

function streetArtTexture(accent, label) {
  const c = makeCanvas(384, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1B0F38'; ctx.fillRect(0, 0, 384, 128);
  // sun + skyline stripes
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(300, 64, 42, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#FFD36E' : '#FF7A59';
    ctx.fillRect(0, 20 + i * 22, 200 - i * 34, 9);
  }
  ctx.fillStyle = '#14092B';
  for (let i = 0; i < 7; i++) ctx.fillRect(8 + i * 27, 92 - (i % 3) * 14, 18, 40 + (i % 3) * 14);
  ctx.fillStyle = '#FFF1DC';
  ctx.font = '900 30px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 14, 26);
  return canvasTex(c);
}

export function buildExtras() {
  const group = new THREE.Group();
  group.name = 'extras';

  const smokes = [];
  const flags = [];
  const clockHands = [];
  const bulbsMat = basicMat('#4B4070', { unique: true }); // dim by day, glows after dark

  const cream = toonMat(CREAM);
  const ink = toonMat(INK);
  const dark = toonMat('#2A2148');
  const steel = toonMat('#9AA0B8');
  const chrome = toonMat('#D7DAEA');
  const wood = toonMat('#8A6A4F');
  const woodDark = toonMat('#5E452F');
  const concrete = toonMat('#6A5F8A');
  const stone = toonMat('#8E86A8');
  const bronze = toonMat('#9C7840');
  const tyre = toonMat('#221B33');
  const glass = glassMat(0.45);
  const H = CITY.slabHeight;

  const B = (w, h, d, mat, x = 0, y = 0, z = 0, name = '') => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    if (name) m.name = name;
    return m;
  };
  const CYL = (rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 10, name = '') => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    if (name) m.name = name;
    return m;
  };
  const SPH = (r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, name = '') => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true;
    if (name) m.name = name;
    return m;
  };
  const signPlane = (text, w, h, opts = {}) => {
    const tex = signTexture({ width: 512, height: Math.max(96, Math.round((512 * h) / w)), bg: opts.bg || '#1B0F38', fg: opts.fg || CREAM, accent: opts.accent || '#FF4FA0', lines: Array.isArray(text) ? text : [text] });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
    m.name = `sign:${(Array.isArray(text) ? text.join(' ') : text).slice(0, 22)}`;
    return m;
  };

  // ─────────────────────────────────────────────────────────────── 1. MARKET ──
  function buildStall(def, { withCounter = true } = {}) {
    const g = new THREE.Group(); g.name = `prop:${def.id}`;
    const awn = toonMat(def.awning);
    const stripes = new THREE.MeshBasicMaterial({ map: stripeTexture(def.awning, CREAM, 8), side: THREE.DoubleSide, toneMapped: false });
    // four posts
    for (const sx of [-1.15, 1.15]) for (const sz of [-0.85, 0.85]) g.add(B(0.07, 2.15, 0.07, woodDark, sx, 1.075, sz));
    // back board
    g.add(B(2.3, 1.35, 0.05, woodDark, 0, 1.2, -0.88));
    // counter + cloth skirt
    if (withCounter) {
      g.add(B(2.25, 0.07, 0.95, wood, 0, 0.98, 0.32, 'stall-counter'));
      g.add(B(2.25, 0.72, 0.04, awn, 0, 0.58, 0.8));
    }
    // striped awning (slanted) + front valance
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.75), stripes);
    roof.rotation.x = -Math.PI / 2 + 0.28;
    roof.position.set(0, 2.26, 0.28);
    roof.name = 'stall-awning';
    roof.castShadow = true;
    g.add(roof);
    const valance = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 0.26), stripes);
    valance.position.set(0, 2.0, 1.12);
    g.add(valance);
    // sign above the awning
    const sign = signPlane(def.sign, 1.9, 0.44, { accent: def.awning });
    sign.position.set(0, 2.56, 0.78);
    sign.rotation.x = -0.16;
    g.add(sign);
    // hanging bulb under the awning
    const bulb = SPH(0.07, bulbsMat, 0, 2.0, 0.1);
    bulb.castShadow = false; bulb.name = 'bulb';
    g.add(bulb);
    return g;
  }

  function addProduce(g, x0, z0, kind = 'veg') {
    const crate = toonMat('#6E5238');
    const red = toonMat('#E8455A'), green = toonMat('#2E9E6B'), orange = toonMat('#FF9A3C'), yellow = toonMat('#FFD36E');
    g.add(B(0.62, 0.24, 0.42, crate, x0, 1.13, z0));
    if (kind === 'veg') {
      for (let i = 0; i < 5; i++) g.add(SPH(0.09, i % 2 ? green : orange, x0 - 0.2 + i * 0.1, 1.29, z0 + (i % 2 ? 0.08 : -0.06), 1, 0.85, 1));
    } else if (kind === 'tomato') {
      for (let i = 0; i < 6; i++) g.add(SPH(0.075, red, x0 - 0.18 + (i % 3) * 0.18, 1.29, z0 + (i < 3 ? -0.07 : 0.09), 1, 0.9, 1));
    } else {
      for (let i = 0; i < 4; i++) g.add(SPH(0.1, yellow, x0 - 0.18 + i * 0.12, 1.3, z0, 1, 1, 1));
    }
  }

  function buildHandcart(def, variant = 0) {
    const g = new THREE.Group(); g.name = `prop:${def.id}`;
    // bed + rails + shafts (handles toward +Z)
    g.add(B(1.15, 0.09, 2.0, wood, 0, 0.68, 0));
    for (const sx of [-0.56, 0.56]) {
      g.add(B(0.06, 0.2, 2.0, woodDark, sx, 0.82, 0));
      g.add(B(0.06, 0.06, 1.5, woodDark, sx, 0.72, 1.7)); // shaft
    }
    g.add(B(0.06, 0.18, 2.0, woodDark, 0, 1.05, -0.98));
    // axle + wheels
    g.add(B(1.45, 0.06, 0.06, woodDark, 0, 0.36, 0.25));
    for (const sx of [-0.72, 0.72]) {
      const w = CYL(0.36, 0.36, 0.07, woodDark, sx, 0.36, 0.25, 12, 'mkokoteni-wheel');
      w.rotation.z = Math.PI / 2;
      g.add(w);
      const hub = CYL(0.07, 0.07, 0.09, ink, sx, 0.36, 0.25, 6);
      hub.rotation.z = Math.PI / 2;
      g.add(hub);
      for (let k = 0; k < 2; k++) {
        const spoke = B(0.05, 0.62, 0.03, cream, sx, 0.36, 0.25);
        spoke.rotation.x = (k * Math.PI) / 2;
        g.add(spoke);
      }
    }
    // load
    const sack = toonMat('#D9C39A'), sack2 = toonMat('#C9A25B');
    if (variant % 2 === 0) {
      // maize sacks
      for (let i = 0; i < 3; i++) {
        const s = SPH(0.34, i === 1 ? sack2 : sack, -0.26 + (i % 2) * 0.52, 1.0 + (i === 2 ? 0.22 : 0), -0.5 + i * 0.45, 1.05, 0.62, 1.25);
        s.rotation.y = 0.3 * i;
        g.add(s);
      }
    } else {
      // crates of tomatoes + a jerrycan
      g.add(B(0.58, 0.3, 0.42, toonMat('#6E5238'), -0.25, 0.88, 0.35));
      for (let i = 0; i < 6; i++) g.add(SPH(0.075, toonMat('#E8455A'), -0.43 + (i % 3) * 0.18, 1.07, 0.27 + (i < 3 ? 0 : 0.16), 1, 0.9, 1));
      g.add(B(0.3, 0.44, 0.24, toonMat('#FFD36E'), 0.28, 0.95, -0.25));
      g.add(CYL(0.05, 0.05, 0.08, ink, 0.28, 1.2, -0.25, 6));
    }
    return g;
  }

  function buildBowser(def) {
    const g = new THREE.Group(); g.name = `prop:${def.id}`;
    const tankMat = toonMat('#E9E4F4');
    const blue = toonMat('#19C3C0');
    // chassis
    g.add(B(1.2, 0.1, 2.9, ink, 0, 0.6, 0));
    // tank
    const tank = CYL(0.6, 0.6, 2.5, tankMat, 0, 1.2, -0.15, 14, 'bowser-tank');
    tank.rotation.x = Math.PI / 2;
    g.add(tank);
    for (const zz of [-1.0, 0.7]) { const ring = CYL(0.615, 0.615, 0.07, blue, 0, 1.2, zz, 14); ring.rotation.x = Math.PI / 2; g.add(ring); }
    const hatch = CYL(0.24, 0.24, 0.1, steel, 0, 1.82, -0.3, 10); g.add(hatch);
    // wheels (two, on the rear axle)
    for (const sx of [-0.72, 0.72]) { const w = CYL(0.42, 0.42, 0.12, tyre, sx, 0.42, -0.55, 12, 'bowser-wheel'); w.rotation.z = Math.PI / 2; g.add(w); const hub = CYL(0.14, 0.14, 0.14, steel, sx, 0.42, -0.55, 8); hub.rotation.z = Math.PI / 2; g.add(hub); }
    // drawbar + prop stand
    g.add(B(0.09, 0.09, 0.95, steel, 0, 0.58, 1.75));
    g.add(B(0.3, 0.06, 0.2, ink, 0, 0.58, 2.2));
    g.add(CYL(0.03, 0.03, 0.55, steel, 0.35, 0.3, 1.55, 6));
    // jerrycan rack at the back
    const jerry = toonMat('#FFD36E');
    for (let i = 0; i < 4; i++) {
      const x = -0.33 + (i % 2) * 0.42, y = 0.86 + (i < 2 ? 0 : 0.42), z = -1.2;
      g.add(B(0.3, 0.4, 0.22, i % 2 ? jerry : blue, x, y, z));
      g.add(CYL(0.045, 0.045, 0.07, ink, x + 0.07, y + 0.23, z, 6));
    }
    // hose coil + bucket
    const hose = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 12), ink);
    hose.position.set(0.62, 0.2, 1.1); hose.rotation.x = Math.PI / 2; hose.name = 'bowser-hose'; g.add(hose);
    const bucket = CYL(0.17, 0.13, 0.28, toonMat('#4C5FCA'), -0.62, 0.26, 1.15, 10); g.add(bucket);
    // sign on the tank side (+X)
    const sign = signPlane(['MAJI · WATER', '20 LITRES 50/='], 1.5, 0.5, { accent: '#00E5FF' });
    sign.position.set(0.615, 1.25, 0.05);
    sign.rotation.y = Math.PI / 2;
    g.add(sign);
    return g;
  }

  function buildJuicer(def) {
    const g = new THREE.Group(); g.name = `prop:${def.id}`;
    const green = toonMat('#6FBF4A');
    // table
    g.add(B(0.95, 0.06, 0.6, wood, 0, 0.95, 0));
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.24, 0.24]) g.add(B(0.05, 0.95, 0.05, woodDark, sx, 0.475, sz));
    // juicer machine
    g.add(B(0.3, 0.34, 0.28, steel, -0.22, 1.16, 0));
    g.add(CYL(0.12, 0.06, 0.16, chrome, -0.22, 1.42, 0, 8));
    g.add(CYL(0.05, 0.05, 0.26, ink, -0.05, 1.2, 0.12, 6));
    // cups
    for (let i = 0; i < 3; i++) g.add(CYL(0.05, 0.04, 0.1, cream, 0.22, 1.03 + i * 0.07, 0.14, 8));
    // cane stalks in a bucket
    const bucket = CYL(0.16, 0.13, 0.34, toonMat('#4C5FCA'), 0.62, 0.17, 0.1, 10); g.add(bucket);
    for (let i = 0; i < 4; i++) {
      const cane = CYL(0.028, 0.028, 1.7, green, 0.56 + i * 0.045, 1.0, 0.08 + (i % 2) * 0.05, 5, 'sugarcane');
      cane.rotation.z = 0.16 - i * 0.08;
      g.add(cane);
    }
    // sign on two thin posts
    for (const sx of [-0.42, 0.42]) g.add(B(0.04, 2.1, 0.04, woodDark, sx, 1.05, -0.2));
    const sign = signPlane(['SUGARCANE', 'JUICE 50/='], 1.25, 0.58, { accent: '#6FBF4A' });
    sign.position.set(0, 2.1, -0.17);
    g.add(sign);
    return g;
  }

  function buildCoconutStand(def) {
    const g = new THREE.Group(); g.name = `prop:${def.id}`;
    const husk = toonMat('#6E4A2A'), huskLight = toonMat('#8A6238');
    const awn = new THREE.MeshBasicMaterial({ map: stripeTexture('#19C3C0', CREAM, 8), side: THREE.DoubleSide, toneMapped: false });
    // small table
    g.add(B(0.85, 0.06, 0.65, wood, 0, 0.86, 0));
    g.add(B(0.8, 0.55, 0.6, toonMat('#6E5238'), 0, 0.5, 0));
    // coconut pyramid: 3 + 2 + 1
    let k = 0;
    for (let row = 0; row < 3; row++) {
      const n = 3 - row;
      for (let i = 0; i < n; i++) {
        g.add(SPH(0.115, k++ % 2 ? husk : huskLight, (i - (n - 1) / 2) * 0.21, 1.0 + row * 0.19, 0, 1, 1.05, 1));
      }
    }
    g.add(B(0.34, 0.02, 0.06, chrome, 0.5, 0.9, 0.2)); // machete
    g.add(B(0.16, 0.04, 0.05, ink, 0.72, 0.9, 0.2));
    // parasol
    g.add(CYL(0.035, 0.035, 2.35, steel, -0.38, 1.175, -0.25, 6));
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.5, 10, 1, true), awn);
    canopy.position.set(-0.38, 2.45, -0.25); canopy.castShadow = true; g.add(canopy);
    // small sign
    const sign = signPlane('COCONUTS 50/=', 0.8, 0.26, { accent: '#19C3C0' });
    sign.position.set(0, 1.55, -0.3);
    g.add(sign);
    return g;
  }

  const market = new THREE.Group(); market.name = 'extras:market';
  for (const s of EXTRAS.market.stalls) {
    const stall = buildStall(s);
    addProduce(stall, -0.62, 0.3, 'veg');
    addProduce(stall, 0.02, 0.3, 'tomato');
    addProduce(stall, 0.66, 0.3, 'banana');
    stall.position.set(s.x, H, s.z);
    stall.rotation.y = s.rotY; // built front=+Z; rotY -π/2 turns the front west toward the road
    market.add(stall);
  }
  EXTRAS.market.handcarts.forEach((h, i) => {
    const cart = buildHandcart(h, i);
    cart.position.set(h.x, H, h.z); cart.rotation.y = h.rotY;
    market.add(cart);
  });
  const bowser = buildBowser(EXTRAS.market.bowser);
  bowser.position.set(EXTRAS.market.bowser.x, H, EXTRAS.market.bowser.z);
  bowser.rotation.y = EXTRAS.market.bowser.rotY;
  market.add(bowser);
  const juicer = buildJuicer(EXTRAS.market.juicer);
  juicer.position.set(EXTRAS.market.juicer.x, H, EXTRAS.market.juicer.z);
  juicer.rotation.y = EXTRAS.market.juicer.rotY;
  market.add(juicer);
  const coconut = buildCoconutStand(EXTRAS.market.coconut);
  coconut.position.set(EXTRAS.market.coconut.x, H, EXTRAS.market.coconut.z);
  coconut.rotation.y = EXTRAS.market.coconut.rotY;
  market.add(coconut);
  group.add(market);

  // ────────────────────────────────────────────────────────────── 2. SERVICE BAY ──
  const sv = EXTRAS.service;
  const bay = new THREE.Group(); bay.name = 'extras:service-bay';
  bay.position.set(sv.x, H, sv.z);
  {
    const primer = toonMat('#8B8FA6'), primDark = toonMat('#6C7088');
    // floor mat
    bay.add(B(sv.rect.x1 - sv.rect.x0 - 0.4, 0.03, sv.rect.z1 - sv.rect.z0 - 0.4, toonMat('#3A3358'), 0, 0.02, 0, 'bay-floor'));
    // half-built matatu shell on axle stands
    const shell = new THREE.Group(); shell.name = 'bay:shell';
    const sx = sv.shell.x - sv.x, sz = sv.shell.z - sv.z;
    shell.position.set(sx, 0, sz); shell.rotation.y = sv.shell.rotY;
    shell.add(B(2.05, 0.95, 4.9, primer, 0, 0.98, 0, 'bay:shell-body'));
    shell.add(B(1.95, 0.55, 4.3, primer, 0, 1.72, -0.1, 'bay:shell-cabin'));
    shell.add(B(1.86, 0.42, 3.9, glass, 0, 1.74, -0.1, 'bay:shell-glass'));
    shell.add(B(2.03, 0.1, 4.6, primDark, 0, 2.03, -0.1, 'bay:shell-roof'));
    // one painted panel (hot pink) on the +X flank, and the open door gap next to it
    shell.add(B(0.03, 0.74, 2.9, toonMat('#FF4FA0'), 1.03, 1.02, -0.7, 'bay:shell-panel'));
    shell.add(B(0.03, 0.74, 0.1, toonMat('#FFD36E'), 1.035, 1.02, 0.8, 'bay:shell-stripe'));
    shell.add(B(0.04, 0.74, 1.15, ink, 1.02, 1.02, 1.45, 'bay:shell-doorway'));
    // wheel hubs, no tyres
    for (const zz of [-1.55, 1.5]) for (const xx of [-0.9, 0.9]) {
      const hub = CYL(0.19, 0.19, 0.16, steel, xx, 0.42, zz, 10);
      hub.rotation.z = Math.PI / 2; shell.add(hub);
      shell.add(CYL(0.05, 0.05, 0.7, primDark, xx * 0.92, 0.42, zz, 6));
    }
    // axle stands
    for (const zz of [-1.3, 1.25]) for (const xx of [-0.78, 0.78]) shell.add(B(0.22, 0.46, 0.22, toonMat('#FFA948'), xx, 0.23, zz));
    bay.add(shell);
    // tyre stacks
    sv.tyres.forEach((t, i) => {
      for (let k = 0; k < t.n; k++) {
        const tor = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.125, 8, 14), tyre);
        tor.rotation.x = Math.PI / 2; tor.position.set(t.x - sv.x, 0.13 + k * 0.25, t.z - sv.z);
        tor.castShadow = true; tor.name = 'bay:tyre';
        bay.add(tor);
        const rim = CYL(0.16, 0.16, 0.06, k % 2 ? chrome : steel, t.x - sv.x, 0.13 + k * 0.25, t.z - sv.z, 10);
        bay.add(rim);
      }
    });
    // oil drums
    const drumCols = ['#4C5FCA', '#FF7A59', '#CC46A0'];
    sv.drums.forEach((d, i) => {
      const drum = CYL(0.29, 0.29, 0.88, toonMat(drumCols[i % 3]), d.x - sv.x, 0.44, d.z - sv.z, 12, 'bay:drum');
      bay.add(drum);
      bay.add(CYL(0.3, 0.3, 0.05, ink, d.x - sv.x, 0.62, d.z - sv.z, 12));
    });
    // workbench + tool board
    const bench = new THREE.Group(); bench.name = 'bay:workbench';
    const bx = sv.bench.x - sv.x, bz = sv.bench.z - sv.z;
    bench.position.set(bx, 0, bz); bench.rotation.y = sv.bench.rotY;
    bench.add(B(0.9, 0.08, 2.4, wood, 0, 0.94, 0));
    for (const zz of [-1.05, 1.05]) { bench.add(B(0.08, 0.9, 0.08, woodDark, -0.36, 0.47, zz)); bench.add(B(0.08, 0.9, 0.08, woodDark, 0.36, 0.47, zz)); }
    bench.add(B(0.06, 1.05, 2.4, toonMat('#4A4172'), -0.42, 1.5, 0)); // tool board behind the bench
    for (let i = 0; i < 5; i++) bench.add(B(0.04, 0.3 + (i % 2) * 0.14, 0.06, chrome, -0.38, 1.62 - (i % 2) * 0.1, -0.9 + i * 0.45));
    bench.add(B(0.38, 0.24, 0.66, toonMat('#D7263D'), 0.05, 1.1, 0.55, 'bay:toolbox'));
    bench.add(B(0.06, 0.06, 0.4, ink, 0.05, 1.25, 0.55));
    bay.add(bench);
    // small canopy over the bench (two posts + corrugated roof)
    const cn = sv.canopy;
    for (const zz of [-cn.d / 2, cn.d / 2]) bay.add(B(0.09, 2.7, 0.09, steel, cn.x - sv.x + 1.1, 1.35, cn.z - sv.z + zz));
    for (const zz of [-cn.d / 2, cn.d / 2]) bay.add(B(1.3, 0.06, 0.06, steel, cn.x - sv.x + 0.5, 2.7, cn.z - sv.z + zz));
    const roof = B(cn.w, 0.08, cn.d + 0.4, toonMat('#7C6FA8'), cn.x - sv.x - 0.05, 2.76, cn.z - sv.z, 'bay:canopy');
    roof.rotation.z = -0.05;
    bay.add(roof);
    bay.add(B(cn.w, 0.1, 0.1, toonMat('#FFA948'), cn.x - sv.x - 0.05, 2.67, cn.z - sv.z + cn.d / 2 + 0.16));
    // jack, ramps, bucket, hose
    bay.add(B(0.5, 0.14, 0.3, toonMat('#D7263D'), -1.6, 0.07, 3.0));
    bay.add(B(0.06, 0.06, 1.0, steel, -1.6, 0.12, 3.5));
    for (const zz of [5.0, 5.6]) { const ramp = B(0.7, 0.12, 1.1, toonMat('#4A4172'), 2.1, 0.1, zz); ramp.rotation.x = 0.16; bay.add(ramp); }
    bay.add(CYL(0.19, 0.15, 0.32, toonMat('#19C3C0'), 1.3, 0.16, 3.2, 10));
    const hose = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 12), toonMat('#2E9E6B'));
    hose.rotation.x = Math.PI / 2; hose.position.set(0.9, 0.05, 3.9); bay.add(hose);
    // sign facing the south ring road (+Z world)
    const sign = signPlane(['TYRE REPAIR · WASH', 'FITTING · ALIGNMENT'], 3.6, 0.95, { accent: '#FFA948' });
    sign.position.set(sv.sign.x - sv.x, 2.5, sv.sign.z - sv.z - 0.3);
    bay.add(sign);
    for (const sx2 of [-1.5, 1.5]) bay.add(B(0.09, 2.4, 0.09, steel, sv.sign.x - sv.x + sx2, 1.2, sv.sign.z - sv.z - 0.36));
  }
  group.add(bay);

  // ─────────────────────────────────────────────────────────────── 3. FOOTBRIDGE ──
  const br = EXTRAS.bridge;
  const bridge = new THREE.Group(); bridge.name = 'extras:footbridge';
  {
    const z = br.z;
    const frame = toonMat('#4A4172'), rail = toonMat('#FF4FA0'), roofMat = toonMat('#7C6FA8');
    const span = br.x1 - br.x0;
    // deck + edge beams
    bridge.add(B(span, 0.2, br.deckHalfW * 2, frame, 0, br.deckY, z, 'bridge-deck'));
    for (const dz of [-br.deckHalfW + 0.05, br.deckHalfW - 0.05]) bridge.add(B(span, 0.34, 0.14, toonMat('#3A3260'), 0, br.deckY - 0.16, z + dz));
    // railings (posts every 1.8 m along both sides, top + mid rails)
    for (const dz of [-br.deckHalfW, br.deckHalfW]) {
      bridge.add(B(span, 0.07, 0.07, rail, 0, br.deckY + 1.0, z + dz, 'bridge-rail'));
      bridge.add(B(span, 0.04, 0.04, rail, 0, br.deckY + 0.55, z + dz));
      for (let x = br.x0; x <= br.x1 + 0.01; x += 1.8) bridge.add(B(0.07, 1.0, 0.07, ink, x, br.deckY + 0.5, z + dz));
    }
    // roof strip over the carriageway
    const roofSpan = 11.0;
    bridge.add(B(roofSpan, 0.09, br.deckHalfW * 2 + 0.7, roofMat, 0, br.deckY + 2.25, z, 'bridge-roof'));
    bridge.add(B(roofSpan, 0.16, 0.08, toonMat('#FFA948'), 0, br.deckY + 2.2, z + br.deckHalfW + 0.36));
    bridge.add(B(roofSpan, 0.16, 0.08, toonMat('#FFA948'), 0, br.deckY + 2.2, z - br.deckHalfW - 0.36));
    for (const xx of [-5.3, 0, 5.3]) for (const dz of [-br.deckHalfW, br.deckHalfW]) bridge.add(B(0.1, 2.2, 0.1, ink, xx, br.deckY + 1.1, z + dz));
    // piers on the pavements
    for (const p of br.piers) {
      bridge.add(CYL(0.26, 0.3, br.deckY - 0.25, concrete, p.x, (br.deckY - 0.25) / 2, z, 10, 'bridge-pier'));
      bridge.add(B(0.8, 0.18, 0.8, frame, p.x, 0.09, z));
    }
    // stairs down on both pavements (10 steps, 0.5 m risers, 0.72 m treads)
    for (const st of br.stairs) {
      const dir = st.side === 'w' ? -1 : 1;
      const n = 10, tread = (st.side === 'w' ? (st.x1 - st.x0) : (st.x1 - st.x0)) / n;
      for (let i = 0; i < n; i++) {
        const x = st.side === 'w' ? st.x1 - (i + 0.5) * tread : st.x0 + (i + 0.5) * tread;
        const topY = br.deckY - 0.5 * (i + 1);
        bridge.add(B(tread, 0.16, br.deckHalfW * 2, toonMat('#5B5290'), x, topY - 0.08, z, 'bridge-step'));
      }
      // sloped stringers + handrails
      const len = Math.hypot(st.x1 - st.x0, br.deckY - 0.5);
      const ang = Math.atan2(br.deckY - 0.5, st.x1 - st.x0) * dir;
      const cx = (st.x0 + st.x1) / 2;
      for (const dz of [-br.deckHalfW + 0.04, br.deckHalfW - 0.04]) {
        const s = B(len, 0.2, 0.08, frame, cx, (br.deckY + 0.12) / 2 - 0.35, z + dz, 'bridge-stringer');
        s.rotation.z = ang;
        bridge.add(s);
        const r = B(len, 0.07, 0.07, rail, cx, (br.deckY + 0.12) / 2 + 0.55, z + dz, 'bridge-stair-rail');
        r.rotation.z = ang;
        bridge.add(r);
        for (const px of [st.x0, (st.x0 + st.x1) / 2, st.x1]) {
          const t = (px - st.x0) / (st.x1 - st.x0);
          const y = br.deckY + (0.12 - br.deckY) * t;
          bridge.add(B(0.06, 1.0, 0.06, ink, px, y + 0.5, z + dz));
        }
      }
    }
    // banner + two mural panels on the south face (visible from Odeon)
    const banner = signPlane([br.banner, 'Tom Mboya Footbridge'], 8.4, 0.78, { accent: '#00E5FF', bg: '#14092B' });
    banner.position.set(0, br.deckY - 0.62, z + br.deckHalfW + 0.02);
    bridge.add(banner);
    const artA = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.86), new THREE.MeshBasicMaterial({ map: streetArtTexture('#FF4FA0', 'NAIROBI'), toneMapped: false }));
    artA.position.set(-br.x1 + 2.9, br.deckY - 0.62, z + br.deckHalfW + 0.03);
    bridge.add(artA);
    const artB = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.86), new THREE.MeshBasicMaterial({ map: streetArtTexture('#19C3C0', 'MATATU'), toneMapped: false }));
    artB.position.set(br.x1 - 2.9, br.deckY - 0.62, z + br.deckHalfW + 0.03);
    bridge.add(artB);
  }
  group.add(bridge);

  // ─────────────────────────────────────────────────────────────────── 4. CIVIC ──
  const civic = new THREE.Group(); civic.name = 'extras:civic';
  {
    const m = EXTRAS.civic.monument;
    const mon = new THREE.Group(); mon.name = 'civic:monument';
    mon.position.set(m.x, 0.18, m.z);
    mon.add(B(m.plinth * 2 + 0.5, 0.18, m.plinth * 2 + 0.5, stone, 0, 0.09, 0));
    mon.add(B(m.plinth * 2, 0.85, m.plinth * 2, stone, 0, 0.6, 0, 'monument-plinth'));
    mon.add(B(0.62, 1.75, 0.62, bronze, 0, 1.9, 0, 'monument-column'));
    mon.add(SPH(0.24, bronze, 0, 3.0, 0, 1, 1.08, 1, 'monument-figure'));
    const arm = B(0.13, 0.78, 0.13, bronze, 0.33, 2.95, 0.05, 'monument-arm');
    arm.rotation.z = -0.55; mon.add(arm);
    mon.add(SPH(0.1, basicMat('#FFD36E'), 0.56, 3.3, 0.05, 1, 1, 1, 'monument-torch'));
    mon.add(B(0.26, 0.1, 0.26, toonMat('#4A4172'), 0, 2.78, 0));
    const plaque = signPlane(['TOM MBOYA', '1930 – 1969'], 0.95, 0.42, { accent: '#FFD36E', bg: '#14092B' });
    plaque.position.set(0, 0.6, m.plinth + 0.02);
    mon.add(plaque);
    const plaque2 = plaque.clone(); plaque2.position.set(0, 0.6, -m.plinth - 0.02); plaque2.rotation.y = Math.PI; mon.add(plaque2);
    civic.add(mon);

    // clock pillar
    const cp = EXTRAS.civic.clockPillar;
    const col = new THREE.Group(); col.name = 'civic:clock-pillar';
    col.position.set(cp.x, H, cp.z);
    col.add(B(1.0, 0.45, 1.0, stone, 0, 0.225, 0));
    col.add(B(0.66, 2.55, 0.66, toonMat('#2A2148'), 0, 1.72, 0, 'clock-shaft'));
    for (const yy of [0.55, 2.9]) col.add(B(0.72, 0.1, 0.72, toonMat('#FFA948'), 0, yy, 0));
    col.add(B(0.92, 0.92, 0.92, toonMat('#1B0F38'), 0, 3.38, 0, 'clock-head'));
    col.add(B(0.98, 0.08, 0.98, toonMat('#FFD36E'), 0, 3.88, 0));
    const capCone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.55, 4), toonMat('#FF4FA0'));
    capCone.position.set(0, 4.2, 0); capCone.rotation.y = Math.PI / 4; capCone.castShadow = true; col.add(capCone);
    col.add(SPH(0.08, basicMat('#FFD36E'), 0, 4.52, 0));
    const dialTex = clockDialTexture();
    const dialMat = new THREE.MeshBasicMaterial({ map: dialTex, toneMapped: false });
    const handMat = new THREE.MeshBasicMaterial({ color: '#14092B' });
    const faces = [
      { ry: 0, n: [0, 0, 1] }, { ry: Math.PI / 2, n: [1, 0, 0] }, { ry: Math.PI, n: [0, 0, -1] }, { ry: -Math.PI / 2, n: [-1, 0, 0] },
    ];
    for (const f of faces) {
      const face = new THREE.Group();
      face.position.set(f.n[0] * 0.465, 3.38, f.n[2] * 0.465);
      face.rotation.y = f.ry;
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), dialMat);
      face.add(dial);
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.02), handMat);
      hourHand.geometry.translate(0, 0.09, 0); hourHand.position.z = 0.012; hourHand.name = 'clock-hand';
      face.add(hourHand);
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.29, 0.02), handMat);
      minHand.geometry.translate(0, 0.13, 0); minHand.position.z = 0.016; minHand.name = 'clock-hand';
      face.add(minHand);
      clockHands.push({ hour: hourHand, minute: minHand, phase: f.ry });
      col.add(face);
    }
    civic.add(col);

    // four flagpoles at the roundabout slab corners
    const poleMat = toonMat('#C6CAE0');
    const flagMat = new THREE.MeshBasicMaterial({ map: flagTexture(), side: THREE.DoubleSide, toneMapped: false });
    EXTRAS.civic.flags.forEach((f, i) => {
      const pole = CYL(0.045, 0.06, 5.2, poleMat, f.x, H + 2.6, f.z, 8, 'flagpole');
      civic.add(pole);
      civic.add(SPH(0.09, toonMat('#FFD36E'), f.x, H + 5.25, f.z));
      civic.add(B(0.34, 0.14, 0.34, stone, f.x, H + 0.07, f.z));
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.95, 4, 1), flagMat);
      // plane runs from the pole outward along +X, pinned at the pole
      flag.geometry.translate(0.775, 0, 0);
      flag.position.set(f.x + 0.05, H + 4.55, f.z);
      flag.rotation.y = -0.5 + i * 0.35;
      flag.castShadow = true;
      flag.name = 'flag';
      civic.add(flag);
      flags.push({ mesh: flag, phase: i * 1.7, baseY: flag.rotation.y });
    });
  }
  group.add(civic);

  // ──────────────────────────────────────────────────────────────── 5. FOOD COURT ──
  const ct = EXTRAS.court;
  const court = new THREE.Group(); court.name = 'extras:food-court';
  {
    // stalls (front +Z, placed rotY π so they face the road to the north)
    const kinds = {
      grill: (g) => {
        const ember = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.46), basicMat('#FF5A2A', { toneMapped: false }));
        ember.rotation.x = -Math.PI / 2; ember.position.set(0, 1.03, 0.34); g.add(ember);
        g.add(B(0.98, 0.1, 0.56, toonMat('#3A3358'), 0, 0.97, 0.34));
        for (let i = 0; i < 5; i++) g.add(B(0.06, 0.03, 0.5, toonMat('#8A4A2A'), -0.32 + i * 0.16, 1.08, 0.34, 'skewer'));
        // smoke puffs
        const smokeMat = new THREE.MeshBasicMaterial({ color: '#D9CFE8', transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
        for (let i = 0; i < 4; i++) {
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.16 + i * 0.03, 6, 5), smokeMat);
          p.position.set(0.05 - i * 0.04, 1.35 + i * 0.32, 0.34);
          p.name = 'smoke';
          g.add(p);
          smokes.push({ mesh: p, baseY: 1.3, phase: i * 0.27, spread: 0.25, baseOpacity: 0.32 });
        }
      },
      chai: (g) => {
        g.add(B(0.56, 0.5, 0.44, toonMat('#2E9E6B'), 0.08, 1.28, 0.3, 'kettle')); // big tea urn
        g.add(SPH(0.2, steel, 0.08, 1.58, 0.3, 1, 0.8, 1));
        g.add(CYL(0.035, 0.035, 0.42, chrome, 0.08, 1.86, 0.3, 6));
        for (let i = 0; i < 4; i++) g.add(CYL(0.05, 0.04, 0.11, cream, -0.72 + i * 0.11, 1.07, 0.5, 8, 'cup'));
        g.add(CYL(0.09, 0.09, 0.34, toonMat('#FF7A59'), 0.62, 1.19, 0.28, 8)); // thermos
        g.add(CYL(0.09, 0.09, 0.34, toonMat('#4C5FCA'), 0.82, 1.19, 0.28, 8));
        for (let i = 0; i < 3; i++) { const ch = CYL(0.2, 0.2, 0.025, cream, -0.45, 1.11 + i * 0.03, 0.12, 12, 'chapati'); g.add(ch); }
      },
      maize: (g) => {
        g.add(CYL(0.3, 0.24, 0.34, toonMat('#2A2148'), 0.1, 1.16, 0.34, 12, 'brazier'));
        for (let i = 0; i < 5; i++) {
          const cob = CYL(0.05, 0.05, 0.3, toonMat('#FFD36E'), -0.12 + i * 0.11, 1.38, 0.34 + (i % 2 ? 0.08 : -0.06), 6, 'maize-cob');
          cob.rotation.z = Math.PI / 2; cob.rotation.y = i * 0.5;
          g.add(cob);
        }
      },
    };
    for (const s of ct.stalls) {
      const stall = buildStall(s);
      stall.add(B(0.5, 0.3, 0.4, toonMat('#6E5238'), 0.72, 1.16, 0.32));
      (kinds[s.kind] || kinds.grill)(stall);
      if (s.kind !== 'grill') {
        const smokeMat = new THREE.MeshBasicMaterial({ color: '#E8E0F4', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), smokeMat);
        p.position.set(0.1, 1.9, 0.3); p.name = 'smoke'; stall.add(p);
        smokes.push({ mesh: p, baseY: 1.75, phase: s.z, spread: 0.15, baseOpacity: 0.2 });
      }
      stall.position.set(s.x, H, s.z);
      stall.rotation.y = s.rotY; // rotY = π → front (+Z local) faces north toward the road
      court.add(stall);
    }
    // plastic tables + chairs
    const chairCols = ['#FF4FA0', '#19C3C0', '#FFD36E', '#FF7A59'];
    ct.tables.forEach((t, i) => {
      const tt = new THREE.Group(); tt.name = 'court:table';
      tt.position.set(t.x, H, t.z);
      tt.add(CYL(0.46, 0.46, 0.05, i % 2 ? toonMat('#19C3C0') : toonMat('#FF4FA0'), 0, 0.76, 0, 12, 'table-top'));
      tt.add(CYL(0.06, 0.22, 0.74, toonMat('#FFF1DC'), 0, 0.37, 0, 8, 'table-leg'));
      for (const [k, dx, dz] of [[0, 0.72, 0.1], [1, -0.62, -0.28]]) {
        const cm = toonMat(chairCols[(i + k) % 4]);
        tt.add(B(0.36, 0.05, 0.36, cm, dx, 0.44, dz, 'chair'));
        tt.add(B(0.36, 0.42, 0.05, cm, dx + (dx > 0 ? 0.17 : -0.17), 0.66, dz));
        tt.add(B(0.05, 0.44, 0.05, ink, dx + (dx > 0 ? 0.14 : -0.14), 0.22, dz + 0.14));
        tt.add(B(0.05, 0.44, 0.05, ink, dx + (dx > 0 ? 0.14 : -0.14), 0.22, dz - 0.14));
      }
      court.add(tt);
    });
    // two poles + string lights (bulbs share bulbsMat → merged into one mesh)
    const [pA, pB] = ct.poles;
    for (const p of ct.poles) {
      court.add(CYL(0.055, 0.075, 3.4, toonMat('#2A2148'), p.x, H + 1.7, p.z, 8, 'light-pole'));
      court.add(SPH(0.09, bulbsMat, p.x, H + 3.44, p.z, 1, 1, 1, 'bulb'));
    }
    const N = 9, sag = 0.62;
    for (let k = 1; k <= N; k++) {
      const t = k / (N + 1);
      const x = pA.x + (pB.x - pA.x) * t, z = pA.z + (pB.z - pA.z) * t;
      const y = H + 3.3 - sag * Math.sin(Math.PI * t);
      const bulb = SPH(0.085, bulbsMat, x, y, z, 1, 1, 1, 'bulb');
      bulb.castShadow = false;
      court.add(bulb);
    }
    // menu board + litter bin
    const menu = signPlane(['MENU', 'NYAMA CHOMA 350', 'CHAI 30 · CHAPATI 20', 'MAIZE 50'], 0.9, 1.15, { accent: '#FFD36E' });
    menu.position.set(54.0, H + 0.95, 12.4);
    menu.rotation.y = -0.5;
    court.add(menu);
    court.add(B(0.08, 0.9, 0.08, woodDark, 53.95, H + 0.45, 12.35));
    const bin = CYL(0.24, 0.2, 0.62, toonMat('#2E9E6B'), ct.bin.x, H + 0.31, ct.bin.z, 10, 'litter-bin');
    court.add(bin);
  }
  group.add(court);

  // one warm point light over the food court so the tables read after dark
  const courtLight = new THREE.PointLight('#FFD9A0', 0, 11, 1.5);
  courtLight.position.set((ct.rect.x0 + ct.rect.x1) / 2, H + 2.7, (ct.rect.z0 + ct.rect.z1) / 2);
  courtLight.name = 'court-light';
  court.add(courtLight);

  // collision solids from the plan
  group.userData.solids = extrasSolids();

  group.userData = {
    ...group.userData,
    smokes, flags, clockHands, bulbsMat, courtLight,
    counts: {
      market: market.children.length, bay: bay.children.length, bridge: bridge.children.length,
      civic: civic.children.length, court: court.children.length,
    },
    setPhase(lightsOn) {
      bulbsMat.color.set(lightsOn ? '#FFE27A' : '#4B4070');
      if (courtLight) courtLight.intensity = lightsOn ? 1.25 : 0;
      smokes.forEach((s) => { s.baseOpacity = lightsOn ? 0.36 : 0.22; });
    },
    update(t) {
      // flags wave: yaw sway around the pole + a small flutter of the whole cloth
      for (const f of flags) {
        f.mesh.rotation.y = f.baseY + Math.sin(t * 2.1 + f.phase) * 0.22 + Math.sin(t * 5.3 + f.phase) * 0.05;
        f.mesh.rotation.z = Math.sin(t * 3.4 + f.phase) * 0.045;
      }
      // clock hands: minute hand sweeps, hour hand follows
      for (const h of clockHands) {
        h.minute.rotation.z = -(t * 0.7) % (Math.PI * 2);
        h.hour.rotation.z = -(t * 0.058) % (Math.PI * 2) + 0.6;
      }
      // smoke drifts up and thins out
      for (const s of smokes) {
        const k = (t * 0.55 + s.phase) % 1;
        s.mesh.position.y = s.baseY + k * 1.05;
        s.mesh.position.x = 0.04 * Math.sin(t * 1.3 + s.phase);
        s.mesh.scale.setScalar(0.85 + k * 0.9);
        s.mesh.material.opacity = s.baseOpacity * (1 - k);
      }
    },
  };

  return group;
}
