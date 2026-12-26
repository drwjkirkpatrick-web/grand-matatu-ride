// Matatu body styles (v0.3). forward = +Z, the kerb-side sliding door sits at +X.
// The rider camera stays at row-2 centre (z = 0.88) for every style: the front row is
// anchored at z = 1.62 and longer bodies simply add rows behind.

export const BODIES = Object.freeze({
  van: Object.freeze({
    id: 'van', label: '14-seater van', halfL: 2.5, width: 1.98, wheelZ: 1.62,
    doorZ: 0.62, doorW: 1.16, pitch: 0.84, rows: 4, seats: 14,
  }),
  coaster: Object.freeze({
    id: 'coaster', label: '26-seater coaster', halfL: 4.2, width: 1.98, wheelZ: 2.95,
    doorZ: 0.62, doorW: 1.16, pitch: 0.6, rows: 8, seats: 26,
  }),
  longbus: Object.freeze({
    id: 'longbus', label: '32-seater long bus', halfL: 5.4, width: 1.98, wheelZ: 3.75,
    doorZ: 0.62, doorW: 1.16, pitch: 0.6, rows: 10, seats: 32,
  }),
});

export const BODY_ORDER = Object.freeze(['van', 'coaster', 'longbus']);
export const BODY_STYLES = BODY_ORDER;

export function bodyFor(def) {
  return BODIES[def && def.bodyStyle] || BODIES.van;
}

export function bodyById(id) {
  return BODIES[id] || BODIES.van;
}

// Window pillars along the flank: fixed front cluster + evenly spaced rear pillars.
export function pillarZs(body) {
  const hl = body.halfL;
  const rear = [];
  for (let z = -(hl - 0.38); z <= -0.5; z += 1.5) rear.push(+z.toFixed(2));
  return [...rear, 0.02, 1.24, +(hl - 0.38).toFixed(2)];
}

// Row centres: row 0 = front seats (driver + passenger) at z = 1.62, row 1 = the rider's
// row at z = 0.72, then body.pitch apart back to the last row.
export function rowZ(body, r) {
  return r === 0 ? 1.62 : +(0.72 - (r - 1) * body.pitch).toFixed(3);
}

export function seatPlanFor(body) {
  const plan = [
    { x: -0.55, z: 1.62, role: 'driver' },
    { x: 0.55, z: 1.62, role: 'front' },
  ];
  for (let r = 1; r <= body.rows; r++) {
    const z = rowZ(body, r);
    for (const x of [-0.58, 0, 0.58]) {
      const seat = { x, z };
      if (r === 1 && x === 0) seat.role = 'rider';
      plan.push(seat);
    }
  }
  return plan;
}

export function seatCountFor(body) {
  return 2 + body.rows * 3;
}

// Expected overall length of the finished bus group (body + bumpers / plate).
export function bboxLengthFor(body) {
  return +(2 * body.halfL + 0.5).toFixed(2);
}
