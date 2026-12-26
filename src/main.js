// Grand Matatu Ride — main game loop and glue.
//
//   title  ──Start──▶  playing  ──E at a matatu──▶  riding  ──E / loop end──▶  playing
//     ▲                  │  ▲                          │
//     └──Back to title───┴──┴────── paused ◀──Esc──────┘
//
// Everything else (world, buses, HUD, book, audio) lives in its own module; this file
// owns the mode machine, input, the rider's wallet/collection flow and the debug API
// (window.__GMR) used by the browser smoke checks.

import * as THREE from 'three';
import './styles.css';
import { createRenderer } from './render/renderer.js';
import { buildWorld } from './render/world/world.js';
import { buildRider, riderReport } from './render/player.js';
import { buildMatatu, updateMatatu, setDoorOpen, matatuSummary } from './render/matatu.js';
import { buildInterior, interiorSummary } from './render/matatuInterior.js';
import { buildLotBuilding, buildingSummary } from './render/world/buildings.js';
import { COMMERCE_SPOTS, NEW_COMMERCE_TYPES, COMMERCE_SOLIDS } from './render/world/commerce.js';
import { computeLots, kindCounts, BUILDING_KINDS, kindFloors } from './game/layout.js';
import { makeRng } from './core/rng.js';
import { createRideView } from './render/rideView.js';
import { drawMinimap, nearestStageName } from './render/minimap.js';
import { disposeGroup } from './render/utils.js';
import {
  createStorage, createInitialState, START_POS, spend, recordRide, resetCollection, riddenCount,
} from './core/state.js';
import { phaseForHour, formatClock, phaseLabel, advanceHour, HOURS_PER_SECOND, nextPhaseChange } from './core/clock.js';
import { STAGES, STAGE_BY_ID } from './data/stages.js';
import { MATATUS, MATATU_BY_ID } from './data/matatus.js';
import { bodyFor } from './data/bodies.js';
import { RARITY, PALETTE } from './core/palette.js';
import { rollStageSpawns } from './game/spawn.js';
import { stepPlayer, WORLD_BOUND, raycastAABB, pickClearDirection } from './game/player.js';
import { fareFor, nearestBus, canAfford } from './game/economy.js';
import {
  createRideState, startRide, advanceRide, canAlight, finishRide, rideLabel, MIN_RIDE_SECONDS, RIDE_STATUS,
} from './game/ride.js';
import { collectionStats } from './game/collection.js';
import { sanitizeLook } from './data/look.js';
import { createHud } from './ui/hud.js';
import { createBook } from './ui/book.js';
import { createScreens } from './ui/screens.js';
import { createWardrobe } from './ui/wardrobe.js';
import { createAudio } from './audio/audio.js';

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui');
const { renderer, scene, camera, composer, gradePass, setSize } = createRenderer(canvas);
void setSize;

const storage = createStorage();
let state = storage.load();
const world = buildWorld(scene);

// Tone-mapping exposure and the grade pass follow the blended day palette.
function applyGradeLook(p) {
  renderer.toneMappingExposure = p.exposure;
  if (gradePass && gradePass.uniforms) {
    gradePass.uniforms.saturation.value = p.grade.saturation;
    gradePass.uniforms.contrast.value = p.grade.contrast;
    gradePass.uniforms.vignette.value = p.grade.vignette;
  }
}
applyGradeLook(world.applyHour(state.clock));

const avatar = buildRider(state.look);
avatar.visible = false;
scene.add(avatar);

const audio = createAudio({ muted: !!state.settings.muted });

const game = {
  mode: 'title',                 // title | playing | riding | paused
  time: 0,
  fps: 60,
  camYaw: state.position.yaw ?? START_POS.yaw,
  camPitch: 0.34,
  camDist: 8.4,
  facing: state.position.yaw ?? START_POS.yaw,
  player: { x: state.position.x ?? START_POS.x, z: state.position.z ?? START_POS.z },
  slots: [],
  target: null,
  ride: createRideState(),
  rideView: null,
  interior: null,
  activeSlot: null,
  arrivedTimer: 0,
  lookYaw: 0,
  lookPitch: 0,
  lastPhase: phaseForHour(state.clock),
  lastHourApplied: state.clock,
  seedBase: 'nairobi',
  rerolls: 0,
  hudTimer: 0,
  mapTimer: 0,
  saveTimer: 0,
  dragging: false,
  dragMoved: 0,
  lastPointer: { x: 0, y: 0 },
  nearStage: null,
  lastNightToast: -1,
};

// ---------------------------------------------------------------------------
// Spawning collectible matatus
// ---------------------------------------------------------------------------
game.slots = world.spawnSlots.map((s) => ({ ...s, bus: null, def: null, riding: false }));

function clearSlot(slot) {
  if (slot.bus) {
    world.group.remove(slot.bus);
    disposeGroup(slot.bus);
  }
  slot.bus = null;
  slot.def = null;
}

function placeBus(slot, def) {
  const bus = buildMatatu(def, { fx: true, shadows: true });
  bus.position.set(slot.x, 0.02, slot.z);
  bus.rotation.y = slot.rotY;
  bus.userData.speed = 0;
  setDoorOpen(bus, 1);
  world.group.add(bus);
  slot.bus = bus;
  slot.def = def;
  if (bus.userData.setNightLights) bus.userData.setNightLights(!!world.lightsOn);
}

