// Street commerce. v0.1–v0.2: kiosks, hawker tables with umbrellas, mango and maize
// carts, newspaper stands, phone-charging kiosks and shoe-shine stools. v0.3 adds ten
// more businesses: butchery, salon, pharmacy, hardware, cyber café, tailor, tea house,
// juice bar, fish fry and phone repair.

import * as THREE from 'three';
import { toonMat, basicMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont } from '../textures.js';
import { PALETTE } from '../../core/palette.js';
import { CITY } from '../../data/city.js';

const KIOSK_NAMES = ['MAMA NJERI', 'TAO PHONES', 'M-PESA', 'SOLAR', 'SHOES', 'SODA'];

function kioskSign(text, accent) {
  const c = makeCanvas(256, 64);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14092B'; roundRect(ctx, 0, 0, 256, 64, 8); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 4; roundRect(ctx, 3, 3, 250, 58, 8); ctx.stroke();
  fitFont(ctx, text, 220, 38);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFF1DC';
  ctx.fillText(text, 128, 34);
  return canvasTex(c);
}

export function buildKiosk(accent = '#FF4FA0', name = 'M-PESA') {
  const g = new THREE.Group();
  g.name = 'prop:kiosk';
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.3, 1.7), toonMat('#3D3558'));
  body.position.y = 1.15; body.castShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.95), toonMat(accent));
  roof.position.y = 2.36; roof.rotation.z = 0.03; g.add(roof);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.4), toonMat('#FFF1DC'));
  counter.position.set(0, 1.15, 0.9); g.add(counter);
  // open hatch (dark) + sign
  const hatch = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.75), basicMat('#14092B'));
  hatch.position.set(0, 1.72, 0.86); g.add(hatch);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), basicMat('#FFFFFF', { map: kioskSign(name, accent) }));
  sign.position.set(0, 2.1, 0.87); g.add(sign);
  const goods = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.2), toonMat('#FFD36E'));
  goods.position.set(-0.35, 1.34, 0.9); g.add(goods);
  const goods2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.2), toonMat(PALETTE.coastTeal));
  goods2.position.set(0.2, 1.3, 0.9); g.add(goods2);
  return g;
}

export function buildHawkerTable(umbrellaColor = '#FF4FA0') {
  const g = new THREE.Group();
  g.name = 'prop:hawker';
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.95), toonMat('#8A6A4F'));
  table.position.y = 0.82; table.castShadow = true; g.add(table);
  for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.8, 0.07), toonMat('#2A2144'));
    leg.position.set(x, 0.4, z); g.add(leg);
  }
  // produce boxes
  const cols = ['#FF7A59', '#FFD36E', '#2E9E6B', '#FF4FA0', '#19C3C0'];
  for (let i = 0; i < 5; i++) {
    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), toonMat(cols[i % cols.length]));
    pile.position.set(-0.7 + i * 0.35, 0.96, (i % 2 ? 0.12 : -0.12));
    pile.scale.y = 0.75;
    g.add(pile);
  }
  // umbrella
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), toonMat('#2A2144'));
  pole.position.set(0.5, 1.25, -0.1); g.add(pole);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 10), toonMat(umbrellaColor, { side: 'double' }));
  canopy.position.set(0.5, 2.62, -0.1); canopy.castShadow = true; g.add(canopy);
  return g;
}

export function buildMangoCart() {
  const g = new THREE.Group();
  g.name = 'prop:mango-cart';
  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.9), toonMat('#4C5FCA'));
  boxBody.position.y = 0.95; boxBody.castShadow = true; g.add(boxBody);
  for (const [x, z] of [[-0.65, -0.6], [0.65, -0.6], [-0.65, 0.6], [0.65, 0.6]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), toonMat('#14092B'));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.24, z); g.add(wheel);
  }
  for (let i = 0; i < 8; i++) {
    const mango = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), toonMat(i % 3 === 0 ? '#FFD36E' : (i % 3 === 1 ? '#FFA948' : '#FF7A59')));
    mango.position.set(-0.35 + (i % 4) * 0.23, 1.24, -0.5 + Math.floor(i / 4) * 0.5);
    g.add(mango);
  }
  return g;
}

