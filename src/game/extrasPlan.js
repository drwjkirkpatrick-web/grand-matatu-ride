// v0.2 world additions — five hand-placed clusters of new objects:
//   1. market   : produce stalls, mkokoteni handcarts, a water bowser, juicer & coconut stands
//   2. service  : matatu tyre-repair & wash bay in the SE block (x 16.4–23.6, z 45.4–58.6)
//   3. bridge   : pedestrian footbridge over Tom Mboya Street at z = -63
//   4. civic    : monument on the roundabout island, clock pillar, four flagpoles
//   5. court    : street-food court on the SE block's City Hall Way pavement (east of Ambassadeur)
// Pure data + helpers (no THREE) so the layout can be tested and the trees can keep clear.

import { CITY } from '../data/city.js';

const HALF_PI = Math.PI / 2;

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

export const EXTRAS = deepFreeze({
  market: {
    stalls: [
      { id: 'stall-veg', x: 12.8, z: -20.0, rotY: -HALF_PI, awning: '#FF4FA0', sign: 'FRESH VEG' },
      { id: 'stall-eggs', x: 12.8, z: -25.5, rotY: -HALF_PI, awning: '#FFD36E', sign: 'TUMA NA MAYAI' },
      { id: 'stall-fruit', x: 12.8, z: -31.0, rotY: -HALF_PI, awning: '#19C3C0', sign: 'MATUNDA' },
    ],
    handcarts: [
      { id: 'mkokoteni-1', x: 10.2, z: 18.0, rotY: 0.35 },
      { id: 'mkokoteni-2', x: -11.6, z: 39.2, rotY: -0.4 },
    ],
    bowser: { id: 'bowser', x: -12.7, z: 52.4, rotY: 0.08 },
    juicer: { id: 'juicer', x: 10.4, z: -10.4, rotY: -0.7 },
    coconut: { id: 'coconut', x: -10.4, z: -10.2, rotY: 0.75 },
  },
  service: {
    id: 'service-bay',
    x: 20, z: 52,
    rect: { x0: 16.4, x1: 23.6, z0: 45.4, z1: 58.6 },
    shell: { x: 20.7, z: 50.6, rotY: 0.12 },
    sign: { x: 18.3, z: 58.2, rotY: 0 }, // south edge, west side, facing the South Ring Road
    tyres: [{ x: 18.1, z: 47.4, n: 3 }, { x: 22.6, z: 47.6, n: 2 }, { x: 22.4, z: 54.6, n: 2 }],
    drums: [{ x: 17.6, z: 55.6 }, { x: 18.5, z: 56.3 }, { x: 17.9, z: 57.2 }],
    bench: { x: 22.8, z: 52.2, rotY: -HALF_PI },
    canopy: { x: 22.2, z: 52.4, w: 2.6, d: 4.6 },
  },
  bridge: {
    id: 'footbridge',
    z: -63, x0: -13.5, x1: 13.5, deckY: 5.4, deckHalfW: 1.15,
    stairs: [{ side: 'w', x0: -13.2, x1: -6.0 }, { side: 'e', x0: 6.0, x1: 13.2 }],
    piers: [{ x: -7.0, z: -63 }, { x: 7.0, z: -63 }],
    banner: 'KARIBU NAIROBI',
  },
  civic: {
    monument: { x: -1.2, z: 1.3, plinth: 0.9, height: 2.9 },
    clockPillar: { x: -10.8, z: 9.6, h: 4.4, half: 0.5 },
    flags: [{ x: -7.0, z: -7.0 }, { x: 7.0, z: -7.0 }, { x: -7.0, z: 7.0 }, { x: 7.0, z: 7.0 }],
  },
  court: {
    id: 'food-court',
    rect: { x0: 53.6, x1: 65.4, z0: 7.0, z1: 15.8 },
    stalls: [
      { id: 'grill', x: 56.4, z: 13.9, rotY: Math.PI, kind: 'grill', sign: 'NYAMA CHOMA' },
      { id: 'chai', x: 59.6, z: 13.9, rotY: Math.PI, kind: 'chai', sign: 'CHAI · CHAPATI' },
      { id: 'maize', x: 62.8, z: 13.9, rotY: Math.PI, kind: 'maize', sign: 'ROAST MAIZE' },
    ],
    tables: [{ x: 55.6, z: 10.2 }, { x: 58.4, z: 9.4 }, { x: 61.2, z: 10.4 }, { x: 64.0, z: 9.2 }],
    poles: [{ x: 54.2, z: 8.0 }, { x: 64.9, z: 12.6 }],
    bin: { x: 53.9, z: 13.8 },
  },
});

