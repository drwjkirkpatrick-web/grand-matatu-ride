import { describe, it, expect } from 'vitest';
import { BODIES, BODY_ORDER, BODY_STYLES, bodyFor, bodyById, pillarZs, rowZ, seatPlanFor, seatCountFor, bboxLengthFor } from '../src/data/bodies.js';
import { MATATUS } from '../src/data/matatus.js';

describe('matatu body styles', () => {
  it('defines three styles with the expected footprints and capacities', () => {
    expect(BODY_ORDER).toEqual(['van', 'coaster', 'longbus']);
    expect(BODY_STYLES).toBe(BODY_ORDER);
    for (const id of BODY_ORDER) {
      const b = BODIES[id];
      expect(b.id).toBe(id);
      expect(b.width).toBeCloseTo(1.98, 2);
      expect(b.doorZ).toBe(0.62);
      expect(b.doorW).toBe(1.16);
      expect(b.wheelZ).toBeLessThan(b.halfL - 0.4);
      expect(b.rows).toBeGreaterThanOrEqual(4);
    }
    expect(BODIES.van.seats).toBe(14);
    expect(BODIES.coaster.seats).toBe(26);
    expect(BODIES.longbus.seats).toBe(32);
    expect(BODIES.van.halfL).toBe(2.5);
    expect(BODIES.coaster.halfL).toBeGreaterThan(BODIES.van.halfL + 1.2);
    expect(BODIES.longbus.halfL).toBeGreaterThan(BODIES.coaster.halfL + 0.9);
  });
  it('seat plans match the seat counts and stay inside the body', () => {
    for (const id of BODY_ORDER) {
      const b = BODIES[id];
      const plan = seatPlanFor(b);
      expect(plan.length, id).toBe(b.seats);
      expect(seatCountFor(b), id).toBe(b.seats);
      const riders = plan.filter((s) => s.role === 'rider');
      expect(riders, id).toHaveLength(1);
      expect(riders[0]).toMatchObject({ x: 0, z: 0.72 });
      expect(plan.filter((s) => s.role === 'driver')[0]).toMatchObject({ x: -0.55, z: 1.62 });
      for (const s of plan) {
        expect(s.z, `${id} z`).toBeLessThanOrEqual(b.halfL - 0.8);
        expect(s.z - 0.4, `${id} backrest`).toBeGreaterThanOrEqual(-b.halfL + 0.3);
        expect(Math.abs(s.x)).toBeLessThanOrEqual(0.6);
      }
      // rows never overlap: every seat in a row shares z, rows are at least the pitch apart
      const zs = [...new Set(plan.filter((s) => s.z !== 1.62).map((s) => s.z))];
      for (let i = 1; i < zs.length; i++) expect(zs[i - 1] - zs[i], id).toBeGreaterThanOrEqual(b.pitch - 0.001);
      expect(rowZ(b, 1)).toBe(0.72);
    }
  });
  it('pillars sit inside the body and cover the cabin', () => {
    for (const id of BODY_ORDER) {
      const b = BODIES[id];
      const zs = pillarZs(b);
      expect(zs[0]).toBeGreaterThan(-b.halfL);
      expect(zs[zs.length - 1]).toBeLessThan(b.halfL);
      expect(zs[zs.length - 1]).toBeCloseTo(b.halfL - 0.38, 2);
      expect(zs.length).toBeGreaterThanOrEqual(5);
      for (let i = 1; i < zs.length; i++) expect(zs[i]).toBeGreaterThan(zs[i - 1]);
    }
    expect(pillarZs(BODIES.longbus).length).toBeGreaterThan(pillarZs(BODIES.van).length);
  });
  it('bbox lengths grow with the body', () => {
    expect(bboxLengthFor(BODIES.van)).toBeCloseTo(5.5, 2);
    expect(bboxLengthFor(BODIES.coaster)).toBeCloseTo(8.9, 2);
    expect(bboxLengthFor(BODIES.longbus)).toBeCloseTo(11.3, 2);
  });
  it('bodyFor falls back to the van and the catalog uses valid styles', () => {
    expect(bodyFor({}).id).toBe('van');
    expect(bodyFor({ bodyStyle: 'nope' }).id).toBe('van');
    expect(bodyById('coaster').id).toBe('coaster');
    for (const m of MATATUS) expect(BODY_ORDER, m.id).toContain(m.bodyStyle || 'van');
  });
});
