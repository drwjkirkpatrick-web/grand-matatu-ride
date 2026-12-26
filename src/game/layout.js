// Pure city planning: reserved landmark plots, the list of shop-house lots around the
// four CBD blocks, and helper maths. No THREE here, so tests can pin the layout.

import { CITY } from '../data/city.js';
import { makeRng } from '../core/rng.js';

// Footprints (world x/z) of the hand-built landmarks. Shop-house lots never overlap these.
export const LANDMARKS = Object.freeze({
  kencomHouse: { x0: -62, x1: -40, z0: 16, z1: 32, h: 24, name: 'Kencom House', reserve: true },
  jeevanjee: { x0: -64, x1: -40, z0: -60, z1: -34, h: 0, name: 'Jeevanjee Gardens', reserve: true },
  theatre: { x0: -36, x1: -16, z0: -68, z1: -52, h: 13, name: 'Kenya National Theatre', reserve: true },
  hilton: { x0: 18, x1: 42, z0: -68, z1: -52, h: 46, name: 'Hilton Nairobi', reserve: true },
  khoja: { x0: 16, x1: 30, z0: -30, z1: -16, h: 18, name: 'Khoja Mosque', reserve: true },
  terminus: { x0: 24, x1: 66, z0: 44, z1: 68, h: 9, name: 'Country Bus Station', reserve: true },
});

export const SHOP_NAMES = [
  'MAMA NJERI STORES', 'TAO PHONES', 'HAIR SALON', 'BUTCHERY', 'CYBER CAFE', 'HOTEL KENYA',
  'SACCO OFFICE', 'UNGA & OIL', 'M-PESA AGENT', 'TAILOR', 'BOOKSHOP', 'SAMOSA HOT',
  'DUKA LA DAWA', 'SOLAR & LIGHTS', 'SHOE REPAIR', 'MATATU SPARES',
];

export const FACADE_COLORS = ['#813DBB', '#4C5FCA', '#CC46A0', '#F76685', '#FF885F', '#19C3C0', '#FFD36E', '#FFF1DC', '#6A5E8C', '#3D3558', '#B5537A', '#4F8F8C'];

export function rectsOverlap(a, b, pad = 0) {
  return a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.z0 < b.z1 + pad && a.z1 > b.z0 - pad;
}

export function lotAABB(lot) {
  const hw = lot.w / 2, hd = lot.d / 2;
  return lot.rotHalf
    ? { x0: lot.cx - hd, x1: lot.cx + hd, z0: lot.cz - hw, z1: lot.cz + hw }
    : { x0: lot.cx - hw, x1: lot.cx + hw, z0: lot.cz - hd, z1: lot.cz + hd };
}

export function landmarkAABBs() {
  return Object.entries(LANDMARKS)
    .filter(([, l]) => l.h > 0 && l.id !== 'jeevanjee')
    .map(([id, l]) => ({ id, x0: l.x0, x1: l.x1, z0: l.z0, z1: l.z1 }));
}

export function computeLots(seed = 'nairobi') {
  const rng = makeRng(`lots|${seed}`);
  const lots = [];
  const reserved = Object.values(LANDMARKS).filter((l) => l.reserve);

  for (const block of CITY.blocks) {
    // Each edge: frontage runs along one axis, depth pushes into the block.
    const edges = [
      { edge: 'north', rotY: Math.PI, rotHalf: false, start: block.x0, end: block.x1, alongX: true, outward: -1 },
      { edge: 'south', rotY: 0, rotHalf: false, start: block.x0, end: block.x1, alongX: true, outward: 1 },
      { edge: 'west', rotY: -Math.PI / 2, rotHalf: true, start: block.z0, end: block.z1, alongX: false, outward: -1 },
      { edge: 'east', rotY: Math.PI / 2, rotHalf: true, start: block.z0, end: block.z1, alongX: false, outward: 1 },
    ];
    let counter = 0;
    for (const e of edges) {
      // North/south edges keep clear of the block corners (the west/east lots own them),
      // so every corner is a small pavement plaza instead of two lots fighting for it.
      const trim = e.alongX ? 12.2 : 1.2;
      let cursor = e.start + trim;
      const limit = e.end - trim;
      while (cursor + 8.6 <= limit) {
        const w = Math.min(rng.range(9.0, 12.6), limit - cursor);
        if (w < 8.6) break;
        const d = rng.range(9, 12.5);
        const floors = rng.int(3, 7);
        const variant = rng.int(0, 7);
        const color = rng.pick(FACADE_COLORS);
        const accent = rng.pick(FACADE_COLORS.filter((c) => c !== color));
        const shop = rng.pick(SHOP_NAMES);
        const seedNum = rng.int(1, 99999);

        let rect, cx, cz;
        if (e.alongX) {
          const z0 = e.outward < 0 ? block.z0 : block.z1 - d;
          rect = { x0: cursor, x1: cursor + w, z0, z1: z0 + d };
          cx = cursor + w / 2; cz = z0 + d / 2;
        } else {
          const x0 = e.outward < 0 ? block.x0 : block.x1 - d;
          rect = { x0, x1: x0 + d, z0: cursor, z1: cursor + w };
          cx = x0 + d / 2; cz = cursor + w / 2;
        }
        const hitsReserved = reserved.some((r) => rectsOverlap(rect, r, 0.6));
        const hitsLot = lots.some((l) => rectsOverlap(rect, lotAABB(l), 0.2));
        if (!hitsReserved && !hitsLot) {
          lots.push({
            id: `${block.id}-${e.edge}-${counter++}`, block: block.id, edge: e.edge,
            cx: +cx.toFixed(2), cz: +cz.toFixed(2), w: +w.toFixed(2), d: +d.toFixed(2),
            rotY: e.rotY, rotHalf: e.rotHalf, floors, h: floors * 4, variant, color, accent, shop, seed: seedNum,
            frontDir: e.alongX ? { x: 0, z: e.outward } : { x: e.outward, z: 0 },
          });
        }
        cursor += w + rng.range(0.6, 1.6);
      }
    }
  }
  // Stable order keeps rendering deterministic.
  return lots.sort((a, b) => a.cx - b.cx || a.cz - b.cz);
}

// Simple point-in-rect used by props placement.
export function insideAny(x, z, rects, pad = 0) {
  return rects.some((r) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad);
}

export function collisionSolids(lots) {
  return [
    ...lots.map((l) => ({ ...lotAABB(l), id: l.id })),
    ...landmarkAABBs(),
    { id: 'kicc', x0: 78, x1: 108, z0: -108, z1: -78 },
  ];
}
