import { describe, it, expect } from 'vitest';
import { hashString, makeRng, weightedPick, mulberry32 } from '../src/core/rng.js';
import {
  PHASES, PHASE_ORDER, phaseForHour, phaseLabel, formatClock, normalizeHour,
  advanceHour, skyForHour, isNight,
} from '../src/core/clock.js';

describe('seeded rng', () => {
  it('same seed gives the same sequence; different seeds diverge', () => {
    const a = makeRng('nairobi'), b = makeRng('nairobi'), c = makeRng('mombasa');
    const seqA = Array.from({ length: 8 }, () => a.next());
    const seqB = Array.from({ length: 8 }, () => b.next());
    const seqC = Array.from({ length: 8 }, () => c.next());
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    expect(seqA.every((v) => v >= 0 && v < 1)).toBe(true);
  });
  it('hashString is stable and numeric mulberry32 matches', () => {
    expect(hashString('tao')).toBe(hashString('tao'));
    expect(hashString('tao')).not.toBe(hashString('ngong'));
    const r1 = mulberry32(42), r2 = mulberry32(42);
    expect(r1()).toBe(r2());
  });
  it('weightedPick respects weights statistically', () => {
    const next = mulberry32(7);
    const items = [{ id: 'heavy', w: 9 }, { id: 'light', w: 1 }];
    let heavy = 0;
    for (let i = 0; i < 2000; i++) if (weightedPick(next, items, (x) => x.w).id === 'heavy') heavy++;
    expect(heavy / 2000).toBeGreaterThan(0.86);
    expect(heavy / 2000).toBeLessThan(0.94);
    expect(weightedPick(next, [], () => 1)).toBeNull();
    expect(weightedPick(next, items, () => 0)).toBeNull();
  });
  it('shuffle keeps every element and pick stays in range', () => {
    const rng = makeRng(9);
    const arr = [1, 2, 3, 4, 5, 6];
    expect(rng.shuffle(arr).sort()).toEqual(arr);
    expect(arr).toEqual([1, 2, 3, 4, 5, 6]); // not mutated
    for (let i = 0; i < 50; i++) { const v = rng.int(3, 5); expect(v).toBeGreaterThanOrEqual(3); expect(v).toBeLessThanOrEqual(5); }
  });
});

describe('Nairobi clock', () => {
  it('delegates to the four-palette day cycle (Dawn 05 / Midday 09 / Twilight 16 / Night 20)', () => {
    expect(phaseForHour(4.999)).toBe('night');
    expect(phaseForHour(5)).toBe('dawn');
    expect(phaseForHour(8.999)).toBe('dawn');
    expect(phaseForHour(9)).toBe('midday');
    expect(phaseForHour(15.999)).toBe('midday');
    expect(phaseForHour(16)).toBe('twilight');
    expect(phaseForHour(19.999)).toBe('twilight');
    expect(phaseForHour(20)).toBe('night');
  });
  it('wraps past midnight and negative hours', () => {
    expect(normalizeHour(25.5)).toBeCloseTo(1.5);
    expect(normalizeHour(-1)).toBe(23);
    expect(advanceHour(23.5, 1)).toBeCloseTo(0.5);
    expect(phaseForHour(-1)).toBe('night');
  });
  it('formats HH:MM', () => {
    expect(formatClock(17.25)).toBe('17:15');
    expect(formatClock(9.5)).toBe('09:30');
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(24)).toBe('00:00');
  });
  it('every phase has a complete sky/tint config and the right night flag', () => {
    expect(PHASE_ORDER).toEqual(['dawn', 'midday', 'twilight', 'night']);
    for (const name of PHASE_ORDER) {
      const p = PHASES[name];
      for (const k of ['label', 'skyTop', 'skyMid', 'skyBottom', 'fog', 'sun', 'sunIntensity', 'ambient', 'starOpacity', 'lightsOn']) {
        expect(p[k], `${name}.${k}`).toBeDefined();
      }
      expect(p.skyTop).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(PHASES.night.lightsOn).toBe(true);
    expect(PHASES.twilight.lightsOn).toBe(true);
    expect(PHASES.dawn.lightsOn).toBe(false);
    expect(PHASES.midday.lightsOn).toBe(false);
    expect(PHASES.dawn.starOpacity).toBeLessThan(0.3);
    expect(PHASES.midday.skyTop).not.toBe(PHASES.twilight.skyTop);
  });
  it('labels and helpers agree', () => {
    expect(phaseLabel(6.8)).toBe('Dawn');
    expect(phaseLabel(13)).toBe('Midday');
    expect(phaseLabel(18)).toBe('Evening Twilight');
    expect(phaseLabel(22)).toBe('Night');
    expect(isNight(21)).toBe(true);
    expect(isNight(4.9)).toBe(true);
    expect(isNight(5)).toBe(false);
    expect(isNight(12)).toBe(false);
    expect(skyForHour(21).skyTop).toBe(PHASES.night.skyTop);
  });
});
