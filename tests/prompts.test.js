import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const data = JSON.parse(readFileSync(join(process.cwd(), 'data', 'prompts.json'), 'utf8'));
const P = data.prompts;

describe('prompt suite contract', () => {
  it('has 59 prompts, numbered 1..59', () => {
    expect(P).toHaveLength(59);
    expect(P.map((p) => p.id)).toEqual(Array.from({ length: 59 }, (_, i) => i + 1));
  });
  it('has at least 25 model prompts (33 expected, including the rider avatar and 5 new object sets)', () => {
    const models = P.filter((p) => p.kind === 'model');
    expect(models.length).toBeGreaterThanOrEqual(25);
    expect(models.length).toBe(33);
    for (const id of [51, 52, 53, 54, 55, 56, 57, 58, 59]) expect(P.some((p) => p.id === id)).toBe(true);
    expect(P.filter((p) => p.id >= 55 && p.id <= 59 && p.kind === 'model')).toHaveLength(5);
    const types = new Set(models.map((m) => m.modelType));
    for (const t of ['matatu', 'building', 'street', 'environment', 'character', 'vehicle']) expect(types.has(t)).toBe(true);
  });
  it('every prompt is testable: acceptance criteria (>=3), build text, verify method', () => {
    for (const p of P) {
      expect(p.title.length, `prompt ${p.id}`).toBeGreaterThan(3);
      expect(p.build.length, `prompt ${p.id}`).toBeGreaterThan(30);
      expect(p.verify.length, `prompt ${p.id}`).toBeGreaterThan(3);
      expect(p.acceptance.length, `prompt ${p.id}`).toBeGreaterThanOrEqual(3);
      for (const c of p.acceptance) expect(c.length).toBeGreaterThan(8);
    }
  });
  it('titles are unique and dependencies point backwards', () => {
    expect(new Set(P.map((p) => p.title)).size).toBe(59);
    for (const p of P) for (const d of p.dependsOn) expect(d).toBeLessThan(p.id);
  });
  it('covers every phase: models are at least half the list and the book/inside-riding prompts exist', () => {
    const text = P.map((p) => `${p.title} ${p.build}`).join(' ').toLowerCase();
    expect(text).toContain('collector');
    expect(text).toContain('ride mode');
    expect(text).toContain('interior');
    expect(text).toContain('posterisation');
    expect(P.filter((p) => p.kind === 'model').length).toBeGreaterThanOrEqual(P.length / 2);
  });
  it('PROMPTS.md is rendered and mentions 59 prompts / 33 model prompts', () => {
    const md = readFileSync(join(process.cwd(), 'PROMPTS.md'), 'utf8');
    expect(md).toContain('59 Testable Build Prompts');
    expect(md).toContain('**Model prompts:** 33');
    expect((md.match(/^### \[[ x]\] /gm) || []).length).toBe(59);
  });
});
