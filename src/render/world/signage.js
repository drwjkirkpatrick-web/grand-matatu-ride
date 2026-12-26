// Street-name blades and rooftop-scale billboards.

import * as THREE from 'three';
import { toonMat, basicMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont, signTexture } from '../textures.js';
import { CITY } from '../../data/city.js';

function bladeTexture(text) {
  return signTexture({ width: 512, height: 96, bg: '#1F3A8A', fg: '#FFF1DC', accent: '#FFF1DC', lines: [{ text: text.toUpperCase(), size: 50, color: '#FFF1DC' }], accentBar: false, border: true });
}

export function buildStreetSign(names) {
  const g = new THREE.Group();
  g.name = 'prop:streetsign';
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.1, 8), toonMat('#14092B'));
  pole.position.y = 1.55;
  g.add(pole);
  names.forEach((name, i) => {
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.4), basicMat('#FFFFFF', { map: bladeTexture(name) }));
    blade.position.set(0.75 * (i ? -1 : 1), 2.95 - i * 0.42, 0);
    blade.rotation.y = i ? Math.PI / 2 : 0;
    blade.material.side = THREE.DoubleSide;
    g.add(blade);
  });
  return g;
}

function billboardTexture({ line1, line2, bg, fg, accent }) {
  const c = makeCanvas(1024, 432);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 432);
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.moveTo(0, 432); ctx.lineTo(0, 300); ctx.lineTo(1024, 180); ctx.lineTo(1024, 432); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,9,43,0.35)'; ctx.fillRect(0, 390, 1024, 42);
  fitFont(ctx, line1, 940, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = fg;
  ctx.fillText(line1, 42, 170);
  fitFont(ctx, line2, 900, 54);
  ctx.fillStyle = '#FFF1DC';
  ctx.fillText(line2, 46, 246);
  ctx.fillStyle = '#14092B'; ctx.font = '800 30px sans-serif';
  ctx.fillText('GRAND MATATU RIDE · NAIROBI', 46, 416);
  ctx.strokeStyle = '#14092B'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, 1008, 416);
  return canvasTex(c);
}

export const BILLBOARDS = [
  { x: -88, z: -30, rotY: Math.PI / 2, line1: 'RIDE ALL 24', line2: 'every custom matatu in Nairobi', bg: '#FF4FA0', fg: '#FFD36E', accent: '#813DBB' },
  { x: 88, z: 30, rotY: -Math.PI / 2, line1: 'THE STAR IS OUT', line2: 'after dark, the legends come out', bg: '#2B1055', fg: '#FFD36E', accent: '#CC46A0' },
  { x: 30, z: 88, rotY: Math.PI, line1: 'STICKER PROOF', line2: 'fill the Collector’s Book', bg: '#19C3C0', fg: '#FFF1DC', accent: '#FF4FA0' },
  { x: -30, z: -88, rotY: 0, line1: 'NO RUSH. JUST RIDE.', line2: 'the Neon Rhino way', bg: '#1B0F38', fg: '#FF4FA0', accent: '#4C5FCA' },
];

export function buildBillboard(spec) {
  const g = new THREE.Group();
  g.name = 'billboard';
  const ink = toonMat('#14092B');
  for (const x of [-4.5, 4.5]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 0.4), ink);
    leg.position.set(x, 4.5, -0.2);
    g.add(leg);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(15, 6.6, 0.5), ink);
  frame.position.set(0, 9.6, 0);
  g.add(frame);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 6), basicMat('#FFFFFF', { map: billboardTexture(spec) }));
  panel.position.set(0, 9.6, 0.27);
  g.add(panel);
  g.position.set(spec.x, 0, spec.z);
  g.rotation.y = spec.rotY;
  return g;
}

export const STREET_SIGNS = [
  { x: -8.2, z: 8.2, names: ['CITY HALL WAY', 'TOM MBOYA ST'] },
  { x: 8.2, z: -8.2, names: ['TOM MBOYA ST', 'CITY HALL WAY'] },
  { x: -30, z: 68.2, names: ['RAILWAYS STAGE', 'STATION ROAD'] },
  { x: 68.2, z: 30, names: ['AMBASSADEUR STAGE', 'EAST RING ROAD'] },
  { x: -70.2, z: -20, names: ['KENYATTA AVENUE', 'WEST RING ROAD'] },
  { x: 20, z: -70.2, names: ['NGARA STAGE', 'NORTH RING ROAD'] },
];

export function buildSignage() {
  const group = new THREE.Group();
  group.name = 'signage';
  for (const s of STREET_SIGNS) {
    const sign = buildStreetSign(s.names);
    sign.position.set(s.x, CITY.slabHeight, s.z);
    group.add(sign);
  }
  for (const b of BILLBOARDS) group.add(buildBillboard(b));
  return group;
}
