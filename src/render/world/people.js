// Low-poly Nairobians: walkers on the pavements, idlers at the stages, and the crowd
// around the hero Kencom canopy. Legs and arms swing while walking.

import * as THREE from 'three';
import { toonMat } from '../materials.js';
import { PALETTE } from '../../core/palette.js';
import { STAGES } from '../../data/stages.js';
import { CITY } from '../../data/city.js';
import { makeRng } from '../../core/rng.js';

const SKINS = ['#3C2417', '#4A2C1D', '#5B3A29', '#6B4423', '#7A4B2A', '#8D5A35'];
const SHIRTS = [PALETTE.hotPink, PALETTE.coastTeal, PALETTE.sunsetYellow, PALETTE.duskBlue, PALETTE.orchid, PALETTE.cream, PALETTE.tangerine, PALETTE.coral, '#2E9E6B'];
const PANTS = ['#1B1230', '#2A2144', '#3D3558', '#4C5FCA', '#6A4E3A'];

function makePerson(rng, { scale = 1 } = {}) {
  const g = new THREE.Group();
  g.name = 'person';
  const skin = toonMat(rng.pick(SKINS));
  const shirt = toonMat(rng.pick(SHIRTS));
  const pants = toonMat(rng.pick(PANTS));
  const h = rng.range(0.92, 1.08) * scale;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.22), shirt);
  torso.position.y = 1.06 * h;
  torso.castShadow = true;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 8, 6), skin);
  head.position.y = 1.52 * h;
  head.castShadow = true;
  g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), toonMat(rng.pick(['#14092B', '#2A1A12', '#3D2A1E'])));
  hair.position.y = 1.56 * h;
  g.add(hair);

  const legs = [];
  for (const dx of [-0.1, 0.1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76 * h, 0.16), pants);
    leg.geometry.translate(0, -0.38 * h, 0);
    leg.position.set(dx, 0.78 * h, 0);
    g.add(leg);
    legs.push(leg);
  }
  const arms = [];
  for (const dx of [-0.24, 0.24]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52 * h, 0.11), shirt);
    arm.geometry.translate(0, -0.26 * h, 0);
    arm.position.set(dx, 1.32 * h, 0);
    g.add(arm);
    arms.push(arm);
  }
  g.userData = { legs, arms, h };
  return g;
}

// Eight pavement paths: two along each of the four central sidewalks.
const PATHS = [
  { a: [-64, 8.8], b: [-12, 8.8], y: CITY.slabHeight },
  { a: [-64, -8.8], b: [-12, -8.8], y: CITY.slabHeight },
  { a: [12, 8.8], b: [64, 8.8], y: CITY.slabHeight },
  { a: [12, -8.8], b: [64, -8.8], y: CITY.slabHeight },
  { a: [-8.8, -64], b: [-8.8, -12], y: CITY.slabHeight },
  { a: [8.8, -64], b: [8.8, -12], y: CITY.slabHeight },
  { a: [-8.8, 12], b: [-8.8, 64], y: CITY.slabHeight },
  { a: [8.8, 12], b: [8.8, 64], y: CITY.slabHeight },
];

export function buildPeople() {
  const group = new THREE.Group();
  group.name = 'people';
  const rng = makeRng('people');
  const walkers = [];

  PATHS.forEach((path, pi) => {
    const n = pi < 4 ? 2 : 2;
    for (let i = 0; i < n; i++) {
      const p = makePerson(rng);
      group.add(p);
      walkers.push({
        obj: p, path, t: rng.range(0, 1), dir: rng.chance(0.5) ? 1 : -1, speed: rng.range(1.0, 1.5), phase: rng.range(0, 6),
      });
    }
  });

  // idlers at each stage (on the pavement side, away from the road)
  for (const stage of STAGES) {
    const away = { x: stage.pos.x - stage.bay.x, z: stage.pos.z - stage.bay.z };
    const len = Math.hypot(away.x, away.z) || 1;
    const ax = away.x / len, az = away.z / len;
    const side = { x: -az, z: ax };
    const count = stage.id === 'kencom' ? 5 : 2;
    for (let i = 0; i < count; i++) {
      const p = makePerson(rng);
      const along = (i - (count - 1) / 2) * 1.1;
      const depth = 1.6 + (i % 2) * 0.7;
      p.position.set(stage.pos.x + ax * depth + side.x * along, CITY.slabHeight, stage.pos.z + az * depth + side.z * along);
      p.rotation.y = Math.atan2(-ax, -az) + rng.range(-0.5, 0.5);
      p.userData.idlePhase = rng.range(0, 6);
      group.add(p);
    }
  }

  group.userData.walkers = walkers;
  group.userData.update = (t) => {
    for (const w of walkers) {
      const L = Math.hypot(w.path.b[0] - w.path.a[0], w.path.b[1] - w.path.a[1]);
      let k = (w.t * 2) % 2;
      let forward = k < 1;
      const s = forward ? k : 2 - k;
      const x = w.path.a[0] + (w.path.b[0] - w.path.a[0]) * s;
      const z = w.path.a[1] + (w.path.b[1] - w.path.a[1]) * s;
      w.obj.position.set(x, w.path.y, z);
      const dx = (w.path.b[0] - w.path.a[0]) / L * w.dir, dz = (w.path.b[1] - w.path.a[1]) / L * w.dir;
      w.obj.rotation.y = Math.atan2(dx * (forward ? 1 : -1), dz * (forward ? 1 : -1));
      const swing = Math.sin(t * 6.5 + w.phase) * 0.55;
      w.obj.userData.legs[0].rotation.x = swing;
      w.obj.userData.legs[1].rotation.x = -swing;
      w.obj.userData.arms[0].rotation.x = -swing * 0.7;
      w.obj.userData.arms[1].rotation.x = swing * 0.7;
      w.obj.position.y = w.path.y + Math.abs(Math.sin(t * 6.5 + w.phase)) * 0.035;
      w.t = (w.t + (w.speed * 0.05) / (L * 2)) % 1;
    }
    for (const child of group.children) {
      if (child.userData && child.userData.idlePhase !== undefined) {
        child.position.y = CITY.slabHeight + Math.sin(t * 1.6 + child.userData.idlePhase) * 0.012;
        child.rotation.z = Math.sin(t * 0.9 + child.userData.idlePhase) * 0.025;
      }
    }
  };
  return group;
}
