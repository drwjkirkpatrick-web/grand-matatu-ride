import { describe, it, expect } from 'vitest';
import {
  PALETTES, DAY_PHASES, KEYFRAMES, DAY_CYCLE_SECONDS, HOURS_PER_SECOND,
  dayPhaseForHour, dayPhaseLabel, dayPaletteAt, nextPhaseChange, isDayPaletteValid, cycleInfo, normalizeHour,
} from '../src/data/daycycle.js';
import { phaseForHour, phaseLabel, formatClock, skyForHour, isNight, PHASE_ORDER } from '../src/core/clock.js';
import { isHex } from '../src/core/palette.js';

const HEX_KEYS = ['skyTop', 'skyMid', 'skyBottom', 'fog', 'sun', 'hemiSky', 'hemiGround'];

describe('four-palette day cycle', () => {
  it('has the four palettes with identical key sets and valid hex colours', () => {
    expect(DAY_PHASES).toEqual(['dawn', 'midday', 'twilight', 'night']);
    expect(Object.keys(PALETTES)).toEqual(['dawn', 'midday', 'twilight', 'night']);
    const keys = Object.keys(PALETTES.dawn).sort();
    for (const key of DAY_PHASES) {
      const p = PALETTES[key];
      expect(Object.keys(p).sort()).toEqual(keys);
      expect(isDayPaletteValid(p), key).toBe(true);
      expect(new Set([p.skyTop, p.skyMid, p.skyBottom]).size, key).toBe(3);
      expect(p.skyTop).not.toBe(p.skyBottom);
    }
  });
  it('labels are Dawn, Midday, Evening Twilight and Night', () => {
    expect(DAY_PHASES.map((k) => PALETTES[k].label)).toEqual(['Dawn', 'Midday', 'Evening Twilight', 'Night']);
    expect(phaseLabel(7)).toBe('Dawn');
    expect(phaseLabel(12)).toBe('Midday');
    expect(phaseLabel(18)).toBe('Evening Twilight');
    expect(phaseLabel(23)).toBe('Night');
  });
  it('sky colours differ across the four palettes', () => {
    for (const field of ['skyTop', 'skyBottom']) {
      const vals = DAY_PHASES.map((k) => PALETTES[k][field]);
      expect(new Set(vals).size, field).toBe(4);
    }
    // the classic GTA VI sunset belongs to twilight: violet top, hot pink middle, amber bottom
    expect(PALETTES.twilight.skyTop).toBe('#2B1055');
    expect(PALETTES.twilight.skyMid).toBe('#DB35BB');
    expect(PALETTES.twilight.skyBottom).toBe('#FFA948');
  });
  it('phase boundaries are exact at 5 / 9 / 16 / 20', () => {
    expect(dayPhaseForHour(4.999)).toBe('night');
    expect(dayPhaseForHour(5)).toBe('dawn');
    expect(dayPhaseForHour(8.999)).toBe('dawn');
    expect(dayPhaseForHour(9)).toBe('midday');
    expect(dayPhaseForHour(15.999)).toBe('midday');
    expect(dayPhaseForHour(16)).toBe('twilight');
    expect(dayPhaseForHour(19.999)).toBe('twilight');
    expect(dayPhaseForHour(20)).toBe('night');
    expect(dayPhaseForHour(0)).toBe('night');
    expect(phaseForHour(-1)).toBe('night');
    expect(phaseForHour(24 + 7)).toBe('dawn');
    expect(PHASE_ORDER).toEqual(['dawn', 'midday', 'twilight', 'night']);
  });
  it('runs a very slow 32-minute day', () => {
    expect(DAY_CYCLE_SECONDS).toBe(1920);
    expect(HOURS_PER_SECOND).toBeCloseTo(0.0125, 6);
    expect(1 / HOURS_PER_SECOND).toBe(80);
    const info = cycleInfo();
    expect(info.phaseSeconds).toBe(480); // 8 minutes per palette
    expect(info.phases.map((p) => p.label)).toEqual(['Dawn', 'Midday', 'Evening Twilight', 'Night']);
  });
});

