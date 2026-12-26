#!/usr/bin/env node
// Contract check for the prompt suite: 50 prompts, >= 25 model prompts, sane fields.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(ROOT, 'data', 'prompts.json'), 'utf8'));
const P = data.prompts;
const MODELS = new Set(['matatu', 'building', 'street', 'environment', 'character', 'vehicle']);
const errors = [];

if (P.length < 50) errors.push(`expected at least 50 prompts, found ${P.length}`);
if (data.count !== P.length) errors.push(`data.count ${data.count} != ${P.length}`);
if (data.modelCount !== P.filter(p => p.kind === 'model').length) errors.push('data.modelCount does not match the model prompts');
P.forEach((p, i) => {
  if (p.id !== i + 1) errors.push(`prompt at index ${i} has id ${p.id}`);
  for (const k of ['title', 'summary', 'build', 'verify']) if (!p[k] || !String(p[k]).trim()) errors.push(`#${p.id} missing ${k}`);
  if (!Array.isArray(p.acceptance) || p.acceptance.length < 3) errors.push(`#${p.id} needs at least 3 acceptance criteria`);
  if (!Array.isArray(p.dependsOn)) errors.push(`#${p.id} dependsOn must be an array`);
  for (const d of p.dependsOn || []) if (!(d >= 1 && d < p.id)) errors.push(`#${p.id} has invalid dependency ${d}`);
  if (p.kind === 'model' && !MODELS.has(p.modelType)) errors.push(`#${p.id} model prompt missing valid modelType`);
  if (!['planned', 'in_progress', 'done'].includes(p.status)) errors.push(`#${p.id} bad status ${p.status}`);
});
const models = P.filter(p => p.kind === 'model');
if (models.length < 25) errors.push(`only ${models.length} model prompts; need at least 25`);
const titles = P.map(p => p.title);
if (new Set(titles).size !== titles.length) errors.push('prompt titles must be unique');
const byModelType = {};
for (const m of models) byModelType[m.modelType] = (byModelType[m.modelType] || 0) + 1;
const done = P.filter(p => p.status === 'done');
console.log(`prompts=${P.length} models=${models.length} done=${done.length} modelTypes=${JSON.stringify(byModelType)}`);
if (done.length) console.log('done ids: ' + done.map(p => p.id).join(', '));
if (errors.length) { console.error('PROMPT CONTRACT FAILED:\n - ' + errors.join('\n - ')); process.exit(1); }
console.log('prompt contract OK');
