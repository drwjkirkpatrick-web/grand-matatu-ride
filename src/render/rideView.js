// Seated ride view: the camera sits in the rider's seat inside the matatu while the bus
// follows its loop. Look around with drag or arrow keys; the door closes on boarding.

import * as THREE from 'three';
import { loopPoints, loopLength, ROUTE_SPEED } from '../data/routes.js';
import { setDoorOpen } from './matatu.js';

export const RIDE_SPEED = ROUTE_SPEED;

export function createRideView({ camera, busGroup, interior, stageId, def }) {
  const pts = loopPoints(stageId).map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.35);
  curve.arcLengthDivisions = 400;
  const length = Math.max(1, curve.getLength());
  const duration = length / RIDE_SPEED;
  const eyeLocal = interior.userData.cameraSeat.clone();

  const state = {
    t: 0, elapsed: 0, progress: 0, speed: 0, done: false,
    lookYaw: 0, lookPitch: 0,
  };

  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const qBus = new THREE.Quaternion();
  const qLook = new THREE.Quaternion();
  const eLook = new THREE.Euler(0, 0, 0, 'YXZ');
  const up = new THREE.Vector3(0, 1, 0);

  setDoorOpen(busGroup, 0);

  function applyPose() {
    curve.getPointAt(state.t, pos);
    curve.getTangentAt(state.t, tan);
    busGroup.position.set(pos.x, 0.02, pos.z);
    busGroup.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
    busGroup.userData.speed = state.speed;
  }
  applyPose();

  return {
    curve, length, duration, state,
    // advance the ride; returns the current progress 0..1
    update(dt, look = { yaw: 0, pitch: 0 }) {
      if (state.done) return 1;
      state.elapsed += dt;
      // ease in over 1.2 s and ease out over the last 2 s
      const remaining = duration - state.elapsed;
      let f = 1;
      if (state.elapsed < 1.2) f = state.elapsed / 1.2;
      else if (remaining < 2.2) f = Math.max(0.15, remaining / 2.2);
      state.speed = RIDE_SPEED * f;
      state.t = Math.min(0.999999, state.t + (dt * f) / duration);
      state.progress = Math.min(1, state.elapsed / duration);
      if (state.elapsed >= duration) { state.done = true; state.progress = 1; state.speed = 0; state.t = 0; }
      applyPose();

      // camera in the seat
      busGroup.updateMatrixWorld();
      state.lookYaw = THREE.MathUtils.clamp(look.yaw ?? 0, -2.3, 2.3);
      state.lookPitch = THREE.MathUtils.clamp(look.pitch ?? 0, -0.55, 0.5);
      const eye = eyeLocal.clone();
      // gentle sway of the cabin
      eye.y += Math.sin(state.elapsed * 7.5) * 0.008;
      eye.x += Math.sin(state.elapsed * 3.1) * 0.006;
      const worldEye = busGroup.localToWorld(eye);
      camera.position.copy(worldEye);
      qBus.copy(busGroup.quaternion);
      eLook.set(state.lookPitch, Math.PI + state.lookYaw, 0, 'YXZ');
      qLook.setFromEuler(eLook);
      camera.quaternion.copy(qBus).multiply(qLook);
      return state.progress;
    },
    // snap the bus back to its parked pose after the ride
    finish() {
      state.speed = 0;
      busGroup.position.set(0, 0, 0);
      busGroup.rotation.set(0, 0, 0);
      busGroup.userData.speed = 0;
      setDoorOpen(busGroup, 1);
      void up;
    },
    // fraction of the loop covered, useful for HUD / debug
    get progress() { return state.progress; },
    get elapsed() { return state.elapsed; },
  };
}
