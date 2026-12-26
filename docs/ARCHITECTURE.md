# Architecture

Grand Matatu Ride is a static, client-side Vite + Three.js game. There is no server, no database and no build-time asset pipeline: every model, texture and sound is made at runtime.

```
index.html ─ src/main.js ─┬─ render/            (Three.js: world, models, postfx)
                          ├─ game/              (pure rules: spawn, fares, ride, collection, layout, player)
                          ├─ core/              (palette, rng, clock, save state)
                          ├─ data/              (24 matatus, 8 stages, 8 loops, city metrics, prompts.json)
                          ├─ ui/                (HUD, Collector's Book, sticker SVG, screens)
                          └─ audio/             (WebAudio synthesis)
```

`data/prompts.json` is the source of truth for the 50-prompt build plan; `scripts/render-prompts.mjs` renders `PROMPTS.md` and `scripts/verify-prompts.mjs` enforces the contract (50 prompts, ≥25 model prompts — 27 currently).

## Module map

| Area | Files | Notes |
|---|---|---|
| Core | `src/core/palette.js`, `rng.js`, `clock.js`, `state.js` | pure; imported by tests |
| Data | `src/data/matatus.js`, `stages.js`, `routes.js`, `city.js` | 24 matatus, 8 stages, 8 left-lane loops, shared metrics |
| Rules | `src/game/player.js`, `spawn.js`, `economy.js`, `ride.js`, `collection.js`, `layout.js`, `muralPlan.js` | pure, browser-free, unit-tested |
| Rendering | `src/render/renderer.js`, `postfx.js`, `materials.js`, `textures.js`, `patterns.js`, `matatu.js`, `matatuDecor.js`, `matatuFx.js`, `matatuInterior.js`, `rideView.js`, `player.js`, `minimap.js`, `utils.js` | Three.js |
| World | `src/render/world/world.js` + `ground.js`, `buildings.js`, `landmarks.js`, `streetKit.js`, `stages3d.js`, `commerce.js`, `murals.js`, `signage.js`, `greenery.js`, `sky.js`, `traffic.js`, `people.js`, `skyline.js` | assembled by `world.js` |
| UI | `src/ui/hud.js`, `book.js`, `sticker.js`, `screens.js`, `src/styles.css` | DOM overlays; `sticker.js` is a pure string function |
| Audio | `src/audio/audio.js` | WebAudio only, starts on the first gesture |
| Tooling | `scripts/render-prompts.mjs`, `verify-prompts.mjs`, `smoke.mjs` | prompt contract + browser smoke |

## Runtime flow

```
boot → load save (localStorage) → buildWorld → spawn 16 collectible matatus (2 per stage)
     → title screen (camera orbits Kencom) → Start → playing
playing: WASD moves the rider (stepPlayer vs world.solids + bus AABBs, |x|,|z| ≤ 84)
         clock creeps 0.04 h per real second; phase changes re-roll every stage
         nearest parked matatu within 3.5 m → prompt "E — Board … · KES fare"
board:   fare (×1.2 at night, rounded to 10) → wallet → buildInterior(def) attached to the bus
         → createRideView (CatmullRom loop, camera in the front passenger seat)
riding:  advanceRide + rideView.update; door closed; engine + beat; arrow keys/drag look around
         after 10 s (or when the loop finishes) E = shuka → finishRide
alight:  sticker recorded (if elapsed ≥ 10 s) → reroll that slot → player steps out at the stage
```

### Mode machine (`src/main.js`)

`title → playing ⇄ paused → playing`, and `playing → riding → playing`. The Collector's Book is an overlay orthogonal to the mode (`book.isOpen()`), and input is ignored while any overlay is open.

### Data contracts

- **MatatuDef** (`src/data/matatus.js`): `{ id, name, rarity, routeNo, destination, stageId, fare, slogan, motif, blurb, colors:{body,accent,trim,glow,glow2}, seat:{pattern,a,b,c}, decor[], fx[], spawnWindow:'any'|'night', doorStyle }`.
- **Stage** (`src/data/stages.js`): `{ id, name, area, pos:{x,z}, bay:{x,z}, rotY, routes[], color, blurb }`. `rotY` is derived so the bus's +X door faces `pos`.
- **Spawn slot** (`world.spawnSlots`): `{ index, stageId, slot, x, z, rotY, bus, def }`; `baySlot(stage, 1)` sits 6.4 m further along the kerb lane.
- **Save** (`src/core/state.js`, version 1): `{ version, wallet, clock, position:{x,z,yaw}, ridden:{id:{count,firstRideAt,lastRideAt,totalFare,routes,bestDuration}}, stats, settings:{muted,quality}, flags }`. Storage is injected (`createStorage(backend)`), so tests use a fake.