// Axis-aligned footprints of the big pieces, for placement tests and collision.
export function extraFootprints() {
  const out = [];
  const market = EXTRAS.market;
  for (const s of market.stalls) out.push({ id: s.id, cluster: 'market', x0: s.x - 1.25, x1: s.x + 1.25, z0: s.z - 1.7, z1: s.z + 1.7 });
  for (const h of market.handcarts) out.push({ id: h.id, cluster: 'market', x0: h.x - 1.0, x1: h.x + 1.0, z0: h.z - 1.2, z1: h.z + 1.2 });
  out.push({ id: market.bowser.id, cluster: 'market', x0: market.bowser.x - 1.1, x1: market.bowser.x + 1.1, z0: market.bowser.z - 1.9, z1: market.bowser.z + 1.9 });
  out.push({ id: market.juicer.id, cluster: 'market', x0: market.juicer.x - 0.9, x1: market.juicer.x + 0.9, z0: market.juicer.z - 0.8, z1: market.juicer.z + 0.8 });
  out.push({ id: market.coconut.id, cluster: 'market', x0: market.coconut.x - 0.8, x1: market.coconut.x + 0.8, z0: market.coconut.z - 0.8, z1: market.coconut.z + 0.8 });

  const sv = EXTRAS.service;
  out.push({ id: sv.id, cluster: 'service', ...sv.rect });
  for (const st of EXTRAS.bridge.stairs) out.push({ id: `bridge-stair-${st.side}`, cluster: 'bridge', x0: st.x0, x1: st.x1, z0: EXTRAS.bridge.z - 1.2, z1: EXTRAS.bridge.z + 1.2 });
  for (const p of EXTRAS.bridge.piers) out.push({ id: `bridge-pier-${p.x < 0 ? 'w' : 'e'}`, cluster: 'bridge', x0: p.x - 0.3, x1: p.x + 0.3, z0: p.z - 0.3, z1: p.z + 0.3 });

  const cp = EXTRAS.civic.clockPillar;
  out.push({ id: 'clock-pillar', cluster: 'civic', x0: cp.x - cp.half, x1: cp.x + cp.half, z0: cp.z - cp.half, z1: cp.z + cp.half });
  const m = EXTRAS.civic.monument;
  out.push({ id: 'monument', cluster: 'civic', x0: m.x - m.plinth, x1: m.x + m.plinth, z0: m.z - m.plinth, z1: m.z + m.plinth });
  for (const [i, f] of EXTRAS.civic.flags.entries()) out.push({ id: `flag-${i}`, cluster: 'civic', x0: f.x - 0.18, x1: f.x + 0.18, z0: f.z - 0.18, z1: f.z + 0.18 });

  const ct = EXTRAS.court;
  out.push({ id: ct.id, cluster: 'court', ...ct.rect });
  for (const s of ct.stalls) out.push({ id: `court-${s.id}`, cluster: 'court', x0: s.x - 1.05, x1: s.x + 1.05, z0: s.z - 1.4, z1: s.z + 1.4 });
  for (const [i, t] of ct.tables.entries()) out.push({ id: `table-${i}`, cluster: 'court', x0: t.x - 0.6, x1: t.x + 0.6, z0: t.z - 0.6, z1: t.z + 0.6 });
  return out;
}