export function buildMaizeStand() {
  const g = new THREE.Group();
  g.name = 'prop:maize-stand';
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.75, 10), toonMat('#2A2144'));
  drum.position.set(0, 0.4, 0); g.add(drum);
  const grill = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 12), toonMat('#FFA948'));
  grill.position.set(0, 0.82, 0); g.add(grill);
  for (let i = 0; i < 5; i++) {
    const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 3, 6), toonMat(i % 2 ? '#FFD36E' : '#FFE9A8'));
    cob.rotation.z = Math.PI / 2; cob.rotation.y = i * 0.7;
    cob.position.set(Math.cos(i * 1.3) * 0.2, 0.9, Math.sin(i * 1.3) * 0.2);
    g.add(cob);
  }
  // smoke curl
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), basicMat('#FFF1DC', { opacity: 0.3 }));
  smoke.position.set(0.1, 1.25, 0); smoke.name = 'smoke';
  g.add(smoke);
  return g;
}

export function buildNewspaperStand() {
  const g = new THREE.Group();
  g.name = 'prop:newspaper-stand';
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.5), toonMat('#19C3C0'));
  stand.position.y = 0.6; stand.castShadow = true; g.add(stand);
  for (let i = 0; i < 4; i++) {
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.36), toonMat(i % 2 ? '#FFF1DC' : '#FFD36E'));
    paper.position.set(0, 1.2 + i * 0.09, 0.02);
    paper.rotation.y = (i - 1.5) * 0.12;
    g.add(paper);
  }
  return g;
}

export function buildChargingKiosk() {
  const g = new THREE.Group();
  g.name = 'prop:charging-kiosk';
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.4), toonMat('#813DBB'));
  stand.position.y = 0.65; g.add(stand);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4), basicMat('#00E5FF'));
  panel.position.set(0, 1.0, 0.21); g.add(panel);
  const panel2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), basicMat('#14092B'));
  panel2.position.set(0, 0.6, 0.21); g.add(panel2);
  for (let i = 0; i < 4; i++) {
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.02), toonMat(['#FF4FA0', '#FFD36E', '#FFF1DC', '#19C3C0'][i]));
    phone.position.set(-0.24 + i * 0.16, 0.36, 0.22); g.add(phone);
  }
  return g;
}

export function buildShoeShine() {
  const g = new THREE.Group();
  g.name = 'prop:shoeshine';
  const stool = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.6), toonMat('#FFA948'));
  stool.position.y = 0.25; g.add(stool);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), toonMat('#14092B'));
  box.position.set(0.55, 0.15, 0); g.add(box);
  const polish = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 8), toonMat('#F76685'));
  polish.position.set(0.55, 0.34, 0); g.add(polish);
  return g;
}

// ────────────────────────────────────────────────────────────────────────────────
// v0.3 businesses. Each builder returns a Group whose sign mesh is named '<kind>:sign'
// so the commerce report can prove the new stalls are on the street.
// ────────────────────────────────────────────────────────────────────────────────
function boardSign(text, accent, w = 1.6, h = 0.42, name = 'sign') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat('#FFFFFF', { map: kioskSign(text, accent) }));
  m.name = name;
  return m;
}
const mesh = (geo, mat, x = 0, y = 0, z = 0, name = '') => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true;
  if (name) m.name = name;
  return m;
};

export function buildButchery() {
  const g = new THREE.Group(); g.name = 'prop:butchery';
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.9, 0.8), toonMat('#8A6A4F'), 0, 0.45, 0));
  g.add(mesh(new THREE.BoxGeometry(2.0, 0.08, 0.95), toonMat('#FFF1DC'), 0, 0.94, 0));
  for (const sx of [-0.9, 0.9]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), toonMat('#2A2144'), sx, 1.1, -0.3));
  const bar = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), toonMat('#2A2144'), 0, 2.16, -0.3);
  bar.rotation.z = Math.PI / 2; g.add(bar);
  const cuts = ['#D7263D', '#F76685', '#C0392B', '#FF8FA3', '#D7263D'];
  cuts.forEach((c, i) => {
    g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 4), toonMat('#FFF1DC'), -0.72 + i * 0.36, 2.0, -0.3));
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.36, 0.07), toonMat(c), -0.72 + i * 0.36, 1.68, -0.3, 'cut'));
  });
  const sign = boardSign('BUTCHERY', '#D7263D', 1.7, 0.44, 'butchery:sign');
  sign.position.set(0, 2.62, -0.28); g.add(sign);
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.2), toonMat('#C9A25B'), 0.55, 1.01, 0.1));
  return g;
}

