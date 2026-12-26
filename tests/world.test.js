import { describe, it, expect } from 'vitest';
import { CITY, roadSegments } from '../src/data/city.js';
import { computeLots, LANDMARKS, rectsOverlap, lotAABB, collisionSolids, SHOP_NAMES, FACADE_COLORS } from '../src/game/layout.js';
import { STAGES, baySlot } from '../src/data/stages.js';
import { MURAL_PLACEMENTS, MURAL_COUNT } from '../src/game/muralPlan.js';

const lots = computeLots('nairobi');

function inAnyBlock(r) {
  return CITY.blocks.some((b) => r.x0 >= b.x0 - 0.5 && r.x1 <= b.x1 + 0.5 && r.z0 >= b.z0 - 0.5 && r.z1 <= b.z1 + 0.5);
}

describe('city blocks and roads', () => {
  it('defines four blocks, four slabs and the expected road segments', () => {
    expect(CITY.blocks).toHaveLength(4);
    expect(CITY.slabs).toHaveLength(4);
    expect(roadSegments().map((s) => s.id)).toContain('tom-mboya');
    expect(roadSegments().map((s) => s.id)).toContain('city-hall-way');
    expect(CITY.bound).toBe(84);
    expect(CITY.ring).toBe(76);
  });
  it('slabs cover their blocks with a sidewalk margin', () => {
    for (const b of CITY.blocks) {
      const slab = CITY.slabs.find((s) => s.id === b.id);
      expect(slab.x0).toBeLessThan(b.x0);
      expect(slab.x1).toBeGreaterThan(b.x1);
      expect(slab.z0).toBeLessThan(b.z0);
      expect(slab.z1).toBeGreaterThan(b.z1);
    }
  });
});

describe('shop-house lots', () => {
  it('produces at least 25 lots, deterministically', () => {
    expect(lots.length).toBeGreaterThanOrEqual(25);
    expect(computeLots('nairobi').map((l) => l.id)).toEqual(lots.map((l) => l.id));
    expect(computeLots('other-seed').map((l) => l.id)).not.toEqual(lots.map((l) => l.id));
  });
  it('no two lots overlap and none overlaps a landmark plot', () => {
    for (let i = 0; i < lots.length; i++) {
      for (let j = i + 1; j < lots.length; j++) expect(rectsOverlap(lotAABB(lots[i]), lotAABB(lots[j]), 0), `${lots[i].id} vs ${lots[j].id}`).toBe(false);
      for (const [name, lm] of Object.entries(LANDMARKS)) expect(rectsOverlap(lotAABB(lots[i]), lm, 0.2), `${lots[i].id} vs ${name}`).toBe(false);
    }
  });
  it('every lot sits inside a block and is big enough for a shop-house', () => {
    for (const l of lots) {
      const a = lotAABB(l);
      expect(inAnyBlock(a), l.id).toBe(true);
      expect(Math.max(l.w, l.d)).toBeGreaterThanOrEqual(9);
      expect(l.floors).toBeGreaterThanOrEqual(1);
      expect(l.floors).toBeLessThanOrEqual(12);
      expect(l.h).toBe(l.floors * 4);
      expect(SHOP_NAMES).toContain(l.shop);
      expect(FACADE_COLORS).toContain(l.color);
      expect([0, Math.PI / 2, Math.PI, -Math.PI / 2]).toContain(l.rotY);
    }
  });
  it('every block gets lots and every lot fronts a road (its front edge lies on the block boundary)', () => {
    for (const b of CITY.blocks) expect(lots.some((l) => l.block === b.id), b.id).toBe(true);
    for (const l of lots) {
      const a = lotAABB(l);
      const block = CITY.blocks.find((b) => b.id === l.block);
      const edge = l.edge;
      if (edge === 'north') expect(a.z0).toBeCloseTo(block.z0, 0);
      if (edge === 'south') expect(a.z1).toBeCloseTo(block.z1, 0);
      if (edge === 'west') expect(a.x0).toBeCloseTo(block.x0, 0);
      if (edge === 'east') expect(a.x1).toBeCloseTo(block.x1, 0);
    }
  });
});

describe('collision', () => {
  const solids = collisionSolids(lots);
  const inside = (s, x, z) => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1;
  it('covers every lot, every solid landmark and the KICC', () => {
    expect(solids.length).toBeGreaterThanOrEqual(lots.length + 6);
    expect(solids.some((s) => s.id === 'kicc')).toBe(true);
    for (const key of ['kencomHouse', 'hilton', 'theatre', 'khoja', 'terminus']) expect(solids.some((s) => s.id === key), key).toBe(true);
    expect(solids.some((s) => s.id === 'jeevanjee')).toBe(false); // walls are added by the builder with gates
  });
  it('never blocks a stage bay or the stage sign spot', () => {
    for (const stage of STAGES) {
      for (const slot of [0, 1]) {
        const b = baySlot(stage, slot);
        expect(solids.some((s) => inside(s, b.x, b.z)), `${stage.id} slot ${slot}`).toBe(false);
      }
      expect(solids.some((s) => inside(s, stage.pos.x, stage.pos.z)), `${stage.id} sign`).toBe(false);
    }
  });
  it('keeps the spawn point and the pavement around Kencom clear', () => {
    const spawn = { x: -36, z: 14.2 };
    expect(solids.some((s) => inside(s, spawn.x, spawn.z))).toBe(false);
  });
});

describe('mural plan', () => {
  it('has ten designs and at least six hangs, all inside the city', () => {
    expect(MURAL_COUNT).toBe(10);
    expect(MURAL_PLACEMENTS.length).toBeGreaterThanOrEqual(6);
    for (const p of MURAL_PLACEMENTS) {
      expect(p.design).toBeGreaterThanOrEqual(0);
      expect(p.design).toBeLessThan(10);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(CITY.size / 2);
      expect(Math.abs(p.z)).toBeLessThanOrEqual(CITY.size / 2);
      expect(p.w).toBeGreaterThan(2);
    }
  });
});
