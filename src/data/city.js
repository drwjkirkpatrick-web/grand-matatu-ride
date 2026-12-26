// Shared metrics for the stylised Nairobi CBD. Ground, lots, collision and the
// walking bounds all read from here so nothing drifts apart.

export const CITY = Object.freeze({
  size: 240,          // ground plane side (metres)
  bound: 84,          // walkable limit on both axes
  ring: 76,           // ring-road centreline (x = ±76 and z = ±76)
  roadHalf: 6,        // every road is 12 m wide
  laneOffset: 2.2,    // kerb-lane centre from the road centreline (left-hand traffic)
  roundabout: { island: 4.5, outer: 8.5, lane: 7.6 },
  slabHeight: 0.12,
  blocks: [
    { id: 'nw', x0: -68, x1: -16, z0: -68, z1: -16 },
    { id: 'ne', x0: 16, x1: 68, z0: -68, z1: -16 },
    { id: 'sw', x0: -68, x1: -16, z0: 16, z1: 68 },
    { id: 'se', x0: 16, x1: 68, z0: 16, z1: 68 },
  ],
  // Superblock platforms: buildings sit on these raised sidewalks.
  slabs: [
    { id: 'nw', x0: -70, x1: -6, z0: -70, z1: -6 },
    { id: 'ne', x0: 6, x1: 70, z0: -70, z1: -6 },
    { id: 'sw', x0: -70, x1: -6, z0: 6, z1: 70 },
    { id: 'se', x0: 6, x1: 70, z0: 6, z1: 70 },
  ],
});

// Road centrelines as segments, handy for tests and minimap drawing.
export function roadSegments() {
  const r = CITY.ring, h = CITY.size / 2;
  return [
    { id: 'ring-n', a: [-r, -r], b: [r, -r] },
    { id: 'ring-s', a: [-r, r], b: [r, r] },
    { id: 'ring-w', a: [-r, -r], b: [-r, r] },
    { id: 'ring-e', a: [r, -r], b: [r, r] },
    { id: 'tom-mboya', a: [0, -h], b: [0, h] },
    { id: 'city-hall-way', a: [-h, 0], b: [h, 0] },
  ];
}
