// Painted wall panels celebrating matatu culture: "NO RUSH", winged matatus, "TAO",
// "SHUKA!" and more. Ten canvas designs, applied to landmark walls and free hoardings.

import * as THREE from 'three';
import { basicMat, toonMat } from '../materials.js';
import { makeCanvas, canvasTex, roundRect, label, fitFont, starPath } from '../textures.js';
import { CITY } from '../../data/city.js';
import { MURAL_PLACEMENTS } from '../../game/muralPlan.js';

export const MURAL_DESIGNS = [
  'no-rush', 'wings', 'skyline', 'tao', 'sunburst', 'shuka', 'twenty-four', 'mtaa', 'blessed', 'front',
];

const W = 512, H = 288;

function busSilhouette(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + w * 0.1, y + h * 0.16, w * 0.78, h * 0.3);
  ctx.fillStyle = '#14092B';
  for (const dx of [0.2, 0.78]) { ctx.beginPath(); ctx.arc(x + w * dx, y + h, h * 0.17, 0, Math.PI * 2); ctx.fill(); }
}

function drawMural(ctx, design) {
  const bg = ['#FF4FA0', '#1B0F38', '#2B1055', '#19C3C0', '#813DBB', '#FFA948', '#4C5FCA', '#CC46A0', '#FFF1DC', '#DB35BB'][design % 10];
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  switch (design) {
    case 0: // NO RUSH
      label(ctx, 'NO', 40, 130, { size: 130, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 12 });
      label(ctx, 'RUSH', 40, 250, { size: 130, color: '#FFD36E', stroke: '#14092B', strokeWidth: 12 });
      label(ctx, 'JUST RIDE', 350, 70, { size: 34, color: '#FFD36E', stroke: '#14092B', strokeWidth: 6 });
      ctx.strokeStyle = '#14092B'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
      break;
    case 1: { // winged matatu
      ctx.fillStyle = '#FF4FA0';
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(256 + dir * 60, 150);
          ctx.lineTo(256 + dir * (250 - i * 20), 40 + i * 28);
          ctx.lineTo(256 + dir * 230, 78 + i * 28);
          ctx.closePath(); ctx.fill();
        }
      }
      busSilhouette(ctx, 176, 128, 160, 80, '#FFD36E');
      label(ctx, 'GRAND MATATU RIDE', 256, 262, { size: 36, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 7, align: 'center' });
      for (let i = 0; i < 6; i++) { ctx.fillStyle = '#00E5FF'; starPath(ctx, 40 + i * 86, 34 + (i % 2) * 26, 4, 9, 3); ctx.fill(); }
      break;
    }
    case 2: { // skyline at sunset
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2B1055'); g.addColorStop(0.55, '#DB35BB'); g.addColorStop(1, '#FFA948');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#FFD36E'; ctx.beginPath(); ctx.arc(370, 120, 56, 0, Math.PI * 2); ctx.fill();
      const bars = [70, 120, 90, 150, 100, 60, 130, 84, 110];
      bars.forEach((h, i) => { ctx.fillStyle = i % 3 === 0 ? '#1B0F38' : '#241243'; ctx.fillRect(26 + i * 52, H - h, 40, h); });
      ctx.fillStyle = '#14092B'; ctx.fillRect(0, H - 10, W, 10);
      break;
    }
    case 3: // TAO
      label(ctx, 'TAO', 256, 180, { size: 210, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 16, align: 'center' });
      label(ctx, 'NAIROBI', 256, 250, { size: 44, color: '#14092B', stroke: '#FFD36E', strokeWidth: 8, align: 'center' });
      for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? '#FF4FA0' : '#FFD36E'; roundRect(ctx, 20 + i * 48, 16, 30, 30, 8); ctx.fill(); }
      break;
    case 4: { // sunburst
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#FFD36E' : '#FF4FA0';
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(a) * 60, 144 + Math.sin(a) * 60);
        ctx.lineTo(256 + Math.cos(a - 0.1) * 290, 144 + Math.sin(a - 0.1) * 290);
        ctx.lineTo(256 + Math.cos(a + 0.1) * 290, 144 + Math.sin(a + 0.1) * 290);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#14092B'; ctx.beginPath(); ctx.arc(256, 144, 58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF1DC'; ctx.beginPath(); ctx.arc(256, 144, 36, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 5: // SHUKA
      label(ctx, 'SHUKA!', 30, 150, { size: 120, color: '#14092B', stroke: '#FFF1DC', strokeWidth: 12 });
      ctx.fillStyle = '#14092B';
      ctx.beginPath(); ctx.moveTo(396, 70); ctx.lineTo(452, 70); ctx.lineTo(452, 170); ctx.lineTo(492, 170); ctx.lineTo(424, 250); ctx.lineTo(356, 170); ctx.lineTo(396, 170); ctx.closePath(); ctx.fill();
      label(ctx, 'GET OFF AT YOUR STAGE', 30, 262, { size: 30, color: '#14092B', stroke: null });
      break;
    case 6: // 24 MATATUS
      ctx.fillStyle = '#14092B'; ctx.fillRect(0, 0, W, 18); ctx.fillRect(0, H - 18, W, 18);
      label(ctx, '24 MATATUS', 256, 120, { size: 92, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 10, align: 'center' });
      label(ctx, 'ONE CITY. RIDE THEM ALL.', 256, 176, { size: 34, color: '#FFD36E', stroke: null, align: 'center' });
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = i % 2 ? '#FF4FA0' : '#FFD36E';
        roundRect(ctx, 36 + (i % 12) * 37, 210 + Math.floor(i / 12) * 30, 24, 20, 5); ctx.fill();
      }
      break;
    case 7: // MTAA leopard dots
      for (let i = 0; i < 70; i++) {
        const x = (i * 97) % W, y = (i * 53) % H;
        ctx.strokeStyle = '#FF4FA0'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(x, y, 12 + (i % 3) * 4, 0.3 * i, 0.3 * i + 4.2); ctx.stroke();
      }
      label(ctx, 'MTAA', 256, 190, { size: 150, color: '#FFD36E', stroke: '#14092B', strokeWidth: 14, align: 'center' });
      label(ctx, 'NI WETU', 400, 250, { size: 40, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 6 });
      break;
    case 8: // BLESSED
      ctx.fillStyle = '#14092B'; ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12);
      label(ctx, 'BLESSED', 256, 150, { size: 140, color: '#CC46A0', stroke: '#14092B', strokeWidth: 12, align: 'center' });
      label(ctx, 'NAIROBI · 254', 256, 230, { size: 40, color: '#4C5FCA', stroke: null, align: 'center' });
      break;
    case 9: // matatu front
    default: {
      ctx.fillStyle = '#1B0F38'; roundRect(ctx, 90, 60, 332, 170, 26); ctx.fill();
      ctx.fillStyle = '#FFF1DC'; roundRect(ctx, 110, 76, 292, 78, 16); ctx.fill();
      ctx.fillStyle = '#14092B'; roundRect(ctx, 120, 88, 272, 56, 10); ctx.fill();
      ctx.fillStyle = '#FFD36E'; ctx.beginPath(); ctx.arc(150, 206, 22, 0, Math.PI * 2); ctx.arc(362, 206, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF4FA0'; ctx.fillRect(100, 168, 312, 10);
      label(ctx, '111 · NGONG', 256, 116, { size: 30, color: '#FFA948', stroke: null, align: 'center', baseline: 'middle' });
      label(ctx, 'SHUKA', 256, 266, { size: 34, color: '#FFF1DC', stroke: '#14092B', strokeWidth: 7, align: 'center' });
      break;
    }
  }
}

