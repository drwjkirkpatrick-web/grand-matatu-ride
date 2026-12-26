#!/usr/bin/env node
// Browser smoke pass for Grand Matatu Ride.
// Launches headless Chromium (Playwright core, SwiftShader WebGL), drives the real game
// through its __GMR debug API, saves screenshots into docs/screenshots/ and writes a
// machine-readable report to docs/QA.json. Run with the dev or preview server up:
//
//   npm run dev            # terminal 1
//   node scripts/smoke.mjs # terminal 2   (URL=http://127.0.0.1:5173/ by default)

import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = join(ROOT, 'docs', 'screenshots');
const URL = process.env.URL || 'http://127.0.0.1:5173/';
mkdirSync(SHOTS, { recursive: true });

function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  const candidates = [];
  if (existsSync(cache)) {
    for (const d of readdirSync(cache).sort().reverse()) {
      if (d.startsWith('chromium-')) candidates.push(join(cache, d, 'chrome-linux', 'chrome'));
    }
  }
  candidates.push('/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium');
  for (const c of candidates) if (existsSync(c)) return c;
  throw new Error('No Chromium/Chrome executable found — set CHROME_PATH');
}

const report = { url: URL, startedAt: new Date().toISOString(), steps: {}, errors: [], consoleErrors: [], shots: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Headless Chromium on this Jetson cannot create a WebGL context; a headful Chromium
// under Xvfb can (ANGLE + SwiftShader). Run this script with:
//   xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs
const HEADLESS = process.env.SMOKE_HEADLESS === '1';
const browser = await chromium.launch({
  executablePath: findChrome(),
  headless: HEADLESS,
  args: [
    '--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-features=CalculateNativeWinOcclusion',
  ],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const page = await context.newPage();

page.on('console', (msg) => {
  if (msg.type() === 'error') report.consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => report.consoleErrors.push('pageerror: ' + (err && err.message ? err.message : String(err))));
page.on('requestfailed', (req) => { report.consoleErrors.push('requestfailed: ' + req.url()); });

async function shot(name, waitMs = 900) {
  await sleep(waitMs);
  const path = join(SHOTS, `${name}.png`);
  await page.screenshot({ path });
  report.shots.push(`docs/screenshots/${name}.png`);
  console.log('  shot →', name);
}
async function step(name, fn) {
  const t0 = Date.now();
  try {
    const value = await fn();
    report.steps[name] = { ok: true, ms: Date.now() - t0, value };
    console.log(`✓ ${name} (${Date.now() - t0} ms)`);
    return value;
  } catch (e) {
    report.steps[name] = { ok: false, ms: Date.now() - t0, error: String(e && e.message ? e.message : e) };
    report.errors.push(`${name}: ${e && e.message ? e.message : e}`);
    console.log(`✗ ${name}: ${e && e.message ? e.message : e}`);
    return null;
  }
}
const gmr = (expr) => page.evaluate(`(() => { const G = window.__GMR; return ${expr}; })()`);

// 1 ─ load + title
await step('load', async () => {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction('window.__GMR && window.__GMR.world && window.__GMR.game', null, { timeout: 150000 });
  await sleep(2500);
  return gmr('G.stats()');
});
await shot('01-title', 1200);

// 1b ─ rider look report (default + worst-case outfit)
await step('rider', async () => {
  const def = await gmr('G.riderReport()');
  const worst = await gmr("G.riderReport({ skin: '#6B4423', hairStyle: 'afro', hairColor: '#14092B', top: '#FF4FA0', topStyle: 'hoodie', pants: '#2A2144', hat: 'headwrap', hatColor: '#FFD36E', shoes: '#FFF1DC', bag: 'big', bagColor: '#19C3C0' })");
  if (def.meshes > 36 || def.triangles >= 1000) throw new Error('default rider too heavy: ' + JSON.stringify(def).slice(0, 120));
  if (worst.meshes > 36 || worst.triangles >= 1000) throw new Error('worst-case rider too heavy: ' + JSON.stringify({ meshes: worst.meshes, tris: worst.triangles }));
  for (const p of ['hat:cap-brim', 'hat:cap-crown', 'hair:fade', 'top:jacket-collar', 'top:jacket-zip', 'bag:small', 'shoe-0', 'ear-0', 'hand-1']) if (!def.parts.includes(p)) throw new Error('default rider missing part ' + p);
  for (const p of ['hair:afro', 'hat:headwrap', 'top:hoodie-hood', 'bag:big', 'bag:big-roll']) if (!worst.parts.includes(p)) throw new Error('worst rider missing part ' + p);
  return { default: { meshes: def.meshes, triangles: def.triangles, parts: def.parts.length }, worst: { meshes: worst.meshes, triangles: worst.triangles, parts: worst.parts.length } };
});

// 1c ─ Mtindo Wako from the title screen: open, change skin / top / hat, close with Done
await step('wardrobe-title', async () => {
  await page.click('#btn-customize-title');
  await sleep(1100);
  const open = await gmr('G.wardrobeInfo()');
  if (!open.open || open.mode !== 'wardrobe' || open.returnTo !== 'title') throw new Error('wardrobe did not open from the title: ' + JSON.stringify({ open: open.open, mode: open.mode, returnTo: open.returnTo }));
  if (open.tabs.length !== 7) throw new Error('expected 7 tabs, got ' + JSON.stringify(open.tabs));
  if (open.options !== 8) throw new Error('skin tab should show 8 swatches, got ' + open.options);
  if (!(open.camToRider >= 2.4 && open.camToRider <= 3.8)) throw new Error('dressing camera distance off: ' + open.camToRider);
  await page.click('.w-opt[data-field="skin"][data-value="#F6D5B8"]');
  await sleep(350);
  await page.click('.w-tab[data-tab="top"]');
  await sleep(250);
  const topCount = await gmr('document.querySelectorAll(".w-body .w-opt").length');
  if (topCount !== 15) throw new Error('top tab should show 3 styles + 12 colours, got ' + topCount);
  await page.click('.w-opt[data-field="top"][data-value="#19C3C0"]');
  await sleep(350);
  await page.click('.w-tab[data-tab="hat"]');
  await sleep(250);
  await page.click('.w-opt[data-field="hat"][data-value="beanie"]');
  await sleep(500);
  const changed = await gmr('({ ...G.wardrobeInfo() })');
  if (changed.look.skin !== '#F6D5B8' || changed.look.top !== '#19C3C0' || changed.look.hat !== 'beanie') throw new Error('swatch clicks did not change the look: ' + JSON.stringify(changed.look));
  if (changed.selected.length !== 2) throw new Error('selection rings: ' + JSON.stringify(changed.selected));
  if (!/Beanie/.test(changed.summary) || !/Coast teal/.test(changed.summary)) throw new Error('summary not updated: ' + changed.summary);
  report.wardrobe = { skin: changed.look.skin, top: changed.look.top, hat: changed.look.hat, camToRider: changed.camToRider };
  return { tabs: changed.tabs, topOptions: topCount, look: { skin: changed.look.skin, top: changed.look.top, hat: changed.look.hat }, camToRider: changed.camToRider };
});
await shot('15-wardrobe', 900);
await step('wardrobe-title-close', async () => {
  await page.click('.w-actions [data-act="done"]');
  await sleep(700);
  const info = await gmr('({ mode: G.mode, screens: G.screenInfo(), look: { ...G.state.look } })');
  if (info.mode !== 'title' || !info.screens.title) throw new Error('Done did not return to the title: ' + JSON.stringify(info).slice(0, 160));
  if (info.look.hat !== 'beanie') throw new Error('look lost after closing');
  return { mode: info.mode, title: info.screens.title, hat: info.look.hat, top: info.look.top };
});

// 2 ─ model reports (all 24 matatus + interior)
await step('models', async () => {
  const models = await gmr('G.modelReport()');
  const interior = await gmr("G.interiorReport('neon-rhino')");
  report.models = { count: models.length, sample: models[0], doorSlides: models.every((m) => m.doorSlide >= 0.8), interior, ids: models.map((m) => m.def) };
  const bad = models.filter((m) => !m.doors || m.wheels !== 4 || m.leds < 2 || m.doorSlide < 0.8);
  if (bad.length) throw new Error('bad matatu models: ' + JSON.stringify(bad.map((b) => b.def)));
  if (models.length !== 32) throw new Error('expected 32 matatus, got ' + models.length);
  const styles = models.reduce((a, m) => { a[m.bodyStyle] = (a[m.bodyStyle] || 0) + 1; return a; }, {});
  if (styles.coaster !== 4 || styles.longbus !== 4 || styles.van !== 24) throw new Error('body styles: ' + JSON.stringify(styles));
  for (const m of models) {
    const z = m.bbox.z;
    if (m.bodyStyle === 'coaster' && (z < 8.8 || z > 9.2)) throw new Error('coaster bbox ' + m.def + ' ' + z);
    if (m.bodyStyle === 'longbus' && (z < 11.2 || z > 11.7)) throw new Error('longbus bbox ' + m.def + ' ' + z);
    if (m.bodyStyle === 'van' && (z < 5.3 || z > 5.8)) throw new Error('van bbox ' + m.def + ' ' + z);
    const wantSeats = m.bodyStyle === 'coaster' ? 26 : m.bodyStyle === 'longbus' ? 32 : 14;
    if (m.seats !== wantSeats) throw new Error(`${m.def} seats ${m.seats}`);
    const nl = m.nightLights;
    if (!nl || !['underglow', 'ropes', 'rims', 'slogan'].every((k) => nl.kinds.includes(k))) throw new Error('night kit base missing: ' + m.def);
    if (nl.kinds.includes('party') !== ['epic', 'legendary', 'mythic'].includes(m.rarity)) throw new Error('party bulbs mismatch: ' + m.def);
    if (nl.kinds.includes('star') !== ['legendary', 'mythic'].includes(m.rarity)) throw new Error('star mismatch: ' + m.def);
  }
  const interiors = {};
  for (const [id, want] of [['neon-rhino', 14], ['maji-bora', 26], ['tao-giant', 32]]) {
    const ir = await gmr(`G.interiorReport('${id}')`);
    if (ir.seats !== want) throw new Error(`interior ${id} seats ${ir.seats}`);
    if (JSON.stringify(ir.cameraSeat) !== JSON.stringify([0, 1.62, 0.88])) throw new Error(`camera seat moved for ${id}: ${JSON.stringify(ir.cameraSeat)}`);
    interiors[id] = { seats: ir.seats, bodyStyle: ir.bodyStyle };
  }
  return { models: models.length, styles, doorSlide: models[0].doorSlide, bbox: models[0].bbox, seats: interior.seats, interiors };
});

// 3 ─ start the game
await step('start', async () => {
  await gmr('G.startGame()');
  await sleep(1200);
  return gmr('({ mode: G.mode, screens: G.screenInfo(), stats: G.stats() })');
});
await shot('02-city-golden', 1000);

// 3a ─ C opens the wardrobe over play; pick a big bag; Esc returns to the street
await step('wardrobe-play', async () => {
  await page.keyboard.press('KeyC');
  await sleep(900);
  const open = await gmr('G.wardrobeInfo()');
  if (!open.open || open.returnTo !== 'playing') throw new Error('C did not open the wardrobe from play: ' + JSON.stringify({ open: open.open, mode: open.mode, returnTo: open.returnTo }));
  await page.click('.w-tab[data-tab="bag"]');
  await sleep(250);
  await page.click('.w-opt[data-field="bag"][data-value="big"]');
  await sleep(600);
  return gmr('({ look: { bag: G.state.look.bag, bagColor: G.state.look.bagColor }, camToRider: G.wardrobeInfo().camToRider, summary: G.wardrobeInfo().summary })');
});
await shot('16-wardrobe-playing', 800);
await step('wardrobe-play-close', async () => {
  await page.keyboard.press('Escape');
  await sleep(700);
  const info = await gmr('({ mode: G.mode, open: G.wardrobeInfo().open, bag: G.state.look.bag, pause: G.screenInfo().pause })');
  if (info.mode !== 'playing' || info.open) throw new Error('Esc did not leave the wardrobe: ' + JSON.stringify(info));
  if (info.bag !== 'big') throw new Error('bag choice lost: ' + JSON.stringify(info));
  return info;
});

// 3b ─ pause / resume, mute toggle, audio context
await step('ui', async () => {
  await page.keyboard.press('Escape');
  await sleep(700);
  const paused = await gmr('G.screenInfo()');
  if (!paused.pause) throw new Error('Escape did not open the pause menu');
  await shot('02b-pause', 300);
  await page.keyboard.press('Escape');
  await sleep(500);
  const resumed = await gmr('G.screenInfo()');
  if (resumed.pause) throw new Error('Escape did not close the pause menu');
  const before = await gmr('G.audio.state.muted');
  await page.keyboard.press('KeyM');
  await sleep(350);
  const after = await gmr('G.audio.state.muted');
  if (before === after) throw new Error('M did not toggle mute');
  await page.keyboard.press('KeyM');
  await sleep(250);
  const audio = await gmr('G.audio._debug()');
  if (!audio.hasCtx) throw new Error('audio context was not created after starting the game');
  return { paused: paused.pause, resumed: !resumed.pause, mutedBefore: before, mutedAfter: after, audio };
});

// 3c ─ v0.2 extras: five new object clusters + screenshots
await step('extras', async () => {
  await gmr('G.setTime(15.5)');
  const rep = await gmr('G.extrasReport()');
  if (rep.stalls !== undefined) throw new Error('unexpected extras report shape');
  if (rep.market < 8 || rep.bay < 20 || rep.bridge < 30 || rep.civic < 12 || rep.court < 18) throw new Error('extras clusters look empty: ' + JSON.stringify(rep));
  if (rep.solids < 31) throw new Error('extras solids: ' + rep.solids);
  if (rep.flags !== 4 || rep.clockFaces !== 4) throw new Error('flags/clock faces wrong: ' + JSON.stringify({ flags: rep.flags, clockFaces: rep.clockFaces }));
  if (rep.bulbColor !== '#4b4070') throw new Error('bulbs should be dim by day, got ' + rep.bulbColor);
  report.extras = rep;
  const spots = [
    ['17-extras-market', 8.0, -25.5, Math.PI / 2],
    ['18-extras-service-bay', 21.4, 61.4, Math.atan2(-0.9, -10.8)],
    ['19-extras-footbridge', -4, -53, Math.PI],
    ['20-extras-clock-flags', -6.8, 15.5, Math.atan2(-4, -5.9)],
    ['21-extras-roundabout', 1.2, 10.0, Math.atan2(-1.2, -10)],
    ['22-extras-food-court', 58.8, 6.8, Math.atan2(0.8, 7.0)],
  ];
  for (const [name, x, z, yaw] of spots) {
    await gmr(`G.teleport(${x}, ${z}, ${yaw})`);
    await sleep(1100);
    await shot(name, 350);
  }
  await gmr('G.teleport(-45.5, 9.4, 1.32)');
  await sleep(600);
  return { ...rep, shots: spots.length };
});

// 3d ─ v0.3 day cycle: four palette screenshots + continuity + lights
await step('daycycle', async () => {
  await gmr('G.teleport(-3.5, 16.5, Math.atan2(3.5, -16.5))');
  const looks = {};
  for (const [name, hour, phase, label] of [
    ['24-cycle-dawn', 6.5, 'dawn', 'Dawn'], ['25-cycle-midday', 12.0, 'midday', 'Midday'],
    ['26-cycle-twilight', 18.0, 'twilight', 'Evening Twilight'], ['27-cycle-night', 23.0, 'night', 'Night'],
  ]) {
    await gmr(`G.setTime(${hour})`);
    await sleep(900);
    const d = await gmr('G.dayReport()');
    if (d.phase !== phase || d.label !== label) throw new Error(`palette at ${hour}: ${d.phase}/${d.label}`);
    if (d.applied.exposure !== d.exposure) throw new Error(`exposure not applied at ${hour}: ${JSON.stringify(d.applied)}`);
    if (Math.abs(d.applied.saturation - d.grade.saturation) > 0.002) throw new Error(`grade not applied at ${hour}`);
    if (d.lightsOn !== ['twilight', 'night'].includes(phase)) throw new Error(`lightsOn wrong at ${hour}: ${d.lightsOn}`);
    if (phase === 'night' && d.nightKitsOn !== d.nightKits) throw new Error(`night kits not all on: ${d.nightKitsOn}/${d.nightKits}`);
    if (phase === 'midday' && d.nightKitsOn !== 0) throw new Error(`night kits on at midday: ${d.nightKitsOn}`);
    looks[phase] = { label: d.label, skyTop: d.skyTop, skyBottom: d.skyBottom, fog: d.fog, sunIntensity: d.sunIntensity, exposure: d.exposure, saturation: d.grade.saturation, lightsOn: d.lightsOn };
    await shot(name, 1100);
  }
  // continuity across the twilight boundaries
  for (const h of [15.9, 16.0, 16.1, 19.9, 20.0, 20.1]) {
    await gmr(`G.setTime(${h})`);
    await sleep(120);
    const a = await gmr('G.dayReport()');
    looks[`h${h}`] = { sunIntensity: a.sunIntensity, phase: a.phase };
  }
  // 0.1 h apart: the twilight→night ramp dims the sun by 0.8 over an hour, so 6 minutes ≈ 0.12 is the expected smooth rate
  if (Math.abs(looks['h16'].sunIntensity - looks['h15.9'].sunIntensity) > 0.16) throw new Error('sun jumps at 16:00');
  if (Math.abs(looks['h20'].sunIntensity - looks['h19.9'].sunIntensity) > 0.16) throw new Error('sun jumps at 20:00');
  if (Math.abs(looks['h16.1'].sunIntensity - looks['h16'].sunIntensity) > 0.16) throw new Error('sun jumps after 16:00');
  if (looks['h16.1'].sunIntensity > looks['h16'].sunIntensity || looks['h20.1'].sunIntensity > looks['h20'].sunIntensity) throw new Error('sun should keep dimming through the boundary');
  if (new Set([looks.dawn.skyTop, looks.midday.skyTop, looks.twilight.skyTop, looks.night.skyTop]).size !== 4) throw new Error('sky tops not distinct');
  await gmr('G.setTime(15.5)');
  await sleep(600);
  return { palettes: Object.fromEntries(Object.entries(looks).filter(([k]) => ['dawn', 'midday', 'twilight', 'night'].includes(k))) };
});

// 3e ─ v0.3 building archetypes: report + six screenshots
await step('buildings', async () => {
  const rep = await gmr('G.buildingsReport()');
  report.buildings = rep;
  for (const [kind, min] of [['godown', 3], ['arcade', 3], ['silo', 2], ['tower', 2], ['clinic', 2], ['school', 1]]) {
    if (rep.byKind[kind] < min) throw new Error(`only ${rep.byKind[kind]} ${kind} lots`);
  }
  const wantParts = {
    godown: ['shutter', 'crate', 'sign', 'roof'], arcade: ['colonnade', 'arch', 'sign'], silo: ['deck', 'ramp', 'car', 'sign'],
    tower: ['curtain', 'mast', 'lobby'], clinic: ['band', 'cross', 'sign', 'bench'], school: ['porch', 'bell', 'sign', 'flag', 'window'],
  };
  for (const [kind, parts] of Object.entries(wantParts)) {
    const s = rep.samples[kind];
    if (!s) throw new Error('no ' + kind + ' sample');
    for (const p of parts) if (!s.parts[p]) throw new Error(`${kind} missing part ${p}: ${JSON.stringify(s.parts)}`);
  }
  if (rep.samples.arcade.parts.arch < 4) throw new Error('arcade arches: ' + rep.samples.arcade.parts.arch);
  if (rep.samples.silo.parts.deck < 3) throw new Error('silo decks: ' + rep.samples.silo.parts.deck);
  if (rep.samples.silo.parts.car < 3) throw new Error('silo cars: ' + rep.samples.silo.parts.car);
  const lots = await gmr('G.lotsReport()');
  const views = { godown: 9.5, arcade: 10.5, silo: 14.5, tower: 15.5, clinic: 11.5, school: 11.5 };
  const names = { godown: '28-building-godown', arcade: '29-building-arcade', silo: '30-building-silo', tower: '31-building-tower', clinic: '32-building-clinic', school: '33-building-school' };
  const pickLot = (kind) => lots.find((l) => l.kind === kind && l.frontDir.x === -1) || lots.find((l) => l.kind === kind);
  for (const kind of ['godown', 'arcade', 'silo', 'tower', 'clinic', 'school']) {
    const lot = pickLot(kind);
    let px, pz;
    if (kind === 'tower') { px = lot.cx - lot.d / 2 - 26; pz = lot.cz; } // across Tom Mboya St so the whole glass face fits
    else { const off = lot.d / 2 + views[kind]; px = lot.cx + lot.frontDir.x * off; pz = lot.cz + lot.frontDir.z * off; }
    // keep the viewpoint on the pavement / road inside the ring
    px = Math.max(-82, Math.min(82, px)); pz = Math.max(-82, Math.min(82, pz));
    await gmr(`G.setTime(12.0)`);
    await gmr(`G.teleport(${px}, ${pz}, ${Math.atan2(lot.cx - px, lot.cz - pz)})`);
    await sleep(900);
    await shot(names[kind], 700);
  }
  // tower windows glow at night (same across-the-street view)
  const tw = pickLot('tower');
  const px = tw.cx - tw.d / 2 - 26, pz = tw.cz;
  await gmr('G.setTime(22.0)');
  await sleep(500);
  await gmr(`G.teleport(${Math.max(-82, Math.min(82, px))}, ${Math.max(-82, Math.min(82, pz))}, ${Math.atan2(tw.cx - px, tw.cz - pz)})`);
  await sleep(1100);
  await shot('43-tower-night', 500);
  await gmr('G.setTime(15.5)');
  await gmr('G.teleport(-45.5, 9.4, 1.32)');
  await sleep(600);
  return { byKind: rep.byKind, maxFloor: rep.maxFloor, minFloor: rep.minFloor, samples: Object.fromEntries(Object.entries(rep.samples).map(([k, v]) => [k, { meshes: v.meshes, triangles: v.triangles }])) };
});

// 3f ─ v0.3 body styles: coaster & long bus at the door, then a ride INSIDE the long bus
await step('bodies', async () => {
  if (!(await gmr("G.forceSpawn('coast-royale', 0)"))) throw new Error('forceSpawn coaster failed');
  if (!(await gmr("G.forceSpawn('tao-giant', 1)"))) throw new Error('forceSpawn longbus failed');
  const view = async (stage, slot, name) => {
    await gmr(`G.goToDoor('${stage}', ${slot})`);
    await sleep(900);
    await shot(name, 900);
  };
  await view('kencom', 0, '34-body-coaster');
  await view('kencom', 1, '35-body-longbus');
  // board the long bus with a real E press
  const before = await gmr('Object.keys(G.state.ridden).length');
  await page.keyboard.press('KeyE');
  await sleep(1500);
  const info = await gmr('({ mode: G.mode, def: G.game.activeSlot?.def?.id, style: G.game.activeSlot?.def?.bodyStyle, seats: G.game.interior?.userData?.seatCount, wallet: G.state.wallet })');
  if (info.mode !== 'riding' || info.style !== 'longbus') throw new Error('did not board the long bus: ' + JSON.stringify(info));
  if (info.seats !== 32) throw new Error('long bus interior seats: ' + info.seats);
  await gmr('G.skipRide(8)');
  await sleep(1400);
  await shot('36-longbus-interior', 1200);
  await gmr('(() => { G.game.lookYaw = 2.75; G.game.lookPitch = -0.12; return true; })()');
  await sleep(1100);
  await shot('37-longbus-cabin', 400);
  await gmr('(() => { G.game.lookYaw = 0; G.game.lookPitch = -0.04; return true; })()');
  await sleep(400);
  await gmr('G.skipRide(12)'); // past the 10 s minimum so the E press can shuka
  await sleep(600);
  await page.keyboard.press('KeyE'); // shuka — this counts as sticker #1
  await sleep(1500);
  const after = await gmr('({ mode: G.mode, ridden: Object.keys(G.state.ridden).length })');
  if (after.mode !== 'playing' || after.ridden !== before + 1) throw new Error('long-bus alight failed: ' + JSON.stringify(after));
  return { ...info, before, after };
});

// 3g ─ v0.3 night lights: same bus by day (off) and at night (on)
await step('nightlights', async () => {
  const viewPt = async () => {
    const p = await gmr("(() => { const s = G.game.slots[2]; const cos = Math.cos(s.rotY), sin = Math.sin(s.rotY); const lx = 5.4, lz = 3.6; const px = s.x + cos * lx + sin * lz, pz = s.z - sin * lx + cos * lz; G.teleport(px, pz, Math.atan2(s.x - px, s.z - pz)); return { def: s.def.id, style: s.def.bodyStyle, rarity: s.def.rarity }; })()");
    await sleep(1100);
    return p;
  };
  await gmr('G.setTime(12.0)');
  await sleep(400);
  if (!(await gmr("G.forceSpawn('genge-ambassador', 2)"))) throw new Error('forceSpawn epic failed');
  const day = await viewPt();
  const dReport = await gmr('G.dayReport()');
  if (dReport.lightsOn || dReport.nightKitsOn !== 0) throw new Error('night kit on by day: ' + JSON.stringify({ l: dReport.lightsOn, on: dReport.nightKitsOn }));
  await shot('38-night-lights-day', 500);
  await gmr('G.setTime(22.0)');
  await sleep(500);
  if (!(await gmr("G.forceSpawn('genge-ambassador', 2)"))) throw new Error('forceSpawn epic at night failed');
  await viewPt();
  const nReport = await gmr('G.dayReport()');
  if (!nReport.lightsOn || nReport.nightKitsOn !== nReport.nightKits) throw new Error(`night kits off at night: ${nReport.nightKitsOn}/${nReport.nightKits}`);
  const kit = await gmr("(() => { const b = G.game.slots[2].bus; return { on: b.userData.nightLightsOn, kinds: b.userData.nightLights.kinds, count: b.userData.nightLights.count, visible: b.userData.nightLights.group.visible }; })()");
  if (!kit.on || !kit.visible || !kit.kinds.includes('party')) throw new Error('epic kit state: ' + JSON.stringify(kit));
  await shot('39-night-lights-on', 500);
  await gmr('G.setTime(15.5)');
  await gmr('G.teleport(-45.5, 9.4, 1.32)');
  await sleep(500);
  return { bus: day, kit, kitsOn: nReport.nightKitsOn, kits: nReport.nightKits };
});

// 3h ─ v0.3 businesses: report + three pavement screenshots
await step('businesses', async () => {
  const rep = await gmr('G.commerceReport()');
  report.commerce = rep;
  if (rep.total < 31) throw new Error('commerce pitches: ' + rep.total);
  if (rep.newTypesPresent.length !== 10) throw new Error('missing new business types: ' + JSON.stringify(rep.newTypesPresent));
  if (rep.newSpots < 12) throw new Error('new pitches: ' + rep.newSpots);
  for (const t of ['kiosk', 'teaHouse', 'juiceBar', 'phoneRepair']) if (!rep.solidTypes.includes(t)) throw new Error('solid type missing: ' + t);
  const spots = [
    ['40-business-butchery', -33, 8.2, 0],
    ['41-business-cyber', 12.9, 15.6, Math.atan2(5.1, -2.0)],
    ['42-business-tea-house', 7.6, 52.0, Math.PI / 2],
  ];
  for (const [name, x, z, yaw] of spots) {
    await gmr(`G.teleport(${x}, ${z}, ${yaw})`);
    await sleep(1100);
    await shot(name, 500);
  }
  await gmr('G.teleport(-45.5, 9.4, 1.32)');
  await sleep(500);
  return rep;
});

// 4 ─ walk a step with real keyboard input
await step('walk', async () => {
  const before = await gmr('({ x: G.game.player.x, z: G.game.player.z })');
  await page.keyboard.down('KeyW');
  await sleep(500);
  const keysDown = await gmr('G.keys');
  await sleep(2600); // software WebGL runs at ~2 fps; hold long enough for a few 0.1 s frames
  await page.keyboard.up('KeyW');
  await sleep(600);
  const after = await gmr('({ x: G.game.player.x, z: G.game.player.z })');
  const moved = Math.hypot(after.x - before.x, after.z - before.z);
  if (!keysDown.includes('KeyW')) throw new Error('keydown not registered: ' + JSON.stringify(keysDown));
  if (moved < 0.4) throw new Error('player did not move: ' + moved);
  return { before, after, moved: +moved.toFixed(2), keysDown };
});

// 5 ─ go to Kencom stage, stand by a matatu door
await step('goto-door', async () => {
  await gmr("G.goToStage('kencom')");
  await sleep(500);
  await shot('03-kencom-stage', 700);
  await gmr("G.goToDoor('kencom', 0)");
  await sleep(700);
  return gmr('({ target: G.game.target ? { def: G.game.target.slot.def.id, dist: G.game.target.dist } : null, prompt: document.querySelector("#hud-prompt-text").textContent, promptShown: document.querySelector("#hud-prompt").classList.contains("show") })');
});
await shot('04-matatu-door', 400);

// 6 ─ board via real E key
await step('board', async () => {
  const target = await gmr('G.game.target ? G.game.target.slot.def.id : null');
  if (!target) throw new Error('no matatu in range at the door');
  const walletBefore = await gmr('G.state.wallet');
  await page.keyboard.press('KeyE');
  await sleep(1500);
  const info = await gmr('({ mode: G.mode, ride: { ...G.game.ride }, wallet: G.state.wallet, def: G.game.activeSlot?.def?.id })');
  if (info.mode !== 'riding') throw new Error('did not enter riding mode: ' + JSON.stringify(info));
  report.boarding = { def: info.def, fare: info.ride.fare, walletBefore, walletAfter: info.wallet };
  await gmr('G.skipRide(7)'); // pull away from the stage so the windscreen view opens onto the road
  await sleep(500);
  return { def: info.def, fare: info.ride.fare, walletBefore, walletAfter: info.wallet, duration: +info.ride.duration.toFixed(1) };
});
await shot('05-ride-interior', 2600);

// 7 ─ look around inside (arrow key), then fast-forward the ride past MIN_RIDE_SECONDS
// (SwiftShader renders at ~2 fps, so the 40–60 s loop would take many real minutes; the
// 10-second minimum itself is covered by tests/ride.test.js and by the elapsed check below)
await step('ride', async () => {
  const yawBefore = await gmr('G.game.lookYaw');
  await page.keyboard.down('ArrowLeft');
  await sleep(700);
  await page.keyboard.up('ArrowLeft');
  await sleep(500);
  const yawAfter = await gmr('G.game.lookYaw');
  if (!(yawAfter > yawBefore + 0.02)) throw new Error(`arrow-key look did not change yaw (${yawBefore} → ${yawAfter})`);
  // look back into the cabin: seats, rails, tassels, LED strips
  await gmr('(() => { G.game.lookYaw = 2.72; G.game.lookPitch = -0.14; return true; })()');
  await sleep(1100);
  await shot('06-ride-cabin', 400);
  // back to the driver / windscreen view
  await gmr('(() => { G.game.lookYaw = 0; G.game.lookPitch = -0.04; return true; })()');
  await sleep(600);
  const promptBefore = await gmr('({ canAlight: G.game.ride.elapsed >= 10, label: document.querySelector("#hud-prompt-text").textContent })');
  await gmr('G.skipRide(10.6)');
  await sleep(900);
  const info = await gmr('({ elapsed: +G.game.ride.elapsed.toFixed(1), progress: +G.game.rideView.progress.toFixed(2), status: G.game.ride.status, prompt: document.querySelector("#hud-prompt-text").textContent, promptShown: document.querySelector("#hud-prompt").classList.contains("show") })');
  if (!info.promptShown) throw new Error('shuka prompt not shown after min ride: ' + JSON.stringify(info));
  return { ...info, promptBefore, yawBefore: +yawBefore.toFixed(2), yawAfter: +yawAfter.toFixed(2) };
});
await shot('07-ride-window-view', 500);

// 8 ─ shuka (alight) → sticker
await step('alight', async () => {
  const before = await gmr('Object.keys(G.state.ridden).length');
  await page.keyboard.press('KeyE');
  await sleep(1600);
  const info = await gmr('({ mode: G.mode, ridden: Object.keys(G.state.ridden).length, last: Object.values(G.state.ridden)[0], toast: document.querySelector("#hud-sticker-toast").classList.contains("show"), wallet: G.state.wallet })');
  if (info.mode !== 'playing') throw new Error('not back in playing mode: ' + JSON.stringify(info));
  if (info.ridden !== before + 1) throw new Error('sticker not awarded: ' + JSON.stringify(info));
  report.afterRide = info;
  return info;
});
await shot('08-sticker-toast', 500);

// 9 ─ Collector's Book via B key
await step('book', async () => {
  await page.keyboard.press('KeyB');
  await sleep(900);
  const info = await gmr('G.bookInfo()');
  if (!info.open) throw new Error('book did not open');
  if (info.slots !== 32) throw new Error('book slots=' + info.slots);
  if (info.unlocked !== 2) throw new Error('book unlocked=' + info.unlocked);
  if (info.printing < 2) throw new Error('print sheet missing stickers');
  const allChip = await gmr('document.querySelector(".book-filters .chip-btn[data-status=all]")?.textContent || ""');
  if (!/32/.test(allChip)) throw new Error('All chip should say 32: ' + allChip);
  return { ...info, allChip };
});
await shot('09-collectors-book', 900);

// 10 ─ click the unlocked sticker to open its detail panel
await step('book-detail', async () => {
  await page.click('.book-grid .slot.unlocked');
  await sleep(500);
  return page.evaluate(() => ({
    detailName: document.querySelector('.detail-name')?.textContent || '',
    detailSlogan: document.querySelector('.detail-slogan')?.textContent || '',
    detailRows: document.querySelectorAll('.detail-meta > div').length,
  }));
});
await shot('10-book-detail', 500);

await step('book-close', async () => {
  await page.keyboard.press('Escape');
  await sleep(500);
  return gmr('G.screenInfo()');
});

// 11 ─ night: set clock to 22:00, screenshot, inspect spawns
await step('night', async () => {
  await gmr('G.setTime(22)');
  await gmr('G.teleport(58.8, 6.8, Math.atan2(0.8, 7.0))');
  await sleep(1300);
  await shot('23-extras-food-court-night', 500);
  const nightRep = await gmr('G.extrasReport()');
  if (nightRep.bulbColor !== '#ffe27a') throw new Error('string-light bulbs should glow at night, got ' + nightRep.bulbColor);
  if (!(nightRep.courtLight > 0.5)) throw new Error('court lamp not on at night: ' + nightRep.courtLight);
  await gmr("G.goToStage('kencom')");
  await sleep(1400);
  await shot('11-city-night', 900);
  const spawns = await gmr('G.spawnReport()');
  report.nightSpawns = spawns;
  return { stats: await gmr('G.stats()'), nightOnly: spawns.filter((s) => ['ghost-of-ngong-road', 'golden-makanga', 'malaika-wa-usiku', 'nairobi-star'].includes(s.def)).map((s) => `${s.stage}:${s.def}`), spawns: spawns.map((s) => `${s.stage}/${s.slot}=${s.def}`) };
});

// 12 ─ full book (fill state for a pretty screenshot of the complete album)
await step('book-full', async () => {
  await gmr('G.collectAll()');
  await gmr('G.openBook()');
  await sleep(700);
  const info = await gmr('G.bookInfo()');
  return info;
});
await shot('12-book-full', 1000);
await step('book-full-detail', async () => {
  await page.click('.book-grid .slot[data-id="nairobi-star"]');
  await sleep(400);
  return page.evaluate(() => ({ name: document.querySelector('.detail-name')?.textContent, rows: document.querySelectorAll('.detail-meta > div').length }));
});
await shot('13-book-mythic', 500);

// 13 ─ print media check
await step('print', async () => {
  await page.emulateMedia({ media: 'print' });
  await sleep(300);
  const info = await page.evaluate(() => ({
    printSheetDisplay: getComputedStyle(document.querySelector('.print-sheet')).display,
    stickers: document.querySelectorAll('.print-sheet .sticker-svg').length,
  }));
  if (info.stickers !== 32) throw new Error('print sheet should hold 32 stickers, got ' + info.stickers);
  await page.screenshot({ path: join(SHOTS, '14-print-sheet.png'), fullPage: false });
  report.shots.push('docs/screenshots/14-print-sheet.png');
  await page.emulateMedia({ media: 'screen' });
  return info;
});

// 14 ─ persistence across reload
await step('persist', async () => {
  await gmr('G.save()');
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction('window.__GMR && window.__GMR.state', null, { timeout: 150000 });
  await sleep(1500);
  const info = await gmr('({ found: Object.keys(G.state.ridden).length, muted: G.state.settings.muted, titleOpen: G.screenInfo().title, titleMeta: document.querySelector("#title-meta").textContent, look: { ...G.state.look }, version: G.state.version })');
  if (info.found !== 32) throw new Error('save did not persist: ' + JSON.stringify(info));
  if (!/32 of 32/.test(info.titleMeta)) throw new Error('title meta should say 32 of 32: ' + info.titleMeta);
  if (info.look.skin !== '#F6D5B8' || info.look.top !== '#19C3C0' || info.look.hat !== 'beanie' || info.look.bag !== 'big') throw new Error('rider look did not persist: ' + JSON.stringify(info.look));
  if (info.version !== 2) throw new Error('save version should be 2, got ' + info.version);
  return info;
});

// 15 ─ stats + renderer load
await step('perf', async () => {
  await gmr('G.startGame()');
  await sleep(1500);
  return gmr('G.stats()');
});

report.renderStats = report.steps.perf?.value || null;
report.finishedAt = new Date().toISOString();
report.consoleErrors = [...new Set(report.consoleErrors)];
report.ok = report.errors.length === 0 && report.consoleErrors.length === 0;
writeFileSync(join(ROOT, 'docs', 'QA.json'), JSON.stringify(report, null, 2));
console.log('\n=== SUMMARY ===');
console.log(JSON.stringify({ ok: report.ok, errors: report.errors, consoleErrors: report.consoleErrors, steps: Object.fromEntries(Object.entries(report.steps).map(([k, v]) => [k, v.ok ? 'ok' : 'FAIL'])) }, null, 2));

await browser.close();
process.exit(report.ok ? 0 : 1);
