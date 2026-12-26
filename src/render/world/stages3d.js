// Stage set-dressing for all eight stages — shelters, name boards with routes, sacco
// timetables, queue rails and flags — plus the big hero canopy at Kencom.

import * as THREE from 'three';
import { toonMat, basicMat, glowMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont, signTexture } from '../textures.js';
import { STAGES } from '../../data/stages.js';
import { MATATUS } from '../../data/matatus.js';
import { CITY } from '../../data/city.js';
import { PALETTE } from '../../core/palette.js';

function destFor(stage, routeNo) {
  const m = MATATUS.find((x) => x.stageId === stage.id && x.routeNo === routeNo);
  return m ? m.destination : '';
}

function routeBoardTexture(stage) {
  const routes = stage.routes.map((r) => ({ r, dest: destFor(stage, r) }));
  const W = 320, H = 64 + routes.length * 46;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14092B'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = stage.color; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 6, W, 6);
  label(ctx, stage.name.toUpperCase(), 16, 38, { size: 26, color: '#FFF1DC', stroke: null, maxWidth: W - 32 });
  ctx.fillStyle = stage.color; ctx.fillRect(16, 48, W - 32, 3);
  routes.forEach((rt, i) => {
    const y = 78 + i * 46;
    ctx.fillStyle = stage.color; roundRect(ctx, 14, y - 24, 70, 32, 8); ctx.fill();
    label(ctx, rt.r, 49, y - 8, { size: 22, color: '#14092B', stroke: null, align: 'center', baseline: 'middle', maxWidth: 62 });
    label(ctx, (rt.dest || 'Nairobi').toUpperCase(), 96, y - 8, { size: 18, color: '#FFF1DC', stroke: null, baseline: 'middle', maxWidth: W - 108 });
  });
  ctx.fillStyle = 'rgba(255,241,220,0.55)';
  ctx.font = '700 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('FARE PAID TO MAKANGA · SHUKA WHEN YOU REACH', 16, H - 14);
  return canvasTex(c);
}

function stageSignTexture(stage) {
  return signTexture({
    width: 768, height: 220, bg: '#1B0F38', fg: '#FFF1DC', accent: stage.color,
    lines: [
      { text: stage.name.toUpperCase(), size: 92, color: '#FFF1DC' },
      { text: stage.routes.map((r) => r).join('  ·  '), size: 46, color: stage.color },
    ],
  });
}

function buildShelter(stage, group, opts = {}) {
  const g = new THREE.Group();
  g.name = `stage:${stage.id}`;
  g.position.set(stage.pos.x, CITY.slabHeight, stage.pos.z);
  const away = { x: (stage.pos.x - stage.bay.x), z: (stage.pos.z - stage.bay.z) };
  const len = Math.hypot(away.x, away.z) || 1;
  const ax = away.x / len, az = away.z / len; // from bay through sign → toward the block
  // face the stage toward the bay
  const faceY = Math.atan2(-ax, -az);
  g.rotation.y = faceY;
  // local +Z points at the bay now; "behind" the sign is local -Z.
  const poleMat = toonMat('#14092B');
  const accentMat = toonMat(stage.color);

  // sign board on a pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 8), poleMat);
  pole.position.set(0, 1.7, 0);
  g.add(pole);
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.95, 0.12), poleMat);
  boardBack.position.set(0, 2.85, 0.02);
  g.add(boardBack);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.78, 0.8), basicMat('#FFFFFF', { map: stageSignTexture(stage) }));
  board.position.set(0, 2.85, 0.085);
  board.name = `stage-sign:${stage.id}`;
  g.add(board);

  // shelter behind the sign, offset into the pavement
  const back = opts.back ?? 2.3;
  const railMat = toonMat('#D8D6E8');
  for (const x of [-1.65, 1.65]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8), poleMat);
    post.position.set(x, 1.3, -back);
    g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 1.9), accentMat);
  roof.position.set(0, 2.62, -back + 0.2);
  roof.rotation.x = 0.06;
  roof.castShadow = true;
  g.add(roof);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.2, 0.08), toonMat('#FFF1DC'));
  roofTrim.position.set(0, 2.5, -back + 1.14);
  g.add(roofTrim);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.5), toonMat('#FFA948'));
  bench.position.set(0, 0.5, -back - 0.35);
  g.add(bench);
  for (const x of [-1.0, 1.0]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.42), poleMat);
    leg.position.set(x, 0.24, -back - 0.35);
    g.add(leg);
  }

  // route board on the right post
  const rbH = 64 + stage.routes.length * 46;
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25 * rbH / 320), basicMat('#FFFFFF', { map: routeBoardTexture(stage) }));
  rb.position.set(1.65 + 0.4, 1.65, -back + 0.06);
  rb.rotation.y = Math.PI / 4;
  g.add(rb);
  const rbBack = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.25 * rbH / 320 + 0.08, 0.06), poleMat);
  rbBack.position.set(1.65 + 0.38, 1.65, -back + 0.02);
  rbBack.rotation.y = Math.PI / 4;
  g.add(rbBack);

  // queue rails
  for (let i = 0; i < 2; i++) {
    const qr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6), railMat);
    qr.rotation.z = Math.PI / 2;
    qr.position.set(0, 0.95, -0.6 - i * 0.5);
    g.add(qr);
  }

  // flag pole at the left
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 4.2, 6), poleMat);
  flagPole.position.set(-2.1, 2.1, 0.1);
  g.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), toonMat(stage.color, { side: 'double' }));
  flag.position.set(-2.1 + 0.5, 3.8, 0.1);
  flag.name = `stage-flag:${stage.id}`;
  g.add(flag);

  group.add(g);
  return g;
}

