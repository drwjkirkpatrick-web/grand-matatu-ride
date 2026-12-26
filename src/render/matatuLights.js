// v0.3 night light kits. Every matatu gets a set of decorations that switch on with the
// Evening Twilight / Night palette: a neon underglow, LED ropes along both skirts, the
// roof edge and the nose, glowing wheel-rim rings, and a lit rear plate carrying the
// bus's slogan. Epic and above add chasing party bulbs along the roofline; Legendary and
// Mythic add a spinning star topper. Built once with each bus (hidden by day), merged
// per material so a lit bus costs only a handful of draw calls.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { basicMat, glowMat } from './materials.js';
import { makeCanvas, canvasTex, roundRect, fitFont } from './textures.js';

export const NIGHT_KIT_KINDS = Object.freeze(['underglow', 'ropes', 'rims', 'slogan', 'party', 'star']);

// Pure plan: which night-light kinds a matatu gets, by rarity.
export function nightKitKindsFor(def) {
  const kinds = ['underglow', 'ropes', 'rims', 'slogan'];
  if (['epic', 'legendary', 'mythic'].includes(def.rarity)) kinds.push('party');
  if (['legendary', 'mythic'].includes(def.rarity)) kinds.push('star');
  return kinds;
}

function sloganTexture(def) {
  const c = makeCanvas(512, 112);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14092B';
  roundRect(ctx, 0, 0, 512, 112, 16); ctx.fill();
  ctx.strokeStyle = def.colors.glow; ctx.lineWidth = 6;
  roundRect(ctx, 4, 4, 504, 104, 14); ctx.stroke();
  ctx.fillStyle = def.colors.glow2;
  ctx.fillRect(16, 14, 480, 4);
  ctx.fillStyle = def.colors.glow;
  fitFont(ctx, def.slogan.toUpperCase(), 440, 52);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.slogan.toUpperCase(), 256, 62);
  ctx.fillStyle = '#FFF1DC';
  ctx.font = '700 15px Arial, Helvetica, sans-serif';
  ctx.fillText(`${def.name.toUpperCase()} · ${def.routeNo} ${def.destination.toUpperCase()}`, 256, 96);
  return canvasTex(c);
}

