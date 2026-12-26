// Everything the rider can change in the Mtindo Wako menu: skin tone, hair (style +
// colour), top (style + colour), trousers, hat (style + colour), shoes and bag (type +
// colour). Saved with the game so your look survives a reload.

import { makeRng } from '../core/rng.js';

const sw = (id, name, color) => ({ id, name, color });

export const LOOK_OPTIONS = Object.freeze({
  skin: [
    sw('skin-1', 'Porcelain', '#F6D5B8'),
    sw('skin-2', 'Sand', '#EBC09A'),
    sw('skin-3', 'Honey', '#D9A377'),
    sw('skin-4', 'Caramel', '#C68A5B'),
    sw('skin-5', 'Amber', '#A86B42'),
    sw('skin-6', 'Chestnut', '#8A5532'),
    sw('skin-7', 'Ebony', '#6B4423'),
    sw('skin-8', 'Deep ebony', '#4A2C1D'),
  ],
  hairStyles: ['short', 'afro', 'locs', 'fade', 'bald'],
  hairColor: [
    sw('hair-black', 'Black', '#14092B'),
    sw('hair-brown', 'Brown', '#3D2A1E'),
    sw('hair-auburn', 'Auburn', '#7A3320'),
    sw('hair-sand', 'Sand', '#C9A25B'),
    sw('hair-silver', 'Silver', '#C9C6D8'),
    sw('hair-pink', 'Neon pink', '#FF4FA0'),
  ],
  topStyles: ['tee', 'jacket', 'hoodie'],
  top: [
    sw('top-pink', 'Hot pink', '#FF4FA0'),
    sw('top-teal', 'Coast teal', '#19C3C0'),
    sw('top-yellow', 'Sunset yellow', '#FFD36E'),
    sw('top-dusk', 'Dusk blue', '#4C5FCA'),
    sw('top-orchid', 'Orchid', '#813DBB'),
    sw('top-orange', 'Sunset orange', '#FF7A59'),
    sw('top-cream', 'Cream', '#FFF1DC'),
    sw('top-green', 'Leaf green', '#2E9E6B'),
    sw('top-coral', 'Coral', '#F76685'),
    sw('top-ink', 'Ink', '#1B0F38'),
    sw('top-cyan', 'Neon cyan', '#00E5FF'),
    sw('top-magenta', 'Magenta', '#CC46A0'),
  ],
  pants: [
    sw('pants-night', 'Midnight', '#2A2144'),
    sw('pants-ink', 'Ink', '#1B1230'),
    sw('pants-slate', 'Slate', '#3D3558'),
    sw('pants-dusk', 'Dusk blue', '#4C5FCA'),
    sw('pants-khaki', 'Khaki', '#8A6A4F'),
    sw('pants-denim', 'Denim', '#3F6699'),
    sw('pants-cream', 'Cream', '#E8D7BA'),
  ],
  hats: ['none', 'cap', 'beanie', 'bucket', 'headwrap'],
  hatColor: [
    sw('hat-cream', 'Cream', '#FFF1DC'),
    sw('hat-pink', 'Hot pink', '#FF4FA0'),
    sw('hat-teal', 'Coast teal', '#19C3C0'),
    sw('hat-yellow', 'Sunset yellow', '#FFD36E'),
    sw('hat-ink', 'Ink', '#14092B'),
    sw('hat-orchid', 'Orchid', '#813DBB'),
  ],
  shoes: [
    sw('shoe-cream', 'White sneakers', '#FFF1DC'),
    sw('shoe-ink', 'Black', '#14092B'),
    sw('shoe-pink', 'Hot pink', '#FF4FA0'),
    sw('shoe-yellow', 'Sunset yellow', '#FFD36E'),
    sw('shoe-dusk', 'Dusk blue', '#4C5FCA'),
  ],
  bags: ['none', 'small', 'big', 'sling'],
  bagColor: [
    sw('bag-teal', 'Coast teal', '#19C3C0'),
    sw('bag-orange', 'Sunset orange', '#FF7A59'),
    sw('bag-yellow', 'Sunset yellow', '#FFD36E'),
    sw('bag-orchid', 'Orchid', '#813DBB'),
    sw('bag-ink', 'Ink', '#14092B'),
  ],
});

