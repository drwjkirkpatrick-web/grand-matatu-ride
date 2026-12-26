// Hand-built Nairobi landmarks around the CBD: KICC, Hilton, Kencom House, Jeevanjee
// Gardens, Kenya National Theatre, Khoja Mosque and the Country Bus terminus.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toonMat, basicMat, glassMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont, signTexture } from '../textures.js';
import { buildTree } from './greenery.js';
import { makeRng } from '../../core/rng.js';
import { CITY } from '../../data/city.js';
import { PALETTE, lighten, darken } from '../../core/palette.js';

function box(w, h, d, mat, x, y, z, name) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (name) m.name = name;
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  return m;
}

function textPlane(text, { width = 512, height = 128, bg = '#14092B', fg = '#FFF1DC', accent = '#FF4FA0', size = 72, w = 10, h = 2.5 } = {}) {
  const c = makeCanvas(width, height);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; roundRect(ctx, 0, 0, width, height, 10); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 6; roundRect(ctx, 5, 5, width - 10, height - 10, 8); ctx.stroke();
  fitFont(ctx, text, width - 40, size);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(text, width / 2, height / 2 + 4);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat('#FFFFFF', { map: canvasTex(c) }));
  return mesh;
}

// ---------------------------------------------------------------- KICC
export function buildKICC() {
  const g = new THREE.Group();
  g.name = 'landmark:kicc';
  const cream = toonMat('#FFF1DC');
  const dusky = toonMat('#4C5FCA');
  const podium = box(30, 7, 30, toonMat('#6A5E8C'), 0, 3.5, 0);
  podium.castShadow = true;
  g.add(podium);
  g.add(box(31, 0.6, 31, toonMat('#FFA948'), 0, 7.3, 0));
  // cylindrical shaft with window bands
  const shaft = cyl(7.2, 8.6, 62, 22, cream, 0, 7 + 31, 0);
  shaft.castShadow = true;
  g.add(shaft);
  for (let i = 0; i < 12; i++) {
    const band = cyl(7.45 + (i * 0.08), 7.45 + (i * 0.08), 0.9, 22, glassMat(0.9), 0, 12 + i * 5, 0);
    band.scale.x = 1.0;
    g.add(band);
  }
  // flared cone roof, helipad ring, spire
  const cone = new THREE.Mesh(new THREE.ConeGeometry(10.5, 9, 22), toonMat('#FF7A59'));
  cone.position.y = 69 + 4.5;
  g.add(cone);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.35, 6, 24), toonMat('#FFD36E'));
  ring.rotation.x = Math.PI / 2; ring.position.y = 69.2;
  g.add(ring);
  g.add(cyl(0.3, 0.5, 9, 8, toonMat('#FFD36E'), 0, 82, 0));
  // small podium blocks with flags
  g.add(box(6, 10, 6, dusky, -13, 12, 10));
  g.add(box(6, 13, 6, toonMat('#FFA948'), 13, 13.5, -10));
  g.position.set(93, 0, -93);
  g.rotation.y = Math.PI * 0.08;
  return g;
}

// ---------------------------------------------------------------- HILTON
export function buildHilton() {
  const g = new THREE.Group();
  g.name = 'landmark:hilton';
  const cream = toonMat('#FFF1DC');
  // podium
  const podium = box(24, 7, 16, cream, 0, 3.5, 0);
  podium.castShadow = true;
  g.add(podium);
  g.add(box(24.3, 0.7, 16.3, toonMat('#CC46A0'), 0, 7.2, 0));
  // main tower
  const tower = new RoundedBoxGeometry(16, 30, 12, 3, 0.6);
  const t1 = new THREE.Mesh(tower, cream); t1.position.set(0, 7 + 15, -0.5); t1.castShadow = true; g.add(t1);
  const bandMat = glassMat(0.9);
  for (let i = 0; i < 9; i++) g.add(box(16.15, 0.55, 12.15, bandMat, 0, 10 + i * 3.2, -0.5));
  const t2 = new THREE.Mesh(new RoundedBoxGeometry(11, 9, 9, 3, 0.5), cream);
  t2.position.set(-2, 7 + 30 + 4.5, -0.5); t2.castShadow = true; g.add(t2);
  for (let i = 0; i < 2; i++) g.add(box(11.15, 0.5, 9.15, bandMat, -2, 40 + i * 3.2, -0.5));
  // entrance canopy
  g.add(box(9, 0.4, 3.4, toonMat('#FF4FA0'), 0, 4.6, 9));
  for (const x of [-3.8, 3.8]) g.add(cyl(0.22, 0.22, 4.6, 8, cream, x, 2.3, 10.2));
  // rooftop sign
  const sign = textPlane('HILTON', { width: 768, height: 160, bg: '#14092B', fg: '#FFD36E', accent: '#FFA948', size: 120, w: 11, h: 2.3 });
  sign.position.set(0, 46, 6.0);
  sign.name = 'sign:hilton';
  g.add(sign);
  g.position.set(30, CITY.slabHeight, -60);
  return g;
}

