// One versioned save object: wallet (KES), clock, ridden stickers, rider look, stats and
// settings. Version 2 adds `look` (the Mtindo Wako wardrobe); v1 saves load with defaults.

import { DEFAULT_LOOK, sanitizeLook } from '../data/look.js';
// Storage is injected so tests run without a browser and the game uses localStorage.

export const SAVE_KEY = 'grand-matatu-ride.save';
export const SAVE_VERSION = 2;
export const START_WALLET = 2500;
export const START_HOUR = 17.25; // golden hour
export const START_POS = Object.freeze({ x: -45.5, z: 9.4, yaw: 1.32 });

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    wallet: START_WALLET,
    clock: START_HOUR,
    position: { ...START_POS },
    ridden: {},
    look: { ...DEFAULT_LOOK },
    stats: { rides: 0, faresSpent: 0, stickers: 0, startedAt: null, playSeconds: 0 },
    settings: { muted: false, quality: 'high' },
    flags: { welcomed: false },
  };
}

export function serialize(state) {
  return JSON.stringify({ ...state, version: SAVE_VERSION });
}

// Saved fields override defaults; unknown/missing fields keep safe defaults. A corrupt
// or wrong-typed save returns a fresh state rather than throwing.
export function deserialize(raw) {
  const fresh = createInitialState();
  if (!raw || typeof raw !== 'string') return fresh;
  let data;
  try { data = JSON.parse(raw); } catch { return fresh; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return fresh;
  const merged = { ...fresh, ...data };
  merged.version = SAVE_VERSION;
  merged.wallet = Number.isFinite(data.wallet) && data.wallet >= 0 ? Math.floor(data.wallet) : fresh.wallet;
  merged.clock = Number.isFinite(data.clock) ? ((data.clock % 24) + 24) % 24 : fresh.clock;
  merged.position = { ...fresh.position, ...(data.position && typeof data.position === 'object' ? data.position : {}) };
  merged.ridden = data.ridden && typeof data.ridden === 'object' && !Array.isArray(data.ridden) ? data.ridden : {};
  merged.look = sanitizeLook(data.look); // v1 saves (no look) and junk both fall back to DEFAULT_LOOK
  merged.stats = { ...fresh.stats, ...(data.stats && typeof data.stats === 'object' ? data.stats : {}) };
  merged.settings = { ...fresh.settings, ...(data.settings && typeof data.settings === 'object' ? data.settings : {}) };
  merged.flags = { ...fresh.flags, ...(data.flags && typeof data.flags === 'object' ? data.flags : {}) };
  return merged;
}

export function spend(state, amount) {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (state.wallet < cost) return false;
  state.wallet -= cost;
  state.stats.faresSpent = (state.stats.faresSpent || 0) + cost;
  return true;
}

export function addMoney(state, amount) {
  state.wallet = Math.max(0, Math.floor(state.wallet + Math.round(Number(amount) || 0)));
}

export function recordRide(state, { matatuId, fare = 0, routeNo = '', at = null, duration = 0 }) {
  if (!matatuId) throw new Error('recordRide needs a matatuId');
  const isNew = !state.ridden[matatuId];
  const rec = state.ridden[matatuId] || (state.ridden[matatuId] = {
    count: 0, firstRideAt: null, lastRideAt: null, totalFare: 0, routes: [], bestDuration: 0,
  });
  const stamp = at || new Date().toISOString();
  rec.count += 1;
  if (!rec.firstRideAt) rec.firstRideAt = stamp;
  rec.lastRideAt = stamp;
  rec.totalFare += Math.max(0, Math.round(fare));
  if (routeNo && !rec.routes.includes(routeNo)) rec.routes.push(routeNo);
  rec.bestDuration = Math.max(rec.bestDuration || 0, duration);
  state.stats.rides = (state.stats.rides || 0) + 1;
  state.stats.stickers = Object.keys(state.ridden).length;
  if (!state.stats.startedAt) state.stats.startedAt = stamp;
  return { isNew, count: rec.count };
}

export function riddenCount(state) {
  return Object.keys(state.ridden || {}).length;
}

export function resetCollection(state) {
  state.ridden = {};
  state.stats.rides = 0;
  state.stats.faresSpent = 0;
  state.stats.stickers = 0;
  return state;
}

// Thin storage wrapper: pass window.localStorage in the game, or a fake during tests.
export function createStorage(backend = (typeof localStorage !== 'undefined' ? localStorage : null)) {
  return {
    load() {
      try { return backend ? deserialize(backend.getItem(SAVE_KEY)) : createInitialState(); }
      catch { return createInitialState(); }
    },
    save(state) {
      try { if (backend) backend.setItem(SAVE_KEY, serialize(state)); return true; }
      catch { return false; }
    },
    clear() {
      try { if (backend) backend.removeItem(SAVE_KEY); } catch { /* ignore */ }
    },
  };
}