// Collision boxes the player should not walk through (thin poles and flags stay passable
// except for the flagpole foot).
export function extrasSolids() {
  const out = [];
  const market = EXTRAS.market;
  for (const s of market.stalls) out.push({ id: s.id, x0: s.x - 1.25, x1: s.x + 1.25, z0: s.z - 1.7, z1: s.z + 1.7 });
  for (const h of market.handcarts) out.push({ id: h.id, x0: h.x - 0.8, x1: h.x + 0.8, z0: h.z - 1.0, z1: h.z + 1.0 });
  out.push({ id: market.bowser.id, x0: market.bowser.x - 0.95, x1: market.bowser.x + 0.95, z0: market.bowser.z - 1.75, z1: market.bowser.z + 1.75 });
  out.push({ id: market.juicer.id, x0: market.juicer.x - 0.75, x1: market.juicer.x + 0.75, z0: market.juicer.z - 0.65, z1: market.juicer.z + 0.65 });
  out.push({ id: market.coconut.id, x0: market.coconut.x - 0.65, x1: market.coconut.x + 0.65, z0: market.coconut.z - 0.65, z1: market.coconut.z + 0.65 });

  const sv = EXTRAS.service;
  out.push({ id: 'bay-shell', x0: sv.shell.x - 1.25, x1: sv.shell.x + 1.25, z0: sv.shell.z - 2.6, z1: sv.shell.z + 2.6 });
  for (const [i, t] of sv.tyres.entries()) out.push({ id: `bay-tyres-${i}`, x0: t.x - 0.55, x1: t.x + 0.55, z0: t.z - 0.55, z1: t.z + 0.55 });
  for (const [i, d] of sv.drums.entries()) out.push({ id: `bay-drum-${i}`, x0: d.x - 0.35, x1: d.x + 0.35, z0: d.z - 0.35, z1: d.z + 0.35 });
  out.push({ id: 'bay-bench', x0: sv.bench.x - 0.45, x1: sv.bench.x + 0.45, z0: sv.bench.z - 1.4, z1: sv.bench.z + 1.4 });

  for (const p of EXTRAS.bridge.piers) out.push({ id: `bridge-pier-${p.x < 0 ? 'w' : 'e'}`, x0: p.x - 0.3, x1: p.x + 0.3, z0: p.z - 0.3, z1: p.z + 0.3 });

  const cp = EXTRAS.civic.clockPillar;
  out.push({ id: 'clock-pillar', x0: cp.x - cp.half, x1: cp.x + cp.half, z0: cp.z - cp.half, z1: cp.z + cp.half });
  const m = EXTRAS.civic.monument;
  out.push({ id: 'monument', x0: m.x - m.plinth, x1: m.x + m.plinth, z0: m.z - m.plinth, z1: m.z + m.plinth });
  for (const [i, f] of EXTRAS.civic.flags.entries()) out.push({ id: `flagpole-${i}`, x0: f.x - 0.15, x1: f.x + 0.15, z0: f.z - 0.15, z1: f.z + 0.15 });

  const ct = EXTRAS.court;
  for (const s of ct.stalls) out.push({ id: `court-${s.id}`, x0: s.x - 0.95, x1: s.x + 0.95, z0: s.z - 1.3, z1: s.z + 1.3 });
  for (const [i, t] of ct.tables.entries()) out.push({ id: `table-${i}`, x0: t.x - 0.55, x1: t.x + 0.55, z0: t.z - 0.55, z1: t.z + 0.55 });
  return out;
}

// Circles where trees should not spawn (used by greenery.treeSpots()).
export function extrasKeepClear() {
  const circles = [];
  const mk = (x, z, r) => circles.push({ x, z, r });
  for (const s of EXTRAS.market.stalls) mk(s.x - 1.2, s.z, 3.0);
  for (const h of EXTRAS.market.handcarts) mk(h.x, h.z, 2.6);
  mk(EXTRAS.market.bowser.x, EXTRAS.market.bowser.z, 3.2);
  mk(EXTRAS.market.juicer.x, EXTRAS.market.juicer.z, 2.2);
  mk(EXTRAS.market.coconut.x, EXTRAS.market.coconut.z, 2.2);
  mk(EXTRAS.service.x, EXTRAS.service.z, 8.5);
  mk(EXTRAS.bridge.x0 + 2.5, EXTRAS.bridge.z, 6.0);
  mk(EXTRAS.bridge.x1 - 2.5, EXTRAS.bridge.z, 6.0);
  mk(EXTRAS.service.x, 61.5, 5.2); // apron in front of the service bay, seen from the South Ring Road
  mk(14.5, 61.5, 4.8); // keep the west pavement corner in front of the bay open
  mk(EXTRAS.civic.clockPillar.x, EXTRAS.civic.clockPillar.z, 3.2);
  for (const f of EXTRAS.civic.flags) mk(f.x, f.z, 1.4);
  mk((EXTRAS.court.rect.x0 + EXTRAS.court.rect.x1) / 2, (EXTRAS.court.rect.z0 + EXTRAS.court.rect.z1) / 2, 8.2);
  return circles;
}

export function extrasSummary() {
  const m = EXTRAS.market;
  return {
    clusters: 5,
    marketPieces: m.stalls.length + m.handcarts.length + 3,
    stalls: m.stalls.length,
    tables: EXTRAS.court.tables.length,
    flags: EXTRAS.civic.flags.length,
    bridgeSpan: EXTRAS.bridge.x1 - EXTRAS.bridge.x0,
    solids: extrasSolids().length,
    footprints: extraFootprints().length,
  };
}

export function onAnySlab(x, z, inset = 0.4) {
  return CITY.slabs.some((s) => x >= s.x0 + inset && x <= s.x1 - inset && z >= s.z0 + inset && z <= s.z1 - inset);
}
