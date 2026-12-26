// The star of the show: a procedural 14-seater matatu.
// Forward is +Z, the sliding side door sits on the kerb side (+X, Kenya drives on the
// left). buildMatatu(def) returns a Group whose userData carries named parts, the LED
// materials to pulse, wheel groups to spin and the door slider.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, basicMat, glassMat, glowMat } from './materials.js';
import { makeSideTexture, makeRearTexture, makeDestinationTexture } from './patterns.js';
import { plateTexture } from './textures.js';
import { buildDecor } from './matatuDecor.js';
import { attachFx, updateFx } from './matatuFx.js';
import { PALETTE } from '../core/palette.js';
import { hashString } from '../core/rng.js';
import { bodyFor, pillarZs } from '../data/bodies.js';
import { attachNightLights, setNightLights, updateNightLights, nightLightsSummary } from './matatuLights.js';

export const MATATU = Object.freeze({
  length: 5.2, width: 2.0, height: 2.34, wheelRadius: 0.36,
  doorZ: 0.62, doorW: 1.16, doorOpenSlide: 1.05,
});

const GOLD = '#FFD36E';

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export function buildMatatu(def, { fx = true, shadows = true } = {}) {
  const group = new THREE.Group();
  group.name = `matatu:${def.id}`;
  // v0.3: every z comes from the body style (van 5.0 m / coaster 8.4 m / long bus 10.8 m)
  const B = bodyFor(def);
  const hl = B.halfL;   // half length of the body shell
  const L = 2 * hl;     // shell length
  const dz = hl - 2.5;  // nose shift relative to the van layout
  const C = def.colors;
  const parts = { leds: [], trimMats: [], wheels: [], doorStyle: def.doorStyle };
  const gold = def.decor.includes('goldTrim');

  const bodyMat = toonMat(C.body);
  const accentMat = toonMat(C.accent);
  const trimMat = toonMat(C.trim);
  const inkMat = toonMat(PALETTE.ink);
  parts.trimMats.push(trimMat);

  // --- chassis + lower body -------------------------------------------------
  group.add(box(1.84, 0.24, L - 0.3, inkMat, 0, 0.47, 0));
  const lower = new THREE.Mesh(new RoundedBoxGeometry(B.width, 0.88, L, 4, 0.1), bodyMat);
  lower.position.y = 0.99;
  lower.name = 'part:lowerBody';
  group.add(lower);

  // --- window band ------------------------------------------------------------
  const glass = glassMat(0.95);
  const band = box(1.94, 0.5, L - 0.06, glass, 0, 1.67, 0);
  band.name = 'part:windowBand';
  group.add(band);
  // pillars (explicit geometry, not textures, so windows read cleanly)
  const pillarZ = pillarZs(B);
  for (const side of [-1, 1]) {
    for (const z of pillarZ) {
      group.add(box(0.055, 0.52, 0.09, bodyMat, side * 0.972, 1.67, z));
    }
  }
  // beltline trim
  for (const side of [-1, 1]) {
    group.add(box(0.03, 0.035, L - 0.1, toonMat(C.trim), side * 0.996, 1.405, 0));
  }

  // --- roof --------------------------------------------------------------------
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.42, L - 0.14, 4, 0.12), bodyMat);
  roof.position.y = 2.13;
  roof.name = 'part:roof';
  group.add(roof);
  group.add(box(1.3, 0.035, L - 0.8, accentMat, 0, 2.348, -0.05));

  // --- nose: bonnet, grille, bumper, lights, mirrors ---------------------------
  group.add(box(1.9, 0.34, 0.42, bodyMat, 0, 1.06, hl + 0.1));
  group.add(box(2.02, 0.26, 0.22, inkMat, 0, 0.62, hl + 0.14));
  group.add(box(1.05, 0.22, 0.05, inkMat, 0, 1.0, hl + 0.315));
  group.add(box(1.12, 0.035, 0.04, trimMat, 0, 1.12, hl + 0.32));
  const headMat = basicMat('#FFF1DC');
  const headGlow = glowMat('#FFD36E', 0.45);
  for (const x of [-0.68, 0.68]) {
    group.add(box(0.34, 0.2, 0.05, headMat, x, 1.0, hl + 0.3));
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), headGlow);
    halo.position.set(x, 1.0, hl + 0.34);
    group.add(halo);
    group.add(box(0.12, 0.08, 0.05, basicMat(C.amber || '#FFA948'), x * 1.28, 0.99, hl + 0.3));
  }
  const mirrorMat = toonMat(PALETTE.ink);
  for (const side of [-1, 1]) {
    const arm = box(0.16, 0.03, 0.03, mirrorMat, side * 1.08, 1.58, hl - 0.32);
    const mir = box(0.05, 0.22, 0.14, bodyMat, side * 1.17, 1.52, hl - 0.34);
    group.add(arm, mir);
  }
  // windscreen
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.56), glassMat(0.72));
  windshield.position.set(0, 1.67, hl - 0.03);
  windshield.rotation.x = -0.3;
  // FrontSide on purpose: invisible from inside the cabin, so the rider looks out.
  windshield.name = 'part:windshield';
  group.add(windshield);
  group.add(box(1.82, 0.06, 0.1, bodyMat, 0, 1.96, hl - 0.08));
  group.add(box(1.82, 0.05, 0.1, bodyMat, 0, 1.4, hl + 0.02));

  // destination board over the windscreen
  const destBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.36), basicMat('#FFFFFF', { map: makeDestinationTexture(def) }));
  destBoard.position.set(0, 2.14, hl - 0.03);
  destBoard.rotation.x = -0.18;
  destBoard.name = 'part:destinationBoard';
  group.add(destBoard);
  group.add(box(1.56, 0.44, 0.08, inkMat, 0, 2.14, hl - 0.08));

  // --- side liveries -------------------------------------------------------------
  for (const side of [1, -1]) {
    const tex = makeSideTexture(def);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.3, 0.82), toonMat('#FFFFFF', { map: tex }));
    panel.position.set(side * 1.002, 1.0, 0);
    panel.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    panel.name = 'part:livery' + (side > 0 ? ':left' : ':right');
    group.add(panel);
  }

  // --- sliding side door (kerb side, +X) ------------------------------------------
  const door = new THREE.Group();
  door.name = 'part:sideDoor';
  door.position.set(1.012, 0, B.doorZ);
  const doorMat = toonMat(gold ? GOLD : C.accent);
  const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.84, B.doorW, 2, 0.03), doorMat);
  doorPanel.position.set(0, 1.0, 0);
  doorPanel.name = 'part:doorPanel';
  door.add(doorPanel);
  const doorStripe = box(0.03, 0.1, B.doorW - 0.12, toonMat(C.trim), 0.02, 0.76, 0);
  door.add(doorStripe);
  const doorGlass = box(0.04, 0.46, B.doorW - 0.16, glass, 0, 1.67, 0);
  door.add(doorGlass);
  const handle = box(0.05, 0.05, 0.26, basicMat(C.glow), 0.035, 1.16, -B.doorW * 0.32);
  door.add(handle);
  if (def.doorStyle === 'neon' || def.doorStyle === 'gold') {
    const frameMat = basicMat(def.doorStyle === 'gold' ? GOLD : C.glow);
    const f1 = box(0.03, 0.03, B.doorW + 0.02, frameMat, 0.03, 1.4, 0);
    const f2 = box(0.03, 0.03, B.doorW + 0.02, frameMat, 0.03, 0.6, 0);
    door.add(f1, f2);
  }
  door.add(box(0.04, 0.5, 0.06, bodyMat, 0, 1.67, B.doorW / 2 - 0.04)); // door window pillar
  group.add(door);
  parts.sideDoor = door;
  parts.doorClosedZ = B.doorZ;

  // --- rear ------------------------------------------------------------------------
  group.add(box(1.9, 0.92, 0.05, bodyMat, 0, 1.18, -hl + 0.01));
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.86), toonMat('#FFFFFF', { map: makeRearTexture(def) }));
  rear.position.set(0, 1.18, -hl - 0.02);
  rear.rotation.y = Math.PI;
  rear.name = 'part:rearPanel';
  group.add(rear);
  group.add(box(2.02, 0.24, 0.2, inkMat, 0, 0.62, -hl - 0.06));
  const tailMat = basicMat(C.glow);
  for (const x of [-0.86, 0.86]) {
    group.add(box(0.13, 0.34, 0.05, tailMat, x, 1.08, -hl - 0.06));
  }
  group.add(box(1.2, 0.04, 0.04, tailMat, 0, 1.3, -hl - 0.07));
  // subwoofers on the tailgate
  for (const x of [-0.36, 0.36]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14), toonMat(PALETTE.ink));
    sp.rotation.x = Math.PI / 2;
    sp.position.set(x, 0.77, -hl - 0.055);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 6, 16), basicMat(C.glow));
    ring.position.set(x, 0.77, -hl - 0.085);
    group.add(sp, ring);
  }
  // plate
  const h = hashString(def.id);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.155), basicMat('#FFFFFF', { map: plateTexture(`K${String.fromCharCode(65 + (h % 26))}${String.fromCharCode(65 + ((h >> 5) % 26))} ${100 + (h % 900)}${String.fromCharCode(65 + ((h >> 9) % 26))}`) }));
  plate.position.set(0, 0.62, -hl - 0.165);
  plate.rotation.y = Math.PI;
  group.add(plate);

  // --- wheels -----------------------------------------------------------------------
  const hubCol = gold ? GOLD : (def.decor.includes('chromeRims') ? '#D8D6E8' : C.trim);
  const tireMat = toonMat('#150D24');
  const hubMat = toonMat(hubCol, { emissive: gold ? GOLD : '#000000', emissiveIntensity: gold ? 0.3 : 0 });
  for (const [sx, sz] of [[1, B.wheelZ], [-1, B.wheelZ], [1, -B.wheelZ], [-1, -B.wheelZ]]) {
    const wg = new THREE.Group();
    wg.position.set(sx * 0.9, MATATU.wheelRadius, sz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(MATATU.wheelRadius, MATATU.wheelRadius, 0.26, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), hubMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = sx * 0.135;
    wg.add(tire, hub);
    wg.userData.isWheel = true;
    group.add(wg);
    parts.wheels.push(wg);
  }
  // wheel arches (dark trim)
  for (const sx of [-1, 1]) for (const sz of [-B.wheelZ, B.wheelZ]) {
    group.add(box(0.06, 0.12, 0.86, inkMat, sx * 1.0, 0.72, sz));
  }

  // --- lights: LED strips along the roof + window line --------------------------------
  const ledMat1 = basicMat(C.glow, { unique: true });
  const ledMat2 = basicMat(C.glow2, { unique: true });
  ledMat1.userData.base = new THREE.Color(C.glow);
  ledMat2.userData.base = new THREE.Color(C.glow2);
  parts.leds.push(ledMat1, ledMat2);
  for (const side of [-1, 1]) {
    const roofStrip = box(0.035, 0.05, L - 0.5, ledMat1, side * 0.93, 2.345, -0.05);
    const winStrip = box(0.03, 0.035, L - 0.4, ledMat2, side * 1.0, 1.925, 0);
    group.add(roofStrip, winStrip);
  }
  group.add(box(1.5, 0.05, 0.035, ledMat2, 0, 2.34, hl - 0.11));
  // front glow bar under the bumper
  group.add(box(1.3, 0.04, 0.03, ledMat1, 0, 0.5, hl + 0.26));

  // --- decor -----------------------------------------------------------------------------
  parts.decorGroups = {};
  for (const key of def.decor) {
    const g = buildDecor(key, def);
    if (g) { group.add(g); parts.decorGroups[key] = g; }
  }

  // --- fx ------------------------------------------------------------------------------------
  if (fx) attachFx(group, def, parts, B);

  if (shadows) {
    group.traverse((o) => { if (o.isMesh && !o.name.startsWith('fx:') && !o.name.includes('livery') && !o.name.includes('rearPanel') && !o.name.includes('destination')) { o.castShadow = true; } });
    group.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  }

  compactStaticMeshes(group, parts);
  attachNightLights(group, def, B);

  group.userData = {
    ...group.userData, def, parts, isMatatu: true, body: B, bodyStyle: B.id, seats: B.seats,
    leds: parts.leds, wheels: parts.wheels,
  };
  attachHelpers(group);
  return group;
}

