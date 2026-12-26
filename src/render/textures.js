// Small canvas helpers shared by signs, murals, liveries and plates. Everything in
// Grand Matatu Ride is drawn at runtime — there are no image files to load.

import * as THREE from 'three';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function canvasTex(canvas, { repeat = null, srgb = true, nearest = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
  t.needsUpdate = true;
  return t;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const FONT_STACK = '"Arial Black", "Trebuchet MS", Impact, "DejaVu Sans", sans-serif';

export function fitFont(ctx, text, maxWidth, startPx, weight = '900', family = FONT_STACK) {
  let size = startPx;
  do {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth || size <= 9) break;
    size -= 1;
  } while (size > 9);
  return size;
}

export function label(ctx, text, x, y, { size = 32, weight = '900', color = '#FFF1DC', stroke = '#14092B', strokeWidth = 6, align = 'left', baseline = 'alphabetic', maxWidth = null, family = FONT_STACK } = {}) {
  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (maxWidth) fitFont(ctx, text, maxWidth, size, weight, family);
  else ctx.font = `${weight} ${size}px ${family}`;
  if (stroke && strokeWidth) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// A tidy rectangular sign with an optional top accent bar and 1–4 lines of text.
export function signTexture({ width = 512, height = 192, bg = '#1B0F38', fg = '#FFF1DC', accent = '#FF4FA0', lines = [], border = true, accentBar = true, align = 'center' } = {}) {
  const c = makeCanvas(width, height);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  roundRect(ctx, 0, 0, width, height, 14);
  ctx.fill();
  if (accentBar) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 14);
    ctx.fillRect(0, height - 8, width, 8);
  }
  if (border) {
    ctx.lineWidth = 6;
    ctx.strokeStyle = accent;
    roundRect(ctx, 4, 4, width - 8, height - 8, 12);
    ctx.stroke();
  }
  const n = Math.max(1, lines.length);
  lines.forEach((line, i) => {
    const text = typeof line === 'string' ? line : line.text;
    const opts = typeof line === 'string' ? {} : line;
    const y = height * ((i + 0.5) / n) + (opts.dy || 0);
    const size = opts.size || Math.min(height / n * 0.7, 72);
    ctx.font = `900 ${size}px ${FONT_STACK}`;
    const maxW = width - 36;
    const x = align === 'center' ? width / 2 : 20;
    label(ctx, text, x, y, { size, color: opts.color || fg, stroke: null, align, baseline: 'middle', maxWidth: maxW });
  });
  return canvasTex(c);
}

// Text plate for a matatu's destination board: dark board, amber dot-matrix-ish text.
export function destinationTexture(routeNo, destination) {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B0716';
  roundRect(ctx, 0, 0, 512, 128, 10);
  ctx.fill();
  ctx.strokeStyle = '#3A2A66';
  ctx.lineWidth = 4;
  roundRect(ctx, 3, 3, 506, 122, 8);
  ctx.stroke();
  ctx.fillStyle = '#FFA948';
  fitFont(ctx, routeNo, 150, 86);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(routeNo, 22, 68);
  ctx.fillStyle = '#FF4FA0';
  ctx.fillRect(168, 22, 6, 84);
  ctx.fillStyle = '#FFD36E';
  fitFont(ctx, destination.toUpperCase(), 310, 58);
  ctx.fillText(destination.toUpperCase(), 190, 68);
  return canvasTex(c);
}

export function plateTexture(text) {
  const c = makeCanvas(256, 80);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF1DC';
  roundRect(ctx, 0, 0, 256, 80, 8);
  ctx.fill();
  ctx.strokeStyle = '#14092B';
  ctx.lineWidth = 6;
  roundRect(ctx, 5, 5, 246, 70, 8);
  ctx.stroke();
  label(ctx, text, 128, 42, { size: 40, color: '#14092B', stroke: null, align: 'center', baseline: 'middle', maxWidth: 230 });
  return canvasTex(c);
}

export function starPath(ctx, cx, cy, points, outer, inner, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rotation + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