describe('dayPaletteAt', () => {
  it('returns the exact palette at its held keyframes (7:00, 12:00, 18:00, 23:00)', () => {
    for (const [hour, key] of [[7, 'dawn'], [12, 'midday'], [18, 'twilight'], [23, 'night']]) {
      const p = dayPaletteAt(hour);
      expect(p.mix.from, `${hour}:from`).toBe(key);
      expect(p.mix.to, `${hour}:to`).toBe(key);
      for (const f of [...HEX_KEYS]) expect(p[f], `${hour}:${f}`).toBe(PALETTES[key][f]);
      expect(p.sunIntensity).toBeCloseTo(PALETTES[key].sunIntensity, 6);
      expect(p.fog).toBe(PALETTES[key].fog);
      expect(p.lightsOn).toBe(PALETTES[key].lightsOn);
      expect(p.phase).toBe(key);
    }
  });
  it('blends between keyframes — every ramp returns in-between colours and numbers', () => {
    const dawn = PALETTES.dawn, midday = PALETTES.midday, tw = PALETTES.twilight, night = PALETTES.night;
    const cases = [
      { hour: 4.0 + 0.0, from: night, to: night },       // held night
      { hour: 5.0, from: night, to: dawn, k: 0.5 },
      { hour: 9.0, from: dawn, to: midday, k: 0.5 },
      { hour: 16.0, from: midday, to: tw, k: 0.5 },
      { hour: 20.0, from: tw, to: night, k: 0.5 },
      { hour: 23.0, from: night, to: night },
    ];
    for (const c of cases) {
      const p = dayPaletteAt(c.hour);
      expect(isDayPaletteValid(p), `valid@${c.hour}`).toBe(true);
      if (c.k) {
        expect(p.mix.from).toBe(c.from.key);
        expect(p.mix.to).toBe(c.to.key);
        expect(p.mix.raw).toBeCloseTo(c.k, 3);
        expect(p.skyTop).not.toBe(c.from.skyTop);
        expect(p.skyTop).not.toBe(c.to.skyTop);
        expect(isHex(p.skyTop)).toBe(true);
        // numbers sit strictly between the neighbours
        const lo = Math.min(c.from.sunIntensity, c.to.sunIntensity), hi = Math.max(c.from.sunIntensity, c.to.sunIntensity);
        expect(p.sunIntensity).toBeGreaterThan(lo); expect(p.sunIntensity).toBeLessThan(hi);
      }
    }
  });
  it('is continuous across every boundary (no jumps in sunIntensity, fog or skyTop)', () => {
    for (const boundary of [4.5, 5.5, 8.5, 9.5, 15, 17, 19.5, 20.5]) {
      const a = dayPaletteAt(boundary - 1e-4), b = dayPaletteAt(boundary + 1e-4);
      expect(Math.abs(a.sunIntensity - b.sunIntensity), `sun@${boundary}`).toBeLessThan(0.01);
      expect(Math.abs(a.hemi - b.hemi), `hemi@${boundary}`).toBeLessThan(0.01);
      expect(a.fog, `fog@${boundary}`).toBe(b.fog);
      expect(a.skyTop, `skyTop@${boundary}`).toBe(b.skyTop);
      expect(Math.abs(a.grade.saturation - b.grade.saturation)).toBeLessThan(0.01);
    }
    // also across midnight
    const before = dayPaletteAt(23.999), after = dayPaletteAt(0.001);
    expect(Math.abs(before.sunIntensity - after.sunIntensity)).toBeLessThan(0.01);
  });
  it('lightsOn flips at the start of twilight and stays on through the night', () => {
    expect(dayPaletteAt(12).lightsOn).toBe(false);
    expect(dayPaletteAt(15.99).lightsOn).toBe(false);
    expect(dayPaletteAt(16.01).lightsOn).toBe(true);
    expect(dayPaletteAt(18).lightsOn).toBe(true);
    expect(dayPaletteAt(23).lightsOn).toBe(true);
    expect(dayPaletteAt(4).lightsOn).toBe(true);
    expect(dayPaletteAt(5.5).lightsOn).toBe(false); // back to dawn
    expect(isNight(21)).toBe(true); expect(isNight(10)).toBe(false); expect(isNight(3)).toBe(true); expect(isNight(5)).toBe(false);
  });
  it('stars are for night, gone at midday, faint at dawn', () => {
    expect(dayPaletteAt(23).starOpacity).toBeGreaterThanOrEqual(0.9);
    expect(dayPaletteAt(12).starOpacity).toBe(0);
    expect(dayPaletteAt(7).starOpacity).toBeGreaterThan(0);
    expect(dayPaletteAt(7).starOpacity).toBeLessThan(0.3);
  });
  it('each palette has its own grade character', () => {
    const sats = DAY_PHASES.map((k) => PALETTES[k].grade.saturation);
    expect(Math.max(...sats) - Math.min(...sats)).toBeGreaterThan(0.04);
    expect(PALETTES.night.grade.vignette).toBeGreaterThan(PALETTES.midday.grade.vignette);
    expect(dayPaletteAt(18).grade.saturation).toBeCloseTo(PALETTES.twilight.grade.saturation, 3);
  });
  it('exposes the next phase change for the HUD', () => {
    expect(nextPhaseChange(6)).toMatchObject({ at: 9, phase: 'midday', label: 'Midday' });
    expect(nextPhaseChange(12).hoursAway).toBe(4);
    expect(nextPhaseChange(17)).toMatchObject({ at: 20, phase: 'night' });
    expect(nextPhaseChange(21)).toMatchObject({ at: 5, phase: 'dawn' });
    expect(nextPhaseChange(23).hoursAway).toBe(6);
  });
  it('normalizes hours, formats the clock and skyForHour matches dayPaletteAt', () => {
    expect(normalizeHour(-2)).toBe(22);
    expect(normalizeHour(25.5)).toBe(1.5);
    expect(formatClock(18.5)).toBe('18:30');
    expect(skyForHour(18).skyBottom).toBe(PALETTES.twilight.skyBottom);
    expect(KEYFRAMES.length).toBe(8);
  });
});
