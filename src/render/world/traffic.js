// Ambient traffic: plain white-and-yellow matatus, cars, boda-bodas, lorries and city
// buses. A handful circulate clockwise round the ring road (left-hand lanes); a few more
// are parked in the terminus bays.

import * as THREE from 'three';
import { toonMat, basicMat, glassMat } from '../materials.js';
import { PALETTE } from '../../core/palette.js';
import { CITY } from '../../data/city.js';
import { bakeStatic } from '../utils.js';

function wheel(r = 0.34) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 12), toonMat('#150D24'));
  w.rotation.z = Math.PI / 2;
  return w;
}
function bx(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export function buildPlainMatatu() {
  const g = new THREE.Group();
  g.name = 'traffic:plain-matatu';
  const white = toonMat('#EDEAF4');
  const yellow = toonMat('#FFD36E');
  g.add(bx(1.95, 0.9, 4.9, white, 0, 1.0, 0));
  g.add(bx(1.9, 0.5, 4.8, glassMat(0.95), 0, 1.66, 0));
  g.add(bx(1.86, 0.4, 4.75, white, 0, 2.1, 0));
  g.add(bx(1.98, 0.2, 4.6, yellow, 0, 1.05, 0));
  g.add(bx(2.0, 0.22, 0.2, toonMat(PALETTE.ink), 0, 0.6, 2.55));
  const wheels = [];
  for (const [x, z] of [[1, 1.6], [-1, 1.6], [1, -1.6], [-1, -1.6]]) {
    const w = wheel(0.35); w.position.set(x * 0.9, 0.35, z); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

export function buildCar(color = '#CC46A0') {
  const g = new THREE.Group();
  g.name = 'traffic:car';
  g.add(bx(1.8, 0.7, 4.1, toonMat(color), 0, 0.66, 0));
  g.add(bx(1.62, 0.56, 2.1, toonMat(color), 0, 1.24, -0.2));
  g.add(bx(1.66, 0.42, 2.0, glassMat(0.9), 0, 1.28, -0.2));
  const wheels = [];
  for (const [x, z] of [[1, 1.3], [-1, 1.3], [1, -1.3], [-1, -1.3]]) {
    const w = wheel(0.3); w.position.set(x * 0.86, 0.3, z); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels;
  for (const x of [-0.6, 0.6]) g.add(bx(0.32, 0.12, 0.05, basicMat('#FFF1DC'), x, 0.72, 2.06));
  return g;
}

export function buildBodaBoda() {
  const g = new THREE.Group();
  g.name = 'traffic:boda';
  const frame = toonMat('#14092B');
  const wheels = [];
  for (const z of [0.7, -0.7]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12), frame);
    w.rotation.z = Math.PI / 2; w.position.set(0, 0.3, z); g.add(w); wheels.push(w);
  }
  g.add(bx(0.24, 0.3, 1.3, toonMat('#FF4FA0'), 0, 0.62, 0));
  g.add(bx(0.5, 0.1, 0.5, toonMat('#14092B'), 0, 0.86, -0.3));
  // rider
  g.add(bx(0.4, 0.5, 0.26, toonMat('#19C3C0'), 0, 1.2, -0.2));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), toonMat('#FFD36E'));
  head.position.set(0, 1.62, -0.2); g.add(head);
  g.userData.wheels = wheels;
  return g;
}