// The hero Kencom stage: wide curved canopy + big fascia + illuminated route board.
function buildKencomHero(stage, group, addSolid) {
  const g = new THREE.Group();
  g.name = 'stage:kencom-hero';
  g.position.set(stage.pos.x, CITY.slabHeight, stage.pos.z);
  const away = { x: stage.pos.x - stage.bay.x, z: stage.pos.z - stage.bay.z };
  const len = Math.hypot(away.x, away.z) || 1;
  const ax = away.x / len, az = away.z / len;
  g.rotation.y = Math.atan2(-ax, -az);
  const ink = toonMat('#14092B');

  // canopy: a slightly arched slab built from 3 segments
  const canopyMat = toonMat('#FF4FA0');
  for (let i = 0; i < 3; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 3.4), canopyMat);
    seg.position.set(-3.4 + i * 3.3, 4.5 - Math.abs(i - 1) * 0.22, -3.4);
    seg.rotation.z = (1 - i) * 0.12;
    seg.castShadow = true;
    g.add(seg);
  }
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.15, 0.2), toonMat('#14092B'));
  fascia.position.set(0, 4.55, -1.78);
  g.add(fascia);
  const fasciaSign = new THREE.Mesh(new THREE.PlaneGeometry(9.9, 0.95), basicMat('#FFFFFF', { map: signTexture({ width: 1024, height: 128, bg: '#14092B', fg: '#FFD36E', accent: '#FF4FA0', lines: [{ text: 'KENCOM STAGE', size: 92, color: '#FFD36E' }], accentBar: false }) }));
  fasciaSign.position.set(0, 4.55, -1.67);
  fasciaSign.name = 'hero:kencom-fascia';
  g.add(fasciaSign);
  // posts
  for (const x of [-4.6, -1.6, 1.6, 4.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.5, 10), ink);
    post.position.set(x, 2.25, -3.6);
    g.add(post);
  }
  // illuminated route board
  const routes = stage.routes.map((r) => ({ r, dest: destFor(stage, r) }));
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14092B'; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#FF4FA0'; ctx.fillRect(0, 0, 512, 16); ctx.fillRect(0, 496, 512, 16);
  label(ctx, 'ROUTES FROM KENCOM', 24, 58, { size: 34, color: '#FFD36E', stroke: null, maxWidth: 464 });
  routes.forEach((rt, i) => {
    const y = 128 + i * 92;
    ctx.fillStyle = ['#FF4FA0', '#00E5FF', '#FFA948', '#19C3C0'][i % 4];
    roundRect(ctx, 24, y - 44, 132, 64, 12); ctx.fill();
    label(ctx, rt.r, 90, y - 11, { size: 42, color: '#14092B', stroke: null, align: 'center', baseline: 'middle', maxWidth: 116 });
    label(ctx, rt.dest.toUpperCase(), 176, y - 20, { size: 26, color: '#FFF1DC', stroke: null, baseline: 'middle', maxWidth: 312 });
    label(ctx, 'every day · from early', 176, y + 10, { size: 16, color: '#FC94AF', stroke: null, baseline: 'middle' });
  });
  label(ctx, 'FARE PAID TO MAKANGA', 256, 478, { size: 18, color: '#FFF1DC', stroke: null, align: 'center' });
  const rbBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), basicMat('#FFFFFF', { map: canvasTex(c) }));
  rbBoard.position.set(0, 2.1, -1.5);
  rbBoard.name = 'hero:kencom-routes';
  g.add(rbBoard);
  const rbBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.14), ink);
  rbBack.position.set(0, 2.1, -1.6);
  g.add(rbBack);
  // ticket booth + flower seller + extra benches
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.3, 1.8), toonMat('#19C3C0'));
  booth.position.set(4.2, 1.15, -4.6);
  g.add(booth);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 2.1), toonMat('#14092B'));
  boothRoof.position.set(4.2, 2.4, -4.6);
  g.add(boothRoof);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 10), toonMat('#FFD36E'));
  bucket.position.set(-4.0, 0.25, -2.4);
  g.add(bucket);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), toonMat(['#FF4FA0', '#FFD36E', '#FFF1DC', '#FC94AF'][i % 4]));
    f.position.set(-4.0 + Math.cos(a) * 0.2, 0.62 + (i % 2) * 0.06, -2.4 + Math.sin(a) * 0.2);
    g.add(f);
  }
  group.add(g);
  if (addSolid) {
    // hero stage booth
    const wx = stage.pos.x - ax * 4.6 + (Math.cos(g.rotation.y) * 4.2);
    const wz = stage.pos.z - az * 4.6 - (Math.sin(g.rotation.y) * 4.2);
    addSolid({ id: 'kencom-booth', x0: wx - 1.3, x1: wx + 1.3, z0: wz - 1.1, z1: wz + 1.1 });
  }
  return g;
}

export function buildStages3D({ addSolid } = {}) {
  const group = new THREE.Group();
  group.name = 'stages';
  for (const stage of STAGES) {
    if (stage.id === 'kencom') {
      buildKencomHero(stage, group, addSolid);
    }
    buildShelter(stage, group, { back: stage.id === 'kencom' ? 5.6 : 2.3 });
  }
  return group;
}
