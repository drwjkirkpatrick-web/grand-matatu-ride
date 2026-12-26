// Shared materials. MeshToonMaterial + a hard 4-step gradient gives every surface the
// cel-shaded "poster" look; the post-process pass then quantises the final image a
// little further. Materials are cached by key so 45 shop-houses share a handful of them.

import * as THREE from 'three';

let gradient = null;

export function toonGradient() {
  if (gradient) return gradient;
  // Four bands: shadow, mid, light, highlight.
  const steps = [38, 38, 38, 255, 120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255];
  const tex = new THREE.DataTexture(new Uint8Array(steps), 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  gradient = tex;
  return tex;
}

const cache = new Map();

export function clearMaterialCache() { cache.clear(); }

export function toonMat(color, opts = {}) {
  const key = [
    'toon', color, opts.emissive || '', opts.emissiveIntensity ?? '', opts.transparent ? 't' : 'o',
    opts.opacity ?? 1, opts.side || 'front', opts.map ? opts.map.uuid : '', opts.unique ? Math.random() : '',
  ].join('|');
  if (!opts.unique && cache.has(key)) return cache.get(key);
  const mat = new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: toonGradient() });
  if (opts.map) mat.map = opts.map;
  if (opts.emissive) {
    mat.emissive = new THREE.Color(opts.emissive);
    mat.emissiveIntensity = opts.emissiveIntensity ?? 1;
  }
  if (opts.transparent) { mat.transparent = true; mat.opacity = opts.opacity ?? 0.7; }
  if (opts.side === 'double') mat.side = THREE.DoubleSide;
  if (opts.side === 'back') mat.side = THREE.BackSide;
  if (!opts.unique) cache.set(key, mat);
  return mat;
}

export function basicMat(color, opts = {}) {
  const key = ['basic', color, opts.opacity ?? 1, opts.side || 'front', opts.additive ? 'add' : 'nor', opts.map ? opts.map.uuid : '', opts.depthWrite === false ? 'ndw' : 'dw', opts.fog === false ? 'nf' : 'f'].join('|');
  if (!opts.unique && cache.has(key)) return cache.get(key);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
  if (opts.map) mat.map = opts.map;
  if (opts.opacity !== undefined && opts.opacity < 1) { mat.transparent = true; mat.opacity = opts.opacity; }
  if (opts.additive) { mat.blending = THREE.AdditiveBlending; mat.transparent = true; mat.depthWrite = false; }
  if (opts.depthWrite === false) mat.depthWrite = false;
  if (opts.side === 'double') mat.side = THREE.DoubleSide;
  if (opts.fog === false) mat.fog = false;
  if (!opts.unique) cache.set(key, mat);
  return mat;
}

export function glassMat(opacity = 0.55) {
  const key = `glass|${opacity}`;
  if (cache.has(key)) return cache.get(key);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0B1628'), roughness: 0.18, metalness: 0.55,
    transparent: true, opacity,
  });
  cache.set(key, mat);
  return mat;
}

export function glowMat(color, opacity = 0.55) {
  return basicMat(color, { opacity, additive: true, depthWrite: false, side: 'double' });
}

// Dark outline for the "drawn" look on key props (optional, used sparingly).
export function outlineMat(color = '#14092B') {
  return basicMat(color, { side: 'back' });
}
