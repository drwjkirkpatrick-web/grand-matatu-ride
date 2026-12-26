// Trees and planting: jacarandas (purple), flame trees (orange-red), palms and hedges,
// plus the roundabout's little garden.

import * as THREE from 'three';
import { toonMat } from '../materials.js';
import { PALETTE } from '../../core/palette.js';
import { makeRng } from '../../core/rng.js';
import { CITY } from '../../data/city.js';
import { STAGES } from '../../data/stages.js';
import { extrasKeepClear } from '../../game/extrasPlan.js';

export const TREE_KINDS = ['jacaranda', 'palm', 'flame', 'round'];

export function buildTree(kind, rng) {
  const g = new THREE.Group();
  g.name = `tree:${kind}`;
  const scale = rng ? rng.range(0.85, 1.2) : 1;
  const trunkMat = toonMat('#4A3320');
  if (kind === 'palm') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 5.2 * scale, 7), trunkMat);
    trunk.position.y = 2.6 * scale;
    trunk.rotation.z = 0.05;
    trunk.castShadow = true;
    g.add(trunk);
    const leafMat = toonMat('#2E9E6B');
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.6, 4), leafMat);
      leaf.position.y = 5.1 * scale;
      leaf.rotation.z = 1.15;
      leaf.rotation.y = (i / 7) * Math.PI * 2;
      leaf.position.x = Math.sin(leaf.rotation.y) * 1.0;
      leaf.position.z = Math.cos(leaf.rotation.y) * 1.0;
      leaf.scale.set(0.6, 1, 0.25);
      g.add(leaf);
    }
  } else {
    const trunkH = (kind === 'round' ? 2.8 : 3.4) * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, trunkH, 7), trunkMat);
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    g.add(trunk);
    const cols = kind === 'jacaranda' ? ['#813DBB', '#9B5CE0', '#6B2FA0']
      : kind === 'flame' ? ['#FF7A59', '#FF4FA0', '#FFA948']
        : ['#19C3C0', '#2E9E6B', '#12A08A'];
    const blobs = 3 + (rng ? rng.int(0, 2) : 1);
    for (let i = 0; i < blobs; i++) {
      const r = (kind === 'round' ? 1.2 : 1.55) * scale * (i === 0 ? 1 : 0.72);
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), toonMat(cols[i % cols.length]));
      blob.position.set((i === 0 ? 0 : (i % 2 ? 1 : -1) * 0.8 * scale), trunkH + (i === 0 ? 0.6 : 0.2) * scale, (i > 1 ? -0.6 : 0.2) * scale);
      blob.castShadow = true;
      g.add(blob);
    }
  }
  return g;
}

export function buildHedge(w, d, color = '#2E9E6B') {
  const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), toonMat(color));
  hedge.castShadow = true;
  return hedge;
}

export function buildRoundaboutGarden() {
  const g = new THREE.Group();
  g.name = 'roundabout-garden';
  const rng = makeRng('roundabout-garden');
  // low hedge ring (4 curved segments approximated by boxes)
  for (let i = 0; i < 4; i++) {
    const hedge = buildHedge(4.6, 0.6, '#1E8A70');
    const a = i * Math.PI / 4 + Math.PI / 4;
    hedge.position.set(Math.cos(a) * 3.2, 0.52, Math.sin(a) * 3.2);
    hedge.rotation.y = -a + Math.PI / 2;
    g.add(hedge);
  }
  const tree = buildTree('jacaranda', makeRng('roundabout-tree'));
  tree.scale.setScalar(0.8);
  tree.position.set(0.2, 0.18, -0.3);
  g.add(tree);
  // flowers
  const cols = [PALETTE.hotPink, PALETTE.sunsetYellow, PALETTE.flamingo, PALETTE.neonCyan];
  for (let i = 0; i < 14; i++) {
    const a = rng.range(0, Math.PI * 2), r = rng.range(1.0, 2.3);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), toonMat(cols[i % 4]));
    f.position.set(Math.cos(a) * r, 0.28, Math.sin(a) * r);
    g.add(f);
  }
  g.position.set(0, 0.18, 0);
  return g;
}

// Trees along the kerbs + a small sample list of spots for the world builder.
export function treeSpots() {
  const spots = [];
  const rng = makeRng('trees');
  const kinds = ['jacaranda', 'jacaranda', 'palm', 'flame', 'jacaranda', 'round'];
  let i = 0;
  for (const s of CITY.slabs) {
    const x0 = s.x0 + 2.2, x1 = s.x1 - 2.2, z0 = s.z0 + 2.2, z1 = s.z1 - 2.2;
    for (let x = x0 + 8; x <= x1 - 6; x += 17) {
      if (rng.chance(0.72)) spots.push({ x: x + rng.range(-1.5, 1.5), z: z0, kind: kinds[i++ % kinds.length] });
      if (rng.chance(0.72)) spots.push({ x: x + rng.range(-1.5, 1.5), z: z1, kind: kinds[i++ % kinds.length] });
    }
    for (let z = z0 + 12; z <= z1 - 8; z += 19) {
      if (rng.chance(0.6)) spots.push({ x: x0, z: z + rng.range(-2, 2), kind: kinds[i++ % kinds.length] });
      if (rng.chance(0.6)) spots.push({ x: x1, z: z + rng.range(-2, 2), kind: kinds[i++ % kinds.length] });
    }
  }
  // keep trees clear of stage signs, the spawn spot and queue areas
  const keepClear = [
    ...STAGES.map((s) => ({ x: s.pos.x, z: s.pos.z, r: 7.5 })),
    ...STAGES.map((s) => ({ x: s.bay.x, z: s.bay.z, r: 5 })),
    { x: -45.5, z: 9.4, r: 8 },
    { x: -22, z: 12.7, r: 5 },
    { x: 56, z: -12.7, r: 5 },
    ...extrasKeepClear(), // v0.2: market stalls, service bay, footbridge, clock pillar, food court
  ];
  return spots.filter((p) => keepClear.every((c) => Math.hypot(c.x - p.x, c.z - p.z) > c.r));
}
