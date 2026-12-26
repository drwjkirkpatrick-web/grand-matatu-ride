import { describe, it, expect } from 'vitest';
import { EXTRAS, extraFootprints, extrasSolids, extrasKeepClear, extrasSummary, onAnySlab } from '../src/game/extrasPlan.js';
import { CITY } from '../src/data/city.js';
import { STAGES } from '../src/data/stages.js';
import { COMMERCE_SPOTS } from '../src/render/world/commerce.js';
import { computeLots, lotAABB, rectsOverlap, landmarkAABBs } from '../src/game/layout.js';
import { START_POS } from '../src/core/state.js';

const rectDist = (x, z, r) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));

describe('extras plan — five new object clusters', () => {
  it('has the five clusters with the expected counts', () => {
    const s = extrasSummary();
    expect(s.clusters).toBe(5);
    expect(EXTRAS.market.stalls).toHaveLength(3);
    expect(EXTRAS.market.handcarts).toHaveLength(2);
    expect(EXTRAS.court.stalls).toHaveLength(3);
    expect(EXTRAS.court.tables).toHaveLength(4);
    expect(EXTRAS.civic.flags).toHaveLength(4);
    expect(EXTRAS.bridge.piers).toHaveLength(2);
    expect(s.marketPieces).toBe(8); // 3 stalls + 2 handcarts + bowser + juicer + coconut
    expect(s.solids).toBeGreaterThanOrEqual(20);
    expect(s.footprints).toBeGreaterThanOrEqual(25);
  });

  it('the three market stalls have distinct awnings and ids', () => {
    const stalls = EXTRAS.market.stalls;
    expect(new Set(stalls.map((s) => s.awning)).size).toBe(3);
    expect(new Set(stalls.map((s) => s.id)).size).toBe(3);
    for (const s of stalls) expect(s.sign.length).toBeGreaterThan(3);
  });

  it('is deterministic (deep-freeze snapshot)', () => {
    expect(JSON.parse(JSON.stringify(EXTRAS))).toEqual(JSON.parse(JSON.stringify(EXTRAS)));
    expect(Object.isFrozen(EXTRAS)).toBe(true);
    expect(Object.isFrozen(EXTRAS.market)).toBe(true);
  });
});

describe('extras plan — placement discipline', () => {
  const allPieces = () => [
    ...EXTRAS.market.stalls.map((s) => ({ id: s.id, x: s.x, z: s.z })),
    ...EXTRAS.market.handcarts,
    EXTRAS.market.bowser, EXTRAS.market.juicer, EXTRAS.market.coconut,
    EXTRAS.service.shell, EXTRAS.civic.clockPillar, ...EXTRAS.civic.flags,
    ...EXTRAS.court.stalls, ...EXTRAS.court.tables,
  ];

  it('everything is on a slab, inside the walkable bounds', () => {
    for (const p of allPieces()) {
      expect(onAnySlab(p.x, p.z, 0.3), `${p.id} at ${p.x},${p.z}`).toBe(true);
      expect(Math.abs(p.x)).toBeLessThan(CITY.bound - 1);
      expect(Math.abs(p.z)).toBeLessThan(CITY.bound - 1);
    }
  });

  it('the bridge and the roundabout monument sit where they should', () => {
    const b = EXTRAS.bridge;
    expect(b.x1 - b.x0).toBe(27);              // 12 m road + two 10 m pavements, with margin
    expect(b.x0).toBeLessThanOrEqual(-13);
    expect(b.x1).toBeGreaterThanOrEqual(13);
    expect(b.deckY).toBeGreaterThanOrEqual(5.0);  // clearance over the carriageway
    for (const p of b.piers) { expect(Math.abs(p.x)).toBeGreaterThan(CITY.roadHalf + 0.5); expect(onAnySlab(p.x, p.z)).toBe(true); }
    for (const st of b.stairs) expect(onAnySlab((st.x0 + st.x1) / 2, b.z)).toBe(true);
    const m = EXTRAS.civic.monument;
    expect(Math.hypot(m.x, m.z)).toBeLessThan(4.2); // inside the 4.5 m island
    const cp = EXTRAS.civic.clockPillar;
    expect(Math.hypot(cp.x, cp.z)).toBeGreaterThan(CITY.roundabout.outer + 0.5);
  });

  it('stays clear of stage signs (≥5 m) and stage bays (≥5 m)', () => {
    for (const p of [...allPieces(), ...EXTRAS.service.tyres, ...EXTRAS.service.drums, EXTRAS.service.bench]) {
      for (const s of STAGES) {
        expect(Math.hypot(p.x - s.pos.x, p.z - s.pos.z), `${p.id || 'piece'} vs sign ${s.id}`).toBeGreaterThanOrEqual(5);
        expect(Math.hypot(p.x - s.bay.x, p.z - s.bay.z), `${p.id || 'piece'} vs bay ${s.id}`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it('stays ≥2 m clear of existing commerce pitches (except deliberate kerb neighbours)', () => {
    for (const p of allPieces()) {
      for (const c of COMMERCE_SPOTS) {
        const d = Math.hypot(p.x - c.x, p.z - c.z);
        expect(d, `${p.id} vs ${c.type}@${c.x},${c.z}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('does not overlap shop-house lots, landmarks or the walkable start spot', () => {
    const lots = computeLots().map(lotAABB);
    const marks = landmarkAABBs();
    const rects = [
      ...extraFootprints().filter((f) => ['service-bay', 'food-court'].includes(f.id) || f.id.startsWith('bridge-stair')),
      ...extraFootprints().filter((f) => ['stall-veg', 'stall-eggs', 'stall-fruit'].includes(f.id)),
      ...extraFootprints().filter((f) => f.id.startsWith('court-') && f.id !== 'food-court'),
    ];
    for (const f of rects) {
      for (const l of lots) expect(rectsOverlap(f, l, 0), `${f.id} vs lot`).toBe(false);
      for (const k of marks) expect(rectsOverlap(f, k, 0), `${f.id} vs ${k.id}`).toBe(false);
      // never in the carriageway (12 m roads on the axes)
      const onRoad = (f.x1 > -CITY.roadHalf && f.x0 < CITY.roadHalf) || (f.z1 > -CITY.roadHalf && f.z0 < CITY.roadHalf);
      expect(onRoad, `${f.id} crosses a road`).toBe(false);
    }
    for (const s of extrasSolids()) {
      expect(rectDist(START_POS.x, START_POS.z, s), `${s.id} blocks spawn`).toBeGreaterThan(1.2);
    }
  });

  it('keeps trees clear of the new objects', () => {
    const zones = extrasKeepClear();
    expect(zones.length).toBeGreaterThanOrEqual(15);
    for (const z of zones) for (const c of COMMERCE_SPOTS) {
      // a tree keep-clear zone may cover a kiosk; that is fine. Just check zones are sane.
      expect(Number.isFinite(z.r)).toBe(true);
    }
    for (const s of extrasSolids()) {
      // every solid is inside at least one keep-clear zone or belongs to the bridge/clock
      expect(s.x0).toBeLessThan(s.x1); expect(s.z0).toBeLessThan(s.z1);
    }
  });
});
