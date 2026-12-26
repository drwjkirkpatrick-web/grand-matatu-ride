import { describe, it, expect } from 'vitest';
import { collectionStats, filterCollection, stickerRecord, formatRideDate } from '../src/game/collection.js';
import { createInitialState, recordRide } from '../src/core/state.js';
import { MATATUS } from '../src/data/matatus.js';

function sampleState() {
  const s = createInitialState();
  recordRide(s, { matatuId: 'jogoo-express', fare: 60, routeNo: '58', at: '2026-12-25T18:00:00.000Z' });
  recordRide(s, { matatuId: 'neon-rhino', fare: 110, routeNo: '111', at: '2026-12-25T21:00:00.000Z' });
  recordRide(s, { matatuId: 'neon-rhino', fare: 130, routeNo: '111', at: '2026-12-26T22:00:00.000Z' });
  return s;
}

describe('collector stats', () => {
  it('empty save is 0 / 32 with every matatu missing', () => {
    const st = collectionStats(createInitialState());
    expect(st.found).toBe(0);
    expect(st.total).toBe(32);
    expect(st.percent).toBe(0);
    expect(st.missing).toHaveLength(32);
    expect(st.byRarity.common).toEqual({ found: 0, total: 8 });
    expect(st.byRarity.mythic).toEqual({ found: 0, total: 1 });
  });
  it('counts unique matatus, not rides', () => {
    const st = collectionStats(sampleState());
    expect(st.found).toBe(2);
    expect(Math.round(st.percent)).toBe(6);
    expect(st.byRarity.common.found).toBe(1);
    expect(st.byRarity.rare.found).toBe(1);
    expect(st.missing).not.toContain('neon-rhino');
    expect(st.missing).toHaveLength(30);
  });
  it('all 32 ridden gives 100 percent', () => {
    const s = createInitialState();
    for (const m of MATATUS) recordRide(s, { matatuId: m.id, fare: m.fare });
    const st = collectionStats(s);
    expect(st.found).toBe(32);
    expect(st.percent).toBe(100);
    expect(st.missing).toEqual([]);
  });
});

describe('filters', () => {
  it('status filters split found/missing correctly', () => {
    const s = sampleState();
    const found = filterCollection(s, MATATUS, { status: 'found' });
    const missing = filterCollection(s, MATATUS, { status: 'missing' });
    expect(found.map((x) => x.def.id).sort()).toEqual(['jogoo-express', 'neon-rhino']);
    expect(found.every((x) => x.rec)).toBe(true);
    expect(missing).toHaveLength(30);
    expect(missing.every((x) => x.rec === null)).toBe(true);
    expect(filterCollection(s, MATATUS, { status: 'all' })).toHaveLength(32);
  });
  it('rarity filter keeps only that tier', () => {
    const s = sampleState();
    const legend = filterCollection(s, MATATUS, { rarity: 'legendary' });
    expect(legend).toHaveLength(4);
    expect(legend.every((x) => x.def.rarity === 'legendary')).toBe(true);
    const commonFound = filterCollection(s, MATATUS, { rarity: 'common', status: 'found' });
    expect(commonFound.map((x) => x.def.id)).toEqual(['jogoo-express']);
  });
  it('stickerRecord returns the record or null and dates format as YYYY-MM-DD', () => {
    const s = sampleState();
    expect(stickerRecord(s, 'neon-rhino').count).toBe(2);
    expect(stickerRecord(s, 'maji-moto')).toBeNull();
    expect(formatRideDate('2026-12-25T21:00:00.000Z')).toBe('2026-12-25');
    expect(formatRideDate(null)).toBe('');
  });
});
