// GTA VI-inspired sunset palette + colour maths shared by every model and pixel of UI.
// Tokens are approximations of the public "Vice City sunset" look (Rockstar has never
// published an official palette): purple night, dusk blue, orchid, magenta, hot pink,
// coral, tangerine, amber, sunset yellow, and two neon cools (cyan + coast teal).

export const PALETTE = Object.freeze({
  nightDeep: '#120826',
  nightPurple: '#1B0F38',
  duskBlue: '#4C5FCA',
  orchid: '#813DBB',
  magenta: '#CC46A0',
  magentaHot: '#DB35BB',
  hotPink: '#FF4FA0',
  coral: '#F76685',
  flamingo: '#FC94AF',
  tangerine: '#FF885F',
  sunsetOrange: '#FF7A59',
  amber: '#FFA948',
  sunsetYellow: '#FFD36E',
  neonCyan: '#00E5FF',
  coastTeal: '#19C3C0',
  lagoon: '#12C2C4',
  cream: '#FFF1DC',
  ink: '#14092B',
  asphalt: '#241E3D',
  concrete: '#3D3558',
});

export const RARITY_ORDER = Object.freeze(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']);

// Rarity colours stay inside the palette family so badges never look pasted on.
export const RARITY = Object.freeze({
  common:    { label: 'Common',    color: '#A9B6C9', ink: '#1B0F38' },
  uncommon:  { label: 'Uncommon',  color: '#19C3C0', ink: '#1B0F38' },
  rare:      { label: 'Rare',      color: '#4C5FCA', ink: '#FFF1DC' },
  epic:      { label: 'Epic',      color: '#813DBB', ink: '#FFF1DC' },
  legendary: { label: 'Legendary', color: '#FFA948', ink: '#1B0F38' },
  mythic:    { label: 'Mythic',    color: '#FF4FA0', ink: '#1B0F38' },
});

export function isHex(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function hexToRgb(hex) {
  if (!isHex(hex)) throw new Error(`not a hex colour: ${hex}`);
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b), k = Math.max(0, Math.min(1, t));
  return rgbToHex(A.r + (B.r - A.r) * k, A.g + (B.g - A.g) * k, A.b + (B.b - A.b) * k);
}

export function lighten(hex, t) { return mix(hex, PALETTE.cream, t); }
export function darken(hex, t) { return mix(hex, PALETTE.nightDeep, t); }

export function withAlpha(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a, b) {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

// Snap each channel to N even steps (N is the number of bands per channel).
// Used by the posterise shader's CPU twin and by unit tests.
export function posterizeColor(hex, levels = 6) {
  const { r, g, b } = hexToRgb(hex);
  const n = Math.max(2, Math.round(levels));
  const step = 255 / (n - 1);
  const q = (v) => Math.round(Math.round(v / step) * step);
  return rgbToHex(q(r), q(g), q(b));
}
