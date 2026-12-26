// Every matatu's personality in paint: mural motifs, side liveries, tailgate art and
// the "nice chairs" seat fabrics. All drawn on 2D canvases at runtime and cached.

import { makeCanvas, canvasTex, roundRect, label, fitFont, destinationTexture, starPath } from './textures.js';
import { lighten, darken, mix, withAlpha } from '../core/palette.js';

export const MATATU_MOTIFS = [
  'rooster', 'leaves', 'waves', 'savanna', 'skyline', 'flames', 'speech', 'knight', 'equalizer',
  'kudu', 'eagle', 'rhino', 'comet', 'ninja', 'peacock', 'lion', 'disco', 'titan', 'geometric',
  'ghost', 'crown', 'moon', 'star',
];

export const SEAT_PATTERNS = ['kikoi', 'waves', 'leaves', 'chevron', 'checker', 'stars', 'equalizer', 'flames', 'feathers', 'disco'];

const FONT = '"Arial Black", "Trebuchet MS", Impact, "DejaVu Sans", sans-serif';
const texCache = new Map();

// ---------------------------------------------------------------------------
// Mural motifs (drawn into a square-ish box centred at cx, cy, roughly s wide)
// ---------------------------------------------------------------------------
function flame(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.5);
  ctx.bezierCurveTo(x - s * 0.45, y + s * 0.35, x - s * 0.3, y - s * 0.1, x - s * 0.05, y - s * 0.5);
  ctx.bezierCurveTo(x - s * 0.05, y - s * 0.15, x + s * 0.2, y - s * 0.2, x + s * 0.12, y - s * 0.55);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 0.2, x + s * 0.45, y + s * 0.35, x, y + s * 0.5);
  ctx.closePath();
  ctx.fill();
}

function leaf(ctx, x, y, len, wid, rot, color, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = Math.max(1, wid * 0.12);
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(len - 2, 0); ctx.stroke();
  }
  ctx.restore();
}

