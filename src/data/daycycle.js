// The slow day of Grand Matatu Ride: four hand-tuned palettes — Dawn, Midday,
// Evening Twilight and Night — that blend into each other over a 32-minute day
// (DAY_CYCLE_SECONDS = 1920 → 0.0125 game hours per real second, 80 s per hour).
//
// Pure data + maths, no THREE: world.applyPalette() takes the blended object and
// feeds the sky dome, sun, fill, fog, exposure, grade pass, street lamps and every
// night kit. The clock in src/core/clock.js re-exports the phase helpers from here.

import { isHex, mix } from '../core/palette.js';

export const DAY_CYCLE_SECONDS = 1920;                 // 32 real minutes for a full 24 h day
export const HOURS_PER_SECOND = 24 / DAY_CYCLE_SECONDS; // 0.0125 h/s — very slow, on purpose

export const DAY_PHASES = Object.freeze(['dawn', 'midday', 'twilight', 'night']);

// Phase boundaries in hours. Dawn 05:00, Midday 09:00, Evening Twilight 16:00, Night 20:00.
export const DAY_PHASE_BOUNDS = Object.freeze([
  { hour: 5, phase: 'dawn' },
  { hour: 9, phase: 'midday' },
  { hour: 16, phase: 'twilight' },
  { hour: 20, phase: 'night' },
]);

// Every palette has the same shape. Colours are sRGB hex; numbers blend linearly.
export const PALETTES = Object.freeze({
  dawn: Object.freeze({
    key: 'dawn', label: 'Dawn',
    skyTop: '#35419E', skyMid: '#FF8FA8', skyBottom: '#FFD08A',
    fog: '#E7A6BE', fogNear: 72, fogFar: 320,
    sun: '#FFD2A0', sunPos: Object.freeze([140, 52, 42]), sunIntensity: 1.08,
    hemiSky: '#FFC9D8', hemiGround: '#56468E', hemi: 0.96, ambient: 0.34,
    starOpacity: 0.16, lightsOn: false, exposure: 1.03,
    grade: Object.freeze({ saturation: 1.08, contrast: 1.02, vignette: 0.24 }),
  }),
  midday: Object.freeze({
    key: 'midday', label: 'Midday',
    skyTop: '#2C6BE0', skyMid: '#22B8D6', skyBottom: '#FFF1DC',
    fog: '#B9E6E4', fogNear: 96, fogFar: 380,
    sun: '#FFF7E6', sunPos: Object.freeze([50, 170, -30]), sunIntensity: 1.5,
    hemiSky: '#E4F5FF', hemiGround: '#8A7AA8', hemi: 1.15, ambient: 0.38,
    starOpacity: 0, lightsOn: false, exposure: 1.0,
    grade: Object.freeze({ saturation: 1.06, contrast: 1.02, vignette: 0.2 }),
  }),
  twilight: Object.freeze({
    key: 'twilight', label: 'Evening Twilight',
    skyTop: '#2B1055', skyMid: '#DB35BB', skyBottom: '#FFA948',
    fog: '#E88C9A', fogNear: 60, fogFar: 300,
    sun: '#FFD36E', sunPos: Object.freeze([-130, 58, 60]), sunIntensity: 1.22,
    hemiSky: '#F3A0C8', hemiGround: '#4A2B6E', hemi: 1.0, ambient: 0.36,
    starOpacity: 0.12, lightsOn: true, exposure: 1.05,
    grade: Object.freeze({ saturation: 1.13, contrast: 1.03, vignette: 0.27 }),
  }),
  night: Object.freeze({
    key: 'night', label: 'Night',
    skyTop: '#0D0621', skyMid: '#221046', skyBottom: '#6A2FA8',
    fog: '#170B30', fogNear: 40, fogFar: 250,
    sun: '#BFD9FF', sunPos: Object.freeze([70, 130, -90]), sunIntensity: 0.42,
    hemiSky: '#4C5FCA', hemiGround: '#1B0F38', hemi: 0.78, ambient: 0.38,
    starOpacity: 0.95, lightsOn: true, exposure: 1.08,
    grade: Object.freeze({ saturation: 1.14, contrast: 1.03, vignette: 0.3 }),
  }),
});

// Keyframe timeline (hours, 0–24). Palette holds on the flat runs and blends on the
// ramps: night → dawn across 04:30–05:30, dawn → midday 08:30–09:30, midday → twilight
// 15:00–17:00, twilight → night 19:30–20:30.
export const KEYFRAMES = Object.freeze([
  Object.freeze({ at: 4.5, key: 'night' }),
  Object.freeze({ at: 5.5, key: 'dawn' }),
  Object.freeze({ at: 8.5, key: 'dawn' }),
  Object.freeze({ at: 9.5, key: 'midday' }),
  Object.freeze({ at: 15.0, key: 'midday' }),
  Object.freeze({ at: 17.0, key: 'twilight' }),
  Object.freeze({ at: 19.5, key: 'twilight' }),
  Object.freeze({ at: 20.5, key: 'night' }),
]);

export const CYCLE_PHASES = Object.freeze(['night', 'dawn', 'midday', 'twilight']);

export function normalizeHour(hour) {
  const h = Number(hour) % 24;
  return h < 0 ? h + 24 : h;
}

