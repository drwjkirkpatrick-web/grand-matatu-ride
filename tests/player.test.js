import { describe, it, expect } from 'vitest';
import {
  WALK_SPEED, SPRINT_SPEED, PLAYER_RADIUS, moveVector, resolveCollisions, stepPlayer, raycastAABB, pickClearDirection,
} from '../src/game/player.js';

describe('movement vector', () => {
  it('W moves along the camera forward direction', () => {
    const v = moveVector({ forward: 1, right: 0 }, Math.PI); // facing north (-Z)
    expect(v.x).toBeCloseTo(0, 5);
    expect(v.z).toBeCloseTo(-1, 5);
  });
  it('D strafes right relative to the camera', () => {
    const v = moveVector({ forward: 0, right: 1 }, Math.PI);
    expect(v.x).toBeCloseTo(1, 5); // facing north, right is east
    expect(v.z).toBeCloseTo(0, 5);
  });
  it('diagonal input is normalised (no speed boost)', () => {
    const v = moveVector({ forward: 1, right: 1 }, 0);
    expect(Math.hypot(v.x, v.z)).toBeCloseTo(1, 5);
  });
  it('S moves backwards and idle reports moving=false', () => {
    const back = moveVector({ forward: -1, right: 0 }, 0);
    expect(back.z).toBeCloseTo(-1, 5);
    expect(moveVector({}, 1).moving).toBe(false);
  });
});

describe('stepPlayer', () => {
  it('walks at 4 m/s and sprints at 6.5 m/s over one second of 50 steps', () => {
    const pos = { x: 0, z: 0 };
    for (let i = 0; i < 20; i++) { const p = stepPlayer(pos, { forward: 1 }, 0, 0.05); pos.x = p.x; pos.z = p.z; }
    expect(Math.hypot(pos.x, pos.z)).toBeCloseTo(WALK_SPEED, 1);
    const pos2 = { x: 0, z: 0 };
    for (let i = 0; i < 20; i++) { const p = stepPlayer(pos2, { forward: 1, sprint: true }, 0, 0.05); pos2.x = p.x; pos2.z = p.z; }
    expect(Math.hypot(pos2.x, pos2.z)).toBeCloseTo(SPRINT_SPEED, 1);
  });
  it('clamps huge dt steps to 0.05 s', () => {
    const p = stepPlayer({ x: 0, z: 0 }, { forward: 1 }, 0, 5);
    expect(p.z).toBeCloseTo(WALK_SPEED * 0.05, 5);
  });
  it('cannot walk through a solid AABB', () => {
    const solids = [{ x0: -1, x1: 1, z0: 1, z1: 3 }];
    let pos = { x: 0, z: 0 };
    for (let i = 0; i < 40; i++) pos = stepPlayer(pos, { forward: 1 }, 0, 0.05, solids);
    expect(pos.z).toBeLessThanOrEqual(1 - PLAYER_RADIUS + 1e-6);
  });
  it('slides along a wall when moving diagonally into it', () => {
    const solids = [{ x0: -2, x1: 4, z0: 1, z1: 3 }];
    let pos = { x: 0, z: 0 };
    for (let i = 0; i < 20; i++) pos = stepPlayer(pos, { forward: 1, right: -1 }, 0, 0.05, solids);
    expect(pos.z).toBeLessThanOrEqual(1 - PLAYER_RADIUS + 1e-6);
    expect(pos.x).toBeGreaterThan(0.5); // sliding east along the wall, not stuck // still moved right, not stuck
  });
  it('resolveCollisions pushes out of a corner via the smallest penetration', () => {
    const out = resolveCollisions(0, 0.5, [{ x0: -1, x1: 1, z0: 0, z1: 2 }], 0.2);
    expect(out.z).toBeCloseTo(-0.2, 5);
    expect(out.x).toBe(0);
  });
  it('stays inside the world bounds', () => {
    let pos = { x: 83.8, z: 0 };
    for (let i = 0; i < 30; i++) pos = stepPlayer(pos, { right: 1 }, 0, 0.05, [], 84);
    expect(pos.x).toBeLessThanOrEqual(84);
    let pos2 = { x: -83.8, z: 0 };
    for (let i = 0; i < 30; i++) pos2 = stepPlayer(pos2, { right: -1 }, 0, 0.05, [], 84);
    expect(pos2.x).toBeGreaterThanOrEqual(-84);
  });
});

describe('camera raycast', () => {
  const solids = [{ x0: 2, x1: 4, z0: -1, z1: 1 }];
  it('returns the distance to a wall ahead, honouring the pad', () => {
    expect(raycastAABB(0, 0, 1, 0, 10, solids, 0.25)).toBeCloseTo(1.75, 5);
  });
  it('returns Infinity when nothing is hit within maxDist or the ray points away', () => {
    expect(raycastAABB(0, 0, 1, 0, 1.5, solids)).toBe(Infinity);
    expect(raycastAABB(0, 0, -1, 0, 10, solids)).toBe(Infinity);
    expect(raycastAABB(0, 5, 1, 0, 10, solids)).toBe(Infinity);
    expect(raycastAABB(0, 0, 1, 0, 10, [])).toBe(Infinity);
  });
  it('returns 0 when the origin is already inside a solid', () => {
    expect(raycastAABB(3, 0, 1, 0, 10, solids)).toBe(0);
  });
});

describe('wardrobe camera direction', () => {
  it('uses the full distance when nothing is around', () => {
    const d = pickClearDirection(0, 0, [], { maxDist: 3.4, tries: 12 });
    expect(d.dist).toBeCloseTo(3.4, 5);
    expect(Math.hypot(d.dx, d.dz)).toBeCloseTo(1, 5);
  });
  it('avoids a wall directly in front and picks an open direction', () => {
    // wall to the south (+z): direction (0,1) is blocked at 0.5 m, north stays open
    const wall = [{ x0: -3, x1: 3, z0: 0.5, z1: 0.8 }];
    const d = pickClearDirection(0, 0, wall, { maxDist: 3.4, tries: 16 });
    expect(d.dist).toBeGreaterThan(2.4);
    expect(d.dz).toBeLessThan(0.2); // not pointing into the wall
  });
  it('falls back to a short distance when boxed in', () => {
    const box = [0, 1, 2, 3].map((i) => {
      const a = (i / 4) * Math.PI * 2;
      return { x0: Math.sin(a) * 1.0 - 0.6, x1: Math.sin(a) * 1.0 + 0.6, z0: Math.cos(a) * 1.0 - 0.6, z1: Math.cos(a) * 1.0 + 0.6 };
    });
    const d = pickClearDirection(0, 0, box, { maxDist: 3.4, tries: 16 });
    expect(d.dist).toBeGreaterThanOrEqual(0.8);
    expect(d.dist).toBeLessThan(1.2);
  });
});