// ---------------------------------------------------------------- KENCOM HOUSE
export function buildKencomHouse() {
  const g = new THREE.Group();
  g.name = 'landmark:kencomHouse';
  const bodyMat = toonMat('#4C5FCA');
  const cream = toonMat('#FFF1DC');
  const body = box(22, 24, 16, bodyMat, 0, 12, 0, 'kencom-body');
  body.castShadow = true;
  g.add(body);
  // floor bands + vertical fins on the front (+Z)
  for (let i = 0; i < 6; i++) g.add(box(22.1, 0.35, 16.1, toonMat('#2F3F9E'), 0, 5 + i * 3.6, 0));
  for (let i = 0; i < 9; i++) {
    g.add(box(0.3, 19, 0.45, cream, -9.6 + i * 2.4, 15, 8.15));
  }
  // clock
  const clockFace = cyl(1.25, 1.25, 0.18, 20, cream, 0, 21.2, 8.35);
  clockFace.rotation.x = Math.PI / 2;
  g.add(clockFace);
  const hourHand = box(0.12, 0.85, 0.06, toonMat(PALETTE.ink), 0.18, 21.55, 8.48);
  const minHand = box(0.1, 1.0, 0.06, toonMat(PALETTE.ink), -0.3, 21.2, 8.48);
  minHand.rotation.z = 1.1;
  g.add(hourHand, minHand);
  // roof sign
  const sign = textPlane('KENCOM HOUSE', { width: 1024, height: 160, bg: '#1B0F38', fg: '#FFF1DC', accent: '#FF4FA0', size: 104, w: 14, h: 2.2 });
  sign.position.set(0, 26.2, 6.4);
  sign.name = 'sign:kencomHouse';
  g.add(sign);
  for (const x of [-5.4, 5.4]) g.add(box(0.18, 2.2, 0.18, toonMat(PALETTE.ink), x, 24.5, 6.4));
  // ground arcade on the front (north side after rotation)
  g.add(box(21.4, 0.45, 3.2, toonMat('#2F3F9E'), 0, 4.4, 9.2));
  for (const x of [-9, -4.5, 0, 4.5, 9]) g.add(cyl(0.28, 0.28, 4.2, 8, cream, x, 2.1, 10.4));
  g.add(box(6, 0.2, 1.2, toonMat('#FFA948'), 0, 0.12, 11.2)); // steps
  g.position.set(-51, CITY.slabHeight, 24);
  g.rotation.y = Math.PI; // front faces north toward City Hall Way
  return g;
}

