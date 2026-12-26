// The ride state machine: idle → riding → arrived → idle. A ride counts only once the
// rider has stayed aboard at least MIN_RIDE_SECONDS (or completed the whole loop).

export const MIN_RIDE_SECONDS = 10;
export const RIDE_STATUS = Object.freeze({ IDLE: 'idle', RIDING: 'riding', ARRIVED: 'arrived' });

export function createRideState() {
  return {
    status: RIDE_STATUS.IDLE, matatuId: null, stageId: null, slot: null,
    elapsed: 0, duration: 1, progress: 0, fare: 0, awarded: false,
  };
}

export function startRide(ride, { matatuId, stageId, slot, duration, fare }) {
  if (ride.status !== RIDE_STATUS.IDLE) throw new Error('ride already in progress');
  if (!matatuId) throw new Error('startRide needs a matatuId');
  ride.status = RIDE_STATUS.RIDING;
  ride.matatuId = matatuId;
  ride.stageId = stageId;
  ride.slot = slot;
  ride.elapsed = 0;
  ride.duration = Math.max(1, Number(duration) || 1);
  ride.progress = 0;
  ride.fare = Math.max(0, Number(fare) || 0);
  ride.awarded = false;
  return ride;
}

export function advanceRide(ride, dt) {
  if (ride.status !== RIDE_STATUS.RIDING) return ride;
  ride.elapsed = Math.min(ride.duration, ride.elapsed + Math.max(0, dt));
  ride.progress = ride.elapsed / ride.duration;
  if (ride.elapsed >= ride.duration - 1e-6) {
    ride.progress = 1;
    ride.status = RIDE_STATUS.ARRIVED;
  }
  return ride;
}

// The rider may press E to alight after MIN_RIDE_SECONDS, or automatically at the end.
export function canAlight(ride) {
  return ride.status === RIDE_STATUS.ARRIVED || (ride.status === RIDE_STATUS.RIDING && ride.elapsed >= MIN_RIDE_SECONDS);
}

export function finishRide(ride) {
  const qualifies = ride.status !== RIDE_STATUS.IDLE && ride.elapsed >= MIN_RIDE_SECONDS;
  const result = {
    qualifies, matatuId: ride.matatuId, stageId: ride.stageId, slot: ride.slot,
    fare: ride.fare, elapsed: +ride.elapsed.toFixed(1), duration: ride.duration,
  };
  if (qualifies) ride.awarded = true;
  ride.status = RIDE_STATUS.IDLE;
  return result;
}

export function rideProgress(ride) {
  if (ride.status === RIDE_STATUS.IDLE) return 0;
  return Math.max(0, Math.min(1, ride.progress));
}

export function rideLabel(ride, def) {
  if (ride.status === RIDE_STATUS.IDLE) return '';
  if (ride.status === RIDE_STATUS.ARRIVED) return 'Shuka! You have reached the stage — press E';
  if (ride.elapsed < MIN_RIDE_SECONDS) return `Sit back, enjoy the ride… (${Math.ceil(MIN_RIDE_SECONDS - ride.elapsed)} s)`;
  return def ? `Press E to shuka (get off) ${def.name}` : 'Press E to shuka';
}
