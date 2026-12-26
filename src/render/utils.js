// Tiny rendering helpers: instancing and a deterministic set of sidewalk points.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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

// Merge every static, single-material mesh under `root` into one mesh per material.
// Big draw-call win for trees, street furniture, stages, murals, buildings and skyline.
// Meshes with material arrays, or rejected by `skip`, are left alone; animated parts
// (lamps that switch colour, smoke puffs) must be skipped by the caller.
export function bakeStatic(root, { skip = null } = {}) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const byMat = new Map();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isPoints) return;
    const mat = o.material;
    if (!mat || Array.isArray(mat)) return;
    if (skip && skip(o)) return;
    if (!byMat.has(mat)) byMat.set(mat, []);
    byMat.get(mat).push(o);
  });
  for (const [mat, meshes] of byMat) {
    if (meshes.length < 2) continue;
    const geos = [];
    let ok = true;
    for (const m of meshes) {
      const mtx = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
      let g = m.geometry.clone().applyMatrix4(mtx);
      if (g.index) { const ng = g.toNonIndexed(); g.dispose(); g = ng; }
      if (!g.attributes.position || !g.attributes.normal || !g.attributes.uv) { ok = false; g.dispose(); break; }
      geos.push(g);
    }
    if (!ok) { geos.forEach((g) => g.dispose()); continue; }
    let merged = null;
    try { merged = mergeGeometries(geos, false); } catch { merged = null; }
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    for (const m of meshes) m.parent.remove(m);
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = !mat.transparent;
    mesh.receiveShadow = !mat.transparent;
    mesh.name = 'baked';
    root.add(mesh);
  }
  return root;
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
