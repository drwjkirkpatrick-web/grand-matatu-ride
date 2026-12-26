// Street commerce: kiosks, hawker tables with umbrellas, mango and maize carts,
// newspaper stands, phone-charging kiosks and shoe-shine stools.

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
];

const BUILDERS = {
  kiosk: (s) => buildKiosk(s.accent, s.name),
  hawker: (s) => buildHawkerTable(s.color),
  mango: () => buildMangoCart(),
  maize: () => buildMaizeStand(),
  newspaper: () => buildNewspaperStand(),
  charging: () => buildChargingKiosk(),
  shoeshine: () => buildShoeShine(),
};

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
    if (spot.type === 'kiosk' && addSolid) {
      addSolid({ id: `kiosk@${spot.x},${spot.z}`, x0: spot.x - 1.1, x1: spot.x + 1.1, z0: spot.z - 1.1, z1: spot.z + 1.1 });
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
