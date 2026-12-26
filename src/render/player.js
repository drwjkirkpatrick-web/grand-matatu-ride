// The rider on foot: a low-poly figure with a hot-pink jacket, cream backpack and cap,
// plus a simple walk cycle. Position/collision maths lives in src/game/player.js.

import * as THREE from 'three';
import { toonMat } from './materials.js';
import { PALETTE } from '../core/palette.js';

export function buildRider() {
  const g = new THREE.Group();
  g.name = 'rider';

  const jacket = toonMat(PALETTE.hotPink);
  const pants = toonMat('#2A2144');
  const skin = toonMat('#5B3A29');
  const cream = toonMat(PALETTE.cream);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.26), jacket);
  torso.position.y = 1.08;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), skin);
  head.position.y = 1.56;
  head.castShadow = true;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.175, 0.1, 10), cream);
  cap.position.y = 1.66;
  g.add(cap);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.18), cream);
  brim.position.set(0, 1.63, 0.16);
  g.add(brim);

  // backpack
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.18), toonMat(PALETTE.coastTeal));
  bag.position.set(0, 1.12, -0.22);
  g.add(bag);

  const legs = [];
  for (const dx of [-0.11, 0.11]) {
    const geo = new THREE.BoxGeometry(0.15, 0.78, 0.17);
    geo.translate(0, -0.39, 0);
    const leg = new THREE.Mesh(geo, pants);
    leg.position.set(dx, 0.79, 0);
    leg.castShadow = true;
    g.add(leg);
    legs.push(leg);
  }
  const arms = [];
  for (const dx of [-0.27, 0.27]) {
    const geo = new THREE.BoxGeometry(0.1, 0.54, 0.12);
    geo.translate(0, -0.27, 0);
    const arm = new THREE.Mesh(geo, jacket);
    arm.position.set(dx, 1.34, 0);
    g.add(arm);
    arms.push(arm);
  }

  g.userData = { legs, arms, walkPhase: 0 };

  // Animate: `moving` toggles the swing, `phase` advances with distance walked.
  g.userData.setWalk = (moving, dt, speed = 4) => {
    const ud = g.userData;
    if (moving) ud.walkPhase += dt * (speed / 4) * 9;
    const swing = moving ? Math.sin(ud.walkPhase) * 0.6 : 0;
    ud.legs[0].rotation.x = swing;
    ud.legs[1].rotation.x = -swing;
    ud.arms[0].rotation.x = -swing * 0.75;
    ud.arms[1].rotation.x = swing * 0.75;
    g.position.y = moving ? Math.abs(Math.sin(ud.walkPhase)) * 0.045 : 0;
  };

  return g;
}
