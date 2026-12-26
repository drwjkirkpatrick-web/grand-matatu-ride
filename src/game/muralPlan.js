// Where the murals hang. Kept apart from the renderer so the layout is testable and
// the renderer stays purely about drawing.

export const MURAL_PLACEMENTS = [
  { design: 0, x: -39.9, y: 3.4, z: 24, rotY: Math.PI / 2, w: 4.6, h: 2.5 },     // Kencom House east wall
  { design: 1, x: 17.9, y: 2.6, z: -60, rotY: -Math.PI / 2, w: 5.2, h: 2.6 },    // Hilton podium west wall
  { design: 2, x: -15.9, y: 3.2, z: -60, rotY: Math.PI / 2, w: 3.4, h: 2.2 },    // Theatre east wall
  { design: 3, x: 54, y: 1.7, z: 65.8, rotY: Math.PI, w: 6.0, h: 2.6, free: true },  // terminus hoarding
  { design: 4, x: -22, y: 1.35, z: 12.7, rotY: Math.PI, w: 4.8, h: 2.4, free: true }, // hoarding near Kencom
  { design: 5, x: 56, y: 1.35, z: -12.7, rotY: 0, w: 4.8, h: 2.4, free: true },      // hoarding near Odeon
  { design: 6, x: -62.09, y: 3.4, z: 24, rotY: -Math.PI / 2, w: 4.6, h: 2.5 },   // Kencom House west wall
  { design: 7, x: 42.09, y: 2.4, z: -60, rotY: Math.PI / 2, w: 4.4, h: 2.4 },    // Hilton east podium wall
  { design: 8, x: -36.09, y: 3.0, z: -60, rotY: -Math.PI / 2, w: 3.2, h: 2.2 },  // Theatre west wall
];

export const MURAL_COUNT = 10;
