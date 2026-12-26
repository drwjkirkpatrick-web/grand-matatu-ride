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