export function buildSalon() {
  const g = new THREE.Group(); g.name = 'prop:salon';
  g.add(mesh(new THREE.BoxGeometry(1.8, 2.3, 0.12), toonMat('#CC46A0'), 0, 1.15, -0.5));
  g.add(mesh(new THREE.PlaneGeometry(0.8, 1.15), basicMat('#BFE3FF'), 0, 1.45, -0.43));
  g.add(mesh(new THREE.BoxGeometry(0.94, 0.08, 0.08), toonMat('#FFD36E'), 0, 2.06, -0.44));
  g.add(mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 10), toonMat('#14092B'), 0.25, 0.05, 0.25));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), toonMat('#D8D6E8'), 0.25, 0.32, 0.25));
  g.add(mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), toonMat('#14092B'), 0.25, 0.62, 0.25, 'salon-chair'));
  g.add(mesh(new THREE.BoxGeometry(0.56, 0.6, 0.12), toonMat('#14092B'), 0.25, 1.0, 0.0));
  g.add(mesh(new THREE.BoxGeometry(1.1, 0.05, 0.2), toonMat('#FFF1DC'), -0.45, 1.25, -0.4));
  ['#FF4FA0', '#19C3C0', '#FFD36E'].forEach((c, i) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 6), toonMat(c), -0.8 + i * 0.2, 1.38, -0.4)));
  const sign = boardSign('HAIR SALON', '#FF4FA0', 1.7, 0.44, 'salon:sign');
  sign.position.set(0, 2.42, -0.42); g.add(sign);
  return g;
}

export function buildPharmacy() {
  const g = new THREE.Group(); g.name = 'prop:pharmacy';
  g.add(mesh(new THREE.BoxGeometry(1.7, 2.2, 1.0), toonMat('#F1E9DA'), 0, 1.1, 0));
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.12, 1.2), toonMat('#2E9E6B'), 0, 2.26, 0));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.8, 0.05), basicMat('#14092B'), 0, 1.55, 0.51));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.3, 0.18, 0.12), toonMat(['#FFF1DC', '#19C3C0', '#FFD36E'][i]), -0.4 + i * 0.4, 1.12, 0.55));
  g.add(mesh(new THREE.BoxGeometry(0.62, 0.2, 0.12), toonMat('#1E8A50'), 0, 2.78, 0, 'pharmacy:cross'));
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.62, 0.12), toonMat('#1E8A50'), 0, 2.78, 0, 'pharmacy:cross'));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 5), toonMat('#2A2144'), 0, 2.42, 0));
  const sign = boardSign('CHEMIST', '#2E9E6B', 1.5, 0.4, 'pharmacy:sign');
  sign.position.set(0, 2.02, 0.56); g.add(sign);
  return g;
}

export function buildHardware() {
  const g = new THREE.Group(); g.name = 'prop:hardware';
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.08, 0.95), toonMat('#8A6A4F'), 0, 0.82, 0));
  for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) g.add(mesh(new THREE.BoxGeometry(0.07, 0.8, 0.07), toonMat('#2A2144'), x, 0.4, z));
  ['#FF4FA0', '#19C3C0', '#FFD36E', '#4C5FCA', '#FF7A59'].forEach((c, i) => {
    g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 10), toonMat(c), -0.7 + i * 0.34, 0.98, 0.2, 'paint-tin'));
    g.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 10), toonMat('#D8D6E8'), -0.7 + i * 0.34, 1.11, 0.2));
  });
  for (let i = 0; i < 3; i++) {
    const pipe = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), toonMat('#9AA0B8'), 0, 0.98, -0.25 + i * 0.09, 'pipe');
    pipe.rotation.z = Math.PI / 2; g.add(pipe);
  }
  for (const sx of [-0.85, 0.85]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.5, 0.05), toonMat('#2A2144'), sx, 1.5, -0.3));
  const sign = boardSign('HARDWARE', '#FFA948', 1.8, 0.44, 'hardware:sign');
  sign.position.set(0, 2.2, -0.28); g.add(sign);
  return g;
}

