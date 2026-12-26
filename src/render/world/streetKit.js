// Street furniture: streetlights (which come on at night), traffic lights, bollards,
// bins, benches, hydrants and signposts. Placement is deterministic along the kerbs.

import * as THREE from 'three';
import { toonMat, basicMat, glowMat } from '../materials.js';
import { kerbPoints } from '../utils.js';
import { PALETTE } from '../../core/palette.js';
import { CITY } from '../../data/city.js';
import { STAGES } from '../../data/stages.js';
import { makeRng } from '../../core/rng.js';

const EDGE_DIR = { n: { x: 0, z: -1 }, s: { x: 0, z: 1 }, w: { x: -1, z: 0 }, e: { x: 1, z: 0 } };

// One lamp material and one halo material for the whole city, so lights can be switched
// on and off in one place and all lamp heads can bake into a single mesh.
export const LAMP_DAY = '#6B6488';
export const LAMP_NIGHT = '#FFE9B8';
let LAMP_MAT = null, HALO_MAT = null;
function lampMaterials() {
  if (!LAMP_MAT) {
    LAMP_MAT = basicMat(LAMP_DAY);
    HALO_MAT = glowMat('#FFD36E', 0.0);
  }
  return { lamp: LAMP_MAT, halo: HALO_MAT };
}

export function buildStreetlight(rotY) {
  const g = new THREE.Group();
  g.name = 'prop:streetlight';
  const poleMat = toonMat('#2A2144');
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8), poleMat);
  pole.position.y = 3.1;
  pole.castShadow = true;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), poleMat);
  arm.position.set(0, 6.1, 0.75);
  arm.rotation.x = -0.12;
  g.add(arm);
  const lm = lampMaterials();
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.7), lm.lamp);
  head.position.set(0, 5.95, 1.5);
  head.name = 'lamp-head';
  g.add(head);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), lm.halo);
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(0, 5.86, 1.5);
  halo.name = 'lamp-halo';
  g.add(halo);
  g.rotation.y = rotY;
  return g;
}

export function buildTrafficLight() {
  const g = new THREE.Group();
  g.name = 'prop:trafficlight';
  const poleMat = toonMat('#2A2144');
  const tlPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 8), poleMat);
  tlPole.position.y = 2.3;
  g.add(tlPole);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.0, 0.32), toonMat('#14092B'));
  housing.position.set(0, 4.4, 0.18);
  g.add(housing);
  const cols = ['#FF4F6D', '#FFA948', '#3DFFA2'];
  cols.forEach((c, i) => {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), basicMat(c, { opacity: i === 2 ? 1 : 0.3 }));
    lamp.position.set(0, 4.72 - i * 0.3, 0.35);
    g.add(lamp);
  });
  return g;
}

export function buildBollard() {
  const g = new THREE.Group();
  g.name = 'prop:bollard';
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.75, 8), toonMat('#2A2144'));
  b.position.y = 0.375; g.add(b);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.12, 8), toonMat('#FFF1DC'));
  band.position.y = 0.58; g.add(band);
  return g;
}

export function buildBin() {
  const g = new THREE.Group();
  g.name = 'prop:bin';
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.8, 10), toonMat('#3D3558'));
  bin.position.y = 0.4; bin.castShadow = true; g.add(bin);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 10), toonMat('#19C3C0'));
  lid.position.y = 0.84; g.add(lid);
  return g;
}

export function buildBench() {
  const g = new THREE.Group();
  g.name = 'prop:bench';
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.52), toonMat('#FFA948'));
  seat.position.y = 0.48; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.1), toonMat('#FFA948'));
  back.position.set(0, 0.78, -0.22); back.rotation.x = -0.15; g.add(back);
  for (const x of [-0.7, 0.7]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.44), toonMat('#2A2144'));
    leg.position.set(x, 0.23, 0); g.add(leg);
  }
  return g;
}