export function buildLorry() {
  const g = new THREE.Group();
  g.name = 'traffic:lorry';
  g.add(bx(2.2, 2.2, 1.9, toonMat('#4C5FCA'), 0, 1.5, 2.3));
  g.add(bx(2.0, 0.7, 0.12, glassMat(0.9), 0, 1.95, 3.26));
  g.add(bx(2.3, 2.4, 5.2, toonMat('#FFA948'), 0, 1.75, -1.3));
  g.add(bx(2.34, 0.3, 5.2, toonMat('#FFF1DC'), 0, 0.7, -1.3));
  const wheels = [];
  for (const [x, z] of [[1, 2.4], [-1, 2.4], [1, -0.9], [-1, -0.9], [1, -2.4], [-1, -2.4]]) {
    const w = wheel(0.42); w.position.set(x * 0.98, 0.42, z); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

export function buildCityBus() {
  const g = new THREE.Group();
  g.name = 'traffic:city-bus';
  g.add(bx(2.4, 2.0, 9.4, toonMat('#19C3C0'), 0, 1.6, 0));
  g.add(bx(2.42, 0.7, 8.8, glassMat(0.95), 0, 2.1, 0));
  g.add(bx(2.44, 0.2, 9.4, toonMat('#FFF1DC'), 0, 0.85, 0));
  g.add(bx(2.3, 0.2, 9.0, toonMat('#FFF1DC'), 0, 2.65, 0));
  const wheels = [];
  for (const [x, z] of [[1, 3.2], [-1, 3.2], [1, -3.2], [-1, -3.2]]) {
    const w = wheel(0.42); w.position.set(x * 1.05, 0.42, z); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

// Clockwise ring loop on left-hand lanes (north ring eastbound outer lane, east ring
// southbound inner lane, south ring westbound outer lane, west ring northbound inner lane).
export const RING_LOOP = [
  [-73.8, -78.2], [0, -78.2], [73.8, -78.2], [73.8, 0], [73.8, 78.2], [0, 78.2], [-73.8, 78.2], [-73.8, 0],
];

export function buildTraffic() {
  const group = new THREE.Group();
  group.name = 'traffic';
  const curve = new THREE.CatmullRomCurve3(RING_LOOP.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.4);
  const length = curve.getLength();
  const movers = [];

  const specs = [
    { make: () => buildPlainMatatu(), t: 0.02, speed: 7.5 },
    { make: () => buildCityBus(), t: 0.16, speed: 6.2 },
    { make: () => buildCar('#CC46A0'), t: 0.27, speed: 9.0 },
    { make: () => buildCar('#FFA948'), t: 0.33, speed: 8.6 },
    { make: () => buildBodaBoda(), t: 0.47, speed: 10.5 },
    { make: () => buildLorry(), t: 0.58, speed: 5.6 },
    { make: () => buildPlainMatatu(), t: 0.72, speed: 7.9 },
    { make: () => buildCar('#4C5FCA'), t: 0.86, speed: 9.4 },
    { make: () => buildBodaBoda(), t: 0.94, speed: 11.0 },
  ];
  for (const s of specs) {
    const v = s.make();
    v.userData.speed = s.speed;
    bakeStatic(v, { skip: (o) => (o.parent && o.parent.userData && o.parent.userData.wheels && o.parent.userData.wheels.includes(o)) || (o.userData && o.userData.isWheel) });
    group.add(v);
    movers.push({ obj: v, t: s.t, speed: s.speed });
  }

  // parked examples in the Country Bus bays (bays along local x inside the terminus)
  const parked = [
    { obj: buildPlainMatatu(), x: 37, z: 49.2, rotY: Math.PI / 2, y: 0.44 },
    { obj: buildCityBus(), x: 45, z: 55.8, rotY: Math.PI / 2, y: 0.44 },
    { obj: buildLorry(), x: 36, z: 62.6, rotY: Math.PI / 2, y: 0.44 },
    { obj: buildBodaBoda(), x: 14.6, z: -26, rotY: 0.5, y: CITY.slabHeight },
  ];
  for (const p of parked) {
    p.obj.position.set(p.x, p.y, p.z);
    p.obj.rotation.y = p.rotY;
    bakeStatic(p.obj, { skip: (o) => o.parent && o.parent.userData && o.parent.userData.wheels && o.parent.userData.wheels.includes(o) });
    group.add(p.obj);
  }

  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  group.userData.update = (dt) => {
    for (const m of movers) {
      m.t = (m.t + (m.speed * dt) / length) % 1;
      curve.getPointAt(m.t, pos);
      curve.getTangentAt(m.t, tan);
      m.obj.position.set(pos.x, 0, pos.z);
      m.obj.rotation.y = Math.atan2(tan.x, tan.z);
      for (const w of m.obj.userData.wheels || []) w.rotation.x -= (m.speed * dt) / 0.35;
    }
  };
  group.userData.movers = movers;
  group.userData.parked = parked;
  return group;
}
