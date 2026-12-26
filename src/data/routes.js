// Closed driving loops on the left-hand lanes of the road grid. Kenya drives on the
// left, so every loop hugs the kerb the way a real matatu would. The tight arcs at the
// centre follow the painted mini-roundabout (island 4.5 m, ring to 8.5 m, lane 7.6 m).

import { CITY } from './city.js';
import { STAGES } from './stages.js';

const R = CITY.roundabout.lane; // 7.6
const LO = CITY.laneOffset;    // 2.2
const D = (Math.asin(LO / R) * 180) / Math.PI; // ≈16.8°, where a lane meets the ring

// Points on the roundabout lane from angle a0 to a1 (clockwise on the map = increasing
// angle because z grows southwards). Angles in degrees.
export function arc(a0, a1, r = R, step = 15) {
  const pts = [];
  const span = a1 - a0;
  const n = Math.max(2, Math.ceil(Math.abs(span) / step));
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + (span * i) / n) * Math.PI) / 180;
    pts.push([+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)]);
  }
  return pts;
}

const CORNER = {
  NW: arc(90 + D, 180 - D),          // northbound → westbound
  WS: arc(D, 90 - D),                // westbound  → southbound
  SE: arc(270 + D, 360 - D),         // southbound → eastbound
  EN: arc(180 + D, 270 - D),         // eastbound  → northbound
  STRAIGHT_NS: arc(90 + D, 270 - D), // south → north through the roundabout
  STRAIGHT_EW: arc(180 + D, 360 - D),// west → east through the roundabout
};

export const LOOPS = {
  // SW block circuit, clockwise from Kencom: west along City Hall Way, south down the
  // west ring, east along the south ring, north up Tom Mboya, then around the roundabout.
  kencom: [
    [-36, 2.6], [-55, 2.2], [-73.8, 2.2],
    [-73.8, 25], [-73.8, 50], [-73.8, 73.8],
    [-52, 73.8], [-28, 73.8], [-2.2, 73.8],
    [-2.2, 55], [-2.2, 36], [-2.2, 20], [-2.2, 10],
    ...CORNER.NW,
    [-24, 2.2],
  ],
  // Same SW circuit, but from Railways heading east (the opposite way round).
  railways: [
    [-32, 72.6], [-18, 73.8], [-2.2, 73.8],
    [-2.2, 55], [-2.2, 36], [-2.2, 20], [-2.2, 10],
    ...CORNER.NW,
    [-30, 2.2], [-55, 2.2], [-73.8, 2.2],
    [-73.8, 25], [-73.8, 50], [-73.8, 73.8],
    [-56, 73.8], [-44, 73.8],
  ],
  // NE block circuit from Odeon: south on Tom Mboya, round to eastbound City Hall Way,
  // north up the east ring, west along the north ring.
  odeon: [
    [2.6, -42], [2.2, -30], [2.2, -18], [2.2, -10],
    ...CORNER.SE,
    [16, -2.2], [40, -2.2], [62, -2.2], [73.8, -2.2],
    [73.8, -25], [73.8, -50], [73.8, -73.8],
    [50, -73.8], [25, -73.8], [2.2, -73.8], [2.2, -58],
  ],
  // NE block circuit from Khoja heading east first.
  khoja: [
    [24, -2.6], [40, -2.2], [58, -2.2], [73.8, -2.2],
    [73.8, -25], [73.8, -50], [73.8, -73.8],
    [48, -73.8], [25, -73.8], [2.2, -73.8],
    [2.2, -55], [2.2, -36], [2.2, -20], [2.2, -10],
    ...CORNER.SE,
    [12, -2.2],
  ],
  // Tom Mboya: straight north through the roundabout, around the whole west half.
  'tom-mboya': [
    [-2.6, 30], [-2.2, 20], [-2.2, 11],
    ...CORNER.STRAIGHT_NS,
    [-2.2, -24], [-2.2, -50], [-2.2, -73.8],
    [-25, -73.8], [-50, -73.8], [-73.8, -73.8],
    [-73.8, -50], [-73.8, -25], [-73.8, 25], [-73.8, 50], [-73.8, 73.8],
    [-50, 73.8], [-25, 73.8], [-2.2, 73.8],
    [-2.2, 55], [-2.2, 40],
  ],
  // Ngara: west along the north ring, down the west ring, east on City Hall Way through
  // the roundabout, up the east ring and back along the north ring.
  ngara: [
    [32, -72.6], [10, -73.8], [-20, -73.8], [-50, -73.8], [-73.8, -73.8],
    [-73.8, -50], [-73.8, -25],
    [-73.8, -2.2], [-60, -2.2], [-40, -2.2], [-20, -2.2],
    ...CORNER.STRAIGHT_EW,
    [16, -2.2], [36, -2.2], [58, -2.2], [73.8, -2.2],
    [73.8, -24], [73.8, -48], [73.8, -68], [73.8, -73.8],
    [55, -73.8], [40, -73.8],
  ],
  // SE block circuit from Country Bus heading east.
  'country-bus': [
    [40, 72.6], [55, 73.8], [73.8, 73.8],
    [73.8, 50], [73.8, 25], [73.8, 2.2],
    [55, 2.2], [40, 2.2], [20, 2.2],
    ...CORNER.WS,
    [2.2, 25], [2.2, 50], [2.2, 73.8], [22, 73.8],
  ],
  // SE block circuit from Ambassadeur heading north.
  ambassadeur: [
    [72.6, 26], [73.8, 12], [73.8, 2.2],
    [55, 2.2], [40, 2.2], [20, 2.2],
    ...CORNER.WS,
    [2.2, 25], [2.2, 50], [2.2, 73.8],
    [22, 73.8], [45, 73.8], [70, 73.8], [73.8, 73.8],
    [73.8, 55], [73.8, 38],
  ],
};

export const ROUTE_SPEED = 6.4; // m/s cruising speed of a ride

export function loopPoints(loopId) {
  const pts = LOOPS[loopId];
  if (!pts) throw new Error(`unknown loop: ${loopId}`);
  return pts;
}

export function loopLength(points) {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return +total.toFixed(1);
}

export function loopDuration(loopId, speed = ROUTE_SPEED) {
  return +(loopLength(loopPoints(loopId)) / speed).toFixed(1);
}

export function loopForStage(stageId) {
  return stageId; // loop ids mirror stage ids
}

export const STAGE_LOOPS = Object.fromEntries(STAGES.map((s) => [s.id, loopForStage(s.id)]));
