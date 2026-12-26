import { describe, it, expect } from 'vitest';
import {
  SAVE_VERSION, SAVE_KEY, START_WALLET, createInitialState, serialize, deserialize,
  spend, addMoney, recordRide, riddenCount, resetCollection, createStorage,
} from '../src/core/state.js';

describe('game state & wallet', () => {
  it('starts at golden hour with KES 2500 and an empty collection', () => {
    const s = createInitialState();
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.wallet).toBe(START_WALLET);
    expect(s.clock).toBeGreaterThanOrEqual(17);
    expect(s.clock).toBeLessThan(20);
    expect(riddenCount(s)).toBe(0);
    expect(s.ridden).toEqual({});
  });
  it('serialize → deserialize round-trips exactly', () => {
    const s = createInitialState();
    spend(s, 60);
    recordRide(s, { matatuId: 'jogoo-express', fare: 60, routeNo: '58', at: '2026-12-25T17:30:00.000Z', duration: 41 });
    const copy = deserialize(serialize(s));
    expect(copy).toEqual(s);
    expect(copy.ridden['jogoo-express'].count).toBe(1);
  });
  it('corrupt, missing or wrong-typed saves fall back to a fresh state', () => {
    for (const bad of ['', '{', 'null', '[]', '42', '"hello"']) {
      const s = deserialize(bad);
      expect(s.wallet).toBe(START_WALLET);
      expect(s.ridden).toEqual({});
    }
    expect(deserialize(undefined).wallet).toBe(START_WALLET);
  });
  it('old saves keep defaults for fields added later', () => {
    const old = JSON.stringify({ version: 0, wallet: 900, ridden: { 'jogoo-express': { count: 2 } } });
    const s = deserialize(old);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.wallet).toBe(900);
    expect(s.settings).toEqual({ muted: false, quality: 'high' });
    expect(s.position.x).toBeTypeOf('number');
    expect(s.ridden['jogoo-express'].count).toBe(2);
  });
  it('spend refuses to go negative', () => {
    const s = createInitialState();
    s.wallet = 50;
    expect(spend(s, 60)).toBe(false);
    expect(s.wallet).toBe(50);
    expect(spend(s, 50)).toBe(true);
    expect(s.wallet).toBe(0);
    expect(spend(s, 0)).toBe(true);
  });
  it('addMoney never goes below zero and rounds', () => {
    const s = createInitialState();
    addMoney(s, 150.7);
    expect(s.wallet).toBe(START_WALLET + 151);
    addMoney(s, -999999);
    expect(s.wallet).toBe(0);
  });
  it('recordRide tracks first ride, counts, fares, routes and stats', () => {
    const s = createInitialState();
    const first = recordRide(s, { matatuId: 'neon-rhino', fare: 110, routeNo: '111', at: '2026-12-25T20:01:00.000Z', duration: 30 });
    expect(first).toEqual({ isNew: true, count: 1 });
    const second = recordRide(s, { matatuId: 'neon-rhino', fare: 110, routeNo: '111', at: '2026-12-25T21:00:00.000Z', duration: 44 });
    expect(second).toEqual({ isNew: false, count: 2 });
    const rec = s.ridden['neon-rhino'];
    expect(rec.firstRideAt).toBe('2026-12-25T20:01:00.000Z');
    expect(rec.lastRideAt).toBe('2026-12-25T21:00:00.000Z');
    expect(rec.totalFare).toBe(220);
    expect(rec.routes).toEqual(['111']);
    expect(rec.bestDuration).toBe(44);
    expect(s.stats.rides).toBe(2);
    expect(s.stats.stickers).toBe(1);
    expect(() => recordRide(s, {})).toThrow();
  });
  it('resetCollection clears rides but keeps wallet, settings, clock and position', () => {
    const s = createInitialState();
    spend(s, 60);
    recordRide(s, { matatuId: 'jogoo-express', fare: 60, routeNo: '58' });
    s.settings.muted = true;
    s.clock = 21;
    resetCollection(s);
    expect(riddenCount(s)).toBe(0);
    expect(s.stats.rides).toBe(0);
    expect(s.stats.stickers).toBe(0);
    expect(s.wallet).toBe(START_WALLET - 60);
    expect(s.settings.muted).toBe(true);
    expect(s.clock).toBe(21);
  });
  it('storage adapter saves, loads and survives a broken backend', () => {
    const mem = new Map();
    const backend = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
    const store = createStorage(backend);
    const s = createInitialState();
    s.wallet = 1234;
    expect(store.save(s)).toBe(true);
    expect(mem.has(SAVE_KEY)).toBe(true);
    expect(store.load().wallet).toBe(1234);
    store.clear();
    expect(store.load().wallet).toBe(START_WALLET);
    const broken = createStorage({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } });
    expect(broken.load().wallet).toBe(START_WALLET);
    expect(broken.save(s)).toBe(false);
    expect(() => broken.clear()).not.toThrow();
  });
});