export function buildCyber() {
  const g = new THREE.Group(); g.name = 'prop:cyber';
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.08, 0.7), toonMat('#3D3558'), 0, 0.78, 0));
  for (const [x, z] of [[-0.85, -0.25], [0.85, -0.25], [-0.85, 0.25], [0.85, 0.25]]) g.add(mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), toonMat('#2A2144'), x, 0.39, z));
  [-0.55, 0, 0.55].forEach((x, i) => {
    g.add(mesh(new THREE.BoxGeometry(0.5, 0.36, 0.06), toonMat('#14092B'), x, 1.16, -0.15, 'monitor'));
    g.add(mesh(new THREE.PlaneGeometry(0.42, 0.28), basicMat(['#00E5FF', '#FF4FA0', '#FFD36E'][i]), x, 1.16, -0.11));
    g.add(mesh(new THREE.BoxGeometry(0.42, 0.03, 0.14), toonMat('#FFF1DC'), x, 0.84, 0.12));
    g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 8), toonMat('#19C3C0'), x, 0.5, 0.62));
    g.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.46, 6), toonMat('#2A2144'), x, 0.23, 0.62));
  });
  for (const sx of [-0.9, 0.9]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.35, 0.05), toonMat('#2A2144'), sx, 1.42, -0.3));
  const sign = boardSign('CYBER CAFE', '#00E5FF', 1.8, 0.44, 'cyber:sign');
  sign.position.set(0, 2.14, -0.28); g.add(sign);
  return g;
}

export function buildTailor() {
  const g = new THREE.Group(); g.name = 'prop:tailor';
  g.add(mesh(new THREE.BoxGeometry(1.3, 0.07, 0.7), toonMat('#8A6A4F'), -0.2, 0.82, 0));
  for (const [x, z] of [[-0.75, -0.25], [0.35, -0.25], [-0.75, 0.25], [0.35, 0.25]]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), toonMat('#2A2144'), x, 0.4, z));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.1, 0.24), toonMat('#14092B'), -0.3, 1.02, 0));
  g.add(mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), toonMat('#14092B'), -0.05, 1.05, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.16, 0.25, 8), toonMat('#2A2144'), 0.7, 0.13, 0.15));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), toonMat('#D8D6E8'), 0.7, 0.5, 0.15));
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.55, 8), toonMat('#FFD36E'), 0.7, 1.05, 0.15, 'mannequin'));
  g.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), toonMat('#FFF1DC'), 0.7, 1.4, 0.15));
  ['#FF4FA0', '#19C3C0', '#813DBB'].forEach((c, i) => g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), toonMat(c), -0.82 + i * 0.16, 1.25, -0.26, 'fabric')));
  const sign = boardSign('TAILOR', '#813DBB', 1.4, 0.4, 'tailor:sign');
  sign.position.set(0, 2.1, -0.3); g.add(sign);
  for (const sx of [-0.6, 0.6]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), toonMat('#2A2144'), sx, 1.45, -0.3));
  return g;
}

