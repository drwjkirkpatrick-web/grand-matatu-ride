// The inside of a matatu: 14 nice chairs in the matatu's own fabric, chrome handrails,
// hanging tassels, ceiling LED strips, a dashboard with the dere (driver), the makanga
// (conductor) on the aisle, subwoofers and a tiny screen. Built in the bus's local
// coordinates and attached to the bus group only while riding.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toonMat, basicMat, glowMat } from './materials.js';
import { makeSeatPattern } from './patterns.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont } from './textures.js';
import { PALETTE, mix } from '../core/palette.js';
import { bodyFor, seatPlanFor, pillarZs, rowZ, BODIES } from '../data/bodies.js';

// Seat plan of the classic 14-seater van (2 up front, then four benches of three). The
// rider sits in the middle of row 2 — the gap between the two front seats frames the
// windscreen and the road, with the whole cabin visible when looking back. Longer bodies
// (coaster 26 seats, long bus 32 seats) use seatPlanFor(body) from src/data/bodies.js.
export const SEAT_PLAN = seatPlanFor(BODIES.van);

export const RIDER_SEAT = { x: 0.0, y: 1.62, z: 0.88 };

function seatFabric(def) {
  const tex = makeSeatPattern(def, 2);
  return toonMat('#FFFFFF', { map: tex });
}

function addSeat(group, def, fabric, x, z, { back = true } = {}) {
  const seat = new THREE.Group();
  seat.position.set(x, 0, z);
  const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.17, 0.52, 2, 0.06), fabric);
  cushion.position.set(0, 0.98, 0);
  seat.add(cushion);
  if (back) {
    const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.68, 0.15, 2, 0.06), fabric);
    backrest.position.set(0, 1.37, -0.26);
    backrest.rotation.x = -0.13;
    seat.add(backrest);
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.22, 0.11, 2, 0.05), fabric);
    head.position.set(0, 1.77, -0.3);
    seat.add(head);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.05), toonMat(PALETTE.ink));
    shell.position.set(0, 1.34, -0.345);
    shell.rotation.x = -0.13;
    seat.add(shell);
  }
  // legs
  for (const dx of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.05), toonMat(PALETTE.ink));
    leg.position.set(dx, 0.8, 0.1);
    seat.add(leg);
  }
  seat.name = 'seat';
  group.add(seat);
  return seat;
}

function addPerson(group, { x, z, y = 1.02, shirt, skin, facing = 0, cap = null, sitting = false, name = 'person' }) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = facing;
  p.name = name;
  const shirtMat = toonMat(shirt);
  const skinMat = toonMat(skin);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, sitting ? 0.5 : 0.6, 0.24), shirtMat);
  torso.position.y = sitting ? 0.32 : 0.52;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), skinMat);
  head.position.y = torso.position.y + 0.42;
  p.add(torso, head);
  if (cap) {
    const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.09, 10), toonMat(cap));
    capMesh.position.y = head.position.y + 0.1;
    p.add(capMesh);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.16), toonMat(cap));
    brim.position.set(0, head.position.y + 0.07, 0.15);
    p.add(brim);
  }
  if (!sitting) {
    for (const dx of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.16), toonMat('#1B1230'));
      leg.position.set(dx, 0.05, 0);
      p.add(leg);
    }
  }
  // arms
  for (const dx of [-0.23, 0.23]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.11), shirtMat);
    arm.position.set(dx, torso.position.y + 0.05, 0.08);
    arm.rotation.x = sitting ? -0.6 : 0.1;
    p.add(arm);
  }
  group.add(p);
  return p;
}

function screenTexture(def) {
  const c = makeCanvas(256, 144);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B0716'; ctx.fillRect(0, 0, 256, 144);
  ctx.fillStyle = def.colors.accent; ctx.fillRect(0, 0, 256, 30);
  label(ctx, 'MATATU TV', 128, 16, { size: 20, color: '#14092B', stroke: null, align: 'center', baseline: 'middle' });
  const bars = [0.5, 0.8, 0.35, 0.95, 0.6, 0.42, 0.75];
  bars.forEach((h, i) => {
    ctx.fillStyle = [def.colors.glow, def.colors.glow2, def.colors.trim][i % 3];
    ctx.fillRect(22 + i * 31, 126 - h * 84, 20, h * 84);
  });
  ctx.fillStyle = '#FFF1DC';
  ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('GENGETONE · 24/7', 128, 128);
  return canvasTex(c);
}