// Draw-call diet: every opaque, static, single-material mesh under the bus (pillars,
// bumpers, roof, trim, arches, decor bits...) gets merged into one mesh per material.
// Wheels, the sliding door, liveries, glass, LED tubes (animated materials), the disco
// ball and fx stay separate. 16 parked buses × 60–150 meshes → 16 × ~15.
const KEEP_SEPARATE = /^part:(windshield|destinationBoard|livery|rearPanel)|^fx:/;
function compactStaticMeshes(group, parts) {
  group.updateMatrixWorld(true);
  const skipRoots = new Set([parts.sideDoor, ...(parts.wheels || []), parts.decorGroups?.discoBall].filter(Boolean));
  const byMaterial = new Map();
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isPoints) return;
    for (let p = o; p && p !== group; p = p.parent) if (skipRoots.has(p)) return;
    const mat = o.material;
    if (!mat || Array.isArray(mat) || mat.transparent || mat.blending === THREE.AdditiveBlending) return;
    if (KEEP_SEPARATE.test(o.name || '')) return;
    if (o.userData && o.userData.noMerge) return;
    if (!byMaterial.has(mat)) byMaterial.set(mat, []);
    byMaterial.get(mat).push(o);
  });
  for (const [mat, meshes] of byMaterial) {
    if (meshes.length < 2) continue;
    const geos = [];
    let ok = true;
    for (const m of meshes) {
      let g = m.geometry.clone().applyMatrix4(m.matrixWorld); // bus group is at identity while building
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
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'part:merged';
    group.add(mesh);
  }
}