export function buildTeaHouse() {
  const g = new THREE.Group(); g.name = 'prop:tea-house';
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.95, 0.7), toonMat('#8A6A4F'), 0, 0.48, 0, 'tea-counter'));
  g.add(mesh(new THREE.BoxGeometry(1.7, 0.08, 0.8), toonMat('#FFF1DC'), 0, 0.98, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.3, 10), toonMat('#19C3C0'), -0.35, 1.17, 0, 'kettle'));
  const spout = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.26, 6), toonMat('#19C3C0'), -0.12, 1.22, 0); spout.rotation.z = -0.8; g.add(spout);
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 8), toonMat('#FFF1DC'), 0.1 + i * 0.12, 1.07, 0.18, 'cup'));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 10), toonMat('#FFD36E'), 0.35, 1.03 + i * 0.025, -0.15, 'chapati'));
  for (const [tx, tz] of [[0.95, 0.55], [-0.95, 0.55]]) {
    g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 10), toonMat('#FF7A59'), tx, 0.66, tz, 'tea-table'));
    g.add(mesh(new THREE.CylinderGeometry(0.04, 0.12, 0.64, 6), toonMat('#2A2144'), tx, 0.33, tz));
    g.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 8), toonMat('#19C3C0'), tx + 0.42, 0.16, tz + (tx > 0 ? 0.1 : -0.1)));
  }
  for (const sx of [-0.75, 0.75]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), toonMat('#2A2144'), sx, 1.6, -0.3));
  const sign = boardSign('CHAI BORA', '#FFA948', 1.6, 0.42, 'tea:sign');
  sign.position.set(0, 2.2, -0.28); g.add(sign);
  return g;
}

export function buildJuiceBar() {
  const g = new THREE.Group(); g.name = 'prop:juice-bar';
  g.add(mesh(new THREE.BoxGeometry(1.15, 0.9, 0.7), toonMat('#19C3C0'), 0, 0.68, 0, 'juice-cart'));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.07, 0.76), toonMat('#FFF1DC'), 0, 1.16, 0));
  for (const sx of [-0.5, 0.5]) { const w = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), toonMat('#14092B'), sx, 0.16, 0.28); w.rotation.z = Math.PI / 2; g.add(w); }
  g.add(mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 8), toonMat('#D8D6E8'), -0.3, 1.3, 0, 'blender'));
  g.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.26, 8), basicMat('#BFE3FF'), -0.3, 1.53, 0));
  [['#FF9A3C', -0.02], ['#FFD36E', 0.16], ['#2E9E6B', 0.34], ['#E8455A', 0.5]].forEach(([c, x], i) => {
    g.add(mesh(new THREE.SphereGeometry(0.09, 7, 6), toonMat(c), x - 0.1, 1.27 + (i % 2) * 0.06, 0.12, 'fruit'));
  });
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), toonMat('#2A2144'), 0.55, 1.25, -0.25));
  const canopy = mesh(new THREE.ConeGeometry(1.15, 0.45, 10), toonMat('#FFD36E', { side: 'double' }), 0.55, 2.6, -0.25); g.add(canopy);
  const sign = boardSign('JUICE BAR', '#FFA948', 1.3, 0.36, 'juice:sign');
  sign.position.set(-0.15, 1.95, 0.36); g.add(sign);
  return g;
}

export function buildFishFry() {
  const g = new THREE.Group(); g.name = 'prop:fish-fry';
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.85, 0.7), toonMat('#9AA0B8'), 0, 0.43, 0, 'fryer'));
  g.add(mesh(new THREE.BoxGeometry(0.95, 0.12, 0.5), toonMat('#14092B'), 0, 0.93, 0.02));
  const oil = mesh(new THREE.PlaneGeometry(0.86, 0.42), basicMat('#FFB347'), 0, 1.0, 0.02); oil.rotation.x = -Math.PI / 2; g.add(oil);
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.1, 0.05, 0.24), toonMat(i % 2 ? '#FFD36E' : '#FFA948'), -0.32 + i * 0.13, 1.03 + (i % 2) * 0.03, 0.02 + (i % 2 ? 0.12 : -0.1), 'chips'));
  for (let i = 0; i < 2; i++) g.add(mesh(new THREE.BoxGeometry(0.3, 0.08, 0.14), toonMat('#E8D7BA'), -0.3 + i * 0.42, 1.07, -0.16, 'fish'));
  g.add(mesh(new THREE.SphereGeometry(0.16, 6, 5), basicMat('#FFF1DC', { opacity: 0.3 }), 0.1, 1.3, 0, 'smoke'));
  for (const sx of [-0.6, 0.6]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), toonMat('#2A2144'), sx, 1.5, -0.28));
  const sign = boardSign('FISH & CHIPS', '#00E5FF', 1.7, 0.42, 'fish:sign');
  sign.position.set(0, 2.12, -0.26); g.add(sign);
  return g;
}

