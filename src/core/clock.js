// The Nairobi clock. A ride starts at golden hour; crossing 20:00 brings out the
// neon and the night-only matatus (legendary + mythic spawns).

import { PALETTE } from './palette.js';

export const PHASE_ORDER = ['morning', 'midday', 'golden', 'night'];

// Phase boundaries in hours: 06 morning, 11 midday, 17 golden, 20 night.
export const PHASE_BOUNDS = [
  { hour: 6, phase: 'morning' },
  { hour: 11, phase: 'midday' },
  { hour: 17, phase: 'golden' },
  { hour: 20, phase: 'night' },
];

export const PHASES = Object.freeze({
  morning: {
    label: 'Morning',
    skyTop: '#4C5FCA', skyMid: '#FC94AF', skyBottom: '#FFD36E',
    fog: '#E9A7C4', fogNear: 80, fogFar: 330,
    sun: '#FFE3C2', sunIntensity: 1.25, ambient: 0.55,
    hemiSky: '#BFD0FF', hemiGround: '#6A4B86',
    starOpacity: 0, lightsOn: false, exposure: 1.02,
  },
  midday: {
    label: 'Midday',
    skyTop: '#4C5FCA', skyMid: '#19C3C0', skyBottom: '#FFF1DC',
    fog: '#B9E6E4', fogNear: 90, fogFar: 360,
    sun: '#FFF6E0', sunIntensity: 1.45, ambient: 0.72,
    hemiSky: '#DFF3FF', hemiGround: '#7A6A98',
    starOpacity: 0, lightsOn: false, exposure: 1.0,
  },
  golden: {
    label: 'Golden Hour',
    skyTop: '#2B1055', skyMid: '#DB35BB', skyBottom: '#FFA948',
    fog: '#E88C9A', fogNear: 60, fogFar: 300,
    sun: '#FFD36E', sunIntensity: 1.35, ambient: 0.5,
    hemiSky: '#F3A0C8', hemiGround: '#4A2B6E',
    starOpacity: 0.08, lightsOn: false, exposure: 1.04,
  },
  night: {
    label: 'Night',
    skyTop: '#120826', skyMid: '#2B1055', skyBottom: '#813DBB',
    fog: '#1B0F38', fogNear: 40, fogFar: 250,
    sun: '#BFD9FF', sunIntensity: 0.42, ambient: 0.3,
    hemiSky: '#4C5FCA', hemiGround: '#1B0F38',
    starOpacity: 0.95, lightsOn: true, exposure: 1.08,
  },
});

export function normalizeHour(hour) {
  const h = Number(hour) % 24;
  return h < 0 ? h + 24 : h;
}

export function phaseForHour(hour) {
  const h = normalizeHour(hour);
  if (h < 6) return 'night';
  if (h < 11) return 'morning';
  if (h < 17) return 'midday';
  if (h < 20) return 'golden';
  return 'night';
}

export function phaseLabel(hour) {
  return PHASES[phaseForHour(hour)].label;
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
  return PHASES[phaseForHour(hour)];
}

export function isNight(hour) {
  return phaseForHour(hour) === 'night';
}

export { PALETTE as CLOCK_PALETTE };
