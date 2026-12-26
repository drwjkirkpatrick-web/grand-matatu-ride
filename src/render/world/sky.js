// Sky dome (three-stop GTA VI sunset gradient), sun, moon, stars, flat clouds and the
// Ngong Hills silhouette to the south-west.

import * as THREE from 'three';
import { PALETTE, lighten } from '../../core/palette.js';
import { makeRng } from '../../core/rng.js';

const VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = /* glsl */`
uniform vec3 topColor;
uniform vec3 midColor;
uniform vec3 bottomColor;
varying vec3 vDir;
void main() {
  float h = vDir.y;
  vec3 col = mix(bottomColor, midColor, smoothstep(-0.02, 0.16, h));
  col = mix(col, topColor, smoothstep(0.1, 0.55, h));
  // a soft warm horizon band
  float band = smoothstep(0.02, 0.09, h) * (1.0 - smoothstep(0.09, 0.2, h));
  col += bottomColor * band * 0.35;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function buildSky() {
  const group = new THREE.Group();
  group.name = 'sky';

  const domeMat = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(PALETTE.nightPurple) },
      midColor: { value: new THREE.Color(PALETTE.magentaHot) },
      bottomColor: { value: new THREE.Color(PALETTE.amber) },
    },
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 28, 16), domeMat);
  dome.renderOrder = -10;
  group.add(dome);

  // stars
  const starPos = [];
  const rng = makeRng('stars');
  for (let i = 0; i < 420; i++) {
    const theta = rng.range(0, Math.PI * 2);
    const phi = Math.acos(rng.range(0.12, 1));
    const r = 470;
    starPos.push(Math.sin(phi) * Math.cos(theta) * r, Math.cos(phi) * r, Math.sin(phi) * Math.sin(theta) * r);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starPos), 3));
  const starMat = new THREE.PointsMaterial({ color: new THREE.Color('#FFF6E6'), size: 2.3, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = -9;
  group.add(stars);

  // sun & moon discs
  const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.sunsetYellow), fog: false });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(18, 18, 12), sunMat);
  const moonMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#E6F1FF'), fog: false });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 10), moonMat);
  group.add(sun, moon);

  // clouds (flat stylised puffs)
  const cloudMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFC9D8'), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const clouds = new THREE.Group();
  clouds.name = 'clouds';
  const crng = makeRng('clouds');
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    const puffs = crng.int(3, 5);
    for (let p = 0; p < puffs; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(crng.range(7, 13), 8, 6), cloudMat);
      puff.scale.y = 0.38;
      puff.position.set((p - puffs / 2) * 12 + crng.range(-3, 3), crng.range(-1, 1), crng.range(-4, 4));
      c.add(puff);
    }
    const a = (i / 9) * Math.PI * 2 + crng.range(-0.2, 0.2);
    const r = crng.range(170, 280);
    c.position.set(Math.cos(a) * r, crng.range(70, 130), Math.sin(a) * r);
    clouds.add(c);
  }
  group.add(clouds);

  // Ngong Hills silhouette, south-west (positive z / negative x)
  const hills = new THREE.Group();
  hills.name = 'ngong-hills';
  const hillMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#3B2A63'), fog: false });
  const hrng = makeRng('ngong');
  for (let i = 0; i < 8; i++) {
    const h = hrng.range(42, 78);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(hrng.range(55, 85), h, 7, 1), hillMat);
    cone.scale.z = 0.35;
    cone.position.set(-300 + i * 62 + hrng.range(-10, 10), h / 2 - 6, 290 + hrng.range(-14, 14));
    hills.add(cone);
  }
  group.add(hills);

  group.userData = { dome, domeMat, sun, sunMat, moon, moonMat, stars, starMat, clouds, hills, hillMat };
  return group;
}

// Apply one of the four clock phases to the sky, sun/moon, stars and hills.
export function applySkyPhase(sky, phase, hour = 17) {
  const u = sky.userData;
  u.domeMat.uniforms.topColor.value.set(phase.skyTop);
  u.domeMat.uniforms.midColor.value.set(phase.skyMid);
  u.domeMat.uniforms.bottomColor.value.set(phase.skyBottom);
  u.starMat.opacity = phase.starOpacity;
  u.stars.visible = phase.starOpacity > 0.02;
  const night = phase.lightsOn;
  // sun path: east (morning) → overhead (midday) → west low (golden) → below (night)
  const t = (hour % 24) / 24;
  const ang = (t - 0.25) * Math.PI * 2; // 6:00 → 0, 12:00 → π/2, 18:00 → π
  const sx = Math.cos(ang) * 320;
  const sy = Math.sin(ang) * 260;
  const sz = -120 - Math.abs(Math.cos(ang)) * 40;
  u.sun.position.set(-Math.abs(sx) * (t > 0.5 ? 1 : -1) * (t > 0.5 ? 1 : 1), Math.max(18, sy), sz);
  // simpler & reliable: golden hour sun sits low in the west (-X), midday high, morning east (+X)
  if (hour >= 6 && hour < 11) u.sun.position.set(240, 120 + (hour - 6) * 26, -160);
  else if (hour >= 11 && hour < 17) u.sun.position.set(60, 260, -80);
  else if (hour >= 17 && hour < 21) u.sun.position.set(-280, 70 - (hour - 17) * 14, 40);
  else u.sun.position.set(-280, -60, 60);
  u.sun.visible = !night;
  u.sunMat.color.set(phase.sun);
  u.moon.visible = night;
  u.moon.position.set(160, 200, -240);
  u.moonMat.color.set('#E6F1FF');
  u.hillMat.color.set(new THREE.Color(phase.skyMid).lerp(new THREE.Color(phase.skyTop), 0.55));
  u.cloudMat = null;
  u.clouds.children.forEach((c) => c.children.forEach((p) => { p.material.color.set(night ? '#3A2F66' : phase.skyMid); p.material.opacity = night ? 0.35 : 0.5; }));
}

export function updateSky(sky, dt) {
  const clouds = sky.userData.clouds;
  clouds.rotation.y += dt * 0.004;
}