function populateSlots(seed, hour, exceptIndex = -1) {
  const spawns = rollStageSpawns(seed, hour);
  for (const sp of spawns) {
    const slot = game.slots.find((s) => s.stageId === sp.stageId && s.slot === sp.slot);
    if (!slot || slot.index === exceptIndex) continue;
    if (slot.def && slot.def.id === sp.matatuId && slot.bus) continue;
    clearSlot(slot);
    placeBus(slot, MATATU_BY_ID[sp.matatuId]);
  }
}

function rerollSlot(slot) {
  for (let attempt = 0; attempt < 8; attempt++) {
    game.rerolls++;
    const spawns = rollStageSpawns(`${game.seedBase}-${game.rerolls}-${attempt}`, state.clock);
    const sp = spawns.find((s) => s.stageId === slot.stageId && s.slot === slot.slot);
    if (!sp) continue;
    if (slot.def && sp.matatuId === slot.def.id && attempt < 5) continue;
    clearSlot(slot);
    placeBus(slot, MATATU_BY_ID[sp.matatuId]);
    return;
  }
}

// One hour of the day applied to everything visual: world (sky/sun/fog/lamps/bulbs),
// exposure + grade pass, and every parked bus's night light kit.
function syncNightLights() {
  const on = !!world.lightsOn;
  for (const s of game.slots) {
    if (s.bus && s.bus.userData.setNightLights) s.bus.userData.setNightLights(on);
  }
}

function applyTimeOfDay(hour = state.clock) {
  const p = world.applyHour(hour);
  applyGradeLook(p);
  syncNightLights();
  game.palette = p;
  return p;
}

function handlePhaseChange(force = false) {
  const phase = phaseForHour(state.clock);
  if (!force && phase === game.lastPhase) return;
  const prev = game.lastPhase;
  game.lastPhase = phase;
  game.rerolls++;
  const activeIdx = game.activeSlot && game.mode === 'riding' ? game.activeSlot.index : -1;
  populateSlots(`${game.seedBase}-p-${phase}-${game.rerolls}`, state.clock, activeIdx);
  syncNightLights(); // freshly spawned buses should match the current hour
  if (force) return;
  if (game.mode === 'playing' && phase === 'twilight' && prev !== 'twilight') {
    hud.toast('<b>Evening twilight.</b> The sky turns violet and pink — street lamps, shop signs and matatu lights come on.', 'night', 5000);
  }
  if (game.mode === 'playing' && phase === 'night' && prev !== 'night') {
    hud.toast('<b>Night falls on Nairobi.</b> Every matatu lights up — the Legendary and Mythic ones are out tonight.', 'night', 5200);
  }
  if (game.mode === 'playing' && prev === 'night' && (phase === 'dawn' || phase === 'midday')) {
    hud.toast('Dawn breaks over the city. The night-only legends slip away until after dark.', 'info', 4200);
  }
}

// ---------------------------------------------------------------------------
// HUD, book, screens
// ---------------------------------------------------------------------------
const hud = createHud(uiRoot, { onOpenBook: openBook });
const book = createBook(uiRoot, {
  getState: () => state,
  onClose: () => {
    audio.click(520);
    if (game.mode === 'paused') screens.showPause({ muted: audio.state.muted });
    lastFocus = null;
  },
  onPrint: () => window.print(),
});
let lastFocus = null;

const screens = createScreens(uiRoot, {
  onStart: startGame,
  onResume: () => togglePause(false),
  onBook: () => openBook(),
  onToggleMute: () => toggleMute(),
  onTitle: () => goToTitle(),
  onCustomizeFromTitle: () => openWardrobe('title'),
  onCustomize: () => openWardrobe(game.mode === 'paused' ? 'paused' : 'playing'),
  onReset: () => {
    resetCollection(state);
    save();
    book.refresh();
    screens.showPause({ muted: audio.state.muted });
    hud.toast('Collection reset. Fresh book, clean slate — twende tena!', 'info', 3200);
  },
});

const wardrobe = createWardrobe(uiRoot, {
  onPreview: (look) => applyLookPreview(look),
  onClose: () => closeWardrobe(),
});

function overlayOpen() {
  return book.isOpen() || screens.isHelpOpen() || screens.isPauseOpen() || screens.isTitleOpen();
}

function toggleMute() {
  state.settings.muted = !audio.state.muted;
  audio.setMuted(state.settings.muted);
  screens.setMutedLabel(state.settings.muted);
  hud.toast(state.settings.muted ? 'Sound muted.' : 'Sound on.', 'info', 1400);
  save();
}

function openBook() {
  if (book.isOpen()) return;
  if (game.mode === 'wardrobe') return;
  if (game.mode === 'riding') {
    hud.toast('Finish the ride first — press <b>E</b> to shuka.', 'info', 2200);
    return;
  }
  if (game.mode === 'title') return;
  if (screens.isPauseOpen()) screens.hidePause();
  lastFocus = document.activeElement;
  book.open();
  audio.click(760);
}

function closeBook() {
  book.close();
  if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch { /* ignore */ } }
}