export function drawMotif(ctx, motif, cx, cy, s, colors) {
  const { accent, trim, body, glow } = colors;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  switch (motif) {
    case 'rooster': {
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(cx - s * 0.05, cy + s * 0.1, s * 0.3, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.15, cy - s * 0.05); ctx.lineTo(cx + s * 0.38, cy - s * 0.14); ctx.lineTo(cx + s * 0.2, cy + s * 0.08); ctx.closePath(); ctx.fill(); // tail
      ctx.fillStyle = trim;
      ctx.beginPath(); ctx.arc(cx + s * 0.2, cy - s * 0.16, s * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + s * (0.12 + i * 0.05), cy - s * (0.28 + (i % 2) * 0.04), s * 0.045, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = trim;
      ctx.beginPath(); ctx.moveTo(cx + s * 0.31, cy - s * 0.17); ctx.lineTo(cx + s * 0.42, cy - s * 0.12); ctx.lineTo(cx + s * 0.31, cy - s * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#14092B'; ctx.beginPath(); ctx.arc(cx + s * 0.24, cy - s * 0.19, s * 0.022, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'leaves': {
      const cols = [accent, trim, lighten(body, 0.3), accent];
      for (let i = 0; i < 7; i++) leaf(ctx, cx - s * 0.35 + (i % 2) * s * 0.15, cy + s * 0.32 - i * s * 0.11, s * 0.55, s * 0.13, -0.9 + i * 0.27, cols[i % cols.length], darken(body, 0.25));
      break;
    }
    case 'waves': {
      for (let w = 0; w < 3; w++) {
        ctx.strokeStyle = [accent, trim, glow][w];
        ctx.lineWidth = s * 0.07;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const x = cx - s * 0.45 + (s * 0.9 * i) / 24;
          const y = cy - s * 0.18 + w * s * 0.18 + Math.sin(i * 0.8 + w * 0.7) * s * 0.06;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'savanna': {
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx + s * 0.22, cy - s * 0.2, s * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.35, cy + s * 0.4); ctx.lineTo(cx - s * 0.3, cy - s * 0.05); ctx.lineTo(cx - s * 0.24, cy + s * 0.4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - s * 0.28, cy - s * 0.14, s * 0.3, s * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - s * 0.45, cy + s * 0.4, s * 0.9, s * 0.035);
      ctx.fillStyle = trim;
      ctx.beginPath(); ctx.ellipse(cx + s * 0.05, cy + s * 0.2, s * 0.12, s * 0.07, 0, 0, Math.PI * 2); ctx.fill(); // giraffe-ish blob
      for (let i = 0; i < 3; i++) ctx.fillRect(cx - s * 0.02 + i * s * 0.06, cy + s * 0.26, s * 0.025, s * 0.15);
      break;
    }
    case 'skyline': {
      const bars = [0.32, 0.5, 0.38, 0.68, 0.44, 0.56, 0.3];
      bars.forEach((h, i) => {
        ctx.fillStyle = i === 3 ? accent : [trim, glow, darken(body, 0.2)][i % 3];
        const bw = s * 0.1;
        ctx.fillRect(cx - s * 0.4 + i * (s * 0.8 / bars.length), cy + s * 0.38 - s * h * 0.8, bw, s * h * 0.8);
        if (i === 3) { ctx.beginPath(); ctx.moveTo(cx - s * 0.4 + i * (s * 0.8 / bars.length) - 4, cy + s * 0.38 - s * h * 0.8); ctx.lineTo(cx - s * 0.4 + i * (s * 0.8 / bars.length) + bw / 2, cy + s * 0.38 - s * h * 0.8 - s * 0.14); ctx.lineTo(cx - s * 0.4 + i * (s * 0.8 / bars.length) + bw + 4, cy + s * 0.38 - s * h * 0.8); ctx.closePath(); ctx.fillStyle = glow; ctx.fill(); }
      });
      break;
    }
    case 'flames': {
      for (let i = 0; i < 4; i++) flame(ctx, cx - s * 0.33 + i * s * 0.22, cy + (i % 2 ? s * 0.08 : -s * 0.04), s * (0.55 - (i % 2) * 0.1), i % 2 ? accent : glow);
      break;
    }
    case 'speech': {
      const bubbles = [[-0.2, -0.08, 0.34, accent, 'SHENG!'], [0.16, 0.14, 0.3, trim, 'POA'], [-0.05, 0.26, 0.24, glow, 'TAO']];
      for (const [dx, dy, w, col, word] of bubbles) {
        ctx.fillStyle = col;
        roundRect(ctx, cx + dx * s - w * s * 0.5, cy + dy * s - w * s * 0.3, w * s, w * s * 0.6, s * 0.06);
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx + dx * s - s * 0.06, cy + dy * s + w * s * 0.28); ctx.lineTo(cx + dx * s - s * 0.13, cy + dy * s + w * s * 0.45); ctx.lineTo(cx + dx * s + s * 0.02, cy + dy * s + w * s * 0.28); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#14092B';
        ctx.font = `900 ${Math.max(10, s * 0.13)}px ${FONT}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(word, cx + dx * s, cy + dy * s - w * s * 0.02);
      }
      break;
    }
    case 'knight': {
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.26, cy - s * 0.28); ctx.lineTo(cx + s * 0.26, cy - s * 0.28); ctx.lineTo(cx + s * 0.26, cy + s * 0.08); ctx.quadraticCurveTo(cx, cy + s * 0.5, cx - s * 0.26, cy + s * 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(cx - s * 0.04, cy - s * 0.26, s * 0.08, s * 0.54); ctx.fillRect(cx - s * 0.2, cy - s * 0.08, s * 0.4, s * 0.08);
      ctx.strokeStyle = glow; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'equalizer': {
      const hs = [0.3, 0.62, 0.42, 0.8, 0.5, 0.92, 0.36, 0.7, 0.28];
      hs.forEach((h, i) => {
        ctx.fillStyle = [accent, trim, glow][i % 3];
        ctx.fillRect(cx - s * 0.42 + i * s * 0.095, cy + s * 0.4 - s * h * 0.82, s * 0.065, s * h * 0.82);
      });
      break;
    }
    case 'kudu': {
      ctx.strokeStyle = trim; ctx.lineWidth = s * 0.05;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * s * 0.1, cy - s * 0.05);
        ctx.bezierCurveTo(cx + dir * s * 0.14, cy - s * 0.34, cx + dir * s * 0.38, cy - s * 0.36, cx + dir * s * 0.34, cy - s * 0.5);
        ctx.stroke();
      }
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.08, s * 0.13, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.33, s * 0.07, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx - s * 0.055, cy + s * 0.03, s * 0.022, 0, Math.PI * 2); ctx.arc(cx + s * 0.055, cy + s * 0.03, s * 0.022, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'eagle': {
      ctx.fillStyle = accent;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.05);
        ctx.quadraticCurveTo(cx + dir * s * 0.35, cy - s * 0.4, cx + dir * s * 0.48, cy - s * 0.05);
        ctx.quadraticCurveTo(cx + dir * s * 0.28, cy - s * 0.12, cx + dir * s * 0.22, cy + s * 0.12);
        ctx.quadraticCurveTo(cx + dir * s * 0.12, cy, cx, cy + s * 0.2);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = trim; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.1, s * 0.1, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow; ctx.beginPath(); ctx.moveTo(cx - s * 0.05, cy - s * 0.08); ctx.lineTo(cx, cy - s * 0.02); ctx.lineTo(cx + s * 0.05, cy - s * 0.08); ctx.closePath(); ctx.fill();
      break;
    }
    case 'rhino': {
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(cx - s * 0.05, cy + s * 0.1, s * 0.33, s * 0.21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + s * 0.28, cy + s * 0.04, s * 0.16, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.38, cy - s * 0.02); ctx.lineTo(cx + s * 0.5, cy - s * 0.3); ctx.lineTo(cx + s * 0.3, cy - s * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(cx - s * 0.28, cy + s * 0.24, s * 0.1, s * 0.18); ctx.fillRect(cx - s * 0.06, cy + s * 0.24, s * 0.1, s * 0.18); ctx.fillRect(cx + s * 0.16, cy + s * 0.24, s * 0.1, s * 0.18);
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx + s * 0.3, cy + s * 0.02, s * 0.025, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = glow; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.arc(cx - s * 0.1, cy + s * 0.08, s * 0.17, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case 'comet': {
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx + s * 0.22, cy - s * 0.16, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = s * 0.055;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx + s * 0.1, cy - s * 0.06 + i * s * 0.04); ctx.lineTo(cx - s * 0.46 + i * s * 0.05, cy + s * 0.42 - i * s * 0.08); ctx.stroke(); }
      ctx.fillStyle = trim;
      for (let i = 0; i < 6; i++) { starPath(ctx, cx - s * 0.4 + i * s * 0.11, cy - s * 0.3 + (i % 3) * s * 0.17, 4, s * 0.04, s * 0.015); ctx.fill(); }
      break;
    }
    case 'ninja': {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = body === '#1B0F38' ? '#2A1A4E' : '#14092B'; ctx.fillRect(cx - s * 0.3, cy - s * 0.08, s * 0.6, s * 0.14);
      ctx.fillStyle = trim; ctx.beginPath(); ctx.ellipse(cx - s * 0.11, cy - s * 0.01, s * 0.06, s * 0.03, -0.2, 0, Math.PI * 2); ctx.ellipse(cx + s * 0.11, cy - s * 0.01, s * 0.06, s * 0.03, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy - s * 0.21, s * 0.05, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'peacock': {
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.32;
        ctx.save(); ctx.translate(cx, cy + s * 0.3); ctx.rotate(a + Math.PI / 2);
        leaf(ctx, 0, 0, s * 0.62, s * 0.11, 0, [accent, trim, glow][i % 3], null);
        ctx.fillStyle = trim; ctx.beginPath(); ctx.ellipse(s * 0.4, 0, s * 0.08, s * 0.06, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(s * 0.42, 0, s * 0.03, s * 0.03, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.3, s * 0.07, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lion': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const r = i % 2 ? s * 0.34 : s * 0.46; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(cx, cy, s * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14092B'; ctx.beginPath(); ctx.arc(cx - s * 0.09, cy - s * 0.05, s * 0.028, 0, Math.PI * 2); ctx.arc(cx + s * 0.09, cy - s * 0.05, s * 0.028, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - s * 0.05, cy + s * 0.06); ctx.lineTo(cx + s * 0.05, cy + s * 0.06); ctx.lineTo(cx, cy + s * 0.12); ctx.closePath(); ctx.fill();
      break;
    }
    case 'disco': {
      const tile = s * 0.14;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
        ctx.fillStyle = (i + j) % 2 ? accent : (i % 3 === 0 ? trim : glow);
        ctx.fillRect(cx - tile * 2.5 + i * tile, cy - tile * 2.5 + j * tile, tile - 2, tile - 2);
      }
      ctx.fillStyle = '#FFF1DC'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.11, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'titan': {
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.4, cy + s * 0.4); ctx.lineTo(cx - s * 0.3, cy - s * 0.12); ctx.quadraticCurveTo(cx - s * 0.05, cy - s * 0.36, cx, cy - s * 0.1); ctx.quadraticCurveTo(cx + s * 0.05, cy - s * 0.36, cx + s * 0.3, cy - s * 0.12); ctx.lineTo(cx + s * 0.4, cy + s * 0.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(cx, cy - s * 0.28, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow; ctx.fillRect(cx - s * 0.26, cy - s * 0.02, s * 0.52, s * 0.06); ctx.fillRect(cx - s * 0.04, cy - s * 0.25, s * 0.08, s * 0.6);
      break;
    }
    case 'geometric': {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(cx - s * 0.36, cy + s * 0.34); ctx.lineTo(cx - s * 0.06, cy - s * 0.36); ctx.lineTo(cx + s * 0.14, cy + s * 0.34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx + s * 0.2, cy + s * 0.12, s * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = trim; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(cx + s * 0.2, cy + s * 0.12, s * 0.3, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = trim; ctx.fillRect(cx - s * 0.4, cy - s * 0.38, s * 0.22, s * 0.12);
      break;
    }
    case 'ghost': {
      ctx.fillStyle = withAlpha(trim, 0.92);
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.08, s * 0.26, Math.PI, 0);
      ctx.lineTo(cx + s * 0.26, cy + s * 0.3);
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(cx + s * (0.26 - (i + 0.5) * 0.13), cy + s * (i % 2 ? 0.22 : 0.4), cx + s * (0.26 - (i + 1) * 0.13), cy + s * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#14092B'; ctx.beginPath(); ctx.ellipse(cx - s * 0.09, cy - s * 0.1, s * 0.045, s * 0.06, 0, 0, Math.PI * 2); ctx.ellipse(cx + s * 0.09, cy - s * 0.1, s * 0.045, s * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.06, s * 0.05, s * 0.035, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'crown': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.34, cy + s * 0.22); ctx.lineTo(cx - s * 0.4, cy - s * 0.18); ctx.lineTo(cx - s * 0.16, cy + s * 0.02); ctx.lineTo(cx, cy - s * 0.3); ctx.lineTo(cx + s * 0.16, cy + s * 0.02); ctx.lineTo(cx + s * 0.4, cy - s * 0.18); ctx.lineTo(cx + s * 0.34, cy + s * 0.22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(cx - s * 0.34, cy + s * 0.22, s * 0.68, s * 0.09);
      ctx.fillStyle = glow; for (const dx of [-0.34, 0, 0.34]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + (dx === 0 ? -s * 0.31 : -s * 0.2), s * 0.055, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#14092B'; ctx.beginPath(); ctx.arc(cx - s * 0.1, cy + s * 0.11, s * 0.035, 0, Math.PI * 2); ctx.arc(cx + s * 0.1, cy + s * 0.11, s * 0.035, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moon': {
      ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(cx, cy, s * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx + s * 0.13, cy - s * 0.08, s * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow;
      for (let i = 0; i < 5; i++) { starPath(ctx, cx - s * 0.3 + (i * 0.17) * s, cy + s * 0.25 - (i % 3) * s * 0.22, 4, s * 0.045, s * 0.016); ctx.fill(); }
      break;
    }
    case 'star':
    default: {
      ctx.fillStyle = glow; starPath(ctx, cx, cy, 8, s * 0.44, s * 0.2, 0); ctx.fill();
      ctx.fillStyle = trim; starPath(ctx, cx, cy, 8, s * 0.3, s * 0.13, Math.PI / 8); ctx.fill();
      ctx.fillStyle = accent; starPath(ctx, cx, cy, 5, s * 0.19, s * 0.08); ctx.fill();
      break;
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Side livery: 1024 × 192, wraps the lower body panel on each flank.
// ---------------------------------------------------------------------------
export function makeSideTexture(def) {
  const key = `${def.id}:side`;
  if (texCache.has(key)) return texCache.get(key);
  const W = 1024, H = 192;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const { body, accent, trim, glow, glow2 } = def.colors;

  ctx.fillStyle = body; ctx.fillRect(0, 0, W, H);
  // sweeping accent band
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.62); ctx.lineTo(W * 0.42, H * 0.42); ctx.lineTo(W * 0.72, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = withAlpha(glow, 0.9);
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.86); ctx.lineTo(W * 0.6, H * 0.7); ctx.lineTo(W, H * 0.78); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // top trim line
  ctx.fillStyle = trim; ctx.fillRect(0, 0, W, 8);
  ctx.fillStyle = glow2; ctx.fillRect(0, 10, W, 3);

  // motif at left
  ctx.save();
  ctx.translate(120, H * 0.52);
  ctx.fillStyle = withAlpha(darken(body, 0.35), 0.55);
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, Math.PI * 2); ctx.fill();
  drawMotif(ctx, def.motif, 0, 2, 128, def.colors);
  ctx.restore();

  // name script
  label(ctx, def.name.toUpperCase(), 236, 94, { size: 58, color: trim, stroke: '#14092B', strokeWidth: 9, maxWidth: 560 });
  // slogan
  label(ctx, def.slogan, 238, 142, { size: 30, color: '#14092B', stroke: trim, strokeWidth: 7, maxWidth: 500, weight: '800' });
  // route pill
  ctx.fillStyle = '#14092B';
  roundRect(ctx, W - 196, 34, 170, 62, 16); ctx.fill();
  ctx.strokeStyle = glow; ctx.lineWidth = 5; roundRect(ctx, W - 196, 34, 170, 62, 16); ctx.stroke();
  label(ctx, def.routeNo, W - 111, 72, { size: 46, color: glow, stroke: null, align: 'center', baseline: 'middle', maxWidth: 150 });
  ctx.fillStyle = trim;
  ctx.font = `800 17px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(def.destination.toUpperCase().slice(0, 22), W - 111, 118);
  // 14-seater badge
  ctx.fillStyle = withAlpha('#14092B', 0.8);
  roundRect(ctx, 236, 156, 130, 24, 8); ctx.fill();
  ctx.fillStyle = glow2; ctx.font = `800 14px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('14 SEATER · NAIROBI', 246, 169);

  const tex = canvasTex(c);
  texCache.set(key, tex);
  return tex;
}

// Tailgate + rear-window art: 512 × 256. Top half is the slogan window, bottom the tailgate.
export function makeRearTexture(def) {
  const key = `${def.id}:rear`;
  if (texCache.has(key)) return texCache.get(key);
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const { body, accent, trim, glow } = def.colors;

  ctx.fillStyle = body; ctx.fillRect(0, 0, W, H);
  // window area
  ctx.fillStyle = '#0B1220';
  roundRect(ctx, 28, 18, W - 56, 104, 14); ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 5; roundRect(ctx, 28, 18, W - 56, 104, 14); ctx.stroke();
  label(ctx, def.slogan.toUpperCase(), W / 2, 72, { size: 40, color: glow, stroke: '#14092B', strokeWidth: 7, align: 'center', baseline: 'middle', maxWidth: W - 96 });

  // tailgate
  label(ctx, def.name.toUpperCase(), W / 2, 168, { size: 38, color: trim, stroke: '#14092B', strokeWidth: 8, align: 'center', baseline: 'middle', maxWidth: W - 60 });
  ctx.fillStyle = accent; ctx.fillRect(28, 196, W - 56, 8);
  ctx.fillStyle = withAlpha('#14092B', 0.8);
  roundRect(ctx, 28, 212, 200, 30, 8); ctx.fill();
  ctx.fillStyle = trim; ctx.font = `800 17px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`${def.routeNo} · ${def.destination.toUpperCase().slice(0, 16)}`, 38, 228);

  const tex = canvasTex(c);
  texCache.set(key, tex);
  return tex;
}

// ---------------------------------------------------------------------------
// Seat fabric: 160 × 160, tileable, cached per matatu id.
// ---------------------------------------------------------------------------
export function makeSeatPattern(def, tile = 2) {
  const key = `${def.id}:seat:${tile}`;
  if (texCache.has(key)) return texCache.get(key);
  const S = 160;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const { a, b, c: colC } = def.seat;
  ctx.fillStyle = b; ctx.fillRect(0, 0, S, S);

  const pat = def.seat.pattern;
  if (pat === 'kikoi') {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 3 === 0 ? a : (i % 3 === 1 ? colC : b);
      ctx.fillRect(0, i * 20, S, 12);
      ctx.fillStyle = a; ctx.fillRect(0, i * 20 + 14, S, 2);
    }
  } else if (pat === 'waves') {
    ctx.strokeStyle = a; ctx.lineWidth = 8;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      for (let x = 0; x <= S; x += 8) ctx.lineTo(x, row * 40 + 20 + Math.sin((x / S) * Math.PI * 4 + row) * 10);
      ctx.stroke();
    }
    ctx.fillStyle = colC;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc((i % 3) * 50 + 25, Math.floor(i / 3) * 80 + 40, 5, 0, Math.PI * 2); ctx.fill(); }
  } else if (pat === 'leaves') {
    for (let i = 0; i < 8; i++) leaf(ctx, (i % 4) * 40 + 8, Math.floor(i / 4) * 80 + 30 + (i % 2) * 20, 34, 11, (i % 2 ? -0.7 : 0.7) + (i % 4) * 0.4, i % 3 === 0 ? colC : a, b);
  } else if (pat === 'chevron') {
    ctx.lineWidth = 12;
    for (let row = 0; row < 5; row++) {
      ctx.strokeStyle = row % 2 ? a : colC;
      ctx.beginPath();
      for (let x = -20; x <= S + 20; x += 40) { const y = row * 34 + 16 + ((x / 40) % 2 === 0 ? -10 : 10); if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    }
  } else if (pat === 'checker') {
    const t = 26;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      ctx.fillStyle = (i + j) % 2 ? a : (i % 3 === 0 ? colC : b);
      ctx.fillRect(i * t, j * t, t, t);
    }
  } else if (pat === 'stars') {
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? a : colC; starPath(ctx, (i % 3) * 54 + 26, Math.floor(i / 3) * 54 + 26, 5, 14, 6); ctx.fill(); }
  } else if (pat === 'equalizer') {
    for (let j = 0; j < 16; j++) {
      const h = 20 + ((j * 37) % 100);
      ctx.fillStyle = j % 3 === 0 ? a : (j % 3 === 1 ? colC : b);
      ctx.fillRect(j * 10, S - h, 7, h);
    }
  } else if (pat === 'flames') {
    for (let i = 0; i < 6; i++) flame(ctx, 20 + (i % 3) * 55 + (i > 2 ? 25 : 0), 45 + Math.floor(i / 3) * 75, 62, i % 2 ? a : colC);
  } else if (pat === 'feathers') {
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate((i % 4) * 42 + 20, Math.floor(i / 4) * 80 + 40); ctx.rotate(0.5);
      leaf(ctx, 0, 0, 44, 13, 0, i % 2 ? a : colC, null);
      ctx.fillStyle = b; ctx.beginPath(); ctx.ellipse(30, 0, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else { // disco
    const t = 32;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      ctx.fillStyle = (i + j) % 2 ? a : colC;
      ctx.fillRect(i * t, j * t, t, t);
      ctx.fillStyle = withAlpha('#FFF1DC', 0.6);
      ctx.fillRect(i * t + 5, j * t + 5, 8, 8);
    }
  }
  const tex = canvasTex(c, { repeat: [tile, tile] });
  texCache.set(key, tex);
  return tex;
}

// Destination board texture (route number + destination), cached.
export function makeDestinationTexture(def) {
  const key = `${def.id}:dest`;
  if (texCache.has(key)) return texCache.get(key);
  const tex = destinationTexture(def.routeNo, def.destination);
  texCache.set(key, tex);
  return tex;
}

export function motifCount() { return MATATU_MOTIFS.length; }
export function clearTextureCache() { texCache.clear(); }
