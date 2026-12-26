// The rider on foot, built from a look (src/data/look.js): skin tone, hair style and
// colour, top style (tee / jacket / hoodie) and colour, trousers, shoes, hat and bag.
// buildRider(look) returns a Group with setLook(look) (swaps the parts in place, disposes
// the old geometries) and setWalk(moving, dt, speed) for the walk cycle.

import * as THREE from 'three';
import { toonMat, basicMat } from './materials.js';
import { DEFAULT_LOOK, sanitizeLook } from '../data/look.js';

const CREAM = toonMat('#FFF1DC');
const GOLD = '#FFD36E';

function piece(name, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.name = name;
  mesh.castShadow = true;
  return mesh;
}

export function buildRider(look = DEFAULT_LOOK) {
  const g = new THREE.Group();
  g.name = 'rider';
  const rig = { legs: [], arms: [] };
  let current = sanitizeLook(look);
  let walkPhase = 0;

  function disposeParts() {
    for (const child of [...g.children]) {
      g.remove(child);
      child.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
    }
    rig.legs.length = 0;
    rig.arms.length = 0;
  }

  function setLook(next) {
    const L = sanitizeLook(next);
    current = L;
    disposeParts();

    const skin = toonMat(L.skin);
    const topMat = toonMat(L.top);
    const pantsMat = toonMat(L.pants);
    const shoeMat = toonMat(L.shoes);
    const hairMat = toonMat(L.hairColor);
    const hatMat = toonMat(L.hatColor);
    const bagMat = toonMat(L.bagColor);

    // --- torso & top -------------------------------------------------------------
    g.add(piece('torso', new THREE.BoxGeometry(0.42, 0.6, 0.26), topMat, 0, 1.08, 0));
    if (L.topStyle === 'jacket') {
      g.add(piece('top:jacket-collar', new THREE.BoxGeometry(0.34, 0.07, 0.3), CREAM, 0, 1.4, 0));
      g.add(piece('top:jacket-zip', new THREE.BoxGeometry(0.05, 0.55, 0.02), basicMat(GOLD), 0, 1.08, 0.136));
      g.add(piece('top:jacket-hem', new THREE.BoxGeometry(0.45, 0.07, 0.29), CREAM, 0, 0.8, 0));
    } else if (L.topStyle === 'hoodie') {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), topMat);
      hood.scale.set(1.05, 0.72, 0.8);
      hood.position.set(0, 1.43, -0.13);
      hood.name = 'top:hoodie-hood';
      g.add(hood);
      g.add(piece('top:hoodie-pocket', new THREE.BoxGeometry(0.27, 0.14, 0.02), topMat, 0, 0.94, 0.14));
      g.add(piece('top:hoodie-string-0', new THREE.CylinderGeometry(0.012, 0.012, 0.17, 5), CREAM, -0.07, 1.3, 0.14));
      g.add(piece('top:hoodie-string-1', new THREE.CylinderGeometry(0.012, 0.012, 0.17, 5), CREAM, 0.07, 1.3, 0.14));
    } else {
      g.add(piece('top:tee-print', new THREE.BoxGeometry(0.24, 0.15, 0.02), basicMat(GOLD), 0, 1.14, 0.136));
    }

    // --- head, hair, hat ------------------------------------------------------------
    g.add(piece('head', new THREE.SphereGeometry(0.16, 10, 8), skin, 0, 1.56, 0));
    for (const dx of [-0.16, 0.16]) g.add(piece(`ear-${dx < 0 ? 0 : 1}`, new THREE.SphereGeometry(0.035, 6, 4), skin, dx, 1.56, 0.0));

    if (L.hairStyle === 'short') {
      g.add(piece('hair:short', new THREE.SphereGeometry(0.168, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, 0, 1.575, -0.005));
    } else if (L.hairStyle === 'afro') {
      const afro = piece('hair:afro', new THREE.SphereGeometry(0.225, 10, 8), hairMat, 0, 1.67, -0.02);
      afro.scale.set(1, 0.92, 1);
      g.add(afro);
    } else if (L.hairStyle === 'fade') {
      g.add(piece('hair:fade', new THREE.CylinderGeometry(0.164, 0.168, 0.075, 10), hairMat, 0, 1.635, 0));
    } else if (L.hairStyle === 'locs') {
      g.add(piece('hair:locs-cap', new THREE.SphereGeometry(0.17, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat, 0, 1.575, -0.005));
      for (let i = 0; i < 6; i++) {
        const a = -0.95 + i * 0.38;
        g.add(piece(`hair:locs-${i}`, new THREE.CylinderGeometry(0.022, 0.017, 0.3, 4, 1, true), hairMat, Math.sin(a) * 0.16, 1.43, -Math.cos(a) * 0.15 - 0.02));
      }
    } // bald: no hair geometry

    if (L.hat === 'cap') {
      g.add(piece('hat:cap-crown', new THREE.CylinderGeometry(0.172, 0.178, 0.095, 10), hatMat, 0, 1.675, -0.005));
      g.add(piece('hat:cap-brim', new THREE.BoxGeometry(0.24, 0.028, 0.17), hatMat, 0, 1.64, 0.175));
    } else if (L.hat === 'beanie') {
      g.add(piece('hat:beanie', new THREE.CylinderGeometry(0.168, 0.176, 0.17, 10), hatMat, 0, 1.7, -0.005));
      g.add(piece('hat:beanie-fold', new THREE.CylinderGeometry(0.184, 0.184, 0.055, 10), hatMat, 0, 1.63, -0.005));
      g.add(piece('hat:beanie-pom', new THREE.SphereGeometry(0.05, 6, 4), CREAM, 0, 1.81, -0.005));
    } else if (L.hat === 'bucket') {
      g.add(piece('hat:bucket-crown', new THREE.CylinderGeometry(0.155, 0.195, 0.13, 10), hatMat, 0, 1.7, -0.005));
      g.add(piece('hat:bucket-brim', new THREE.CylinderGeometry(0.27, 0.27, 0.022, 12), hatMat, 0, 1.635, -0.005));
    } else if (L.hat === 'headwrap') {
      const wrap = piece('hat:headwrap', new THREE.TorusGeometry(0.155, 0.05, 6, 12), hatMat, 0, 1.66, -0.005);
      wrap.rotation.x = Math.PI / 2;
      g.add(wrap);
      g.add(piece('hat:headwrap-knot', new THREE.SphereGeometry(0.06, 6, 5), hatMat, 0.12, 1.7, -0.12));
    }

    // --- arms + hands -----------------------------------------------------------------
    for (const [i, dx] of [-0.27, 0.27].entries()) {
      const geo = new THREE.BoxGeometry(0.1, 0.54, 0.12);
      geo.translate(0, -0.27, 0);
      const arm = new THREE.Mesh(geo, topMat);
      arm.position.set(dx, 1.34, 0);
      arm.castShadow = true;
      arm.name = `arm-${i}`;
      g.add(arm);
      rig.arms.push(arm);
      g.add(piece(`hand-${i}`, new THREE.SphereGeometry(0.052, 6, 4), skin, dx, 0.79, 0.01));
    }

    // --- legs + shoes -------------------------------------------------------------------
    for (const [i, dx] of [-0.11, 0.11].entries()) {
      const geo = new THREE.BoxGeometry(0.15, 0.74, 0.17);
      geo.translate(0, -0.37, 0);
      const leg = new THREE.Mesh(geo, pantsMat);
      leg.position.set(dx, 0.78, 0);
      leg.castShadow = true;
      leg.name = `leg-${i}`;
      g.add(leg);
      rig.legs.push(leg);
      g.add(piece(`shoe-${i}`, new THREE.BoxGeometry(0.17, 0.095, 0.27), shoeMat, dx, 0.048, 0.045));
      g.add(piece(`shoe:sole-${i}`, new THREE.BoxGeometry(0.175, 0.026, 0.28), CREAM, dx, 0.013, 0.045));
    }

    // --- bag ----------------------------------------------------------------------------
    if (L.bag === 'small') {
      g.add(piece('bag:small', new THREE.BoxGeometry(0.3, 0.36, 0.15), bagMat, 0, 1.14, -0.21));
      g.add(piece('bag:small-pocket', new THREE.BoxGeometry(0.2, 0.14, 0.04), CREAM, 0, 1.07, -0.295));
      for (const dx of [-0.11, 0.11]) g.add(piece(`bag:small-strap-${dx < 0 ? 0 : 1}`, new THREE.BoxGeometry(0.045, 0.5, 0.03), bagMat, dx, 1.24, 0.13));
    } else if (L.bag === 'big') {
      g.add(piece('bag:big', new THREE.BoxGeometry(0.38, 0.54, 0.2), bagMat, 0, 1.1, -0.24));
      const roll = piece('bag:big-roll', new THREE.CylinderGeometry(0.07, 0.07, 0.42, 7), CREAM, 0, 1.4, -0.24);
      roll.rotation.z = Math.PI / 2;
      g.add(roll);
      g.add(piece('bag:big-pocket', new THREE.BoxGeometry(0.26, 0.16, 0.04), CREAM, 0, 1.02, -0.35));
      for (const dx of [-0.13, 0.13]) g.add(piece(`bag:big-strap-${dx < 0 ? 0 : 1}`, new THREE.BoxGeometry(0.05, 0.56, 0.03), bagMat, dx, 1.22, 0.13));
    } else if (L.bag === 'sling') {
      const strap = piece('bag:sling-strap', new THREE.BoxGeometry(0.05, 0.78, 0.02), bagMat, 0, 1.1, 0.14);
      strap.rotation.z = 0.62;
      g.add(strap);
      const backStrap = piece('bag:sling-strap-back', new THREE.BoxGeometry(0.05, 0.78, 0.02), bagMat, 0, 1.1, -0.14);
      backStrap.rotation.z = -0.62;
      g.add(backStrap);
      g.add(piece('bag:sling-pouch', new THREE.BoxGeometry(0.24, 0.17, 0.1), bagMat, 0.2, 0.93, -0.12));
    }
  }

  function setWalk(moving, dt, speed = 4) {
    if (moving) walkPhase += dt * (speed / 4) * 9;
    const swing = moving ? Math.sin(walkPhase) * 0.6 : 0;
    if (rig.legs[0]) rig.legs[0].rotation.x = swing;
    if (rig.legs[1]) rig.legs[1].rotation.x = -swing;
    if (rig.arms[0]) rig.arms[0].rotation.x = -swing * 0.75;
    if (rig.arms[1]) rig.arms[1].rotation.x = swing * 0.75;
    g.position.y = moving ? Math.abs(Math.sin(walkPhase)) * 0.045 : 0;
  }

  setLook(current);
  setWalk(false, 0);

  g.userData = {
    setLook,
    setWalk,
    getLook: () => ({ ...current }),
    parts: () => g.children.map((c) => c.name).filter(Boolean),
    hasPart: (name) => g.children.some((c) => c.name === name),
  };
  return g;
}

// Debug/QA helper: build a rider for a look, count meshes/triangles and list its parts.
export function riderReport(look = DEFAULT_LOOK) {
  const rider = buildRider(look);
  rider.updateMatrixWorld(true);
  let meshes = 0, triangles = 0;
  rider.traverse((o) => {
    if (o.isMesh) {
      meshes++;
      const geo = o.geometry;
      triangles += geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
    }
  });
  const parts = rider.userData.parts();
  const report = { meshes, triangles: Math.round(triangles), parts, look: rider.userData.getLook() };
  rider.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
  return report;
}
