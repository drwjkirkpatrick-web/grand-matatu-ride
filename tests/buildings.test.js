import { describe, it, expect } from 'vitest';
import {
  computeLots, kindCounts, BUILDING_KINDS, KIND_MINIMUMS, kindFloors, lotAABB, rectsOverlap, landmarkAABBs,
} from '../src/game/layout.js';
import { makeRng } from '../src/core/rng.js';
import { CITY } from '../src/data/city.js';

const lots = computeLots('nairobi');
const counts = kindCounts(lots);

describe('v0.3 building kinds (layout)', () => {
  it('assigns one of seven kinds to every lot, deterministically', () => {
    expect(BUILDING_KINDS).toEqual(['shophouse', 'godown', 'arcade', 'silo', 'tower', 'clinic', 'school']);
    expect(lots.length).toBe(25);
    for (const l of lots) expect(BUILDING_KINDS, l.id).toContain(l.kind);
    expect(JSON.stringify(kindCounts(computeLots('nairobi')))).toBe(JSON.stringify(counts));
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(lots.length);
  });
  it('meets every minimum for the new archetypes and keeps a real shop-house share', () => {
    for (const [kind, min] of Object.entries(KIND_MINIMUMS)) expect(counts[kind], kind).toBeGreaterThanOrEqual(min);
    expect(counts.godown).toBeGreaterThanOrEqual(3);
    expect(counts.arcade).toBeGreaterThanOrEqual(4);
    expect(counts.silo).toBeGreaterThanOrEqual(2);
    expect(counts.tower).toBeGreaterThanOrEqual(2);
    expect(counts.clinic).toBeGreaterThanOrEqual(2);
    expect(counts.school).toBeGreaterThanOrEqual(1);
    expect(counts.shophouse).toBeGreaterThanOrEqual(8);
  });
  it('floors follow the kind and h is always floors × 4', () => {
    for (const l of lots) {
      expect(l.h, l.id).toBe(l.floors * 4);
      if (l.kind === 'godown') expect(l.floors).toBeLessThanOrEqual(2);
      if (l.kind === 'arcade') expect(l.floors).toBe(2);
      if (l.kind === 'silo') expect(l.floors).toBe(3);
      if (l.kind === 'school') expect(l.floors).toBe(2);
      if (l.kind === 'clinic') expect(l.floors).toBe(3);
      if (l.kind === 'tower') { expect(l.floors).toBeGreaterThanOrEqual(8); expect(l.floors).toBeLessThanOrEqual(12); }
      if (l.kind === 'shophouse') { expect(l.floors).toBeGreaterThanOrEqual(3); expect(l.floors).toBeLessThanOrEqual(7); }
    }
    expect(Math.max(...lots.map((l) => l.h))).toBeGreaterThanOrEqual(32); // at least one tall tower
  });
  it('kindFloors is a pure per-kind plan', () => {
    const rng = makeRng('k');
    expect(kindFloors('arcade', rng)).toBe(2);
    expect(kindFloors('silo', rng)).toBe(3);
    expect(kindFloors('clinic', rng)).toBe(3);
    expect(kindFloors('school', rng)).toBe(2);
    for (let i = 0; i < 20; i++) {
      const f = kindFloors('tower', makeRng(`t${i}`));
      expect(f).toBeGreaterThanOrEqual(8); expect(f).toBeLessThanOrEqual(12);
      const g = kindFloors('godown', makeRng(`g${i}`));
      expect(g === 1 || g === 2).toBe(true);
    }
  });
  it('footprints stay inside the blocks, on slabs, off the roads and clear of landmarks / each other', () => {
    const marks = landmarkAABBs();
    for (const l of lots) {
      const r = lotAABB(l);
      expect(r.x0, l.id).toBeGreaterThanOrEqual(-68.1); expect(r.x1, l.id).toBeLessThanOrEqual(68.1);
      expect(r.z0, l.id).toBeGreaterThanOrEqual(-68.1); expect(r.z1, l.id).toBeLessThanOrEqual(68.1);
      const fx = r.x1 - r.x0, fz = r.z1 - r.z0;
      expect(Math.min(fx, fz), l.id).toBeGreaterThanOrEqual(8.5);
      expect(Math.max(fx, fz), l.id).toBeLessThanOrEqual(13);
      for (const m of marks) expect(rectsOverlap(r, m, 0), `${l.id} vs ${m.id}`).toBe(false);
      for (const o of lots) if (o !== l) expect(rectsOverlap(r, lotAABB(o), 0.15), `${l.id} vs ${o.id}`).toBe(false);
      // never overlapping a carriageway
      const onRoad = (r.x1 > -CITY.roadHalf && r.x0 < CITY.roadHalf) || (r.z1 > -CITY.roadHalf && r.z0 < CITY.roadHalf);
      expect(onRoad, l.id).toBe(false);
    }
  });
  it('every kind keeps a shop or institutional name and an accent from the facade palette', () => {
    for (const l of lots) {
      expect(typeof l.shop).toBe('string'); expect(l.shop.length).toBeGreaterThan(3);
      expect(l.accent).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });
});
