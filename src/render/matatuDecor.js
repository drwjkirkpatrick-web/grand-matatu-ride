// Decorations that make each matatu an individual: roof luggage, bull bars, curtains,
// tassels, spoilers, gold trim, disco balls and extra neon tubes.

import * as THREE from 'three';
import { toonMat, basicMat } from './materials.js';
import { PALETTE } from '../core/palette.js';

const GOLD = '#FFD36E';

export function buildDecor(key, def) {
  switch (key) {
    case 'roofLuggage': return roofLuggage(def);
    case 'bullBar': return bullBar(def);
    case 'curtains': return curtains(def);
    case 'tassels': return tassels(def);
    case 'spoiler': return spoiler(def);
    case 'discoBall': return discoBall(def);
    case 'neonTubes': return neonTubes(def);
    case 'goldTrim': return goldTrim(def);
    case 'chromeRims': return null; // handled by hubcap material in matatu.js
    default: return null;
  }
}

export const DECOR_KEYS = ['roofLuggage', 'bullBar', 'curtains', 'tassels', 'spoiler', 'chromeRims', 'goldTrim', 'discoBall', 'neonTubes'];

function roofLuggage(def) {
  const g = new THREE.Group();
  g.name = 'decor:roofLuggage';
  const rail = toonMat(PALETTE.ink);
  // rack rails
  for (const x of [-0.72, 0.72]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 4.2), rail);
    bar.position.set(x, 2.42, -0.1);
    g.add(bar);
  }
  for (const z of [-2.0, -0.9, 0.2, 1.4]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.06), rail);
    cross.position.set(0, 2.43, z);
    g.add(cross);
  }
  // luggage: sacks, jerrycans, a rolled mattress
  const colors = [def.colors.accent, PALETTE.cream, def.colors.glow2, '#8A6A4F'];
  const boxes = [
    [-0.36, 2.62, -1.5, 0.62, 0.36, 0.8, 0],
    [0.36, 2.6, -1.25, 0.5, 0.3, 0.62, 1],
    [0.2, 2.72, -0.35, 0.8, 0.24, 0.9, 2],
    [-0.45, 2.58, 0.55, 0.4, 0.3, 0.4, 3],
    [0.4, 2.58, 0.75, 0.36, 0.28, 0.5, 1],
    [0, 2.66, 1.55, 1.1, 0.22, 0.5, 2],
  ];
  for (const [x, y, z, w, h, d, ci] of boxes) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(colors[ci]));
    m.position.set(x, y, z);
    m.rotation.y = (x + z) * 0.2;
    m.castShadow = true;
    g.add(m);
  }
  return g;
}

function bullBar(def) {
  const g = new THREE.Group();
  g.name = 'decor:bullBar';
  const mat = toonMat(def.decor.includes('goldTrim') ? GOLD : '#C9C6D8');
  const tube = (r, len) => new THREE.CylinderGeometry(r, r, len, 8);
  const top = new THREE.Mesh(tube(0.045, 1.7), mat); top.rotation.z = Math.PI / 2; top.position.set(0, 1.18, 2.86); g.add(top);
  const mid = new THREE.Mesh(tube(0.045, 1.7), mat); mid.rotation.z = Math.PI / 2; mid.position.set(0, 0.86, 2.86); g.add(mid);
  for (const x of [-0.82, -0.28, 0.28, 0.82]) {
    const v = new THREE.Mesh(tube(0.038, 0.56), mat); v.position.set(x, 0.94, 2.86); g.add(v);
  }
  for (const x of [-0.6, 0.6]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.3), mat); s.position.set(x, 0.86, 2.72); g.add(s);
  }
  return g;
}

function curtains(def) {
  const g = new THREE.Group();
  g.name = 'decor:curtains';
  const matA = toonMat(def.colors.accent, { side: 'double' });
  const matB = toonMat(def.colors.trim, { side: 'double' });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), i % 2 ? matA : matB);
      m.position.set(side * 0.985, 1.78, -2.0 + i * 0.68);
      m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(m);
    }
  }
  return g;
}

function tassels(def) {
  const g = new THREE.Group();
  g.name = 'decor:tassels';
  const cols = [def.colors.glow, def.colors.accent, def.colors.trim];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = -2.2 + i * 0.55;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), toonMat(cols[i % 3]));
      ball.position.set(side * 1.02, 1.44, z);
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4), toonMat(PALETTE.ink));
      string.position.set(side * 1.02, 1.54, z);
      g.add(ball, string);
    }
  }
  return g;
}

function spoiler(def) {
  const g = new THREE.Group();
  g.name = 'decor:spoiler';
  const mat = toonMat(def.colors.accent);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.34), mat);
  wing.position.set(0, 2.2, -2.62);
  wing.rotation.x = 0.14;
  g.add(wing);
  for (const x of [-0.65, 0.65]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.08), toonMat(PALETTE.ink));
    post.position.set(x, 2.03, -2.56);
    g.add(post);
  }
  return g;
}

function discoBall(def) {
  const g = new THREE.Group();
  g.name = 'decor:discoBall';
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 1), basicMat('#E9D5FF', { opacity: 0.95 }));
  ball.position.set(0, 2.62, 0.9);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 6, 16), basicMat(def.colors.glow));
  ring.position.copy(ball.position); ring.rotation.x = Math.PI / 2;
  g.add(ball, ring);
  g.userData.spin = ball;
  return g;
}

function neonTubes(def) {
  const g = new THREE.Group();
  g.name = 'decor:neonTubes';
  const glow = basicMat(def.colors.glow);
  const glow2 = basicMat(def.colors.glow2);
  for (const side of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 4.4), glow);
    a.position.set(side * 1.02, 0.62, 0);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 3.8), glow2);
    b.position.set(side * 1.0, 1.36, -0.1);
    g.add(a, b);
  }
  const front = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.04), glow);
  front.position.set(0, 0.56, 2.6);
  g.add(front);
  return g;
}

function goldTrim(def) {
  const g = new THREE.Group();
  g.name = 'decor:goldTrim';
  const gold = toonMat(GOLD, { emissive: GOLD, emissiveIntensity: 0.35 });
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 4.9), gold);
    stripe.position.set(side * 1.005, 1.41, 0);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 4.7), gold);
    skirt.position.set(side * 1.0, 0.6, 0);
    g.add(stripe, skirt);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.08), gold);
  roof.position.set(0, 2.33, 2.38);
  g.add(roof);
  g.userData.gold = gold;
  return g;
}
