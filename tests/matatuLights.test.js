import { describe, it, expect } from 'vitest';
import { NIGHT_KIT_KINDS, nightKitKindsFor } from '../src/render/matatuLights.js';
import { MATATUS } from '../src/data/matatus.js';
import { RARITY } from '../src/core/palette.js';

describe('matatu night light kits (plan)', () => {
  it('every bus gets the four base decorations: underglow, ropes, rims, slogan', () => {
    for (const m of MATATUS) {
      const kinds = nightKitKindsFor(m);
      for (const k of ['underglow', 'ropes', 'rims', 'slogan']) expect(kinds, `${m.id}:${k}`).toContain(k);
      expect(kinds.length, m.id).toBeGreaterThanOrEqual(4);
      for (const k of kinds) expect(NIGHT_KIT_KINDS, `${m.id}:${k}`).toContain(k);
    }
    expect(NIGHT_KIT_KINDS).toEqual(['underglow', 'ropes', 'rims', 'slogan', 'party', 'star']);
  });
  it('epic and above add party bulbs; legendary and mythic add a star topper', () => {
    for (const m of MATATUS) {
      const kinds = nightKitKindsFor(m);
      const epicPlus = ['epic', 'legendary', 'mythic'].includes(m.rarity);
      const legendPlus = ['legendary', 'mythic'].includes(m.rarity);
      expect(kinds.includes('party'), `${m.id} party`).toBe(epicPlus);
      expect(kinds.includes('star'), `${m.id} star`).toBe(legendPlus);
    }
    expect(MATATUS.filter((m) => nightKitKindsFor(m).includes('party'))).toHaveLength(10); // 5 epic + 4 legendary + 1 mythic
    expect(MATATUS.filter((m) => nightKitKindsFor(m).includes('star'))).toHaveLength(5);   // 4 legendary + 1 mythic
  });
  it('kits are independent of body style and rarity labels stay in sync', () => {
    for (const style of ['van', 'coaster', 'longbus']) {
      const bus = MATATUS.find((m) => m.bodyStyle === style);
      expect(bus, style).toBeTruthy();
      expect(nightKitKindsFor(bus)).toContain('underglow');
    }
    for (const m of MATATUS) expect(RARITY[m.rarity].label, m.id).toBeTruthy();
  });
});
