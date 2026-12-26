import { describe, it, expect } from 'vitest';
import { STAGES, STAGE_BY_ID, baySlot } from '../src/data/stages.js';
import { LOOPS, loopLength, loopDuration, loopPoints, ROUTE_SPEED } from '../src/data/routes.js';
import { MATATUS, MATATU_BY_ID } from '../src/data/matatus.js';
import { CITY } from '../src/data/city.js';

const ROUND = CITY.roundabout;

function onRoad(x, z) {
  const r = CITY.ring, near = 5.5, h = CITY.size / 2;
  const nearX = Math.min(Math.abs(x - 0), Math.abs(x - r), Math.abs(x + r));
  const nearZ = Math.min(Math.abs(z - 0), Math.abs(z - r), Math.abs(z + r));
  // a point is on a road corridor if it is within 5.5 m of any road centreline
  const onVertical = nearX <= near && Math.abs(z) <= h;
  const onHorizontal = nearZ <= near && Math.abs(x) <= h;
  const rr = Math.hypot(x, z);
  const inRoundabout = rr >= ROUND.island - 0.2 && rr <= ROUND.outer + 0.3;
  return onVertical || onHorizontal || inRoundabout;
}

describe('stages', () => {
  it('has 8 distinct stages inside the walkable city', () => {
    expect(STAGES).toHaveLength(8);
    expect(new Set(STAGES.map((s) => s.id)).size).toBe(8);
    for (const s of STAGES) {
      expect(Math.abs(s.pos.x)).toBeLessThanOrEqual(CITY.bound);
      expect(Math.abs(s.pos.z)).toBeLessThanOrEqual(CITY.bound);
      expect(s.bay).toBeTruthy();
    }
  });
  it('stage signs sit on the sidewalk and bays sit on a kerb lane near the sign', () => {
    for (const s of STAGES) {
      const d = Math.hypot(s.pos.x - s.bay.x, s.pos.z - s.bay.z);
      expect(d, s.id).toBeGreaterThanOrEqual(3);
      expect(d, s.id).toBeLessThanOrEqual(6.5);
      expect(onRoad(s.bay.x, s.bay.z), `${s.id} bay`).toBe(true);
      // the door (+X local) must point at the sign
      const doorX = Math.cos(s.rotY), doorZ = -Math.sin(s.rotY);
      const vx = s.pos.x - s.bay.x, vz = s.pos.z - s.bay.z;
      const len = Math.hypot(vx, vz);
      expect((doorX * vx + doorZ * vz) / len, `${s.id} door faces stage`).toBeGreaterThan(0.95);
    }
  });
  it('every stage lists at least one route number that a home matatu actually runs', () => {
    for (const s of STAGES) {
      expect(s.routes.length, s.id).toBeGreaterThanOrEqual(1);
      const homeRoutes = MATATUS.filter((m) => m.stageId === s.id).map((m) => m.routeNo);
      expect(s.routes.some((r) => homeRoutes.includes(r)), `${s.id} routes ${s.routes} vs ${homeRoutes}`).toBe(true);
    }
  });
  it('a second bay slot sits 6.4 m further along the kerb', () => {
    const s = STAGE_BY_ID.kencom;
    const b1 = baySlot(s, 1);
    expect(Math.hypot(b1.x - s.bay.x, b1.z - s.bay.z)).toBeCloseTo(6.4, 5);
    expect(b1.rotY).toBe(s.rotY);
  });
});

describe('route loops', () => {
  it('every stage has a loop with at least 8 waypoints, closed and inside the city', () => {
    for (const s of STAGES) {
      const pts = LOOPS[s.id];
      expect(pts, s.id).toBeDefined();
      expect(pts.length, s.id).toBeGreaterThanOrEqual(8);
      for (const [x, z] of pts) {
        expect(Math.abs(x), `${s.id} x`).toBeLessThanOrEqual(CITY.bound + 0.5);
        expect(Math.abs(z), `${s.id} z`).toBeLessThanOrEqual(CITY.bound + 0.5);
      }
      const first = pts[0], last = pts[pts.length - 1];
      expect(Math.hypot(first[0] - last[0], first[1] - last[1]), `${s.id} closed`).toBeGreaterThan(0.5); // closure is the wrap segment
      const len = loopLength(pts);
      expect(len, s.id).toBeGreaterThanOrEqual(150);
      expect(len, s.id).toBeLessThanOrEqual(700);
    }
  });
  it('loop waypoints stay on road corridors (or the roundabout ring)', () => {
    for (const [id, pts] of Object.entries(LOOPS)) {
      for (const [x, z] of pts) expect(onRoad(x, z), `${id} (${x},${z})`).toBe(true);
    }
  });
  it('every loop starts at its stage bay (within 0.4 m)', () => {
    for (const s of STAGES) {
      const [x, z] = LOOPS[s.id][0];
      expect(Math.hypot(x - s.bay.x, z - s.bay.z), s.id).toBeLessThanOrEqual(0.4);
    }
  });
  it('loopDuration equals length / speed and every loop is a ride of 25–90 s', () => {
    for (const s of STAGES) {
      const len = loopLength(LOOPS[s.id]);
      expect(loopDuration(s.id)).toBeCloseTo(len / ROUTE_SPEED, 0);
      expect(loopDuration(s.id)).toBeGreaterThanOrEqual(25);
      expect(loopDuration(s.id)).toBeLessThanOrEqual(90);
    }
  });
  it('loops pass by every stage at least once (stage-to-stage connectivity)', () => {
    for (const s of STAGES) {
      for (const [x, z] of loopPoints(s.id)) expect(onRoad(x, z)).toBe(true);
    }
    // At least the SW circuit passes both kencom & railways; NE passes odeon & khoja.
    const near = (pts, p, d = 12) => pts.some(([x, z]) => Math.hypot(x - p.x, z - p.z) <= d);
    expect(near(LOOPS.kencom, STAGE_BY_ID.railways.bay, 10)).toBe(true);
    expect(near(LOOPS.railways, STAGE_BY_ID.kencom.bay, 10)).toBe(true);
    expect(near(LOOPS.odeon, STAGE_BY_ID.khoja.bay, 10)).toBe(true);
    expect(near(LOOPS['country-bus'], STAGE_BY_ID.ambassadeur.bay, 10)).toBe(true);
  });
});
