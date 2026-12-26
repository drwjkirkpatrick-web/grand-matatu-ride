// Tiny rendering helpers: instancing and a deterministic set of sidewalk points.

import * as THREE from 'three';
import { CITY } from '../data/city.js';

export function instanced(geometry, material, items, { castShadow = false, receiveShadow = false } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length));
  mesh.count = items.length;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  items.forEach((it, i) => {
    e.set(it.rx || 0, it.rotY || 0, it.rz || 0);
    q.setFromEuler(e);
    p.set(it.x, it.y || 0, it.z);
    s.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

// Points along the kerb of every superblock slab, inset 1.1 m from the road edge.
export function kerbPoints(spacing = 16, inset = 1.1) {
  const pts = [];
  for (const s of CITY.slabs) {
    const x0 = s.x0 + inset, x1 = s.x1 - inset, z0 = s.z0 + inset, z1 = s.z1 - inset;
    for (let x = x0 + 2; x <= x1 - 2; x += spacing) {
      pts.push({ x, z: z0, edge: 'n', rotY: 0 });
      pts.push({ x, z: z1, edge: 's', rotY: Math.PI });
    }
    for (let z = z0 + 5; z <= z1 - 5; z += spacing) {
      pts.push({ x: x0, z, edge: 'w', rotY: Math.PI / 2 });
      pts.push({ x: x1, z, edge: 'e', rotY: -Math.PI / 2 });
    }
  }
  return pts;
}

export function disposeGroup(group) {
  group.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) m?.dispose?.();
    }
  });
}
