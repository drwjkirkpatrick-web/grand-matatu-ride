// Die-cut sticker artwork as a standalone SVG string — one per matatu. Used in the
// Collector's Book grid, the detail panel and the printable sheet. Pure string → easy
// to test in Node (no DOM needed).

import { RARITY } from '../core/palette.js';
import { formatRideDate } from '../game/collection.js';

export const STICKER_VIEWBOX = '0 0 300 360';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

// Scalloped "die-cut" outline: alternate between outer and inner radius around a circle.
export function scallopPath(cx, cy, rOuter, rInner, lobes = 28) {
  const pts = [];
  for (let i = 0; i < lobes * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i * Math.PI) / lobes - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}

function splitName(name) {
  const up = name.toUpperCase();
  if (up.length <= 12) return [up];
  const words = up.split(' ');
  if (words.length === 1) return [up];
  // split near the middle word boundary
  let best = 0, bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

function miniBus(def) {
  const c = def.colors;
  return `
  <g transform="translate(78 196)">
    <rect x="0" y="18" width="144" height="46" rx="10" fill="${c.body}" stroke="#14092B" stroke-width="4"/>
    <rect x="14" y="4" width="116" height="36" rx="8" fill="${c.body}" stroke="#14092B" stroke-width="4"/>
    <rect x="22" y="11" width="38" height="20" rx="4" fill="#0E1A30"/>
    <rect x="66" y="11" width="26" height="20" rx="4" fill="${c.glow}"/>
    <rect x="98" y="11" width="24" height="20" rx="4" fill="#0E1A30"/>
    <rect x="2" y="46" width="140" height="8" fill="${c.accent}"/>
    <rect x="118" y="20" width="4" height="40" fill="${c.trim}"/>
    <circle cx="32" cy="66" r="14" fill="#14092B"/><circle cx="32" cy="66" r="6" fill="${c.trim}"/>
    <circle cx="112" cy="66" r="14" fill="#14092B"/><circle cx="112" cy="66" r="6" fill="${c.trim}"/>
    <circle cx="10" cy="26" r="5" fill="${c.glow2}"/><circle cx="134" cy="26" r="5" fill="${c.glow2}"/>
  </g>`;
}

export function stickerSvg(def, record = null) {
  const r = RARITY[def.rarity];
  const c = def.colors;
  const id = def.id;
  const lines = splitName(def.name);
  const size1 = lines.length > 1 ? 30 : 36;
  const nameY = lines.length > 1 ? [130, 162] : [148];
  const date = record ? formatRideDate(record.firstRideAt) : '';
  const count = record && record.count ? record.count : 0;
  const ribbonY = 322;
  const stripes = [0, 1, 2, 3, 4].map((i) => `<rect x="-40" y="${60 + i * 54}" width="380" height="14" fill="${def.seat.a}" opacity="0.10" transform="rotate(-20 150 180)"/>`).join('');
  const chips = [c.body, c.accent, c.trim, c.glow, c.glow2].map((col, i) => `<circle cx="${96 + i * 27}" cy="304" r="9" fill="${col}" stroke="#14092B" stroke-width="2.5"/>`).join('');
  const pillText = `${def.routeNo} · ${def.destination.toUpperCase()}`;
  const pillFont = Math.max(10, Math.min(17, Math.floor(3000 / Math.max(10, pillText.length * 1.95))));
  const proof = record
    ? `PROOF OF RIDE · ${date}${count > 1 ? ` · ×${count}` : ''}`
    : 'PROOF OF RIDE';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${STICKER_VIEWBOX}" class="sticker-svg" data-matatu="${esc(id)}" role="img" aria-label="${esc(def.name)} sticker">
  <defs>
    <linearGradient id="bg-${esc(id)}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2B1055"/><stop offset="0.55" stop-color="#4A1E6E"/><stop offset="1" stop-color="#14092B"/>
    </linearGradient>
    <clipPath id="clip-${esc(id)}"><path d="${scallopPath(150, 168, 128, 121, 28)}"/></clipPath>
  </defs>
  <path d="${scallopPath(150, 172, 142, 133, 28)}" fill="#14092B"/>
  <path d="${scallopPath(150, 168, 132, 124, 28)}" fill="${r.color}" stroke="#14092B" stroke-width="5"/>
  <path d="${scallopPath(150, 168, 122, 118, 28)}" fill="url(#bg-${esc(id)})" stroke="#14092B" stroke-width="3"/>
  <g clip-path="url(#clip-${esc(id)})">${stripes}</g>
  <rect x="60" y="34" width="180" height="30" rx="15" fill="${r.color}" stroke="#14092B" stroke-width="3.5"/>
  <text x="150" y="55" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16" letter-spacing="2" fill="${r.ink}">${esc(r.label.toUpperCase())} · MATATU</text>
  <circle cx="150" cy="96" r="17" fill="${c.accent}" stroke="#14092B" stroke-width="3"/>
  <text x="150" y="103" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="20" fill="#14092B">${esc(def.name.charAt(0).toUpperCase())}</text>
  ${lines.map((ln, i) => `<text x="150" y="${nameY[i]}" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="${size1}" fill="#FFF1DC" stroke="#14092B" stroke-width="5" paint-order="stroke" letter-spacing="0.5">${esc(ln)}</text>`).join('')}
  <rect x="62" y="172" width="176" height="30" rx="15" fill="#14092B" stroke="${c.glow}" stroke-width="2.5"/>
  <text x="150" y="193" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="${pillFont}" fill="${c.glow}">${esc(def.routeNo)} · ${esc(def.destination.toUpperCase())}</text>
  ${miniBus(def)}
  <text x="150" y="278" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="15" fill="${c.glow2}">“${esc(def.slogan)}”</text>
  ${chips}
  <rect x="36" y="${ribbonY}" width="228" height="28" rx="14" fill="${r.color}" stroke="#14092B" stroke-width="3.5"/>
  <text x="150" y="${ribbonY + 19}" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="13" letter-spacing="1" fill="${r.ink}">${esc(proof.toUpperCase())}</text>
</svg>`;
}

// Deterministic check used by tests: a sticker's fingerprint.
export function stickerFingerprint(def, record = null) {
  return stickerSvg(def, record).length + ':' + def.id;
}
