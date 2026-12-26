import { describe, it, expect } from 'vitest';
import {
  LOOK_OPTIONS, DEFAULT_LOOK, LOOK_FIELDS, sanitizeLook, isLookField, randomLook, lookKey,
  equalLooks, lookSummary,
} from '../src/data/look.js';
import { makeRng } from '../src/core/rng.js';
import { isHex } from '../src/core/palette.js';
import { createInitialState, serialize, deserialize, SAVE_VERSION } from '../src/core/state.js';

describe('look catalog', () => {
  it('has 8 named skin tones spanning light to deep, all valid hex', () => {
    expect(LOOK_OPTIONS.skin).toHaveLength(8);
    expect(new Set(LOOK_OPTIONS.skin.map((s) => s.id)).size).toBe(8);
    for (const s of LOOK_OPTIONS.skin) { expect(isHex(s.color), s.name).toBe(true); expect(s.name.length).toBeGreaterThan(2); }
    const lum = LOOK_OPTIONS.skin.map((s) => parseInt(s.color.slice(1, 3), 16));
    expect(lum[0]).toBeGreaterThan(lum[7] + 60); // lightest is much lighter than the deepest
  });
  it('every colour option is valid hex and every option id is unique within its group', () => {
    for (const group of ['skin', 'hairColor', 'top', 'pants', 'hatColor', 'shoes', 'bagColor']) {
      const arr = LOOK_OPTIONS[group];
      expect(arr.length, group).toBeGreaterThanOrEqual(5);
      for (const o of arr) { expect(isHex(o.color), `${group}:${o.id}`).toBe(true); }
      expect(new Set(arr.map((o) => o.id)).size, group).toBe(arr.length);
    }
    expect(LOOK_OPTIONS.hairStyles).toEqual(['short', 'afro', 'locs', 'fade', 'bald']);
    expect(LOOK_OPTIONS.topStyles).toEqual(['tee', 'jacket', 'hoodie']);
    expect(LOOK_OPTIONS.hats).toEqual(['none', 'cap', 'beanie', 'bucket', 'headwrap']);
    expect(LOOK_OPTIONS.bags).toEqual(['none', 'small', 'big', 'sling']);
    expect(LOOK_OPTIONS.top.length).toBe(12);
  });
  it('DEFAULT_LOOK is valid and complete', () => {
    expect(Object.keys(DEFAULT_LOOK).sort()).toEqual([...LOOK_FIELDS].sort());
    expect(equalLooks(sanitizeLook(DEFAULT_LOOK), DEFAULT_LOOK)).toBe(true);
    for (const k of LOOK_FIELDS) expect(isLookField(k, DEFAULT_LOOK[k]), k).toBe(true);
  });
});

describe('sanitizeLook', () => {
  it('keeps valid fields and fixes invalid / missing / wrong-typed ones', () => {
    const raw = { skin: LOOK_OPTIONS.skin[0].color, hairStyle: 'afro', top: 'not-a-colour', hat: 42, topStyle: 'hoodie' };
    const snap = JSON.stringify(raw);
    const out = sanitizeLook(raw);
    expect(out.skin).toBe(LOOK_OPTIONS.skin[0].color);
    expect(out.hairStyle).toBe('afro');
    expect(out.topStyle).toBe('hoodie');
    expect(out.top).toBe(DEFAULT_LOOK.top);
    expect(out.hat).toBe(DEFAULT_LOOK.hat);
    expect(JSON.stringify(raw)).toBe(snap); // input untouched
    expect(out).not.toBe(raw);
  });
  it('junk inputs return a fresh default look', () => {
    for (const junk of [null, undefined, 'skin', 7, [], { skin: null }, { __proto__: { skin: '#FFFFFF' } }]) {
      expect(equalLooks(sanitizeLook(junk), DEFAULT_LOOK)).toBe(true);
    }
  });
  it('never throws on a prototype-polluted key list', () => {
    const out = sanitizeLook({ skin: '#123456', toString: 'x', constructor: 'y' });
    expect(out.skin).toBe(DEFAULT_LOOK.skin);
    expect(Object.keys(out).sort()).toEqual([...LOOK_FIELDS].sort());
  });
});

describe('randomLook', () => {
  it('is deterministic for a seed and always valid', () => {
    const a = randomLook(makeRng('seed-1'));
    const b = randomLook(makeRng('seed-1'));
    const c = randomLook(makeRng('seed-2'));
    expect(equalLooks(a, b)).toBe(true);
    expect(equalLooks(a, c)).toBe(false);
    for (let i = 0; i < 40; i++) {
      const L = randomLook(makeRng(`r-${i}`));
      for (const k of LOOK_FIELDS) expect(isLookField(k, L[k]), `${k} in r-${i}`).toBe(true);
    }
  });
  it('covers the option space over many draws', () => {
    const skins = new Set(), tops = new Set(), hats = new Set(), styles = new Set();
    for (let i = 0; i < 120; i++) {
      const L = randomLook(makeRng(`cover-${i}`));
      skins.add(L.skin); tops.add(L.top); hats.add(L.hat); styles.add(L.hairStyle);
    }
    expect(skins.size).toBe(8);
    expect(tops.size).toBeGreaterThanOrEqual(10);
    expect(hats.size).toBe(5);
    expect(styles.size).toBe(5);
  });
});

describe('look helpers & save', () => {
  it('lookKey is stable and order-independent of input key order', () => {
    const A = { ...DEFAULT_LOOK, top: '#19C3C0' };
    const B = Object.fromEntries(Object.entries(A).reverse());
    expect(lookKey(A)).toBe(lookKey(B));
    expect(lookKey(A)).not.toBe(lookKey(DEFAULT_LOOK));
  });
  it('lookSummary names every chosen option', () => {
    const s = lookSummary(DEFAULT_LOOK);
    expect(s.skin).toBe('Chestnut');
    expect(s.hat).toContain('Cap');
    expect(s.bag).toContain('Small');
    expect(s.top).toContain('Jacket');
    expect(lookSummary({ ...DEFAULT_LOOK, hat: 'none', bag: 'none' }).hat).toBe('No hat');
    expect(lookSummary({ ...DEFAULT_LOOK, hat: 'none', bag: 'none' }).bag).toBe('No bag');
  });
  it('state v2 carries the look, round-trips, and migrates v1 saves to DEFAULT_LOOK', () => {
    const s = createInitialState();
    expect(s.version).toBe(2);
    expect(SAVE_VERSION).toBe(2);
    expect(equalLooks(s.look, DEFAULT_LOOK)).toBe(true);
    s.look = { ...DEFAULT_LOOK, skin: LOOK_OPTIONS.skin[0].color, hat: 'bucket', hatColor: LOOK_OPTIONS.hatColor[2].color };
    const copy = deserialize(serialize(s));
    expect(equalLooks(copy.look, s.look)).toBe(true);
    const v1 = JSON.stringify({ version: 1, wallet: 777, ridden: {} });
    const migrated = deserialize(v1);
    expect(migrated.version).toBe(2);
    expect(migrated.wallet).toBe(777);
    expect(equalLooks(migrated.look, DEFAULT_LOOK)).toBe(true);
    const corrupt = deserialize(JSON.stringify({ version: 2, look: { skin: 123, hat: 'crown', top: '#ZZZZZZ' } }));
    expect(equalLooks(corrupt.look, DEFAULT_LOOK)).toBe(true);
  });
});
