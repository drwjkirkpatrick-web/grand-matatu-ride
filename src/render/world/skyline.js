// The distant ring: 18 low-detail backdrop blocks outside the ring road so the city
// never ends in empty space, plus a distant skyline card ring.

import * as THREE from 'three';
import { toonMat } from '../materials.js';
import { makeRng } from '../../core/rng.js';
import { PALETTE, darken } from '../../core/palette.js';

const COLORS = ['#3D2E68', '#4A3578', '#5A3A7A', '#3A2A5E', '#2E2554', '#4C2F66'];

export function buildSkyline() {
  const group = new THREE.Group();
  group.name = 'skyline';
  const rng = makeRng('skyline');
  // 20 backdrop blocks on a loose ring between radius 104 and 150 (avoiding the KICC slot in the NE)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.12;
    if (Math.cos(a) > 0.45 && Math.sin(a) < -0.45) continue; // KICC corner
    const r = rng.range(106, 138);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const w = rng.range(12, 24), d = rng.range(12, 24), h = rng.range(16, 52);
    const mat = toonMat(COLORS[i % COLORS.length]);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x, h / 2, z);
    b.rotation.y = -a;
    group.add(b);
    // a couple of window strips so they read as buildings
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.5, d + 0.2), toonMat(PALETTE.orchid));
    strip.position.set(x, h * 0.7, z);
    strip.rotation.y = -a;
    group.add(strip);
    if (rng.chance(0.4)) {
      const tank = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, 2, d * 0.3), toonMat(darken('#3D2E68', 0.2)));
      tank.position.set(x, h + 1, z);
      group.add(tank);
    }
  }
  return group;
}