### Pure vs render split

Everything that can be decided without a canvas is in `src/core`, `src/data` or `src/game` and covered by Vitest. Geometry, canvas textures and WebAudio live in `src/render`, `src/ui` and `src/audio` and are exercised by the browser smoke pass.

## Rendering & post-processing

- `createRenderer()` sets WebGL2, ACES tone mapping, sRGB output, PCF shadows (2048 map, ±110 m), `info.autoReset = false` so `__GMR.stats()` sees whole-frame draw calls.
- `createComposer()` builds `RenderPass → OutputPass → GradeShader` (see `docs/STYLE-GUIDE.md` for why the grade runs after OutputPass).
- Sky: shader dome + sun/moon + stars + clouds + Ngong Hills; fog and lights switch per clock phase in `world.applyHour(hour)`.

## Draw-call strategy

Software WebGL is slow, so the build is measured (`__GMR.stats()` reports calls/triangles/geometries/textures):

1. **Canvas textures instead of geometry** for facades, shopfronts, signs, murals, liveries, seat fabrics and destination boards.
2. **`bakeStatic(root, {skip})`** (`src/render/utils.js`) merges all static single-material meshes under a group into one mesh per material. Applied to ground, buildings, landmarks, trees, street furniture, stages, commerce, murals, signage, skyline, garden and each traffic vehicle. Buildings' body boxes keep their 6-material arrays and are left alone.
3. **`compactStaticMeshes(group, parts)`** in `matatu.js` does the same inside each bus, skipping wheels, the sliding door, exterior glass/liveries, LED tubes (animated materials), the disco ball and fx. Typical bus: 90–150 meshes → ~32; decor-heavy buses ~65.
4. **InstancedMesh** for lane dashes, zebra bars and (in `instanced()`) any repeated prop list.
5. Shared material cache; textures capped at 1024 px wide; shadow casting disabled on transparent/fx meshes.

Current numbers (SwiftShader, 1280×720): **1,077 draw calls / 137k triangles / 750 geometries / 39 textures** at the golden-hour title screen; **1,341–1,531 calls / 156–160k triangles / 895–1,259 geometries / 72–173 textures** at night while riding (it varies with which Legendary/Mythic buses are out and how many fx they carry). On real GPU hardware that is a light load; the software renderer in CI runs at ~2–4 fps, which is why the smoke test fast-forwards the ride via `__GMR.skipRide()`.

## Debug API (`window.__GMR`)

Used by `scripts/smoke.mjs` and handy in the console:

`state`, `game`, `world`, `renderer`, `scene`, `camera`, `composer`, `mode`, `startGame()`, `openBook()`, `closeBook()`, `togglePause()`, `toggleMute()`, `boardNearest()`, `boardByDef(id)`, `alight()`, `skipRide(to)`, `setTime(h)`, `advanceTime(h)`, `teleport(x,z,yaw)`, `goToStage(id)`, `goToDoor(stageId, slot)`, `spawnReport()`, `modelReport()`, `interiorReport(id)`, `stats()`, `bookInfo()`, `screenInfo()`, `collectAll()`, `resetSave()`.

`modelReport()` builds all 24 catalog matatus off-screen and returns `{ doors, wheels, leds, bbox, doorSlide }`; `interiorReport()` returns `{ seats, cameraSeat, leds }`.

## Tests

- **Vitest** (node environment): `tests/prompts.test.js`, `palette`, `rng`, `state`, `player`, `catalog`, `stages`, `spawn`, `economy`, `ride`, `collection`, `sticker`, `world`.
- **Prompt contract**: `tests/prompts.test.js` + `npm run verify:prompts`.
- **Browser smoke**: `xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs` (dev or preview server on :5173). Headless Chromium on this Jetson cannot create a WebGL context, but headful Chromium under Xvfb can (ANGLE + SwiftShader). The script drives the real UI (keyboard E/B/Escape, clicks), saves 15 screenshots to `docs/screenshots/` and writes `docs/QA.json`.

## Performance notes for ARM / Jetson

- `PLAYWRIGHT_BROWSERS_PATH`-style caches exist under `~/.cache/ms-playwright`; `scripts/smoke.mjs` auto-detects the newest `chromium-*/chrome-linux/chrome`, or set `CHROME_PATH`.
- Build uses `base: './'` so `dist/` can be served from any sub-path.
- No network requests at runtime: fonts are system stacks, all art is canvas/SVG, audio is synthesized.