export function buildHydrant() {
  const g = new THREE.Group();
  g.name = 'prop:hydrant';
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.6, 8), toonMat('#FF4FA0'));
  body.position.y = 0.3; g.add(body);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), toonMat('#FFD36E'));
  cap.position.y = 0.62; g.add(cap);
  for (const x of [-0.17, 0.17]) {
    const nub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6), toonMat('#FFD36E'));
    nub.rotation.z = Math.PI / 2; nub.position.set(x, 0.42, 0); g.add(nub);
  }
  return g;
}

export function buildSignpost() {
  const g = new THREE.Group();
  g.name = 'prop:signpost';
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6), toonMat('#2A2144'));
  pole.position.y = 1.3; g.add(pole);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.05), toonMat('#4C5FCA'));
  plate.position.y = 2.45; g.add(plate);
  return g;
}

export function buildStreetFurniture() {
  const group = new THREE.Group();
  group.name = 'street-furniture';
  const rng = makeRng('street-furniture');
  const pts = kerbPoints(17, 0.85);
  const stagePts = STAGES.map((s) => s.pos);
  const farFromStages = (p, d = 5.5) => stagePts.every((s) => Math.hypot(s.x - p.x, s.z - p.z) > d);

  const lampMats = [];
  // streetlights on every other kerb point
  let li = 0;
  for (const p of pts) {
    if (li++ % 2 === 0 && farFromStages(p, 4)) {
      const dir = EDGE_DIR[p.edge];
      const sl = buildStreetlight(Math.atan2(dir.x, dir.z));
      sl.position.set(p.x, CITY.slabHeight, p.z);
      group.add(sl);
      sl.traverse((o) => { if (o.name === 'lamp-head') lampMats.push(o.material); if (o.name === 'lamp-halo') lampMats.push(o.material); });
    }
  }
  // traffic lights at the central corners and the four ring corners
  for (const [x, z] of [[-7.2, -7.2], [7.2, -7.2], [-7.2, 7.2], [7.2, 7.2], [-70.4, -70.4], [70.4, -70.4], [-70.4, 70.4], [70.4, 70.4]]) {
    const tl = buildTrafficLight();
    tl.position.set(x, CITY.slabHeight, z);
    tl.rotation.y = Math.atan2(-x, -z);
    group.add(tl);
  }
  // bollards near the roundabout and crossings
  const bollardSpots = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    bollardSpots.push([Math.cos(a) * 9.8, Math.sin(a) * 9.8]);
  }
  for (const s of STAGES) {
    const dx = s.bay.x - s.pos.x, dz = s.bay.z - s.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    const px = -dz / len, pz = dx / len;
    bollardSpots.push([s.pos.x + px * 2.2, s.pos.z + pz * 2.2], [s.pos.x - px * 2.2, s.pos.z - pz * 2.2]);
  }
  for (const [x, z] of bollardSpots) {
    if (Math.abs(x) > 6 && Math.abs(z) > 6 && (Math.abs(x) > 70 || Math.abs(z) > 70 || Math.abs(x) < 16 || Math.abs(z) < 16)) continue;
    const b = buildBollard(); b.position.set(x, CITY.slabHeight, z); group.add(b);
  }
  // bins, benches, hydrants, signposts on kerb points
  let k = 0;
  for (const p of pts) {
    k++;
    if (!farFromStages(p, 4)) continue;
    if (k % 7 === 0) { const b = buildBench(); b.position.set(p.x, CITY.slabHeight, p.z); b.rotation.y = p.rotY + Math.PI; group.add(b); }
    if (k % 9 === 0) { const b = buildBin(); b.position.set(p.x + 0.9, CITY.slabHeight, p.z + 0.4); group.add(b); }
    if (k % 23 === 0) { const h = buildHydrant(); h.position.set(p.x, CITY.slabHeight, p.z); group.add(h); }
    if (k % 13 === 0) { const s = buildSignpost(); s.position.set(p.x, CITY.slabHeight, p.z); group.add(s); }
  }
  group.userData.lampMats = lampMats;
  void rng;
  return group;
}

// Night switch for streetlights: bright warm lamps + ground halos, or dark glass by day.
export function setStreetLights(group, on) {
  const lm = lampMaterials();
  lm.lamp.color.set(on ? LAMP_NIGHT : LAMP_DAY);
  lm.halo.opacity = on ? 0.32 : 0.0;
  void group;
}