function mergedBoxes(list, mat, name) {
  const geos = list.map(({ w, h, d, x, y, z, rx = 0, ry = 0, rz = 0 }) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(x, y, z);
    return g.toNonIndexed();
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  const mesh = new THREE.Mesh(merged, mat);
  mesh.name = name;
  return mesh;
}

export function attachNightLights(group, def, body) {
  const C = def.colors;
  const hl = body.halfL;
  const L = 2 * hl;
  const nl = new THREE.Group();
  nl.name = 'nightLights';
  nl.visible = false;
  const kinds = [];
  const add = (mesh, kind) => { nl.add(mesh); if (!kinds.includes(kind)) kinds.push(kind); return mesh; };

  // 1 — neon underglow plane under the sills
  const under = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.9, 1.9), glowMat(C.glow, 0.5));
  under.rotation.x = -Math.PI / 2;
  under.position.y = 0.05;
  under.name = 'nl:underglow';
  add(under, 'underglow');

  // 2 — LED ropes: both skirts, both roof edges, nose bar, roof front bar (one merged mesh)
  const matA = basicMat(C.glow, { unique: true });
  matA.userData.base = new THREE.Color(C.glow);
  const ropeBoxes = [];
  for (const s of [-1, 1]) {
    ropeBoxes.push({ w: 0.04, h: 0.045, d: L - 0.5, x: s * 0.995, y: 0.67, z: 0 });
    ropeBoxes.push({ w: 0.04, h: 0.045, d: L - 0.4, x: s * 0.93, y: 2.375, z: 0 });
  }
  ropeBoxes.push({ w: 1.3, h: 0.045, d: 0.04, x: 0, y: 0.5, z: hl + 0.27 });
  ropeBoxes.push({ w: 1.45, h: 0.045, d: 0.04, x: 0, y: 2.36, z: hl - 0.12 });
  add(mergedBoxes(ropeBoxes, matA, 'nl:ropes'), 'ropes');

  // 3 — glowing rim rings around the four wheels (merged)
  const matB = basicMat(C.glow2, { unique: true });
  matB.userData.base = new THREE.Color(C.glow2);
  const rimGeos = [];
  for (const sx of [-1, 1]) for (const sz of [-body.wheelZ, body.wheelZ]) {
    const g = new THREE.TorusGeometry(0.215, 0.034, 6, 14);
    g.rotateY(Math.PI / 2);
    g.translate(sx * 1.035, 0.36, sz);
    rimGeos.push(g.toNonIndexed());
  }
  const rims = new THREE.Mesh(mergeGeometries(rimGeos, false), matB);
  rims.name = 'nl:rims';
  rimGeos.forEach((g) => g.dispose());
  add(rims, 'rims');

  // 4 — lit rear plate with the slogan
  const slogan = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.38), new THREE.MeshBasicMaterial({ map: sloganTexture(def), toneMapped: false }));
  slogan.position.set(0, 1.97, -hl - 0.075);
  slogan.rotation.y = Math.PI;
  slogan.name = 'nl:slogan';
  add(slogan, 'slogan');

  // 5 — party bulbs (epic and above): 8 bulbs on the roof edges, odd/even merged, chase
  let party = null;
  if (['epic', 'legendary', 'mythic'].includes(def.rarity)) {
    party = [basicMat(C.glow, { unique: true }), basicMat(C.glow2, { unique: true })];
    const geos = [[], []];
    const N = 8;
    for (let i = 0; i < N; i++) {
      const g = new THREE.SphereGeometry(0.062, 6, 4);
      const t = (i + 0.5) / N;
      g.translate((i % 2 ? 1 : -1) * 0.95, 2.43, -L / 2 + 0.5 + t * (L - 1.0));
      geos[i % 2].push(g.toNonIndexed());
    }
    party.forEach((m, k) => {
      const mesh = new THREE.Mesh(mergeGeometries(geos[k], false), m);
      mesh.name = 'nl:party';
      geos[k].forEach((g) => g.dispose());
      add(mesh, 'party');
    });
  }

  // 6 — star topper (legendary and mythic): a gold star on a short mast over the roof
  let star = null;
  if (['legendary', 'mythic'].includes(def.rarity)) {
    const starMat = basicMat('#FFD36E', { unique: true });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 5), matB);
    mast.position.set(0, 2.46, hl * 0.22);
    nl.add(mast);
    star = new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), starMat);
    star.scale.set(1, 1.3, 0.55);
    star.position.set(0, 2.86, hl * 0.22);
    star.name = 'nl:star';
    add(star, 'star');
  }

  group.add(nl);
  group.userData.nightLights = { group: nl, kinds, count: nl.children.length, mats: [matA, matB], party, star, on: false };
  group.userData.nightLightsOn = false;
  return group.userData.nightLights;
}

export function setNightLights(group, on) {
  const nl = group.userData.nightLights;
  if (!nl) return;
  nl.group.visible = !!on;
  nl.on = !!on;
  group.userData.nightLightsOn = !!on;
}

export function updateNightLights(group, t) {
  const nl = group.userData.nightLights;
  if (!nl || !nl.on) return;
  const [matA, matB] = nl.mats;
  matA.color.copy(matA.userData.base).multiplyScalar(0.86 + 0.24 * Math.sin(t * 3.1));
  matB.color.copy(matB.userData.base).multiplyScalar(0.86 + 0.24 * Math.sin(t * 3.1 + 1.6));
  if (nl.party) {
    const step = Math.floor(t * 5) % 2;
    nl.party[0].color.setHSL((t * 0.35) % 1, 0.95, 0.6);
    nl.party[1].color.setHSL((t * 0.35 + 0.5) % 1, 0.95, 0.6);
    nl.party[0].visible = step === 0 || true;
  }
  if (nl.star) {
    nl.star.rotation.y = t * 1.7;
    nl.star.rotation.z = Math.sin(t * 2.2) * 0.25;
  }
}

export function nightLightsSummary(group) {
  const nl = group.userData.nightLights;
  if (!nl) return { kinds: [], count: 0, on: false };
  return { kinds: [...nl.kinds], count: nl.count, on: !!nl.on, bulbs: nl.party ? 8 : 0, star: !!nl.star };
}
