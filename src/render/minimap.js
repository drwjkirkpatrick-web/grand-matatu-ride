// The HUD minimap: roads, roundabout, stage dots, matatu blips in rarity colours and
// the rider's arrow. Drawn on a 2D canvas every few frames.

import { CITY } from '../data/city.js';
import { STAGES, STAGE_BY_ID } from '../data/stages.js';
import { RARITY } from '../core/palette.js';

export const MINIMAP_SIZE = 184;
const RANGE = 104;

function toPx(x, z, size) {
  const s = (size - 16) / (RANGE * 2);
  return [size / 2 + x * s, size / 2 + z * s];
}

export function drawMinimap(ctx, { player, yaw = 0, buses = [], nearStageId = null, time = 0 }, size = MINIMAP_SIZE) {
  const [cx, cy] = [size / 2, size / 2];
  ctx.clearRect(0, 0, size, size);
  // background
  ctx.fillStyle = 'rgba(20, 9, 43, 0.88)';
  ctx.fillRect(0, 0, size, size);

  // slabs
  for (const s of CITY.slabs) {
    const [x0, y0] = toPx(s.x0, s.z0, size);
    const [x1, y1] = toPx(s.x1, s.z1, size);
    ctx.fillStyle = '#2B2052';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  // roads: ring + crosses + roundabout ring
  ctx.strokeStyle = '#5B4E86';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const R = CITY.ring;
  let [ax, ay] = toPx(-R, -R, size), [bx, by] = toPx(R, -R, size);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  [ax, ay] = toPx(-R, R, size); [bx, by] = toPx(R, R, size);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  [ax, ay] = toPx(-R, -R, size); [bx, by] = toPx(-R, R, size);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  [ax, ay] = toPx(R, -R, size); [bx, by] = toPx(R, R, size);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  // crosses
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, size); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(size, cy); ctx.stroke();
  // roundabout
  const lanePx = CITY.roundabout.lane * ((size - 16) / (RANGE * 2));
  ctx.fillStyle = '#5B4E86';
  ctx.beginPath(); ctx.arc(cx, cy, lanePx, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1E7A66';
  ctx.beginPath(); ctx.arc(cx, cy, CITY.roundabout.island * ((size - 16) / (RANGE * 2)), 0, Math.PI * 2); ctx.fill();

  // stage dots
  for (const s of STAGES) {
    const [px, py] = toPx(s.pos.x, s.pos.z, size);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(px, py, s.id === nearStageId ? 4.6 : 3.2, 0, Math.PI * 2); ctx.fill();
    if (s.id === nearStageId) {
      ctx.strokeStyle = '#FFF1DC'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 7 + Math.sin(time * 4) * 0.8, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // bus blips
  for (const b of buses) {
    if (!b.def) continue;
    const [px, py] = toPx(b.x, b.z, size);
    const col = RARITY[b.def.rarity].color;
    const pulse = b.def.spawnWindow === 'night' ? 0.6 + 0.4 * Math.sin(time * 5 + b.x) : 1;
    ctx.fillStyle = col;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#14092B'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(px, py, 3.4 + (b.def.rarity === 'mythic' ? 1 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (pulse < 1) {
      ctx.globalAlpha = (1 - pulse) * 0.8;
      ctx.beginPath(); ctx.arc(px, py, 5 + (1 - pulse) * 4, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // player arrow
  if (player) {
    const [px, py] = toPx(player.x, player.z, size);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.PI - yaw);
    ctx.fillStyle = '#FFF1DC';
    ctx.strokeStyle = '#14092B';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2.5); ctx.lineTo(-5, 5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // north marker + frame
  ctx.fillStyle = '#FFD36E';
  ctx.font = '900 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, 11);
  ctx.strokeStyle = 'rgba(255, 169, 72, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  void STAGE_BY_ID;
}

export function nearestStageName(x, z, maxDist = 16) {
  let best = null;
  for (const s of STAGES) {
    const d = Math.hypot(s.pos.x - x, s.pos.z - z);
    if (d <= maxDist && (!best || d < best.d)) best = { d, stage: s };
  }
  return best ? best.stage : null;
}