export function dayPhaseForHour(hour) {
  const h = normalizeHour(hour);
  if (h < 5) return 'night';
  if (h < 9) return 'dawn';
  if (h < 16) return 'midday';
  if (h < 20) return 'twilight';
  return 'night';
}

export function dayPhaseLabel(hour) {
  return PALETTES[dayPhaseForHour(hour)].label;
}

// The next palette boundary after `hour` (wraps past midnight).
export function nextPhaseChange(hour) {
  const h = normalizeHour(hour);
  const bounds = [5, 9, 16, 20, 24 + 5];
  const next = bounds.find((b) => b > h) ?? 29;
  const at = next % 24;
  const phase = dayPhaseForHour(next % 24);
  const hoursAway = next - h;
  return { at, phase, label: PALETTES[phase].label, hoursAway };
}

function smoothstep(t) {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

const HEX_KEYS = ['skyTop', 'skyMid', 'skyBottom', 'fog', 'sun', 'hemiSky', 'hemiGround'];
const NUM_KEYS = ['fogNear', 'fogFar', 'sunIntensity', 'hemi', 'ambient', 'starOpacity', 'exposure'];
const GRADE_KEYS = ['saturation', 'contrast', 'vignette'];

function blend(a, b, k) {
  const out = {};
  for (const key of HEX_KEYS) out[key] = k <= 0 ? a[key] : k >= 1 ? b[key] : mix(a[key], b[key], k);
  for (const key of NUM_KEYS) out[key] = a[key] + (b[key] - a[key]) * k;
  out.sunPos = [
    a.sunPos[0] + (b.sunPos[0] - a.sunPos[0]) * k,
    a.sunPos[1] + (b.sunPos[1] - a.sunPos[1]) * k,
    a.sunPos[2] + (b.sunPos[2] - a.sunPos[2]) * k,
  ];
  out.grade = {};
  for (const key of GRADE_KEYS) out.grade[key] = a.grade[key] + (b.grade[key] - a.grade[key]) * k;
  out.lightLevel = (a.lightsOn ? 1 : 0) + ((b.lightsOn ? 1 : 0) - (a.lightsOn ? 1 : 0)) * k;
  out.lightsOn = out.lightLevel >= 0.5;
  return out;
}

// Blended palette for an hour of the day. Always returns a fresh object with every
// palette field plus: hour, phase, label, nextLabel, mix { from, to, k }.
export function dayPaletteAt(hour) {
  const h = normalizeHour(hour);
  // find the keyframe segment [kf_i, kf_i+1]; the wrap segment is night(20.5) → night(24+4.5)
  let from = KEYFRAMES[KEYFRAMES.length - 1];
  let to = KEYFRAMES[0];
  let a = from.at - 24; // -3.5
  let b = to.at;        // 4.5
  let found = false;
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].at && h <= KEYFRAMES[i + 1].at) {
      from = KEYFRAMES[i]; to = KEYFRAMES[i + 1]; a = from.at; b = to.at; found = true; break;
    }
  }
  let local = h;
  if (!found && h > KEYFRAMES[KEYFRAMES.length - 1].at) { local = h - 24; }         // 20.5–24 → -3.5–0
  if (!found && h < KEYFRAMES[0].at) { local = h; }                                  // 0–4.5 stays in wrap segment
  if (!found && h > KEYFRAMES[KEYFRAMES.length - 1].at) { a = KEYFRAMES[KEYFRAMES.length - 1].at - 24; b = KEYFRAMES[0].at; from = KEYFRAMES[KEYFRAMES.length - 1]; to = KEYFRAMES[0]; }
  const raw = (local - a) / (b - a);
  const k = smoothstep(raw);
  const A = PALETTES[from.key], B = PALETTES[to.key];
  const merged = blend(A, B, raw <= 0 ? 0 : raw >= 1 ? 1 : k);
  const phase = dayPhaseForHour(h);
  const nxt = nextPhaseChange(h);
  return {
    ...merged,
    hour: h,
    phase,
    label: PALETTES[phase].label,
    nextLabel: nxt.label,
    nextAt: nxt.at,
    mix: { from: from.key, to: to.key, k: +k.toFixed(4), raw: +Math.max(0, Math.min(1, raw)).toFixed(4) },
  };
}

export function isDayPaletteValid(p) {
  if (!p || typeof p !== 'object') return false;
  for (const key of HEX_KEYS) if (!isHex(p[key])) return false;
  if (!Array.isArray(p.sunPos) || p.sunPos.length !== 3 || p.sunPos.some((v) => !Number.isFinite(v))) return false;
  for (const key of NUM_KEYS) if (!Number.isFinite(p[key])) return false;
  for (const key of GRADE_KEYS) if (!Number.isFinite(p.grade?.[key])) return false;
  return true;
}

// Seconds of real time for a whole day, and how long each phase lasts (constant 8 min).
export function cycleInfo() {
  return {
    cycleSeconds: DAY_CYCLE_SECONDS,
    hoursPerSecond: HOURS_PER_SECOND,
    secondsPerHour: 1 / HOURS_PER_SECOND,
    phaseSeconds: DAY_CYCLE_SECONDS / 4,
    phases: DAY_PHASES.map((key) => ({ key, label: PALETTES[key].label, from: DAY_PHASE_BOUNDS.find((b) => b.phase === key)?.hour ?? (key === 'night' ? 20 : null) })),
  };
}
