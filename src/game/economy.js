// Fares and boarding maths. Fares rise 20% at night (rounded up to the next KES 10),
// the interaction radius is 3.5 m, and the closest parked matatu wins.

import { phaseForHour } from '../core/clock.js';

export const INTERACT_RADIUS = 3.5;
export const NIGHT_FARE_MULTIPLIER = 1.2;

export function fareFor(def, hour) {
  if (phaseForHour(hour) !== 'night') return def.fare;
  return Math.round((def.fare * NIGHT_FARE_MULTIPLIER) / 10) * 10;
}

export function canAfford(state, fare) {
  return state.wallet >= fare;
}

// buses: [{x, z, riding?, available?, def, ...}]. Returns the nearest boardable bus.
export function nearestBus(pos, buses, radius = INTERACT_RADIUS) {
  let best = null;
  for (let i = 0; i < buses.length; i++) {
    const b = buses[i];
    if (!b || b.riding || b.available === false) continue;
    const d = Math.hypot(b.x - pos.x, b.z - pos.z);
    if (d <= radius && (!best || d < best.dist)) best = { index: i, dist: +d.toFixed(2), bus: b };
  }
  return best;
}

export function boardingPrompt(def, fare) {
  return `Board ${def.name} · ${def.routeNo} ${def.destination} · KES ${fare}`;
}

export function brokeMessage(def, fare, wallet) {
  return `Not enough for ${def.name} — need KES ${fare}, you have KES ${wallet}`;
}
