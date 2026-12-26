// The Nairobi clock. One slow day of four palettes — Dawn (05:00), Midday (09:00),
// Evening Twilight (16:00), Night (20:00) — lives in src/data/daycycle.js; this module
// is the single clock API the rest of the game imports. Crossing 20:00 brings out the
// neon, the night light kits and the night-only matatus (legendary + mythic).

import {
  PALETTES, DAY_PHASES, DAY_PHASE_BOUNDS, DAY_CYCLE_SECONDS, HOURS_PER_SECOND,
  dayPaletteAt, dayPhaseForHour, dayPhaseLabel, normalizeHour, nextPhaseChange, cycleInfo,
} from '../data/daycycle.js';
import { PALETTE } from './palette.js';

export const PHASE_ORDER = DAY_PHASES;
export const PHASE_BOUNDS = DAY_PHASE_BOUNDS.map((b) => ({ hour: b.hour, phase: b.phase }));
export const PHASES = PALETTES;
export { DAY_CYCLE_SECONDS, HOURS_PER_SECOND, nextPhaseChange, cycleInfo };

export function phaseForHour(hour) {
  return dayPhaseForHour(hour);
}

export function phaseLabel(hour) {
  return dayPhaseLabel(hour);
}

export function formatClock(hour) {
  const h = normalizeHour(hour);
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60 + 1e-6);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function advanceHour(hour, delta) {
  return normalizeHour(hour + delta);
}

export function skyForHour(hour) {
  return dayPaletteAt(hour);
}

export function isNight(hour) {
  return phaseForHour(hour) === 'night';
}

export { normalizeHour, dayPaletteAt, PALETTE as CLOCK_PALETTE };
