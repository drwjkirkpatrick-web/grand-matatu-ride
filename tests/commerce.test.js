import { describe, it, expect } from 'vitest';
import { COMMERCE_SPOTS, COMMERCE_SOLIDS, NEW_COMMERCE_TYPES } from '../src/render/world/commerce.js';
import { extraFootprints, extrasSolids, onAnySlab } from '../src/game/extrasPlan.js';
import { STAGES } from '../src/data/stages.js';
import { CITY } from '../src/data/city.js';
import { START_POS } from '../src/core/state.js';
import { SHOP_NAMES, computeLots } from '../src/game/layout.js';

const rectDist = (x, z, r) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const newSpots = COMMERCE_SPOTS.filter((s) => NEW_COMMERCE_TYPES.includes(s.type));

describe('expanded business offerings', () => {
  it('has ten new business types and at least 31 pitches in total', () => {
    expect(NEW_COMMERCE_TYPES).toHaveLength(10);
    expect(new Set(NEW_COMMERCE_TYPES).size).toBe(10);
    for (const t of NEW_COMMERCE_TYPES) expect(COMMERCE_SPOTS.some((s) => s.type === t), t).toBe(true);
    expect(COMMERCE_SPOTS.length).toBeGreaterThanOrEqual(31);
    expect(newSpots.length).toBeGreaterThanOrEqual(12);
  });
  it('adds four new shop-house names', () => {
    for (const n of ['DUKA LA NYAMA', 'CHEMIST', 'HARDWARE', 'CHAI BORA']) expect(SHOP_NAMES, n).toContain(n);
    expect(SHOP_NAMES.length).toBeGreaterThanOrEqual(20);
    const lots = computeLots('nairobi');
    expect(lots.every((l) => SHOP_NAMES.includes(l.shop))).toBe(true);
  });
  it('the new pitches sit on a slab inside the walkable bounds', () => {
    for (const s of newSpots) {
      expect(onAnySlab(s.x, s.z, 0.5), `${s.type}@${s.x},${s.z}`).toBe(true);
      expect(Math.abs(s.x)).toBeLessThan(CITY.bound);
      expect(Math.abs(s.z)).toBeLessThan(CITY.bound);
    }
  });
  it('keeps ≥ 3.5 m from every stage sign and bay', () => {
    for (const s of newSpots) for (const st of STAGES) {
      const dSign = Math.hypot(s.x - st.pos.x, s.z - st.pos.z);
      const dBay = Math.hypot(s.x - st.bay.x, s.z - st.bay.z);
      expect(dSign, `${s.type} vs sign ${st.id}`).toBeGreaterThanOrEqual(3.5);
      expect(dBay, `${s.type} vs bay ${st.id}`).toBeGreaterThanOrEqual(3.5);
    }
  });
  it('keeps ≥ 1.8 m from every extras solid and footprint', () => {
    for (const s of newSpots) {
      for (const r of [...extrasSolids(), ...extraFootprints()]) {
        expect(rectDist(s.x, s.z, r), `${s.type}@${s.x},${s.z} vs ${r.id}`).toBeGreaterThanOrEqual(1.8);
      }
    }
  });
  it('keeps ≥ 1.6 m between pitches and ≥ 1.5 m from the spawn spot', () => {
    for (let i = 0; i < COMMERCE_SPOTS.length; i++) {
      const a = COMMERCE_SPOTS[i];
      expect(Math.hypot(a.x - START_POS.x, a.z - START_POS.z), `${a.type}@${a.x},${a.z} vs spawn`).toBeGreaterThanOrEqual(1.5);
      for (let j = i + 1; j < COMMERCE_SPOTS.length; j++) {
        const b = COMMERCE_SPOTS[j];
        const d = Math.hypot(a.x - b.x, a.z - b.z);
        expect(d, `${a.type}@${a.x},${a.z} vs ${b.type}@${b.x},${b.z}`).toBeGreaterThanOrEqual(1.6);
      }
    }
  });
  it('solid pitches cover kiosks plus tea house, juice bar and phone repair only', () => {
    expect(Object.keys(COMMERCE_SOLIDS).sort()).toEqual(['juiceBar', 'kiosk', 'phoneRepair', 'teaHouse']);
    for (const s of COMMERCE_SPOTS) {
      if (!NEW_COMMERCE_TYPES.includes(s.type)) continue;
      const solid = !!COMMERCE_SOLIDS[s.type];
      expect(solid, s.type).toBe(['teaHouse', 'juiceBar', 'phoneRepair'].includes(s.type));
    }
  });
  it('the new pitches are all on pavements (not in a carriageway or inside a lot)', () => {
    for (const s of newSpots) {
      const inRoad = (Math.abs(s.x) < CITY.roadHalf - 1.2) || (Math.abs(s.z) < CITY.roadHalf - 1.2);
      expect(inRoad, `${s.type}@${s.x},${s.z} on a road`).toBe(false);
      // slab strips are 10 m wide: stay within 2.6 m of the kerb line (|x| or |z| between 6 and 16)
      const nearKerb = [Math.abs(s.x), Math.abs(s.z)].some((v) => v >= 6.5 && v <= 15.5);
      expect(nearKerb, `${s.type}@${s.x},${s.z} not on a kerb strip`).toBe(true);
    }
  });
});