function togglePause(force) {
  if (book.isOpen() || screens.isHelpOpen() || game.mode === 'wardrobe') return;
  const wantPause = force !== undefined ? force : !screens.isPauseOpen();
  if (wantPause) {
    if (game.mode !== 'playing') return;
    game.mode = 'paused';
    screens.showPause({ muted: audio.state.muted });
    hud.setPrompt('', { visible: false });
    save();
  } else {
    if (game.mode !== 'paused') return;
    game.mode = 'playing';
    screens.hidePause();
  }
}

// ---------------------------------------------------------------------------
// Mode transitions
// ---------------------------------------------------------------------------
function showTitleCamera() {
  const a = game.time * 0.07;
  camera.position.set(-34 + Math.cos(a) * 21, 9.5 + Math.sin(a * 0.7) * 1.4, 2 + Math.sin(a) * 21);
  camera.lookAt(-36, 3.0, 3.5);
}

function goToTitle() {
  screens.hidePause();
  game.mode = 'title';
  avatar.visible = false;
  hud.setVisible(false);
  audio.stopEngine();
  audio.stopBeat();
  if (game.ride.status !== RIDE_STATUS.IDLE) finishRide(game.ride);
  if (game.mode === 'riding') { /* unreachable */ }
  screens.showTitle({ found: riddenCount(state), total: MATATUS.length });
  save();
}

function startGame() {
  if (!screens.isTitleOpen()) return;
  screens.hideTitle();
  screens.hidePause();
  game.mode = 'playing';
  avatar.visible = true;
  hud.setVisible(true);
  audio.start();
  audio.setAmbience(true);
  applyThirdPersonCamera(0);
  if (!state.flags.welcomed) {
    state.flags.welcomed = true;
    hud.toast('Welcome to Nairobi. Walk up to a matatu door and press <b>E</b> to board — <b>B</b> opens your Collector\'s Book.', 'info', 5600);
    save();
  }
}

// Bus footprints (slot pose, rotated) as axis-aligned boxes for the camera ray only.
function busSolids() {
  const out = [];
  for (const s of game.slots) {
    if (!s.bus || s.riding) continue;
    const cos = Math.cos(s.rotY), sin = Math.sin(s.rotY);
    const hw = 1.08, hl = bodyFor(s.def).halfL + 0.15;
    const ex = Math.abs(cos) * hw + Math.abs(sin) * hl;
    const ez = Math.abs(sin) * hw + Math.abs(cos) * hl;
    out.push({ x0: s.x - ex, x1: s.x + ex, z0: s.z - ez, z1: s.z + ez });
  }
  return out;
}

function applyThirdPersonCamera() {
  const cp = Math.max(0.1, Math.min(1.15, game.camPitch));
  const fx = Math.sin(game.camYaw), fz = Math.cos(game.camYaw);
  // Pull the camera in when a wall, kiosk or parked bus sits between it and the rider.
  const full = game.camDist * Math.cos(cp);
  const hit = raycastAABB(game.player.x, game.player.z, -fx, -fz, full + 0.35, world.solids, 0.3);
  const hitBus = raycastAABB(game.player.x, game.player.z, -fx, -fz, full + 0.35, busSolids(), 0.15);
  const limit = Math.min(hit, hitBus);
  const dist = limit < Infinity ? Math.max(1.6, limit - 0.35) : full;
  game.camActualDist = dist;
  camera.position.set(
    game.player.x - fx * dist,
    1.6 + (dist / Math.max(0.01, Math.cos(cp))) * Math.sin(cp),
    game.player.z - fz * dist,
  );
  camera.lookAt(game.player.x + fx * 1.4, 1.55, game.player.z + fz * 1.4);
}

function boardSlot(slot) {
  if (!slot || !slot.def || game.mode !== 'playing') return false;
  const def = slot.def;
  const stage = STAGE_BY_ID[slot.stageId];
  const fare = fareFor(def, state.clock);
  if (!canAfford(state, fare)) {
    hud.toast(`<b>Broke!</b> ${def.name} needs KES ${fare} — you have KES ${state.wallet}. <span class="toast-small">Ride a cheaper one, or earn? Fares are the only cost.</span>`, 'warn', 3600);
    audio.click(240);
    return false;
  }
  spend(state, fare);
  slot.riding = true;
  game.activeSlot = slot;
  startRide(game.ride, {
    matatuId: def.id, stageId: slot.stageId, slot: slot.slot,
    duration: 60, fare,
  });
  game.interior = buildInterior(def);
  if (slot.bus.userData.setRideMode) slot.bus.userData.setRideMode(true);
  slot.bus.add(game.interior);
  game.rideView = createRideView({ camera, busGroup: slot.bus, interior: game.interior, stageId: slot.stageId, def });
  game.ride.duration = game.rideView.duration; // the smoothed curve's true length
  game.arrivedTimer = 0;
  game.lookYaw = 0;       // straight ahead through the windscreen
  game.lookPitch = -0.04;
  avatar.visible = false;
  game.mode = 'riding';
  game.target = null;
  audio.start();
  audio.horn();
  audio.startEngine();
  audio.setEngine(0);
  audio.startBeat();
  hud.setPrompt('', { visible: false });
  hud.toast(`<b>${def.name}</b> · KES ${fare} paid to the makanga. Sit back — the door slides shut.`, 'info', 2800);
  void stage;
  save();
  return true;
}

