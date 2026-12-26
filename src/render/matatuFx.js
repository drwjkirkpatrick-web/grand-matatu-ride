// Special effects for rare matatus: neon underglow, gold shimmer, sparkles, smoke,
// the Ghost's half-there body and The Nairobi Star's rainbow pulse.

import * as THREE from 'three';
import { basicMat, glowMat } from './materials.js';
import { PALETTE } from '../core/palette.js';

export const FX_KEYS = ['underglow', 'ghost', 'sparkle', 'smoke', 'goldShimmer', 'rainbow'];

export function attachFx(group, def, parts, body = null) {
  const updaters = [];
  const fx = def.fx || [];

  if (fx.includes('underglow')) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry((body ? body.halfL * 2 : 5) - 0.8, 1.8), glowMat(def.colors.glow, 0.6));
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.045;
    plane.name = 'fx:underglow';
    group.add(plane);
  }

  if (fx.includes('ghost')) {
    group.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (!m || Array.isArray(m)) return;
      if (m.transparent && m.blending === THREE.AdditiveBlending) return;
      m.transparent = true;
      m.opacity = Math.min(m.opacity ?? 1, 0.62);
      if (m.emissive && m.emissiveIntensity !== undefined) {
        m.emissive.set(def.colors.glow);
        m.emissiveIntensity = 0.55;
      }
      m.needsUpdate = true;
    });
    group.userData.ghost = true;
  }

  if (fx.includes('goldShimmer')) {
    (parts.shimmerMats ||= []).push(...(parts.trimMats || []));
  }

  if (fx.includes('sparkle')) {
    const count = 46;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 3.2;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(def.colors.glow2), size: 0.11, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    points.name = 'fx:sparkle';
    group.add(points);
    updaters.push((t) => { points.rotation.y = t * 0.5; mat.opacity = 0.55 + 0.4 * Math.sin(t * 4.0); });
  }

  if (fx.includes('smoke')) {
    const puffs = [];
    const mat = basicMat(PALETTE.flamingo, { opacity: 0.35 });
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), mat);
      p.name = 'fx:smokePuff';
      p.userData.phase = i / 4;
      p.position.set(0.6, 0.3, -2.75);
      group.add(p);
      puffs.push(p);
    }
    updaters.push((t) => {
      for (const p of puffs) {
        const k = ((t * 0.55 + p.userData.phase) % 1 + 1) % 1;
        p.position.y = 0.2 + k * 1.7;
        p.position.z = -2.8 - k * 1.3;
        p.position.x = 0.55 + Math.sin(k * 7 + p.userData.phase * 9) * 0.16;
        const s = 0.4 + k * 1.5;
        p.scale.setScalar(s);
        p.material.opacity = 0.34 * (1 - k);
      }
    });
  }

  if (fx.includes('rainbow')) {
    group.userData.rainbow = true;
    const baseColors = (parts.leds || []).map((m) => new THREE.Color().copy(m.color));
    updaters.push((t) => {
      (parts.leds || []).forEach((m, i) => {
        m.color.setHSL((t * 0.22 + i * 0.13) % 1, 0.95, 0.62);
      });
      (parts.rainbowMats || []).forEach((entry, i) => {
        entry.mat.color.setHSL((t * 0.2 + i * 0.21) % 1, 0.92, 0.6);
      });
    });
  }

  group.userData.fxUpdaters = updaters;
  return updaters;
}

export function updateFx(group, t) {
  for (const fn of group.userData.fxUpdaters || []) fn(t);
}
