// Pure movement for the rider on foot. Rendering lives in src/render/player.js;
// keeping the maths here lets unit tests pin speeds, camera-relative steering and
// AABB collision without a browser.

export const WALK_SPEED = 4.0;
export const SPRINT_SPEED = 6.5;
export const PLAYER_RADIUS = 0.38;
export const WORLD_BOUND = 84;

// Forward is +Z when yaw = 0, so yaw = PI faces north (-Z), which is 'up' on the map.
export function forwardFromYaw(yaw) {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

export function moveVector(input, camYaw) {
  const f = (input.forward || 0);
  const r = (input.right || 0);
  let x = Math.sin(camYaw) * f + (-Math.cos(camYaw)) * r;
  let z = Math.cos(camYaw) * f + Math.sin(camYaw) * r;
  const len = Math.hypot(x, z);
  if (len > 1e-6) { x /= len; z /= len; }
  return { x, z, moving: len > 1e-6 };
}

export function resolveCollisions(x, z, solids, radius = PLAYER_RADIUS) {
  let px = x, pz = z;
  // Two passes settle corners where two AABBs meet.
  for (let pass = 0; pass < 2; pass++) {
    for (const s of solids) {
      const x0 = s.x0 - radius, x1 = s.x1 + radius, z0 = s.z0 - radius, z1 = s.z1 + radius;
      if (px > x0 && px < x1 && pz > z0 && pz < z1) {
        const dxL = px - x0, dxR = x1 - px, dzT = pz - z0, dzB = z1 - pz;
        const m = Math.min(dxL, dxR, dzT, dzB);
        if (m === dxL) px = x0;
        else if (m === dxR) px = x1;
        else if (m === dzT) pz = z0;
        else pz = z1;
      }
    }
  }
  return { x: px, z: pz };
}

// Distance along a 2D ray (ox,oz)+(dx,dz)*t to the first solid AABB (expanded by pad).
// Used to pull the third-person camera in when a wall or bus is behind the rider.
export function raycastAABB(ox, oz, dx, dz, maxDist, solids = [], pad = 0.25) {
  let best = Infinity;
  for (const s of solids) {
    const x0 = s.x0 - pad, x1 = s.x1 + pad, z0 = s.z0 - pad, z1 = s.z1 + pad;
    // slab method
    let tmin = 0, tmax = maxDist;
    for (const [o, d, lo, hi] of [[ox, dx, x0, x1], [oz, dz, z0, z1]]) {
      if (Math.abs(d) < 1e-8) { if (o < lo || o > hi) { tmin = Infinity; break; } continue; }
      let t1 = (lo - o) / d, t2 = (hi - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) { tmin = Infinity; break; }
    }
    if (tmin < best) best = tmin;
  }
  return best;
}

// For the wardrobe ("dressing-room") camera: look in `tries` directions around a point and
// pick the one with the most open space (up to maxDist) for a close-up of the rider.
export function pickClearDirection(px, pz, solids = [], { maxDist = 3.4, tries = 16, pad = 0.3 } = {}) {
  let best = { dx: 0, dz: 1, dist: 0.8 };
  for (let i = 0; i < tries; i++) {
    const a = (i / tries) * Math.PI * 2;
    const dx = Math.sin(a), dz = Math.cos(a);
    const hit = raycastAABB(px, pz, dx, dz, maxDist, solids, pad);
    const dist = hit === Infinity ? maxDist : Math.max(0.8, Math.min(maxDist, hit - 0.12));
    if (dist > best.dist) best = { dx, dz, dist };
  }
  return best;
}

export function stepPlayer(pos, input, camYaw, dt, solids = [], bounds = WORLD_BOUND) {
  const step = Math.min(Math.max(dt, 0), 0.05);
  const dir = moveVector(input, camYaw);
  const speed = input.sprint ? SPRINT_SPEED : WALK_SPEED;
  let nx = pos.x + dir.x * speed * step;
  let nz = pos.z + dir.z * speed * step;
  const solved = resolveCollisions(nx, nz, solids);
  nx = Math.max(-bounds, Math.min(bounds, solved.x));
  nz = Math.max(-bounds, Math.min(bounds, solved.z));
  return { x: nx, z: nz, moving: dir.moving };
}