function tryAlight(auto = false) {
  if (game.mode !== 'riding') return false;
  if (!canAlight(game.ride)) {
    if (!auto) hud.toast(`Hold on — sit at least ${MIN_RIDE_SECONDS} s before shuka.`, 'info', 1800);
    return false;
  }
  if (auto && game.ride.elapsed < MIN_RIDE_SECONDS) return false;
  const slot = game.activeSlot;
  const def = slot.def;
  const stage = STAGE_BY_ID[slot.stageId];
  const result = finishRide(game.ride);
  if (game.rideView) game.rideView.finish();
  if (game.interior) {
    slot.bus.remove(game.interior);
    disposeGroup(game.interior);
    game.interior = null;
  }
  if (slot.bus.userData.setRideMode) slot.bus.userData.setRideMode(false);
  game.rideView = null;
  slot.riding = false;
  game.activeSlot = null;
  audio.stopEngine();
  audio.stopBeat();
  audio.click(600);
  // step out onto the pavement by the stage sign
  const away = { x: stage.pos.x - stage.bay.x, z: stage.pos.z - stage.bay.z };
  const len = Math.hypot(away.x, away.z) || 1;
  game.player.x = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, stage.pos.x + (away.x / len) * 1.6));
  game.player.z = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, stage.pos.z + (away.z / len) * 1.6));
  game.camYaw = Math.atan2(stage.bay.x - game.player.x, stage.bay.z - game.player.z);
  game.facing = game.camYaw;
  avatar.visible = true;
  game.mode = 'playing';
  if (result.qualifies) {
    const rec = recordRide(state, {
      matatuId: def.id, fare: result.fare, routeNo: def.routeNo, duration: result.elapsed,
    });
    audio.stampDing();
    hud.stickerToast(def, state.ridden[def.id], rec.isNew, openBook);
    rerollSlot(slot);
  } else {
    hud.toast('Too short to count as a ride — sit at least 10 seconds next time.', 'warn', 2800);
  }
  save();
  return true;
}

// ---------------------------------------------------------------------------
// Mtindo Wako — personal customization (dressing-room camera on the live rider)
// ---------------------------------------------------------------------------
let wardrobeReturn = null;
let wardrobeFace = 0;
let wardrobeCam = { dx: 0, dz: 1, dist: 3.2 };

function applyLookPreview(look) {
  state.look = sanitizeLook(look);
  avatar.userData.setLook(state.look);
  save();
}

function openWardrobe(from) {
  if (game.mode === 'wardrobe' || game.mode === 'riding' || book.isOpen() || screens.isHelpOpen()) return false;
  if (from === 'title' && !screens.isTitleOpen()) return false;
  if (from === 'paused' && !screens.isPauseOpen()) return false;
  if (from === 'playing' && game.mode !== 'playing') return false;
  wardrobeReturn = from;
  screens.hideTitle();
  screens.hidePause();
  game.mode = 'wardrobe';
  avatar.visible = true;
  avatar.position.set(game.player.x, 0, game.player.z);
  const solids = [...world.solids, ...busSolids()];
  wardrobeCam = pickClearDirection(game.player.x, game.player.z, solids, { maxDist: 3.4, tries: 18 });
  wardrobeFace = Math.atan2(wardrobeCam.dx, wardrobeCam.dz);
  avatar.rotation.y = wardrobeFace;
  avatar.userData.setWalk(false, 0);
  wardrobe.open(state.look);
  hud.setPrompt('', { visible: false });
  audio.click(720);
  save();
  return true;
}

function updateWardrobe(dt) {
  avatar.position.set(game.player.x, 0, game.player.z);
  avatar.rotation.y = wardrobeFace + Math.sin(game.time * 0.8) * 0.5; // slow turntable sway
  avatar.userData.setWalk(false, dt);
  camera.position.set(
    game.player.x + wardrobeCam.dx * wardrobeCam.dist,
    1.3,
    game.player.z + wardrobeCam.dz * wardrobeCam.dist,
  );
  camera.lookAt(game.player.x, 1.02, game.player.z);
}

