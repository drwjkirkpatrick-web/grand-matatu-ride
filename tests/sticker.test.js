import { describe, it, expect } from 'vitest';
import { stickerSvg, scallopPath, STICKER_VIEWBOX } from '../src/ui/sticker.js';
import { MATATUS } from '../src/data/matatus.js';
import { RARITY } from '../src/core/palette.js';

const record = { count: 2, firstRideAt: '2026-12-25T21:00:00.000Z' };

describe('sticker artwork', () => {
  it('renders a well-formed SVG for every matatu with the key facts inside', () => {
    for (const m of MATATUS) {
      const svg = stickerSvg(m, record);
      expect(svg.startsWith('<svg'), m.id).toBe(true);
      expect(svg.trim().endsWith('</svg>'), m.id).toBe(true);
      expect(svg, m.id).toContain('PROOF OF RIDE');
      expect(svg, m.id).toContain('2026-12-25');
      expect(svg, m.id).toContain('×2');
      expect(svg, m.id).toContain(m.slogan.replace(/&/g, '&amp;'));
      expect(svg, m.id).toContain(m.routeNo);
      expect(svg, m.id).toContain(RARITY[m.rarity].color);
      expect(svg, m.id).toContain(RARITY[m.rarity].label.toUpperCase());
      // name appears (possibly split over two lines)
      const flat = svg.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      for (const word of m.name.toUpperCase().split(' ')) expect(flat, `${m.id}:${word}`).toContain(word);
    }
  });
  it('all 24 stickers are pairwise distinct', () => {
    const all = MATATUS.map((m) => stickerSvg(m, record));
    expect(new Set(all).size).toBe(24);
  });
  it('works without a ride record (plain proof ribbon)', () => {
    const svg = stickerSvg(MATATUS[0]);
    expect(svg).toContain('PROOF OF RIDE');
    expect(svg).not.toContain('×');
  });
  it('scallop path closes and has a point per lobe', () => {
    const d = scallopPath(150, 168, 132, 124, 28);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.split('L')).toHaveLength(56); // 56 points → 55 L + the first coordinate after M
    expect(STICKER_VIEWBOX).toBe('0 0 300 360');
  });
  it('escapes XML-significant characters', () => {
    const evil = { ...MATATUS[0], name: 'A & B <C>', slogan: '"quoted" & <tag>' };
    const svg = stickerSvg(evil, record);
    expect(svg).toContain('&amp;');
    expect(svg).not.toContain('<tag>');
    expect(svg).not.toContain('"quoted"');
  });
});