export function buildPhoneRepair() {
  const g = new THREE.Group(); g.name = 'prop:phone-repair';
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.07, 0.7), toonMat('#3D3558'), 0, 0.82, 0));
  for (const [x, z] of [[-0.7, -0.25], [0.7, -0.25], [-0.7, 0.25], [0.7, 0.25]]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), toonMat('#2A2144'), x, 0.4, z));
  g.add(mesh(new THREE.BoxGeometry(1.4, 0.8, 0.06), toonMat('#14092B'), 0, 1.45, -0.3, 'phone-rack'));
  ['#FF4FA0', '#FFD36E', '#19C3C0', '#FFF1DC', '#813DBB', '#FF7A59'].forEach((c, i) => {
    g.add(mesh(new THREE.BoxGeometry(0.17, 0.3, 0.05), toonMat(c), -0.5 + (i % 3) * 0.5, 1.62 - Math.floor(i / 3) * 0.38, -0.26, 'phone'));
  });
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.05, 0.3), basicMat('#2E9E6B'), 0.3, 0.88, 0.05));
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), toonMat('#FFD36E'), -0.3, 0.88, 0.05));
  for (const sx of [-0.78, 0.78]) g.add(mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), toonMat('#2A2144'), sx, 1.5, -0.33));
  const sign = boardSign('PHONE REPAIR', '#19C3C0', 1.75, 0.44, 'phone:sign');
  sign.position.set(0, 2.2, -0.3); g.add(sign);
  return g;
}

// Fixed, hand-picked pitches along the pavements. rotY faces the road.
export const COMMERCE_SPOTS = [
  { type: 'kiosk', x: -25, z: 13.4, rotY: Math.PI, accent: '#FF4FA0', name: 'M-PESA' },
  { type: 'kiosk', x: 48, z: 13.2, rotY: Math.PI, accent: '#19C3C0', name: 'TAO PHONES' },
  { type: 'kiosk', x: -58, z: -13.2, rotY: 0, accent: '#FFA948', name: 'SOLAR' },
  { type: 'kiosk', x: 13.2, z: -56, rotY: -Math.PI / 2, accent: '#FFD36E', name: 'MAMA NJERI' },
  { type: 'kiosk', x: -13.2, z: 58, rotY: Math.PI / 2, accent: '#813DBB', name: 'SHOES' },
  { type: 'hawker', x: -45, z: 12.6, rotY: Math.PI, color: '#FF4FA0' },
  { type: 'hawker', x: 28, z: 12.8, rotY: Math.PI, color: '#FFA948' },
  { type: 'hawker', x: 58, z: -12.8, rotY: 0, color: '#19C3C0' },
  { type: 'hawker', x: -13.0, z: -34, rotY: Math.PI / 2, color: '#FFD36E' },
  { type: 'hawker', x: 13.0, z: 44, rotY: -Math.PI / 2, color: '#FF885F' },
  { type: 'mango', x: -13.4, z: -52, rotY: Math.PI / 2 },
  { type: 'mango', x: 34, z: 13.4, rotY: Math.PI },
  { type: 'maize', x: -40, z: -12.8, rotY: 0 },
  { type: 'maize', x: 13.2, z: 22, rotY: -Math.PI / 2 },
  { type: 'newspaper', x: -12, z: 12.9, rotY: Math.PI },
  { type: 'newspaper', x: 44, z: -12.9, rotY: 0 },
  { type: 'charging', x: 13.2, z: 60, rotY: -Math.PI / 2 },
  { type: 'shoeshine', x: -50, z: 12.9, rotY: Math.PI },
  { type: 'shoeshine', x: 13.0, z: 32, rotY: -Math.PI / 2 },
  // v0.3 — ten more kinds of business, twelve more pitches
  { type: 'butchery', x: -33, z: 13.2, rotY: Math.PI, name: 'DUKA LA NYAMA' },
  { type: 'salon', x: -57, z: 13.4, rotY: Math.PI, name: 'HAIR SALON' },
  { type: 'pharmacy', x: -24, z: -13.2, rotY: 0, name: 'CHEMIST' },
  { type: 'hardware', x: 32, z: -12.9, rotY: 0, name: 'HARDWARE' },
  { type: 'cyber', x: 18, z: 13.6, rotY: Math.PI, name: 'CYBER CAFE' },
  { type: 'tailor', x: -13.1, z: -20.5, rotY: Math.PI / 2, name: 'TAILOR' },
  { type: 'teaHouse', x: 12.9, z: 52.0, rotY: -Math.PI / 2, name: 'CHAI BORA' },
  { type: 'juiceBar', x: 13.1, z: 8.8, rotY: -Math.PI / 2, name: 'JUICE BAR' },
  { type: 'fishFry', x: -12.9, z: -59.0, rotY: Math.PI / 2, name: 'FISH & CHIPS' },
  { type: 'phoneRepair', x: 38.5, z: 13.3, rotY: Math.PI, name: 'PHONE REPAIR' },
  { type: 'hardware', x: -62, z: -13.0, rotY: 0, name: 'HARDWARE' },
  { type: 'pharmacy', x: 24.5, z: 13.6, rotY: Math.PI, name: 'CHEMIST' },
];

