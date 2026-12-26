import { describe, it, expect } from 'vitest';
import {
  createRideState, startRide, advanceRide, canAlight, finishRide, rideProgress, rideLabel,
  RIDE_STATUS, MIN_RIDE_SECONDS,
} from '../src/game/ride.js';
import { loopDuration } from '../src/data/routes.js';
import { STAGE_BY_ID } from '../src/data/stages.js';
import { MATATU_BY_ID } from '../src/data/matatus.js';

const newRide = () => startRide(createRideState(), {
  matatuId: 'neon-rhino', stageId: 'railways', slot: 0, duration: loopDuration('railways'), fare: 110,
});

describe('ride state machine', () => {
  it('starts idle with no matatu', () => {
    const r = createRideState();
    expect(r.status).toBe(RIDE_STATUS.IDLE);
    expect(rideProgress(r)).toBe(0);
    expect(canAlight(r)).toBe(false);
    expect(rideLabel(r)).toBe('');
  });
  it('startRide moves idle → riding and rejects double-start', () => {
    const r = newRide();
    expect(r.status).toBe(RIDE_STATUS.RIDING);
    expect(r.matatuId).toBe('neon-rhino');
    expect(r.duration).toBe(loopDuration('railways'));
    expect(() => startRide(r, { matatuId: 'x' })).toThrow();
    expect(() => startRide(createRideState(), { stageId: 'x' })).toThrow();
  });
  it('advanceRide accumulates time, progress and reaches arrived at the end', () => {
    const r = newRide();
    advanceRide(r, 5);
    expect(r.elapsed).toBe(5);
    expect(r.progress).toBeCloseTo(5 / r.duration, 5);
    expect(r.status).toBe(RIDE_STATUS.RIDING);
    advanceRide(r, 999);
    expect(r.status).toBe(RIDE_STATUS.ARRIVED);
    expect(r.progress).toBe(1);
    expect(r.elapsed).toBe(r.duration);
  });
  it('alighting before MIN_RIDE_SECONDS is refused; after is allowed', () => {
    const r = newRide();
    advanceRide(r, MIN_RIDE_SECONDS - 0.1);
    expect(canAlight(r)).toBe(false);
    advanceRide(r, 0.2);
    expect(canAlight(r)).toBe(true);
  });
  it('alighting at arrival is always allowed', () => {
    const r = newRide();
    r.status = RIDE_STATUS.ARRIVED; r.elapsed = MIN_RIDE_SECONDS;
    expect(canAlight(r)).toBe(true);
  });
  it('finishRide refuses a too-short ride and awards a qualifying one once', () => {
    const short = newRide();
    advanceRide(short, 4);
    const res = finishRide(short);
    expect(res.qualifies).toBe(false);
    expect(res.matatuId).toBe('neon-rhino');
    expect(short.status).toBe(RIDE_STATUS.IDLE);

    const good = newRide();
    advanceRide(good, 20);
    const res2 = finishRide(good);
    expect(res2.qualifies).toBe(true);
    expect(res2.fare).toBe(110);
    expect(good.status).toBe(RIDE_STATUS.IDLE);
    expect(finishRide(good).qualifies).toBe(false); // cannot double-award
  });
  it('ride labels tell the rider what to do', () => {
    const r = newRide();
    expect(rideLabel(r, MATATU_BY_ID['neon-rhino'])).toContain('Sit back');
    advanceRide(r, MIN_RIDE_SECONDS + 1);
    expect(rideLabel(r, MATATU_BY_ID['neon-rhino'])).toContain('shuka');
    advanceRide(r, 999);
    expect(rideLabel(r, MATATU_BY_ID['neon-rhino'])).toContain('Shuka!');
  });
  it('every stage loop gives a ride long enough to earn a sticker', () => {
    for (const id of Object.keys(STAGE_BY_ID)) expect(loopDuration(id)).toBeGreaterThan(MIN_RIDE_SECONDS * 2.5);
  });
});