function closeWardrobe() {
  if (game.mode !== 'wardrobe') return;
  wardrobe.hide();
  const from = wardrobeReturn;
  wardrobeReturn = null;
  audio.click(540);
  if (from === 'paused') {
    game.mode = 'paused';
    screens.showPause({ muted: audio.state.muted });
  } else if (from === 'playing') {
    game.mode = 'playing';
    avatar.position.set(game.player.x, 0, game.player.z);
    applyThirdPersonCamera();
  } else {
    avatar.visible = false;
    game.mode = 'title';
    screens.showTitle({ found: riddenCount(state), total: MATATUS.length });
  }
  save();
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = new Set();

window.addEventListener('keydown', (e) => {
  if (e.target && /input|textarea|select/i.test(e.target.tagName || '')) return;
  keys.add(e.code);
  if (e.repeat) return;
  switch (e.code) {
    case 'KeyE':
      interact();
      break;
    case 'KeyB':
      if (book.isOpen()) closeBook(); else openBook();
      break;
    case 'KeyM':
      if (game.mode === 'playing' || game.mode === 'paused') toggleMute();
      break;
    case 'KeyT':
      if (game.mode === 'playing' || game.mode === 'paused') {
        debugSetTime(state.clock + 2, true);
      }
      break;
    case 'KeyC':
      if (game.mode === 'wardrobe') closeWardrobe();
      else if (game.mode === 'playing' && !overlayOpen()) openWardrobe('playing');
      break;
    case 'Escape':
      if (book.isOpen()) closeBook();
      else if (screens.isHelpOpen()) screens.hideHelp();
      else if (game.mode === 'wardrobe') closeWardrobe();
      else if (game.mode === 'playing' || game.mode === 'paused') togglePause();
      break;
    default:
      break;
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

canvas.addEventListener('pointerdown', (e) => {
  if (game.mode !== 'playing' && game.mode !== 'riding') return;
  if (overlayOpen()) return;
  game.dragging = true;
  game.dragMoved = 0;
  game.lastPointer.x = e.clientX;
  game.lastPointer.y = e.clientY;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
canvas.addEventListener('pointermove', (e) => {
  if (!game.dragging) return;
  const dx = e.clientX - game.lastPointer.x;
  const dy = e.clientY - game.lastPointer.y;
  game.lastPointer.x = e.clientX;
  game.lastPointer.y = e.clientY;
  game.dragMoved += Math.abs(dx) + Math.abs(dy);
  if (game.mode === 'playing') {
    game.camYaw -= dx * 0.005;
    game.camPitch = Math.max(0.12, Math.min(1.1, game.camPitch + dy * 0.004));
  } else if (game.mode === 'riding') {
    game.lookYaw -= dx * 0.004;
    game.lookPitch = Math.max(-0.5, Math.min(0.45, game.lookPitch - dy * 0.003));
  }
});
function endDrag(e) {
  if (!game.dragging) return;
  game.dragging = false;
  try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => {
  if (game.mode !== 'playing') return;
  e.preventDefault();
  game.camDist = Math.max(5, Math.min(13, game.camDist + Math.sign(e.deltaY) * 0.6));
}, { passive: false });

function interact() {
  if (book.isOpen() || screens.isHelpOpen()) return;
  if (game.mode === 'playing') {
    if (screens.isPauseOpen()) return;
    if (game.target) boardSlot(game.target.slot);
  } else if (game.mode === 'riding') {
    tryAlight(false);
  }
}

// ---------------------------------------------------------------------------
// Bus obstacle push-out (local AABB around each parked collectible)
// ---------------------------------------------------------------------------
function pushOutOfBuses(px, pz, radius = 0.4) {
  for (const s of game.slots) {
    if (!s.bus || s.riding) continue;
    const cos = Math.cos(s.rotY), sin = Math.sin(s.rotY);
    const dx = px - s.x, dz = pz - s.z;
    const lx = cos * dx - sin * dz;
    const lz = sin * dx + cos * dz;
    const hw = 1.0 + radius, hl = 2.62 + radius;
    if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
      const ox = hw - Math.abs(lx), oz = hl - Math.abs(lz);
      let nlx = lx, nlz = lz;
      if (ox < oz) nlx = (lx >= 0 ? 1 : -1) * hw;
      else nlz = (lz >= 0 ? 1 : -1) * hl;
      px = s.x + cos * nlx + sin * nlz;
      pz = s.z - sin * nlx + cos * nlz;
    }
  }
  return { x: px, z: pz };
}

// ---------------------------------------------------------------------------
// Frame update
// ---------------------------------------------------------------------------
function updatePlaying(dt) {
  // the slow day: 32 real minutes for 24 game hours (80 s per hour, 8 min per palette)
  state.clock = advanceHour(state.clock, dt * HOURS_PER_SECOND);
  state.stats.playSeconds = (state.stats.playSeconds || 0) + dt;
  handlePhaseChange();

  // movement
  if (!overlayOpen()) {
    const input = {
      forward: (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0),
      right: (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0),
      sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
    };
    const before = { x: game.player.x, z: game.player.z };
    const res = stepPlayer(game.player, input, game.camYaw, dt, world.solids, WORLD_BOUND);
    const pushed = pushOutOfBuses(res.x, res.z);
    const nx = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, pushed.x));
    const nz = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, pushed.z));
    const dx = nx - before.x, dz = nz - before.z;
    const dist = Math.hypot(dx, dz);
    game.player.x = nx;
    game.player.z = nz;
    if (dist > 0.0015) game.facing = Math.atan2(dx, dz);
    avatar.position.set(nx, 0, nz);
    avatar.rotation.y = game.facing;
    avatar.userData.setWalk(dist > 0.0015, dt, input.sprint ? 6.5 : 4);
    // interaction target
    const hit = nearestBus(game.player, game.slots);
    game.target = hit ? { slot: game.slots[hit.index], dist: hit.dist } : null;
  } else {
    game.target = null;
    avatar.userData.setWalk(false, dt);
  }
  applyThirdPersonCamera();
  updateHud(dt);
}

function updateRiding(dt) {
  state.clock = advanceHour(state.clock, dt * HOURS_PER_SECOND);
  state.stats.playSeconds = (state.stats.playSeconds || 0) + dt;
  handlePhaseChange();
  // arrow keys look around inside the bus
  if (!overlayOpen()) {
    if (keys.has('ArrowLeft')) game.lookYaw = Math.min(2.3, game.lookYaw + dt * 1.6);
    if (keys.has('ArrowRight')) game.lookYaw = Math.max(-2.3, game.lookYaw - dt * 1.6);
    if (keys.has('ArrowUp')) game.lookPitch = Math.min(0.45, game.lookPitch + dt * 1.2);
    if (keys.has('ArrowDown')) game.lookPitch = Math.max(-0.5, game.lookPitch - dt * 1.2);
  }
  advanceRide(game.ride, dt);
  const slot = game.activeSlot;
  if (game.rideView) game.rideView.update(dt, { yaw: game.lookYaw, pitch: game.lookPitch });
  if (slot && slot.bus) updateMatatu(slot.bus, dt, game.time);
  if (game.interior) game.interior.userData.update(game.time);
  if (game.rideView) audio.setEngine(game.rideView.state.speed);
  updateHud(dt);
  if (game.ride.status === RIDE_STATUS.ARRIVED && game.rideView?.state.done) {
    game.arrivedTimer += dt;
    if (game.arrivedTimer > 0.8) tryAlight(true);
  }
}

function updateHud(dt) {
  if (game.mode === 'title') return;
  const stage = nearestStageName(game.player.x, game.player.z, 18);
  game.nearStage = stage;
  game.hudTimer += dt;
  if (game.hudTimer > 0.1) {
    game.hudTimer = 0;
    const stats = collectionStats(state);
    hud.update({
      wallet: state.wallet, clockText: formatClock(state.clock), phaseName: phaseLabel(state.clock),
      stageName: stage ? stage.name : 'Nairobi CBD', found: stats.found, total: stats.total,
      night: phaseForHour(state.clock) === 'night',
    });
    if (game.mode === 'playing') {
      if (game.target && game.target.slot.def) {
        const def = game.target.slot.def;
        const fare = fareFor(def, state.clock);
        const broke = !canAfford(state, fare);
        hud.setPrompt(
          `${def.name} · ${def.routeNo} ${def.destination} · KES ${fare} · ${RARITY[def.rarity].label}${broke ? ' — not enough KES' : ''}`,
          { key: 'E', visible: true, kind: broke ? 'warn' : 'info' },
        );
      } else {
        hud.setPrompt('', { visible: false });
      }
      hud.setRide({ visible: false });
    } else if (game.mode === 'riding' && game.activeSlot) {
      const def = game.activeSlot.def;
      const label = rideLabel(game.ride, def);
      hud.setPrompt(canAlight(game.ride) ? label.replace(/^Press E to /, 'Press E — ') : label, {
        key: canAlight(game.ride) ? 'E' : '…', visible: true, kind: canAlight(game.ride) ? 'info' : 'muted',
      });
      hud.setRide({ visible: true, label: `${def.name} · ${def.routeNo} ${def.destination}`, progress: game.rideView ? game.rideView.progress : 0 });
    }
  }
  game.mapTimer += dt;
  if (game.mapTimer > 0.09) {
    game.mapTimer = 0;
    drawMinimap(hud.minimapCtx, {
      player: game.player, yaw: game.mode === 'riding' && game.activeSlot ? game.activeSlot.rotY : game.camYaw,
      buses: game.slots, nearStageId: stage ? stage.id : null, time: game.time,
    });
  }
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------
function save() {
  state.position = { x: game.player.x, z: game.player.z, yaw: game.camYaw };
  storage.save(state);
}

window.addEventListener('beforeunload', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ---------------------------------------------------------------------------
// Clock for tests / debug: jump straight to an hour
// ---------------------------------------------------------------------------
function debugSetTime(hour, announce = false) {
  state.clock = ((Number(hour) % 24) + 24) % 24;
  applyTimeOfDay(state.clock);
  game.lastHourApplied = state.clock;
  const phase = phaseForHour(state.clock);
  handlePhaseChange(true);
  game.lastPhase = phase;
  if (announce) {
    hud.toast(`Clock set to ${formatClock(state.clock)} · ${phaseLabel(state.clock)}`, 'info', 1800);
  }
  save();
}

// ---------------------------------------------------------------------------
// The loop
// ---------------------------------------------------------------------------
let lastFrame = performance.now();
let frameAcc = 0, frameCount = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = (now - lastFrame) / 1000;
  lastFrame = now;
  const dt = Math.min(0.1, Math.max(0.0001, rawDt));
  game.time += dt;
  frameAcc += rawDt; frameCount++;
  if (frameAcc > 0.5) { game.fps = Math.round(frameCount / frameAcc); frameAcc = 0; frameCount = 0; }

  // apply the clock to sky/lights a few times a second
  if (Math.abs(state.clock - game.lastHourApplied) > 0.008) {
    game.lastHourApplied = state.clock;
    applyTimeOfDay(state.clock);
  }

  if (game.mode === 'title') {
    showTitleCamera();
  } else if (game.mode === 'playing') {
    updatePlaying(dt);
  } else if (game.mode === 'riding') {
    updateRiding(dt);
  } else if (game.mode === 'wardrobe') {
    updateWardrobe(dt);
  } else if (game.mode === 'paused') {
    // freeze gameplay, keep the world alive a little
  }

  // animate collectible buses (LEDs, wheels, decor, fx) and world systems
  for (const s of game.slots) {
    if (s.bus && !(game.mode === 'riding' && game.activeSlot && game.activeSlot.index === s.index)) {
      updateMatatu(s.bus, dt, game.time);
    }
  }
  world.update(dt, game.time);

  game.saveTimer += dt;
  if (game.saveTimer > 15 && game.mode !== 'title') { game.saveTimer = 0; save(); }

  renderer.info.reset();
  composer.render();
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------
populateSlots(game.seedBase, state.clock);
game.lastPhase = phaseForHour(state.clock);
applyTimeOfDay(state.clock);
hud.setVisible(false);
screens.showTitle({ found: riddenCount(state), total: MATATUS.length });
requestAnimationFrame(frame);

// ---------------------------------------------------------------------------
// Debug / smoke-test API (also used by the browser checks in docs/QA.md)
// ---------------------------------------------------------------------------
window.__GMR = {
  get state() { return state; },
  get game() { return game; },
  world, renderer, scene, camera, composer, audio, hud, book, screens,
  get mode() { return game.mode; },
  get keys() { return [...keys]; },
  riderReport(look) { return riderReport(look || state.look); },
  wardrobeInfo() {
    return {
      open: wardrobe.isOpen(), mode: game.mode, returnTo: wardrobeReturn,
      tabs: [...document.querySelectorAll('.w-tab')].map((b) => b.textContent),
      activeTab: document.querySelector('.w-tab.active')?.dataset.tab || null,
      options: document.querySelectorAll('.w-body .w-opt').length,
      selected: [...document.querySelectorAll('.w-body .w-opt.selected')].map((b) => `${b.dataset.field}=${b.dataset.value}`),
      summary: document.querySelector('.w-summary')?.textContent || '',
      look: { ...state.look },
      camera: { ...wardrobeCam },
      camToRider: +Math.hypot(camera.position.x - game.player.x, camera.position.z - game.player.z).toFixed(2),
    };
  },
  lotsReport() {
    return computeLots('nairobi').map((l) => ({ id: l.id, kind: l.kind, cx: l.cx, cz: l.cz, w: l.w, d: l.d, floors: l.floors, h: l.h, rotY: +l.rotY.toFixed(2), frontDir: l.frontDir, shop: l.shop }));
  },
  forceSpawn(defId, slotIndex = 0) {
    const slot = game.slots[slotIndex];
    const def = MATATU_BY_ID[defId];
    if (!slot || !def || slot.riding) return false;
    clearSlot(slot);
    placeBus(slot, def);
    return true;
  },
  commerceReport() {
    const byType = {};
    for (const s of COMMERCE_SPOTS) byType[s.type] = (byType[s.type] || 0) + 1;
    return {
      total: COMMERCE_SPOTS.length,
      byType,
      newTypes: [...NEW_COMMERCE_TYPES],
      newSpots: COMMERCE_SPOTS.filter((s) => NEW_COMMERCE_TYPES.includes(s.type)).length,
      solidTypes: Object.keys(COMMERCE_SOLIDS),
      newTypesPresent: NEW_COMMERCE_TYPES.filter((t) => byType[t] > 0),
    };
  },
  buildingsReport() {
    const lots = computeLots('nairobi');
    const byKind = kindCounts(lots);
    const samples = {};
    for (const kind of BUILDING_KINDS) {
      const src = lots.find((l) => l.kind === kind);
      if (!src) continue;
      const g = buildLotBuilding(src);
      samples[kind] = buildingSummary(g);
      g.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
    }
    return { total: lots.length, byKind, samples, maxFloor: Math.max(...lots.map((l) => l.floors)), minFloor: Math.min(...lots.map((l) => l.floors)) };
  },
  dayReport() {
    const p = game.palette || world.palette || world.applyHour(state.clock);
    const nxt = nextPhaseChange(state.clock);
    return {
      hour: +state.clock.toFixed(3), clock: formatClock(state.clock), phase: p.phase, label: p.label,
      next: nxt.label, nextAt: nxt.at, hoursToNext: +nxt.hoursAway.toFixed(2),
      skyTop: p.skyTop, skyMid: p.skyMid, skyBottom: p.skyBottom, fog: p.fog, sun: p.sun,
      sunIntensity: +p.sunIntensity.toFixed(3), hemi: +p.hemi.toFixed(3), ambient: +p.ambient.toFixed(3),
      exposure: +p.exposure.toFixed(3), starOpacity: +p.starOpacity.toFixed(2), lightsOn: p.lightsOn,
      grade: { saturation: +p.grade.saturation.toFixed(3), contrast: +p.grade.contrast.toFixed(3), vignette: +p.grade.vignette.toFixed(3) },
      applied: {
        exposure: +renderer.toneMappingExposure.toFixed(3),
        saturation: +gradePass.uniforms.saturation.value.toFixed(3),
        contrast: +gradePass.uniforms.contrast.value.toFixed(3),
        vignette: +gradePass.uniforms.vignette.value.toFixed(3),
      },
      hoursPerSecond: HOURS_PER_SECOND, daySeconds: +(24 / HOURS_PER_SECOND).toFixed(1),
      streetLightsOn: !!world.lightsOn, mix: p.mix,
      nightKitsOn: game.slots.filter((s) => s.bus && s.bus.userData.nightLightsOn).length,
      nightKits: game.slots.filter((s) => s.bus && s.bus.userData.nightLights).length,
    };
  },
  extrasReport() {
    const e = world.extras;
    let meshes = 0, tris = 0;
    e.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      const g = o.geometry;
      tris += g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    });
    return {
      ...e.userData.counts,
      solids: e.userData.solids.length,
      smokes: e.userData.smokes.length,
      flags: e.userData.flags.length,
      clockFaces: e.userData.clockHands.length,
      meshes, triangles: Math.round(tris),
      bulbColor: '#' + e.userData.bulbsMat.color.getHexString(),
      courtLight: +e.userData.courtLight.intensity.toFixed(2),
    };
  },
  openWardrobeFromTitle() { return openWardrobe('title'); },
  wardrobeTab(tab) { wardrobe.setTab(tab); return true; },
  startGame, save, openBook, closeBook, togglePause, toggleMute,
  boardNearest() {
    if (!game.target) return false;
    return boardSlot(game.target.slot);
  },
  boardByDef(id) {
    const slot = game.slots.find((s) => s.def && s.def.id === id && !s.riding);
    if (!slot) return false;
    if (game.mode === 'title') startGame();
    return boardSlot(slot);
  },
  alight() { return tryAlight(true); },
  // advance the current ride to just past the minimum (for slow software-rendered smoke runs)
  skipRide(to = 10.6) {
    if (game.mode !== 'riding' || !game.rideView) return false;
    const el = Math.min(game.rideView.duration - 0.2, to);
    game.ride.elapsed = Math.max(game.ride.elapsed, el);
    game.rideView.state.elapsed = Math.max(game.rideView.state.elapsed, el);
    game.rideView.state.t = Math.max(game.rideView.state.t, el / game.rideView.duration);
    return el;
  },
  setTime(hour) { debugSetTime(hour); },
  advanceTime(hours) { debugSetTime(state.clock + hours); },
  teleport(x, z, yaw) {
    game.player.x = x; game.player.z = z;
    if (yaw !== undefined) { game.camYaw = yaw; game.facing = yaw; }
    applyThirdPersonCamera();
    save();
    return true;
  },
  goToStage(id) {
    const s = STAGE_BY_ID[id];
    const away = { x: s.pos.x - s.bay.x, z: s.pos.z - s.bay.z };
    const len = Math.hypot(away.x, away.z) || 1;
    const px = s.pos.x + (away.x / len) * 1.2, pz = s.pos.z + (away.z / len) * 1.2;
    return this.teleport(px, pz, Math.atan2(s.bay.x - px, s.bay.z - pz));
  },
  goToDoor(stageId, slotIndex = 0) {
    const slot = game.slots.find((s) => s.stageId === stageId && s.slot === slotIndex);
    if (!slot) return false;
    // stand 1.6 m outside the sliding door (door is +X local, z = +0.62)
    const cos = Math.cos(slot.rotY), sin = Math.sin(slot.rotY);
    const lx = 1.0 + 1.4, lz = 0.4;
    const px = slot.x + cos * lx + sin * lz;
    const pz = slot.z - sin * lx + cos * lz;
    return this.teleport(px, pz, Math.atan2(slot.x - px, slot.z - pz));
  },
  spawnReport() {
    return game.slots.map((s) => ({ stage: s.stageId, slot: s.slot, def: s.def ? s.def.id : null, rarity: s.def ? s.def.rarity : null, x: +s.x.toFixed(1), z: +s.z.toFixed(1), riding: s.riding }));
  },
  modelReport() {
    const out = [];
    for (const def of MATATUS) {
      const g = buildMatatu(def, { fx: false, shadows: false });
      const sum = matatuSummary(g);
      setDoorOpen(g, 1);
      const slide = +(g.userData.parts.doorClosedZ - g.userData.parts.sideDoor.position.z).toFixed(2);
      out.push({ ...sum, doorSlide: slide, def: def.id, rarity: def.rarity });
      disposeGroup(g);
    }
    return out;
  },
  interiorReport(id = 'neon-rhino') {
    const def = MATATU_BY_ID[id];
    const g = buildInterior(def, {});
    const sum = interiorSummary(g);
    disposeGroup(g);
    return sum;
  },
  stats() {
    const info = renderer.info;
    return {
      fps: game.fps, calls: info.render.calls, triangles: info.render.triangles,
      geometries: info.memory.geometries, textures: info.memory.textures,
      slots: game.slots.length, buses: game.slots.filter((s) => s.bus).length,
      mode: game.mode, time: formatClock(state.clock), phase: phaseForHour(state.clock),
      wallet: state.wallet, found: riddenCount(state),
    };
  },
  bookInfo() {
    const slots = [...document.querySelectorAll('.book-grid .slot')];
    return {
      open: book.isOpen(), slots: slots.length, unlocked: slots.filter((s) => s.classList.contains('unlocked')).length,
      stickers: document.querySelectorAll('.book-grid .sticker-svg').length,
      progress: document.querySelector('.progress-text')?.textContent || '',
      printing: document.querySelectorAll('.print-sheet .sticker-svg').length,
    };
  },
  screenInfo() {
    return { title: screens.isTitleOpen(), pause: screens.isPauseOpen(), help: screens.isHelpOpen(), book: book.isOpen(), hud: hud.el.classList.contains('visible') };
  },
  collectAll() {
    for (const m of MATATUS) recordRide(state, { matatuId: m.id, fare: m.fare, routeNo: m.routeNo });
    save();
    book.refresh();
    return riddenCount(state);
  },
  resetSave() { storage.clear(); state = createInitialState(); location.reload(); },
  get palette() { return PALETTE; },
  MATATUS,
};