const BUILDERS = {
  kiosk: (s) => buildKiosk(s.accent, s.name),
  hawker: (s) => buildHawkerTable(s.color),
  mango: () => buildMangoCart(),
  maize: () => buildMaizeStand(),
  newspaper: () => buildNewspaperStand(),
  charging: () => buildChargingKiosk(),
  shoeshine: () => buildShoeShine(),
  butchery: () => buildButchery(),
  salon: () => buildSalon(),
  pharmacy: () => buildPharmacy(),
  hardware: () => buildHardware(),
  cyber: () => buildCyber(),
  tailor: () => buildTailor(),
  teaHouse: () => buildTeaHouse(),
  juiceBar: () => buildJuiceBar(),
  fishFry: () => buildFishFry(),
  phoneRepair: () => buildPhoneRepair(),
};

// Pitches that block walking through them (kiosks and the new solid stalls).
export const COMMERCE_SOLIDS = Object.freeze({
  kiosk: Object.freeze({ hw: 1.1, hd: 1.1 }),
  teaHouse: Object.freeze({ hw: 1.0, hd: 0.55 }),
  juiceBar: Object.freeze({ hw: 0.78, hd: 0.5 }),
  phoneRepair: Object.freeze({ hw: 0.95, hd: 0.5 }),
});
export const NEW_COMMERCE_TYPES = Object.freeze(['butchery', 'salon', 'pharmacy', 'hardware', 'cyber', 'tailor', 'teaHouse', 'juiceBar', 'fishFry', 'phoneRepair']);

export function buildCommerce(addSolid) {
  const group = new THREE.Group();
  group.name = 'commerce';
  const smokes = [];
  for (const spot of COMMERCE_SPOTS) {
    const g = BUILDERS[spot.type](spot);
    g.position.set(spot.x, CITY.slabHeight, spot.z);
    g.rotation.y = spot.rotY;
    group.add(g);
    g.traverse((o) => { if (o.name === 'smoke') smokes.push(o); });
    const box = COMMERCE_SOLIDS[spot.type];
    if (box && addSolid) {
      // rotated footprints: swap half extents when the pitch faces along ±X
      const alongX = Math.abs(Math.abs(spot.rotY) - Math.PI / 2) < 0.01;
      const hw = alongX ? box.hd : box.hw, hd = alongX ? box.hw : box.hd;
      addSolid({ id: `${spot.type}@${spot.x},${spot.z}`, x0: spot.x - hw, x1: spot.x + hw, z0: spot.z - hd, z1: spot.z + hd });
    }
  }
  group.userData.smokes = smokes;
  group.userData.update = (t) => {
    smokes.forEach((s, i) => {
      const k = ((t * 0.6 + i * 0.3) % 1);
      s.position.y = 1.15 + k * 0.9;
      s.material.opacity = 0.34 * (1 - k);
      s.scale.setScalar(0.7 + k * 1.2);
    });
  };
  return group;
}
