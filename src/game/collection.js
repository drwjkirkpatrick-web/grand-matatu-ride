// Collector's Book maths: progress, per-rarity counts, filters and per-matatu records.

import { MATATUS } from '../data/matatus.js';
import { RARITY_ORDER } from '../core/palette.js';

export function collectionStats(state, catalog = MATATUS) {
  const byRarity = {};
  for (const r of RARITY_ORDER) byRarity[r] = { found: 0, total: 0 };
  const missing = [];
  let found = 0;
  for (const def of catalog) {
    byRarity[def.rarity].total += 1;
    if (state.ridden && state.ridden[def.id]) {
      byRarity[def.rarity].found += 1;
      found += 1;
    } else {
      missing.push(def.id);
    }
  }
  return {
    found, total: catalog.length, missing,
    percent: catalog.length ? Math.round((found / catalog.length) * 100) : 0,
    byRarity,
  };
}

export function filterCollection(state, catalog = MATATUS, { rarity = 'all', status = 'all' } = {}) {
  return catalog
    .map((def) => ({ def, rec: (state.ridden && state.ridden[def.id]) || null }))
    .filter(({ def, rec }) => (rarity === 'all' || def.rarity === rarity) && (status === 'all' || (status === 'found' ? !!rec : !rec)));
}

export function stickerRecord(state, id) {
  return (state.ridden && state.ridden[id]) || null;
}

export function formatRideDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}
