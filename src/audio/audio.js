// All sound is synthesized with WebAudio — no audio files. Horn, engine, a gengetone-ish
// bass loop while riding, street ambience, sticker stamp and UI ticks. The AudioContext
// is only created after the first user gesture.

export const HORN_FREQS = Object.freeze([466.16, 587.33]); // Bb4 + D5, a bright two-tone matatu horn
export const BEAT_BPM = 100;
export const BASS_LINE = Object.freeze([0, 0, 3, 0, 5, 3, 0, 7]); // semitones above A1
export const BASS_ROOT_HZ = 55; // A1

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createAudio({ muted = false } = {}) {
  const state = { muted: !!muted, started: false, engineOn: false, beatOn: false, ambienceOn: false };
  let ctx = null, master = null, noiseBuffer = null;
  let engineOsc = null, engineGain = null, engineFilter = null;
  let ambienceGain = null;
  let beatTimer = null, beatStep = 0, nextBeatTime = 0;
  const beatLookahead = 0.12;

  function ensure() {
    if (ctx) return true;
    if (typeof window === 'undefined') return false;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch { return false; }
    master = ctx.createGain();
    master.gain.value = state.muted ? 0 : 0.5;
    master.connect(ctx.destination);
    // white-noise buffer shared by hats and ambience
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function start() {
    if (!ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    state.started = true;
    return true;
  }

  function setMuted(m) {
    state.muted = !!m;
    if (master) master.gain.value = state.muted ? 0 : 0.5;
  }

  function click(freq = 660, dur = 0.05, gain = 0.08) {
    if (!ctx || state.muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(master);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  }

  function tone(freq, when, dur, type = 'sine', gain = 0.1, filterHz = 0) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gain, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    let node = o;
    if (filterHz) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = filterHz;
      node.connect(f); node = f;
    }
    node.connect(g).connect(master);
    o.start(when); o.stop(when + dur + 0.03);
  }

  function noise(when, dur, gain = 0.05, filterHz = 6000) {
    if (!ctx || !noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = filterHz;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(f).connect(g).connect(master);
    src.start(when); src.stop(when + dur + 0.02);
  }

  function horn() {
    if (!ctx || state.muted) return;
    const now = ctx.currentTime;
    for (const [i, freq] of HORN_FREQS.entries()) {
      tone(freq, now, 0.26, 'square', 0.07, 1600);
      tone(freq * 1.005, now + 0.02 + i * 0.01, 0.22, 'sawtooth', 0.035, 1200);
    }
    tone(HORN_FREQS[0], now + 0.32, 0.16, 'square', 0.055, 1600); // little double-tap "beep-beep"
  }

  function stampDing() {
    if (!ctx || state.muted) return;
    const now = ctx.currentTime;
    [659.25, 880, 1318.5].forEach((f, i) => tone(f, now + i * 0.07, 0.5, 'sine', 0.12));
    noise(now, 0.08, 0.03, 3000);
  }

  function startEngine() {
    if (!ensure() || state.muted) { if (!state.muted) ensure(); }
    if (!ctx) return;
    if (!engineOsc) {
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 52;
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass'; engineFilter.frequency.value = 240;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineFilter).connect(engineGain).connect(master);
      engineOsc.start();
    }
    state.engineOn = true;
  }
  function setEngine(speed = 0) {
    if (!ctx || !engineOsc) return;
    const now = ctx.currentTime;
    engineOsc.frequency.setTargetAtTime(48 + speed * 5.5, now, 0.1);
    engineGain.gain.setTargetAtTime(state.engineOn && !state.muted ? 0.035 + Math.min(0.05, speed * 0.007) : 0, now, 0.15);
    engineFilter.frequency.setTargetAtTime(200 + speed * 30, now, 0.15);
  }
  function stopEngine() {
    state.engineOn = false;
    if (!ctx || !engineGain) return;
    engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
  }

  // 16-step gengetone-ish loop: kick on 1/2/3/4-ish, offbeat hats, a bass that bounces.
  function scheduleBeat() {
    if (!ctx || !state.beatOn) return;
    const stepDur = 60 / BEAT_BPM / 4; // sixteenth note = 0.15 s
    while (nextBeatTime < ctx.currentTime + beatLookahead) {
      const s = beatStep % 16;
      const t = nextBeatTime;
      if (s % 4 === 0) { // kick
        tone(150, t, 0.16, 'sine', 0.22);
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(master); o.start(t); o.stop(t + 0.2);
      }
      if (s % 4 === 2) noise(t, 0.04, 0.035, 6500); // hat
      if (s % 2 === 1) noise(t, 0.02, 0.015, 8000);
      // bass: one note every two steps, following the bass line
      if (s % 2 === 0) {
        const deg = BASS_LINE[(s / 2) % BASS_LINE.length];
        const f = BASS_ROOT_HZ * Math.pow(2, deg / 12);
        tone(f, t, 0.24, 'sawtooth', 0.085, 320);
        tone(f * 2, t, 0.16, 'square', 0.03, 500);
      }
      if (s === 0 || s === 10) tone(220 * Math.pow(2, (s === 0 ? 0 : 7) / 12), t, 0.3, 'triangle', 0.03, 900);
      beatStep++;
      nextBeatTime += stepDur;
    }
  }
  function startBeat() {
    if (!ensure() || !ctx) return;
    if (state.beatOn) return;
    state.beatOn = true;
    nextBeatTime = ctx.currentTime + 0.08;
    beatTimer = setInterval(scheduleBeat, 40);
  }
  function stopBeat() {
    state.beatOn = false;
    if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
  }

  function setAmbience(on) {
    if (!ensure() || !ctx) return;
    if (on && !ambienceGain && noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      ambienceGain = ctx.createGain(); ambienceGain.gain.value = 0.02;
      src.connect(f).connect(ambienceGain).connect(master);
      src.start();
    }
    state.ambienceOn = !!on;
    if (ambienceGain) ambienceGain.gain.value = on && !state.muted ? 0.02 : 0;
  }

  return {
    state,
    start, setMuted, horn, stampDing, click,
    startEngine, setEngine, stopEngine, startBeat, stopBeat, setAmbience,
    get available() { return !!ctx; },
    _debug: () => ({ started: state.started, hasCtx: !!ctx, beatOn: state.beatOn, engineOn: state.engineOn, muted: state.muted }),
  };
}