function attachHelpers(group) {
  const parts = group.userData.parts;
  group.userData.setDoorOpen = (t) => setDoorOpen(group, t);
  group.userData.setNightLights = (on) => setNightLights(group, on);
  // While the rider is inside, the exterior shell's top faces (lower body, roof, band)
  // would sit above the cabin floor and hide it — so the merged exterior and the glass
  // band are hidden until we step out again. Liveries / windshield / boards are
  // FrontSide and already culled from inside.
  group.userData.setRideMode = (on) => {
    group.traverse((o) => {
      if (!o.isMesh) return;
      if (o.name === 'part:merged' || o.name === 'part:windowBand') o.visible = !on;
    });
  };
  group.userData.update = (dt, time) => updateMatatu(group, dt, time);
  void parts;
}

// Slide the side door: 0 = closed, 1 = fully open (slides backwards along -Z).
export function setDoorOpen(group, t) {
  const door = group.userData.parts?.sideDoor;
  if (!door) return;
  const k = Math.max(0, Math.min(1, t));
  door.position.z = group.userData.parts.doorClosedZ - k * MATATU.doorOpenSlide;
}

// Per-frame animation: LED pulse, wheel spin (if spinning is enabled on userData.spin),
// decor motion and fx. `group.userData.speed` is m/s (set by the bus driver).
export function updateMatatu(group, dt, time) {
  const ud = group.userData;
  const parts = ud.parts;
  if (!parts) return;
  const leds = parts.leds || [];
  if (!ud.rainbow) {
    leds.forEach((m, i) => {
      const base = m.userData.base || (m.userData.base = m.color.clone());
      const k = 0.8 + 0.32 * Math.sin(time * 3.2 + i * 1.7);
      m.color.copy(base).multiplyScalar(k);
    });
  }
  if (ud.speed) {
    for (const w of parts.wheels || []) w.rotation.x -= (ud.speed * dt) / MATATU.wheelRadius;
  }
  const disco = parts.decorGroups?.discoBall;
  if (disco?.userData.spin) disco.userData.spin.rotation.y += dt * 2.4;
  updateFx(group, time);
  updateNightLights(group, time);
}

// Convenience: the two-line "what is this bus" summary used by debug + tests.
export function matatuSummary(group) {
  const parts = group.userData.parts || {};
  const b = new THREE.Box3().setFromObject(group);
  return {
    id: group.userData.def?.id,
    bodyStyle: group.userData.bodyStyle || 'van',
    seats: group.userData.seats || 14,
    parts: Object.keys(parts),
    doors: !!parts.sideDoor,
    wheels: (parts.wheels || []).length,
    leds: (parts.leds || []).length,
    nightLights: nightLightsSummary(group),
    bbox: { x: +(b.max.x - b.min.x).toFixed(2), y: +(b.max.y - b.min.y).toFixed(2), z: +(b.max.z - b.min.z).toFixed(2) },
  };
}
