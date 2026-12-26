// Spawn director: decides which two matatus wait at each stage at a given hour.
// Pools are the matatus whose home is that stage; when a stage runs dry (or for the
// second slot) a "visitor" from anywhere in the city can fill in. Day/night windows
// keep the legendary and mythic matatus strictly for the night.

import { MATATUS, MATATU_BY_ID } from '../data/matatus.js';
import { STAGES } from '../data/stages.js';
import { makeRng } from '../core/rng.js';
import { phaseForHour } from '../core/clock.js';

export const RARITY_WEIGHT = Object.freeze({
  common: 100, uncommon: 55, rare: 28, epic: 14, legendary: 5, mythic: 0.8,
});

export const SLOTS_PER_STAGE = 2;
export const VISITOR_WEIGHT = 0.3;

export function isEligible(def, hour) {
  if (def.spawnWindow === 'any') return true;
  return phaseForHour(hour) === 'night';
}

export function eligibleMatatus(hour) {
  return MATATUS.filter((m) => isEligible(m, hour));
}

export function poolForStage(stageId, hour) {
  return eligibleMatatus(hour).filter((m) => m.stageId === stageId);
}

function weightOf(def, visitor = false) {
  const w = RARITY_WEIGHT[def.rarity] ?? 1;
  return visitor ? w * VISITOR_WEIGHT : w;
}

// Deterministic in (seed, phase): the same seed and time of day always produce the
// same buses, while the clock ticking across a phase boundary triggers a fresh roll.
export function rollStageSpawns(seed, hour, { slotsPerStage = SLOTS_PER_STAGE } = {}) {
  const phase = phaseForHour(hour);
  const rng = makeRng(`${seed}|${phase}`);
  const eligible = eligibleMatatus(hour);
  const spawns = [];
  for (const stage of STAGES) {
    const used = new Set();
    const pool = eligible.filter((m) => m.stageId === stage.id);
    for (let slot = 0; slot < slotsPerStage; slot++) {
      let candidates = pool.filter((m) => !used.has(m.id));
      let visitor = false;
      if (slot > 0) {
        // Second slot: mix in visitors to keep stages varied, unless the pool is the only source.
        const visitors = eligible.filter((m) => m.stageId !== stage.id && !used.has(m.id));
        if (visitors.length && rng.chance(0.55)) { candidates = visitors; visitor = true; }
      }
      if (!candidates.length) {
        candidates = eligible.filter((m) => !used.has(m.id));
        visitor = true;
      }
      if (!candidates.length) {
        // Every eligible matatu is already somewhere; allow a repeat as a last resort.
        candidates = eligible;
        visitor = true;
      }
      const pick = rng.weightedPick(candidates, (m) => weightOf(m, visitor));
      if (!pick) continue;
      used.add(pick.id);
      spawns.push({ stageId: stage.id, slot, matatuId: pick.id, visitor });
    }
  }
  // At night, at least one of the four night-only matatus is always out somewhere.
  if (phase === 'night' && !spawns.some((s) => MATATU_BY_ID[s.matatuId].spawnWindow === 'night')) {
    const nightOnly = eligible.filter((m) => m.spawnWindow === 'night');
    const candidates = spawns.filter((s) => {
      const usedAtStage = spawns.filter((x) => x.stageId === s.stageId).map((x) => x.matatuId);
      return nightOnly.some((m) => !usedAtStage.includes(m.id));
    });
    if (candidates.length) {
      const target = rng.pick(candidates);
      const usedAtStage = spawns.filter((x) => x.stageId === target.stageId).map((x) => x.matatuId);
      const pick = rng.weightedPick(nightOnly.filter((m) => !usedAtStage.includes(m.id)), (m) => weightOf(m));
      if (pick) target.matatuId = pick.id;
    }
  }
  return spawns;
}

// Group the flat spawn list by stage; used by the renderer and the minimap.
export function spawnsByStage(seed, hour, opts) {
  const out = {};
  for (const s of rollStageSpawns(seed, hour, opts)) {
    (out[s.stageId] ||= []).push(s);
  }
  return out;
}
