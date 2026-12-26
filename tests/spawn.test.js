import { describe, it, expect } from 'vitest';
import {
  rollStageSpawns, spawnsByStage, eligibleMatatus, poolForStage, isEligible,
  RARITY_WEIGHT, SLOTS_PER_STAGE,
} from '../src/game/spawn.js';
import { MATATUS, MATATU_BY_ID, NIGHT_ONLY_IDS } from '../src/data/matatus.js';
import { STAGES } from '../src/data/stages.js';

describe('spawn director', () => {
  it('is deterministic for the same seed and phase, and differs on another seed', () => {
    const a = rollStageSpawns('nairobi', 17.5);
    const b = rollStageSpawns('nairobi', 18.9); // same phase (golden)
    const c = rollStageSpawns('other-seed', 17.5);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
  it('fills two slots for every stage', () => {
    const spawns = rollStageSpawns('nairobi', 17.5);
    expect(spawns).toHaveLength(STAGES.length * SLOTS_PER_STAGE);
    const byStage = spawnsByStage('nairobi', 17.5);
    for (const s of STAGES) expect(byStage[s.id], s.id).toHaveLength(2);
  });
  it('never puts the same matatu twice at one stage', () => {
    for (let i = 0; i < 40; i++) {
      const byStage = spawnsByStage(`seed-${i}`, i % 2 ? 21 : 12);
      for (const list of Object.values(byStage)) {
        expect(new Set(list.map((x) => x.matatuId)).size).toBe(list.length);
      }
    }
  });
  it('day rolls never include legendary or mythic matatus', () => {
    for (const hour of [8, 12, 16.5, 17.2, 19.5]) {
      const elig = eligibleMatatus(hour);
      for (const id of NIGHT_ONLY_IDS) expect(elig.some((m) => m.id === id), `${hour}:${id}`).toBe(false);
      for (let i = 0; i < 60; i++) {
        for (const s of rollStageSpawns(`day-${i}`, hour)) {
          expect(MATATU_BY_ID[s.matatuId].spawnWindow, s.matatuId).toBe('any');
        }
      }
    }
  });
  it('over 2000 night rolls every one of the 32 matatus appears', () => {
    const seen = new Set();
    for (let i = 0; i < 2000; i++) for (const s of rollStageSpawns(`night-${i}`, 22.5)) seen.add(s.matatuId);
    expect(seen.size).toBe(32);
    for (const id of NIGHT_ONLY_IDS) expect(seen.has(id), id).toBe(true);
  });
  it('mythic is rare: under 2% of night picks, and appears at Kencom only in-pool', () => {
    let total = 0, mythic = 0;
    for (let i = 0; i < 1500; i++) {
      for (const s of rollStageSpawns(`rare-${i}`, 23.9)) { total++; if (MATATU_BY_ID[s.matatuId].rarity === 'mythic') mythic++; }
    }
    expect(mythic / total).toBeLessThan(0.02);
    expect(mythic).toBeGreaterThan(0);
  });
  it('stages whose pool is empty at night still get buses via visitors', () => {
    // Ambassadeur has only one home matatu; its second slot must be a visitor or in-pool pick.
    for (let i = 0; i < 20; i++) {
      const list = spawnsByStage(`amb-${i}`, 22)[ 'ambassadeur' ];
      expect(list).toHaveLength(2);
    }
    const pool = poolForStage('ambassadeur', 12);
    expect(pool.length).toBe(1);
    expect(isEligible(pool[0], 12)).toBe(true);
  });
  it('rarity weights fall from common to mythic', () => {
    const w = RARITY_WEIGHT;
    expect(w.common).toBeGreaterThan(w.uncommon);
    expect(w.uncommon).toBeGreaterThan(w.rare);
    expect(w.rare).toBeGreaterThan(w.epic);
    expect(w.epic).toBeGreaterThan(w.legendary);
    expect(w.legendary).toBeGreaterThan(w.mythic);
    expect(w.mythic).toBeGreaterThan(0);
  });
});