// ---------------------------------------------------------------- JEEVANJEE GARDENS
export function buildJeevanjee(addSolid) {
  const g = new THREE.Group();
  g.name = 'landmark:jeevanjee';
  const W = 24, D = 26; // footprint, local x × z
  const lawn = box(W - 0.6, 0.1, D - 0.6, toonMat('#2E9E6B'), 0, 0.05, 0);
  lawn.receiveShadow = true;
  g.add(lawn);
  // paths
  const pathMat = toonMat('#D8C9A8');
  g.add(box(1.8, 0.14, D - 0.6, pathMat, 0, 0.08, 0));
  g.add(box(W - 0.6, 0.14, 1.8, pathMat, 0, 0.08, 0));
  // fountain
  g.add(cyl(2.3, 2.5, 0.5, 18, toonMat('#FFF1DC'), 0, 0.3, 0));
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.95, 18), basicMat('#19C3C0', { opacity: 0.85 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.57;
  g.add(water);
  g.add(cyl(0.24, 0.34, 1.5, 10, toonMat('#FFF1DC'), 0, 1.2, 0));
  g.add(cyl(0.9, 1.0, 0.22, 14, toonMat('#FFF1DC'), 0, 2.0, 0));
  g.add(cyl(0.05, 0.16, 0.9, 8, basicMat('#DFF6FF'), 0, 2.5, 0));
  // walls with gates (south and east)
  const wallMat = toonMat('#6A5E8C');
  const wallH = 0.85, t = 0.34;
  const wall = (w, d, x, z) => {
    const m = box(w, wallH, d, wallMat, x, wallH / 2, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  wall(W, t, 0, -D / 2);       // north
  wall(t, D, -W / 2, 0);       // west
  wall(W / 2 - 2, t, -W / 4 - 1, D / 2); // south left of gate
  wall(W / 2 - 2, t, W / 4 + 1, D / 2);  // south right of gate
  wall(t, D / 2 - 2, W / 2, -D / 4 - 1); // east above gate
  wall(t, D / 2 - 2, W / 2, D / 4 + 1);  // east below gate
  // gate posts
  for (const [x, z] of [[-2, D / 2], [2, D / 2], [W / 2, -2], [W / 2, 2]]) g.add(box(0.5, 1.3, 0.5, toonMat('#FFF1DC'), x, 0.65, z));
  // trees
  const spots = [[-7, -7, 'jacaranda'], [7, -8, 'jacaranda'], [-8, 3, 'palm'], [8, 5, 'round'], [-4, 8, 'palm'], [4, -3, 'flame'], [-7, -1, 'round'], [7, 9, 'jacaranda'], [3, 6, 'palm']];
  const rng = makeRng('jeevanjee');
  for (const [x, z, kind] of spots) {
    const tree = buildTree(kind, rng);
    tree.position.set(x, 0.1, z);
    tree.scale.setScalar(kind === 'palm' ? 0.8 : 0.72);
    g.add(tree);
  }
  // benches
  for (const [x, z, ry] of [[-5, 4, Math.PI / 2], [5, -4, -Math.PI / 2], [-3, -6, 0], [3, 7, Math.PI]]) {
    const bench = box(1.8, 0.12, 0.5, toonMat('#FFA948'), x, 0.5, z);
    bench.rotation.y = ry;
    g.add(bench, box(0.12, 0.45, 0.4, toonMat('#1B1230'), x - 0.7, 0.25, z), box(0.12, 0.45, 0.4, toonMat('#1B1230'), x + 0.7, 0.25, z));
  }
  g.position.set(-52, CITY.slabHeight, -47);
  // wall collision solids, in world coordinates (group is axis-aligned)
  const ox = -52, oz = -47, y0 = CITY.slabHeight;
  if (addSolid) {
    addSolid({ id: 'jeevanjee-n', x0: ox - W / 2, x1: ox + W / 2, z0: oz - D / 2 - 0.2, z1: oz - D / 2 + 0.2 });
    addSolid({ id: 'jeevanjee-w', x0: ox - W / 2 - 0.2, x1: ox - W / 2 + 0.2, z0: oz - D / 2, z1: oz + D / 2 });
    addSolid({ id: 'jeevanjee-s1', x0: ox - W / 2, x1: ox - 2, z0: oz + D / 2 - 0.2, z1: oz + D / 2 + 0.2 });
    addSolid({ id: 'jeevanjee-s2', x0: ox + 2, x1: ox + W / 2, z0: oz + D / 2 - 0.2, z1: oz + D / 2 + 0.2 });
    addSolid({ id: 'jeevanjee-e1', x0: ox + W / 2 - 0.2, x1: ox + W / 2 + 0.2, z0: oz - D / 2, z1: oz - 2 });
    addSolid({ id: 'jeevanjee-e2', x0: ox + W / 2 - 0.2, x1: ox + W / 2 + 0.2, z0: oz + 2, z1: oz + D / 2 });
    addSolid({ id: 'jeevanjee-fountain', x0: ox - 2.2, x1: ox + 2.2, z0: oz - 2.2, z1: oz + 2.2 });
  }
  void y0;
  return g;
}

// ---------------------------------------------------------------- THEATRE
export function buildTheatre() {
  const g = new THREE.Group();
  g.name = 'landmark:theatre';
  const cream = toonMat('#FFF1DC');
  const coral = toonMat('#F76685');
  const hall = box(20, 11, 14, cream, 0, 5.5, 0, 'theatre-hall');
  hall.castShadow = true;
  g.add(hall);
  g.add(box(20.2, 0.8, 14.2, coral, 0, 11.1, 0));
  g.add(box(20.2, 0.6, 14.2, toonMat('#813DBB'), 0, 5.4, 0));
  // colonnade
  for (let i = 0; i < 6; i++) g.add(cyl(0.32, 0.36, 5, 10, cream, -8.4 + i * 3.36, 2.5, 8.0));
  g.add(box(19.4, 0.5, 4.2, toonMat('#FFF1DC'), 0, 5.25, 7.6));
  // steps
  g.add(box(14, 0.2, 1.4, toonMat('#D8C9A8'), 0, 0.1, 9.6));
  g.add(box(12, 0.2, 1.0, toonMat('#D8C9A8'), 0, 0.3, 8.8));
  // marquee
  g.add(box(11, 1.4, 0.4, toonMat('#14092B'), 0, 6.5, 8.1));
  const marquee = textPlane('KENYA NATIONAL THEATRE', { width: 1024, height: 128, bg: '#14092B', fg: '#FFD36E', accent: '#FF4FA0', size: 80, w: 10.4, h: 1.25 });
  marquee.position.set(0, 6.5, 8.33);
  marquee.name = 'sign:theatre';
  g.add(marquee);
  // fly tower
  const fly = box(6.5, 16, 6.5, toonMat('#813DBB'), -5, 8, -5.5);
  fly.castShadow = true;
  g.add(fly);
  g.position.set(-26, CITY.slabHeight, -60);
  return g;
}

// ---------------------------------------------------------------- KHOJA MOSQUE
export function buildKhojaMosque() {
  const g = new THREE.Group();
  g.name = 'landmark:khoja';
  const cream = toonMat('#FFF1DC');
  const green = toonMat('#1E8A70');
  const gold = toonMat('#FFD36E');
  g.add(box(13, 0.3, 13, toonMat('#D8C9A8'), 0, 0.15, 0));
  const hall = box(11, 8.2, 11, cream, 0, 4.4, 0, 'mosque-hall');
  hall.castShadow = true;
  g.add(hall);
  // drum + dome
  g.add(cyl(2.9, 2.9, 0.8, 16, cream, 0, 8.7, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.9, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), green);
  dome.position.y = 9.1; dome.scale.y = 1.15;
  g.add(dome);
  g.add(cyl(0.06, 0.06, 1.4, 6, gold, 0, 12.8, 0));
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 5, 12, Math.PI * 1.2), gold);
  crescent.position.y = 13.6; g.add(crescent);
  // minarets
  for (const x of [-5.2, 5.2]) {
    const minaret = cyl(0.4, 0.5, 14, 10, cream, x, 7.5, 5.4);
    minaret.castShadow = true;
    g.add(minaret);
    g.add(cyl(0.72, 0.72, 0.26, 10, toonMat('#FFA948'), x, 10.6, 5.4));
    g.add(cyl(0.62, 0.62, 0.22, 10, toonMat('#FFA948'), x, 13.1, 5.4));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 10), green);
    cap.position.set(x, 15.1, 5.4);
    g.add(cap);
  }
  // pointed arch entrance (canvas)
  const c = makeCanvas(256, 300);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF1DC'; ctx.fillRect(0, 0, 256, 300);
  ctx.fillStyle = '#1E8A70'; ctx.beginPath();
  ctx.moveTo(48, 300); ctx.lineTo(48, 130); ctx.quadraticCurveTo(48, 60, 128, 28); ctx.quadraticCurveTo(208, 60, 208, 130); ctx.lineTo(208, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14092B'; ctx.beginPath();
  ctx.moveTo(66, 300); ctx.lineTo(66, 138); ctx.quadraticCurveTo(66, 82, 128, 56); ctx.quadraticCurveTo(190, 82, 190, 138); ctx.lineTo(190, 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#FFD36E'; ctx.lineWidth = 5; roundRect(ctx, 20, 20, 216, 260, 10); ctx.stroke();
  const arch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.75), basicMat('#FFFFFF', { map: canvasTex(c) }));
  arch.position.set(0, 2.15, 5.53);
  g.add(arch);
  // low boundary wall around the front yard
  for (const [x, z, w, d] of [[-6.2, 6.3, 0.3, 2.0], [6.2, 6.3, 0.3, 2.0]]) g.add(box(w, 0.7, d, cream, x, 0.65, z));
  g.position.set(23, CITY.slabHeight, -23);
  return g;
}

