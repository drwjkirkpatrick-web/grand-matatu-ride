import { describe, it, expect } from 'vitest';
import {
  PALETTE, RARITY, RARITY_ORDER, isHex, hexToRgb, rgbToHex, mix, lighten, darken,
  withAlpha, relativeLuminance, contrastRatio, posterizeColor,
} from '../src/core/palette.js';

describe('GTA VI palette', () => {
  it('every token is a valid six-digit hex colour', () => {
    for (const [k, v] of Object.entries(PALETTE)) expect(isHex(v), k).toBe(true);
  });
  it('carries the sunset family: purple night, hot pink, orange, amber, cyan, teal', () => {
    expect(PALETTE.nightPurple).toBe('#1B0F38');
    expect(PALETTE.hotPink).toBe('#FF4FA0');
    expect(PALETTE.tangerine).toBe('#FF885F');
    expect(PALETTE.sunsetYellow).toBe('#FFD36E');
    expect(PALETTE.neonCyan).toBe('#00E5FF');
    expect(PALETTE.coastTeal).toBe('#19C3C0');
  });
  it('has six distinct rarity colours', () => {
    expect(RARITY_ORDER).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']);
    const colours = RARITY_ORDER.map((r) => RARITY[r].color);
    expect(new Set(colours).size).toBe(6);
    for (const c of colours) expect(isHex(c)).toBe(true);
  });
  it('hex/rgb conversion round-trips', () => {
    expect(rgbToHex(255, 79, 160)).toBe('#FF4FA0');
    expect(hexToRgb('#FF4FA0')).toEqual({ r: 255, g: 79, b: 160 });
    expect(() => hexToRgb('nope')).toThrow();
  });
  it('mix, lighten and darken behave at the endpoints', () => {
    expect(mix('#FF0000', '#0000FF', 0)).toBe('#FF0000');
    expect(mix('#FF0000', '#0000FF', 1)).toBe('#0000FF');
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(lighten('#1B0F38', 0)).toBe('#1B0F38');
    expect(darken('#1B0F38', 0)).toBe('#1B0F38');
    expect(relativeLuminance(lighten('#1B0F38', 0.5))).toBeGreaterThan(relativeLuminance('#1B0F38'));
  });
  it('posterizeColor snaps channels onto N even bands deterministically', () => {
    const out = posterizeColor('#FF4FA0', 4);
    expect(isHex(out)).toBe(true);
    expect(posterizeColor('#FF4FA0', 4)).toBe(out);
    const { r, g, b } = hexToRgb(out);
    for (const ch of [r, g, b]) expect(Math.abs(ch % 85)).toBeLessThanOrEqual(1);
    expect(posterizeColor('#FF4FA0', 255)).toBe('#FF4FA0');
  });
  it('withAlpha returns an rgba() colour', () => {
    expect(withAlpha('#1B0F38', 0.5)).toBe('rgba(27, 15, 56, 0.5)');
  });
  it('cream text on night purple passes WCAG AA', () => {
    expect(contrastRatio(PALETTE.cream, PALETTE.nightPurple)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });
});