export const DEFAULT_LOOK = Object.freeze({
  skin: '#8A5532',
  hairStyle: 'fade',
  hairColor: '#14092B',
  top: '#FF4FA0',
  topStyle: 'jacket',
  pants: '#2A2144',
  hat: 'cap',
  hatColor: '#FFF1DC',
  shoes: '#FFF1DC',
  bag: 'small',
  bagColor: '#19C3C0',
});

export const LOOK_FIELDS = Object.freeze(Object.keys(DEFAULT_LOOK));

const VALID = (() => {
  const colors = (arr) => arr.map((o) => o.color);
  return {
    skin: colors(LOOK_OPTIONS.skin),
    hairStyle: [...LOOK_OPTIONS.hairStyles],
    hairColor: colors(LOOK_OPTIONS.hairColor),
    top: colors(LOOK_OPTIONS.top),
    topStyle: [...LOOK_OPTIONS.topStyles],
    pants: colors(LOOK_OPTIONS.pants),
    hat: [...LOOK_OPTIONS.hats],
    hatColor: colors(LOOK_OPTIONS.hatColor),
    shoes: colors(LOOK_OPTIONS.shoes),
    bag: [...LOOK_OPTIONS.bags],
    bagColor: colors(LOOK_OPTIONS.bagColor),
  };
})();

// Returns a fresh, fully valid look. Valid fields are kept; anything missing, unknown
// or wrong-typed falls back to DEFAULT_LOOK. The input is never mutated.
export function sanitizeLook(raw) {
  const out = { ...DEFAULT_LOOK };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const key of LOOK_FIELDS) {
    const value = raw[key];
    if (typeof value === 'string' && VALID[key].includes(value)) out[key] = value;
  }
  return out;
}

export function isLookField(key, value) {
  return Object.prototype.hasOwnProperty.call(VALID, key) && VALID[key].includes(value);
}

export function randomLook(rng = makeRng(`look-${Math.random()}`)) {
  const pickColor = (arr) => rng.pick(arr).color;
  return sanitizeLook({
    skin: pickColor(LOOK_OPTIONS.skin),
    hairStyle: rng.pick(LOOK_OPTIONS.hairStyles),
    hairColor: pickColor(LOOK_OPTIONS.hairColor),
    top: pickColor(LOOK_OPTIONS.top),
    topStyle: rng.pick(LOOK_OPTIONS.topStyles),
    pants: pickColor(LOOK_OPTIONS.pants),
    hat: rng.pick(LOOK_OPTIONS.hats),
    hatColor: pickColor(LOOK_OPTIONS.hatColor),
    shoes: pickColor(LOOK_OPTIONS.shoes),
    bag: rng.pick(LOOK_OPTIONS.bags),
    bagColor: pickColor(LOOK_OPTIONS.bagColor),
  });
}

export function lookKey(look) {
  const L = sanitizeLook(look);
  return LOOK_FIELDS.map((k) => L[k]).join('|');
}

export function equalLooks(a, b) {
  return lookKey(a) === lookKey(b);
}

// Friendly labels for the summary line in the wardrobe panel.
export function lookSummary(look) {
  const L = sanitizeLook(look);
  const nameOf = (arr, color) => (arr.find((o) => o.color === color)?.name || color);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    skin: nameOf(LOOK_OPTIONS.skin, L.skin),
    hair: `${cap(L.hairStyle)} · ${nameOf(LOOK_OPTIONS.hairColor, L.hairColor)}`,
    top: `${cap(L.topStyle)} · ${nameOf(LOOK_OPTIONS.top, L.top)}`,
    pants: nameOf(LOOK_OPTIONS.pants, L.pants),
    hat: L.hat === 'none' ? 'No hat' : `${cap(L.hat)} · ${nameOf(LOOK_OPTIONS.hatColor, L.hatColor)}`,
    shoes: nameOf(LOOK_OPTIONS.shoes, L.shoes),
    bag: L.bag === 'none' ? 'No bag' : `${cap(L.bag)} · ${nameOf(LOOK_OPTIONS.bagColor, L.bagColor)}`,
  };
}
