// Ground, roads, the painted mini-roundabout, lane dashes, zebra crossings, raised
// superblock slabs, potholes and puddles. Road geometry is flat (y ≈ 0); the slabs
// rise to slabHeight and carry every building and prop.

import * as THREE from 'three';
import { CITY } from '../../data/city.js';
import { STAGES } from '../../data/stages.js';
import { toonMat, basicMat } from '../materials.js';
import { instanced } from '../utils.js';
import { makeRng } from '../../core/rng.js';
import { PALETTE } from '../../core/palette.js';

export function buildGround() {
  const group = new THREE.Group();
  group.name = 'ground';

  // base ground + far skirt
  const base = new THREE.Mesh(new THREE.PlaneGeometry(CITY.size + 20, CITY.size + 20), toonMat('#231C3B'));
  base.rotation.x = -Math.PI / 2;
  base.receiveShadow = true;
  group.add(base);
  const skirt = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), basicMat('#191130'));
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.y = -0.04;
  group.add(skirt);

  // subtly lighter road corridors so the street network reads from above
  const roadMat = toonMat('#2A2348');
  const R = CITY.ring;
  for (const [w, d, x, z] of [[R * 2 + 12, 12, 0, -R], [R * 2 + 12, 12, 0, R], [12, R * 2 + 12, -R, 0], [12, R * 2 + 12, R, 0], [12, CITY.size, 0, 0], [CITY.size, 12, 0, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), roadMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.004, z);
    m.receiveShadow = true;
    group.add(m);
  }

  // roundabout: painted ring + raised island with kerb
  const ring = new THREE.Mesh(new THREE.RingGeometry(CITY.roundabout.island + 0.1, CITY.roundabout.outer, 44), basicMat('#39305F'));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.012;
  group.add(ring);
  const island = new THREE.Mesh(new THREE.CylinderGeometry(CITY.roundabout.island, CITY.roundabout.island, 0.18, 30), toonMat('#1E7A66'));
  island.position.y = 0.09;
  island.receiveShadow = true;
  group.add(island);
  const kerbRing = new THREE.Mesh(new THREE.TorusGeometry(CITY.roundabout.island, 0.07, 6, 36), toonMat(PALETTE.cream));
  kerbRing.rotation.x = Math.PI / 2;
  kerbRing.position.y = 0.19;
  group.add(kerbRing);

  // lane dashes (instanced) on every road except through the roundabout
  const dashes = [];
  const addDashes = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.floor(len / 6);
    const rotY = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? Math.PI / 2 : 0;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      if (Math.hypot(x, z) < 12) continue;
      // skip the intersection zones around the ring corners
      if (Math.abs(x) > 68 && Math.abs(x) < 84 && Math.abs(z) > 68 && Math.abs(z) < 84) continue;
      dashes.push({ x, y: 0.02, z, rotY, sx: 1, sz: 1 });
    }
  };
  addDashes(-R, -R, R, -R); addDashes(-R, R, R, R); addDashes(-R, -R, -R, R); addDashes(R, -R, R, R);
  addDashes(0, -CITY.size / 2, 0, -R - 6); addDashes(0, R + 6, 0, CITY.size / 2);
  addDashes(-CITY.size / 2, 0, -R - 6, 0); addDashes(R + 6, 0, CITY.size / 2, 0);
  // roundabout lane dashes (circle of 28 small ticks)
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    dashes.push({ x: Math.cos(a) * CITY.roundabout.lane, y: 0.022, z: Math.sin(a) * CITY.roundabout.lane, rotY: -a + Math.PI / 2 });
  }
  const dashGeo = new THREE.BoxGeometry(0.16, 0.015, 2.2);
  group.add(instanced(dashGeo, basicMat('#FFF1DC', { opacity: 0.6 }), dashes));

  // zebra crossings (instanced white bars)
  const zebra = [];
  const crossing = (cx, cz, horizontal, len = 10.4) => {
    const bars = 8;
    for (let i = 0; i < bars; i++) {
      const off = -len / 2 + (i + 0.5) * (len / bars);
      zebra.push(horizontal
        ? { x: cx + off, y: 0.022, z: cz, rotY: 0, sx: 0.5, sy: 1, sz: 3.6 }
        : { x: cx, y: 0.022, z: cz + off, rotY: Math.PI / 2, sx: 0.5, sy: 1, sz: 3.6 });
    }
  };
  crossing(-14, 0, true); crossing(14, 0, true);
  crossing(0, -15, false); crossing(0, 15, false);
  for (const s of STAGES) {
    if (Math.abs(s.pos.z) > 66) crossing(s.pos.x, s.pos.z > 0 ? 76 : -76, true);
    if (Math.abs(s.pos.x) > 66) crossing(s.pos.x > 0 ? 76 : -76, s.pos.z, false);
  }
  crossing(-52.5, 0, true); crossing(35, 0, true);
  group.add(instanced(new THREE.BoxGeometry(1, 0.012, 1), basicMat('#FFF1DC', { opacity: 0.82 }), zebra));

  // raised superblock slabs (sidewalk + block platform)
  const slabMat = toonMat('#463D64');
  for (const s of CITY.slabs) {
    const w = s.x1 - s.x0, d = s.z1 - s.z0;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, CITY.slabHeight, d), slabMat);
    slab.position.set((s.x0 + s.x1) / 2, CITY.slabHeight / 2, (s.z0 + s.z1) / 2);
    slab.receiveShadow = true;
    slab.name = 'slab:' + s.id;
    group.add(slab);
    // cream kerb strips on the four edges
    const kerbMat = toonMat('#6E6194');
    const k1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.35), kerbMat); k1.position.set(slab.position.x, CITY.slabHeight + 0.012, s.z1 - 0.175); group.add(k1);
    const k2 = k1.clone(); k2.position.z = s.z0 + 0.175; group.add(k2);
    const k3 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, d), kerbMat); k3.position.set(s.x0 + 0.175, CITY.slabHeight + 0.012, slab.position.z); group.add(k3);
    const k4 = k3.clone(); k4.position.x = s.x1 - 0.175; group.add(k4);
  }

  // stage markers on the pavement
  for (const s of STAGES) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), basicMat(s.color, { opacity: 0.42 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(s.pos.x, CITY.slabHeight + 0.006, s.pos.z);
    group.add(disc);
  }

  // potholes, puddles and manholes (flat decals on the roads)
  const rng = makeRng('road-decals');
  const holeMat = basicMat('#150F27');
  const puddleMat = basicMat('#4C5FCA', { opacity: 0.32 });
  const manholeMat = basicMat('#5A5078');
  for (let i = 0; i < 9; i++) {
    const onX = rng.chance(0.5);
    const along = rng.range(-66, 66);
    const lane = (rng.chance(0.5) ? 1 : -1) * rng.range(2.8, 4.6);
    const r = rng.range(0.45, 1.0);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(r, 12), holeMat);
    hole.rotation.x = -Math.PI / 2;
    hole.scale.y = rng.range(0.5, 0.9);
    hole.position.set(onX ? (rng.chance(0.5) ? 0 : (rng.chance(0.5) ? 76 : -76)) + lane : along, 0.019, onX ? along : (rng.chance(0.5) ? 0 : (rng.chance(0.5) ? 76 : -76)) + lane);
    if (Math.hypot(hole.position.x, hole.position.z) < 3) continue;
    group.add(hole);
  }
  for (let i = 0; i < 5; i++) {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(rng.range(0.8, 1.4), 14), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.y = rng.range(0.45, 0.8);
    const horiz = i % 2 === 0;
    puddle.position.set(horiz ? rng.range(-50, 50) : -76 + (i % 2 ? 2.5 : -2.5), 0.02, horiz ? 76 + (i % 3 - 1) * 2.5 : rng.range(-50, 50));
    if (Math.hypot(puddle.position.x, puddle.position.z) < 12) continue;
    group.add(puddle);
  }
  for (let i = 0; i < 6; i++) {
    const mh = new THREE.Mesh(new THREE.CircleGeometry(0.36, 12), manholeMat);
    mh.rotation.x = -Math.PI / 2;
    mh.position.set(i % 2 ? 76 * (i % 4 < 2 ? 1 : -1) + 1.5 : rng.range(-40, 40), 0.02, i % 2 ? rng.range(-40, 40) : 0 + 2.0);
    group.add(mh);
  }

  return group;
}

export const GROUND_INFO = {
  roads: ['ring', 'tom-mboya', 'city-hall-way'],
  roundabout: { ...CITY.roundabout },
};