export function buildInterior(def, opts = {}) {
  const group = new THREE.Group();
  group.name = `interior:${def.id}`;
  // v0.3: the cabin grows with the body style; the rider seat (z 0.88) never moves
  const B = bodyFor(def);
  const hl = B.halfL;
  const L = 2 * hl;
  const IN = L - 0.28;                       // floor / ceiling length (van 4.72)
  const dz = hl - 2.5;
  const plan = seatPlanFor(B);
  const lastRow = rowZ(B, B.rows);
  const railFront = Math.min(2.1, hl - 0.4), railBack = -hl + 0.45;
  const railLen = +(railFront - railBack).toFixed(2), railMid = +((railFront + railBack) / 2).toFixed(2);
  const C = def.colors;
  const fabric = seatFabric(def);
  // Unlit shell colours: the floor, ceiling, sills and rails stay a deep cabin purple
  // no matter how blue the midday hemisphere light is outside.
  const dark = basicMat('#2E2547');
  const darker = basicMat('#1E1736');
  const chrome = toonMat('#D8D6E8');

  // floor + ceiling
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, IN), dark);
  floor.position.set(0, 0.63, 0);
  group.add(floor);
  const aisleFront = 1.22, aisleBack = lastRow - 0.32;
  const aisleMat = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.02, aisleFront - aisleBack), toonMat(C.accent));
  aisleMat.position.set(0, 0.66, (aisleFront + aisleBack) / 2);
  group.add(aisleMat);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, IN), darker);
  ceiling.position.set(0, 1.93, 0);
  group.add(ceiling);

  // side sills and window pillars
  for (const side of [-1, 1]) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, L - 0.3), dark);
    sill.position.set(side * 0.9, 1.0, 0);
    group.add(sill);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, L - 0.5), toonMat(C.accent));
    stripe.position.set(side * 0.865, 1.12, 0);
    group.add(stripe);
    for (const z of pillarZs(B)) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.09), dark);
      p.position.set(side * 0.9, 1.64, z);
      group.add(p);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, L - 0.3), darker);
    topRail.position.set(side * 0.9, 1.915, 0);
    group.add(topRail);
  }

  // windscreen + rear glass (very light tint so the city shows through)
  const tint = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9FD8FF'), transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.56), tint);
  wind.position.set(0, 1.67, hl - 0.04);
  wind.rotation.x = -0.3;
  group.add(wind);
  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.44), tint);
  rearGlass.position.set(0, 1.67, -hl + 0.06);
  rearGlass.rotation.y = Math.PI;
  group.add(rearGlass);
  // A-pillars + door frame
  for (const side of [-1, 1]) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.12), dark);
    ap.position.set(side * 0.86, 1.66, hl - 0.16);
    group.add(ap);
  }
  // header above the windscreen + sun visors (hides the exterior destination board from inside)
  const header = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 0.08), darker);
  header.position.set(0, 1.87, hl - 0.12);
  group.add(header);
  for (const sx of [-0.44, 0.44]) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.2), toonMat(C.accent));
    visor.position.set(sx, 1.76, hl - 0.2);
    visor.rotation.x = 0.22;
    group.add(visor);
  }
  const headerLamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.045), basicMat(C.glow, { unique: true }));
  headerLamp.position.set(0, 1.8, hl - 0.17);
  group.add(headerLamp);
  // door frame on the kerb side
  const doorTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.2), dark);
  doorTop.position.set(0.9, 1.93, 0.62);
  group.add(doorTop);
  for (const z of [0.03, 1.21]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.08), dark);
    jamb.position.set(0.9, 1.63, z);
    group.add(jamb);
  }

  // seats
  let seatCount = 0;
  for (const s of plan) {
    addSeat(group, def, fabric, s.x, s.z);
    seatCount++;
  }
  group.userData.seatCount = seatCount;

  // dashboard + steering wheel + instrument glow
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.2, 0.28), darker);
  dash.position.set(0, 1.12, hl - 0.28);
  group.add(dash);
  const dashTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.05, 0.26), toonMat(C.accent));
  dashTop.position.set(0, 1.235, hl - 0.3);
  group.add(dashTop);
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.11), basicMat(C.glow));
  cluster.position.set(-0.55, 1.21, hl - 0.425);
  cluster.rotation.y = Math.PI;
  group.add(cluster);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 18), chrome);
  wheel.position.set(-0.55, 1.34, hl - 0.46);
  wheel.rotation.x = -0.5;
  group.add(wheel);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8), toonMat(PALETTE.ink));
  wheelHub.position.copy(wheel.position); wheelHub.rotation.x = -0.5;
  group.add(wheelHub);
  // rear-view mirror with a tassel
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.04), darker);
  mirror.position.set(0, 1.84, hl - 0.2);
  group.add(mirror);
  const mirrorTassel = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), toonMat(C.accent));
  mirrorTassel.position.set(0, 1.74, hl - 0.2);
  group.add(mirrorTassel);

  // driver (dere) + makanga + a couple of passengers
  const dere = addPerson(group, { x: -0.55, z: 1.56, y: 0.95, shirt: C.accent, skin: '#5B3A29', cap: C.accent, sitting: true, name: 'dere' });
  const dereArms = dere.children.filter((c) => c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y > 0.3);
  dere.userData.arms = dereArms;
  addPerson(group, { x: 0.55, z: 1.56, y: 0.95, shirt: PALETTE.cream, skin: '#4A2C1D', sitting: true, name: 'passenger' });
  // makanga stands by the rear edge of the sliding door, facing back down the bus
  const makanga = addPerson(group, { x: 0.68, z: 0.02, y: 0.66, shirt: C.glow2, skin: '#6B4423', cap: C.accent, facing: Math.PI, name: 'makanga' });
  makanga.scale.setScalar(0.86);
  // passengers (never on the rider seat) — fixed on rows 1-4, then every other row back
  addPerson(group, { x: -0.58, z: rowZ(B, 1), y: 0.95, shirt: C.glow, skin: '#7A4B2A', sitting: true, name: 'passenger' });
  addPerson(group, { x: 0.58, z: rowZ(B, 2), y: 0.95, shirt: PALETTE.hotPink, skin: '#3C2417', sitting: true, name: 'passenger' });
  addPerson(group, { x: -0.58, z: rowZ(B, 3), y: 0.95, shirt: PALETTE.sunsetYellow, skin: '#5B3A29', sitting: true, name: 'passenger' });
  addPerson(group, { x: 0.58, z: rowZ(B, 3), y: 0.95, shirt: C.accent, skin: '#6B4423', sitting: true, name: 'passenger' });
  for (let r = 4; r <= B.rows; r++) {
    if (r === 4) { addPerson(group, { x: 0.0, z: rowZ(B, 4), y: 0.95, shirt: C.accent, skin: '#5B3A29', sitting: true, name: 'passenger' }); continue; }
    if (r % 2 === 0) {
      const shirts = [C.glow2, PALETTE.coastTeal, PALETTE.flamingo, C.trim];
      addPerson(group, { x: r % 4 === 0 ? -0.58 : 0.58, z: rowZ(B, r), y: 0.95, shirt: shirts[r % shirts.length], skin: r % 2 ? '#6B4423' : '#4A2C1D', sitting: true, name: 'passenger' });
    }
  }

  // overhead handrails + vertical poles + hanging tassels
  for (const x of [-0.5, 0.5]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railLen, 8), chrome);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(x, 1.84, railMid);
    group.add(rail);
  }
  const poleSpots = [[0.76, 0.02], [0.76, 1.22], [-0.76, 0.0], [-0.76, -1.3]];
  for (let r = 4; r <= B.rows; r += 3) poleSpots.push([r % 2 ? 0.76 : -0.76, rowZ(B, r) - 0.22]);
  for (const [x, z] of poleSpots) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.28, 8), chrome);
    pole.position.set(x, 1.3, z);
    group.add(pole);
  }
  const tasselMat = [toonMat(C.glow), toonMat(C.accent), toonMat(C.trim)];
  let ti = 0;
  for (let z0 = -hl + 0.5; z0 <= 1.84; z0 += 0.48) {
    for (const x of [-0.5, 0.5]) {
      const z = +z0.toFixed(2);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), tasselMat[ti % 3]);
      ti++;
      ball.position.set(x, 1.77, z);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 4), darker);
      str.position.set(x, 1.815, z);
      group.add(ball, str);
    }
  }

  // ceiling LED strips
  const ledMats = [];
  const ledColors = [C.glow, C.glow2, C.glow];
  [-0.74, 0, 0.74].forEach((x, i) => {
    const mat = basicMat(ledColors[i], { unique: true });
    mat.userData.base = new THREE.Color(ledColors[i]);
    ledMats.push(mat);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 0.1 : 0.05, 0.02, railLen), mat);
    strip.position.set(x, 1.9, railMid);
    group.add(strip);
  });

  // rear screen + subwoofers
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.29), basicMat('#FFFFFF', { map: screenTexture(def) }));
  screen.position.set(0, 1.82, 1.92);
  screen.rotation.y = Math.PI;
  group.add(screen);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.33, 0.04), darker);
  screenFrame.position.set(0, 1.82, 1.95);
  group.add(screenFrame);
  for (const x of [-0.42, 0.42]) {
    const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 14), darker);
    sub.rotation.x = Math.PI / 2;
    sub.position.set(x, 0.98, -hl + 0.3);
    group.add(sub);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 6, 16), basicMat(C.glow));
    ring.position.set(x, 0.98, -hl + 0.39);
    group.add(ring);
  }

  // interior glow light
  const light = new THREE.PointLight(new THREE.Color(mix(C.glow, '#FFF1DC', 0.82)), 0.7, Math.max(7, +(hl * 2.1).toFixed(2)), 1.4);
  light.position.set(0, 1.46, railMid);
  group.add(light);
  group.userData.light = light;

  group.userData.def = def;
  group.userData.bodyStyle = B.id;
  group.userData.seatCount = seatCount;
  group.userData.cameraSeat = new THREE.Vector3(RIDER_SEAT.x, RIDER_SEAT.y, RIDER_SEAT.z);
  group.userData.cameraLook = new THREE.Vector3(RIDER_SEAT.x, RIDER_SEAT.y - 0.05, RIDER_SEAT.z + 2.4);
  group.userData.ledMats = ledMats;
  group.userData.makanga = makanga;
  group.userData.dere = dere;
  group.userData.seatFabric = fabric;
  group.userData.update = (t) => {
    ledMats.forEach((m, i) => {
      const p = 0.8 + 0.32 * Math.sin(t * 3.2 + i * 1.5);
      m.color.copy(m.userData.base).multiplyScalar(p);
    });
    light.intensity = 0.58 + 0.12 * Math.sin(t * 3.2);
    if (makanga) { makanga.position.y = 0.66 + Math.sin(t * 5.2) * 0.012; makanga.rotation.z = Math.sin(t * 1.6) * 0.03; }
  };
  return group;
}

// Lightweight summary for debug + tests in the browser.
export function interiorSummary(group) {
  let seats = 0;
  group.traverse((o) => { if (o.name === 'seat') seats++; });
  return {
    seats,
    bodyStyle: group.userData.bodyStyle || 'van',
    hasCameraSeat: !!group.userData.cameraSeat,
    cameraSeat: group.userData.cameraSeat ? group.userData.cameraSeat.toArray().map((v) => +v.toFixed(2)) : null,
    leds: (group.userData.ledMats || []).length,
    def: group.userData.def?.id,
  };
}
