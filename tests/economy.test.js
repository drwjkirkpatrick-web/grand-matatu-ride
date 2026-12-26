import { describe, it, expect } from 'vitest';
import { fareFor, canAfford, nearestBus, boardingPrompt, brokeMessage, INTERACT_RADIUS } from '../src/game/economy.js';
import { createInitialState } from '../src/core/state.js';
import { MATATU_BY_ID } from '../src/data/matatus.js';

describe('fares', () => {
  it('day fares equal the catalog base fare', () => {
    for (const hour of [7, 12, 17.2, 19.9]) expect(fareFor(MATATU_BY_ID['neon-rhino'], hour)).toBe(110);
  });
  it('night fares are 1.2× base rounded to the nearest 10 KES', () => {
    expect(fareFor(MATATU_BY_ID['neon-rhino'], 21)).toBe(130); // 132 → 130
    expect(fareFor(MATATU_BY_ID['jogoo-express'], 22)).toBe(70); // 72 → 70
    expect(fareFor(MATATU_BY_ID['safari-shuttle'], 20)).toBe(80); // 84 → 80
    expect(fareFor(MATATU_BY_ID['nairobi-star'], 23.5)).toBe(240); // 240
    for (const m of Object.values(MATATU_BY_ID)) {
      const night = fareFor(m, 22);
      expect(night % 10, m.id).toBe(0);
      expect(night).toBeGreaterThanOrEqual(m.fare);
    }
  });
  it('canAfford checks the wallet', () => {
    const s = createInitialState();
    s.wallet = 100;
    expect(canAfford(s, 100)).toBe(true);
    expect(canAfford(s, 101)).toBe(false);
  });
});

describe('nearest bus', () => {
  const buses = [
    { x: 0, z: 0, def: MATATU_BY_ID['jogoo-express'] },
    { x: 2, z: 0, def: MATATU_BY_ID['neon-rhino'] },
    { x: 20, z: 0, def: MATATU_BY_ID['kencom-cruiser'] },
  ];
  it('picks the closest bus inside the 3.5 m radius', () => {
    const hit = nearestBus({ x: 1.4, z: 0 }, buses);
    expect(hit).not.toBeNull();
    expect(hit.index).toBe(1);
    expect(hit.bus.def.id).toBe('neon-rhino');
    expect(INTERACT_RADIUS).toBe(3.5);
  });
  it('ignores buses out of range and returns null when none is close', () => {
    expect(nearestBus({ x: 10, z: 0 }, buses)).toBeNull();
    expect(nearestBus({ x: 30, z: 30 }, buses)).toBeNull();
  });
  it('skips buses that are riding or unavailable', () => {
    const list = [
      { x: 1, z: 0, riding: true },
      { x: 2, z: 0, available: false },
      { x: 3, z: 0, def: MATATU_BY_ID['neon-rhino'] },
    ];
    expect(nearestBus({ x: 0, z: 0 }, list).index).toBe(2);
  });
  it('prompt and broke message name the matatu, route and fare', () => {
    const p = boardingPrompt(MATATU_BY_ID['jogoo-express'], 60);
    expect(p).toContain('Jogoo Express');
    expect(p).toContain('58 Buruburu');
    expect(p).toContain('KES 60');
    expect(brokeMessage(MATATU_BY_ID['jogoo-express'], 60, 20)).toContain('need KES 60');
    expect(brokeMessage(MATATU_BY_ID['jogoo-express'], 60, 20)).toContain('KES 20');
  });
});
