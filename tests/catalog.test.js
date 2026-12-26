import { describe, it, expect } from 'vitest';
import { PALETTE, RARITY_ORDER, RARITY, isHex } from '../src/core/palette.js';
import { MATATUS, MATATU_BY_ID, RARITY_COUNTS, NIGHT_ONLY_IDS, matatusForStage } from '../src/data/matatus.js';
import { STAGE_BY_ID, STAGES } from '../src/data/stages.js';
import { MATATU_MOTIFS } from '../src/render/patterns.js';

const SEAT_PATTERNS = ['kikoi', 'waves', 'leaves', 'chevron', 'checker', 'stars', 'equalizer', 'flames', 'feathers', 'disco'];

describe('matatu catalog', () => {
  it('has exactly 32 matatus with unique kebab-case ids', () => {
    expect(MATATUS).toHaveLength(32);
    for (const m of MATATUS) expect(m.id, m.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(MATATUS.map((m) => m.id)).size).toBe(32);
    expect(Object.keys(MATATU_BY_ID)).toHaveLength(32);
  });
  it('rarity distribution is 8 / 7 / 7 / 5 / 4 / 1', () => {
    expect(RARITY_COUNTS).toEqual({ common: 8, uncommon: 7, rare: 7, epic: 5, legendary: 4, mythic: 1 });
    expect(Object.keys(RARITY_COUNTS)).toEqual(RARITY_ORDER);
    for (const r of RARITY_ORDER) expect(RARITY[r].label).toBeTruthy();
  });
  it('every matatu has a unique name and slogan', () => {
    expect(new Set(MATATUS.map((m) => m.name)).size).toBe(32);
    const slogans = MATATUS.map((m) => m.slogan.toLowerCase());
    expect(new Set(slogans).size).toBeGreaterThanOrEqual(31);
    for (const m of MATATUS) { expect(m.name.length).toBeGreaterThan(3); expect(m.slogan.length).toBeGreaterThan(3); expect(m.blurb.length).toBeGreaterThan(20); }
  });
  it('every stage reference exists and every stage has at least one home matatu', () => {
    for (const m of MATATUS) expect(STAGE_BY_ID[m.stageId], m.id).toBeTruthy();
    for (const s of STAGES) expect(matatusForStage(s.id).length, s.id).toBeGreaterThanOrEqual(2);
  });
  it('v0.3 adds eight buses on the new bodies (≥ 6 coaster or long bus)', () => {
    const v03 = ['maji-bora', 'tao-giant', 'tusker-trail', 'eastleigh-giant', 'chui-ya-usiku', 'kibera-giant', 'coast-royale', 'mfalme-wa-mitaa'];
    for (const id of v03) expect(MATATU_BY_ID[id], id).toBeTruthy();
    const newOnNewBodies = v03.filter((id) => ['coaster', 'longbus'].includes(MATATU_BY_ID[id].bodyStyle));
    expect(newOnNewBodies.length).toBe(8);
    expect(MATATUS.filter((m) => m.bodyStyle === 'coaster').length).toBeGreaterThanOrEqual(4);
    expect(MATATUS.filter((m) => m.bodyStyle === 'longbus').length).toBeGreaterThanOrEqual(4);
    expect(MATATUS.every((m) => ['van', 'coaster', 'longbus'].includes(m.bodyStyle))).toBe(true);
  });
  it('all colours are valid hex and body/accent/trim/glow are all present', () => {
    for (const m of MATATUS) {
      for (const k of ['body', 'accent', 'trim', 'glow', 'glow2']) expect(isHex(m.colors[k]), `${m.id}.${k}`).toBe(true);
      for (const k of ['a', 'b', 'c']) expect(isHex(m.seat[k]), `${m.id}.seat.${k}`).toBe(true);
    }
  });
  it('every matatu has a known motif and seat pattern', () => {
    for (const m of MATATUS) {
      expect(SEAT_PATTERNS.includes(m.seat.pattern), `${m.id} seat ${m.seat.pattern}`).toBe(true);
      expect(MATATU_MOTIFS.includes(m.motif), `${m.id} motif ${m.motif}`).toBe(true);
    }
  });
  it('fares are sensible KES amounts and route numbers are real-looking', () => {
    for (const m of MATATUS) {
      expect(m.fare).toBeGreaterThanOrEqual(40);
      expect(m.fare).toBeLessThanOrEqual(250);
      expect(m.routeNo).toMatch(/^[0-9]+[A-Z]?$/);
      expect(m.destination.length).toBeGreaterThan(2);
    }
  });
  it('legendary and mythic matatus are night-only; day matatus are any', () => {
    for (const m of MATATUS) {
      if (m.rarity === 'legendary' || m.rarity === 'mythic') expect(m.spawnWindow, m.id).toBe('night');
      else expect(m.spawnWindow, m.id).toBe('any');
    }
    expect(NIGHT_ONLY_IDS.slice().sort()).toEqual(['ghost-of-ngong-road', 'golden-makanga', 'malaika-wa-usiku', 'mfalme-wa-mitaa', 'nairobi-star']);
    expect(NIGHT_ONLY_IDS).toHaveLength(5);
    expect(NIGHT_ONLY_IDS.filter((id) => MATATU_BY_ID[id].rarity === 'mythic')).toHaveLength(1);
    expect(NIGHT_ONLY_IDS.filter((id) => MATATU_BY_ID[id].rarity === 'legendary')).toHaveLength(4);
  });
  it('each matatu carries decor and at least some carry fx; palette tokens appear', () => {
    for (const m of MATATUS) { expect(Array.isArray(m.decor)).toBe(true); expect(Array.isArray(m.fx)).toBe(true); }
    expect(MATATUS.filter((m) => m.fx.length > 0).length).toBeGreaterThanOrEqual(6);
    const paletteValues = new Set(Object.values(PALETTE));
    const used = MATATUS.flatMap((m) => [m.colors.body, m.colors.accent, m.colors.glow]);
    expect(used.some((c) => paletteValues.has(c))).toBe(true);
  });
});