const texCache = new Map();
export function muralTexture(design) {
  if (texCache.has(design)) return texCache.get(design);
  const c = makeCanvas(W, H);
  drawMural(c.getContext('2d'), design);
  const t = canvasTex(c);
  texCache.set(design, t);
  return t;
}

export function buildMurals(addSolid) {
  const group = new THREE.Group();
  group.name = 'murals';
  const dark = toonMat('#14092B');
  for (const p of MURAL_PLACEMENTS) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), basicMat('#FFFFFF', { map: muralTexture(p.design) }));
    panel.position.set(p.x, p.y + CITY.slabHeight, p.z);
    panel.rotation.y = p.rotY;
    panel.name = `mural:${p.design}`;
    group.add(panel);
    if (p.free) {
      // the other face of a free hoarding shows the same mural
      const rear = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), basicMat('#FFFFFF', { map: muralTexture((p.design + 3) % 10) }));
      rear.position.set(p.x - Math.sin(p.rotY) * 0.26, p.y + CITY.slabHeight, p.z - Math.cos(p.rotY) * 0.26);
      rear.rotation.y = p.rotY + Math.PI;
      rear.name = `mural:${p.design}:rear`;
      group.add(rear);
      const back = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.24, p.h + 0.24, 0.2), dark);
      back.position.set(p.x - Math.sin(p.rotY) * 0.12, p.y + CITY.slabHeight, p.z - Math.cos(p.rotY) * 0.12);
      back.rotation.y = p.rotY;
      back.castShadow = true;
      group.add(back);
      if (addSolid) {
        const alongX = Math.abs(Math.cos(p.rotY)) > 0.5;
        const hw = alongX ? (p.w + 0.3) / 2 : 0.35;
        const hd = alongX ? 0.35 : (p.w + 0.3) / 2;
        addSolid({ id: `mural:${p.design}`, x0: p.x - hw, x1: p.x + hw, z0: p.z - hd, z1: p.z + hd });
      }
    }
  }
  return group;
}