// ---------------------------------------------------------------- COUNTRY BUS TERMINUS
export function buildTerminus(addSolid) {
  const g = new THREE.Group();
  g.name = 'landmark:terminus';
  const W = 42, D = 24;
  const platform = box(W, 0.2, D, toonMat('#3A3158'), 0, 0.1, 0);
  platform.receiveShadow = true;
  g.add(platform);
  // bay lines
  const lineMat = toonMat('#FFF1DC');
  const bayZ = [-8.4, -5.0, -1.6, 1.8, 5.2, 8.6];
  for (const z of bayZ) g.add(box(24, 0.03, 0.16, lineMat, -4, 0.22, z));
  // columns + truss roof
  const colMat = toonMat('#4C5FCA');
  for (const x of [-18, -6, 6, 18]) for (const z of [-10, 10]) g.add(cyl(0.22, 0.26, 7.4, 8, colMat, x, 3.8, z));
  const roofMat = toonMat('#FF7A59');
  const roof = box(W - 1, 0.4, D - 1.5, roofMat, 0, 7.7, 0, 'terminus-roof');
  roof.castShadow = true;
  g.add(roof);
  for (const x of [-18, -9, 0, 9, 18]) g.add(box(0.3, 0.4, D - 2.5, toonMat('#FFF1DC'), x, 7.25, 0));
  for (const z of [-8, 0, 8]) g.add(box(W - 2, 0.28, 0.3, toonMat('#FFF1DC'), 0, 7.3, z));
  // fascia sign facing the stage (south, +Z)
  g.add(box(19, 2.2, 0.35, toonMat('#14092B'), 0, 8.1, 11.5));
  const sign = textPlane('COUNTRY BUS STATION', { width: 1024, height: 128, bg: '#14092B', fg: '#FFD36E', accent: '#FF4FA0', size: 86, w: 18.2, h: 1.85 });
  sign.position.set(0, 8.1, 11.7);
  sign.name = 'sign:terminus';
  g.add(sign);
  // clock on a pole
  g.add(cyl(0.1, 0.12, 8.4, 8, toonMat('#14092B'), 17, 4.2, 10.6));
  g.add(box(1.5, 1.5, 0.24, toonMat('#FFF1DC'), 17, 8.6, 10.6));
  g.add(box(0.1, 0.6, 0.06, toonMat('#14092B'), 17, 8.75, 10.74));
  g.add(box(0.45, 0.08, 0.06, toonMat('#14092B'), 17.2, 8.6, 10.74));
  // ticket kiosk + benches
  const kiosk = box(2.6, 2.6, 2.2, toonMat('#FFA948'), -17, 1.5, 5.6);
  kiosk.castShadow = true;
  g.add(kiosk);
  g.add(box(2.8, 0.16, 2.4, toonMat('#14092B'), -17, 2.88, 5.6));
  g.add(box(1.4, 0.5, 0.06, toonMat('#14092B'), -17, 1.8, 6.73));
  for (const x of [-8, 0, 9]) {
    g.add(box(2.4, 0.12, 0.5, toonMat('#FFA948'), x, 0.72, 9.6));
    g.add(box(0.12, 0.45, 0.4, toonMat('#14092B'), x - 1.0, 0.45, 9.6));
    g.add(box(0.12, 0.45, 0.4, toonMat('#14092B'), x + 1.0, 0.45, 9.6));
  }
  g.position.set(45, CITY.slabHeight, 56);
  if (addSolid) addSolid({ id: 'terminus-kiosk', x0: 45 - 17 - 1.4, x1: 45 - 17 + 1.4, z0: 56 + 5.6 - 1.2, z1: 56 + 5.6 + 1.2 });
  return g;
}

export function buildAllLandmarks({ addSolid } = {}) {
  const group = new THREE.Group();
  group.name = 'landmarks';
  group.add(buildKICC(), buildHilton(), buildKencomHouse(), buildJeevanjee(addSolid), buildTheatre(), buildKhojaMosque(), buildTerminus(addSolid));
  return group;
}
