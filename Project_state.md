# Project State: Grand Matatu Ride

> **Last updated:** 2026-12-25 (v0.3)
> **Current phase:** v0.3.0 published — the slow four-palette day, new building types, coaster & long-bus bodies, 32 matatus, night lights, expanded businesses, 69 prompts
> **Overall health:** green

---

## 1. Goal

A browser 3D collector game about riding every custom matatu in Nairobi (32 of them, six rarity tiers, three body styles) — walking the CBD, boarding at real stages, riding **inside** each bus while it works its route, and collecting a die-cut sticker as proof of every ride in a Collector's Book. GTA VI sunset palette with a slight posterisation grade; everything modelled in code. v0.3 adds a slow Dawn → Midday → Evening Twilight → Night day cycle, six new building archetypes, two new matatu bodies with eight new buses, night light kits for every bus, ten new street businesses and a 32-slot book.

## 2. Current Status

### Done

- [x] **69 testable prompts** in `data/prompts.json` → `PROMPTS.md`; **39 model prompts**; **69/69 done**; contract verified.
- [x] **v0.1 (1–50) and v0.2 (51–59):** full game, 24 matatus, Collector's Book, Mtindo Wako wardrobe, five object clusters.
- [x] **v0.3 day cycle (60–61):**
  - `src/data/daycycle.js`: four palettes (dawn / midday / twilight / night) with sky, fog, sun + sunPos, intensities, hemi, ambient, stars, lightsOn, exposure, grade; 8 keyframes; `dayPaletteAt(hour)` smoothstep blend; `DAY_CYCLE_SECONDS = 1920` (32-min day, 0.0125 h/s, 8 min per palette).
  - `clock.js` delegates; `world.applyHour(hour)` returns the blended palette and drives sky dome, sun/moon, fill, fog, lamps, extras bulbs, tower `nightMats`; `main.applyTimeOfDay()` also sets tone-mapping exposure + grade saturation/contrast/vignette and syncs every bus's night kit; HUD shows `HH:MM · Phase`; `T` jumps 2 h; night-only spawns 20:00–05:00; `__GMR.dayReport()`.
- [x] **v0.3 buildings (62–63):** `layout.js` assigns kinds (shophouse 10, godown 3, arcade 4, silo 2, tower 2, clinic 2, school 2) with per-kind floors and `h = floors×4`; `buildings.js` gains `buildGodown`, `buildArcade`, `buildParkingSilo`, `buildTower` (lit windows at night), `buildClinic`, `buildSchool`, `buildLotBuilding`, `buildingSummary`; world uses the dispatcher; `buildingsReport()` / `lotsReport()`.
- [x] **v0.3 bodies (64):** `src/data/bodies.js` — van (2.5 halfL, 14 seats), coaster (4.2, 26 seats, 8.4 m), longbus (5.4, 32 seats, 10.8 m); `matatu.js` and `matatuInterior.js` derive every dimension from the body; rider seat pinned at (0, 1.62, 0.88); `busSolids` uses the body half length; `pickClearDirection`/camera unchanged.
- [x] **v0.3 catalog (65):** eight new matatus — maji-bora, tao-giant, tusker-trail, eastleigh-giant, chui-ya-usiku, kibera-giant, coast-royale, mfalme-wa-mitaa (legendary, night, Ambassadeur) → 32 total (8/7/7/5/4/1), 5 night-only; book/stats/print/spawn all read 32.
- [x] **v0.3 night lights (66):** `src/render/matatuLights.js` — underglow, merged ropes (skirts, roof edges, nose bar), rim rings, lit slogan plate for all; 8 party bulbs for Epic+; spinning star + mast for Legendary/Mythic; `setNightLights`/`updateNightLights`/`nightLightsSummary`; `placeBus` + `handlePhaseChange` + `applyTimeOfDay` keep them in sync; hidden by day.
- [x] **v0.3 businesses (67):** ten new builders (butchery, salon, pharmacy, hardware, cyber, tailor, teaHouse, juiceBar, fishFry, phoneRepair) with `<kind>:sign` names; 12 new pitches (31 total); solids for kiosk/teaHouse/juiceBar/phoneRepair; 4 new SHOP_NAMES; `commerceReport()`; clearance tests.
- [x] **v0.3 book (68):** 32 slots, All-32 chip, title kicker "32 CUSTOM MATATUS", HUD 0/32, mural "32 MATATUS", print sheet 32; tests updated.
- [x] **Tests:** 166 Vitest tests in 20 files (new: daycycle, bodies, buildings, commerce, matatuLights; updated: rng, catalog, spawn, collection, sticker, world, prompts).
- [x] **Browser smoke:** **29/29 steps green**, 0 console / page errors, **44 screenshots** → `docs/QA.md` / `docs/QA.json` (re-measured: title 1,126 calls; night 1,386; reloaded night ride 1,388).
- [x] **Docs:** README (32 matatus, 69 prompts, 39 models, 166 tests, v0.3 screenshots), ARCHITECTURE, STYLE-GUIDE §9, QA.md, PROMPTS.md, this file.
- [x] **Desktop:** GUI on; dev server on :5173; preview on :4173 for smoke.

### In Progress

- [ ] Nothing open — v0.3.0 is published (`main` at 45ff7a7, tag `v0.3.0`).

### Not Started (post-v0.3 ideas)

- [ ] Photo mode, touch controls, outfit presets, more routes, matatu radio stations.

## 3. Architecture & Key Decisions

| Decision | Rationale | Date |
|---|---|---|
| Vite + Three.js 0.188, zero external assets | everything procedural | 2026-12-25 |
| Blend the four palettes with smoothstep keyframes in one pure function | continuous sky/fog/sun/grade, unit-testable, no per-frame colour drift | 2026-12-25 |
| `lightsOn` flips at 16:00 (blend ≥ 0.5) | twilight is when lamps, bulbs, tower windows and night kits come on | 2026-12-25 |
| Night kits merged per material (≤ 7 meshes per bus, hidden by day) | 16 lit buses cost ~100 draw calls, 0 by day | 2026-12-25 |
| `BODIES` table drives matatu + interior; front row anchored at z 1.62 | longer bodies add rows behind; rider camera never moves | 2026-12-25 |
| Lot kinds assigned deterministically after sorting with enforced minimums | visible mix of archetypes, stable seeds, testable counts | 2026-12-25 |
| Tower curtain-wall material in `nightMats` toggled by palette | windows glow after dark without per-building logic | 2026-12-25 |
| Interior shell uses unlit basic materials | midday blue hemisphere no longer washes the cabin floor blue | 2026-12-25 |

## 4. Blockers & Risks

- None open.
- **Perf watch:** ~1,570 calls at night with kits on (measured while riding); budget in prompt #49 (< 1,800) updated to reflect v0.2/v0.3 numbers if needed.

## 5. Next Step (only ONE)

> Playtest v0.3 in the desktop browser (the dev server on :5173 hot-reloads the new build): let the clock run past 16:00 for the twilight palette, watch a bus's night kit come on, walk to the new buildings and businesses, and board a coaster or the long bus. Note any tuning for v0.3.1.

## 6. Environment & Tooling Notes

- Node 22.22.2, npm 10.9.7. Dev `:5173`, preview `:4173`.
- Smoke: `URL=http://127.0.0.1:4173/ xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs` (~10 min).
- New debug API: `dayReport()`, `buildingsReport()`, `lotsReport()`, `commerceReport()`, `forceSpawn(defId, slotIndex)`.

## 7. Recent Session Log

- **v0.1:** prompts 1–50, game, 107 tests, smoke 18/18, tag v0.1.0.
- **v0.2:** prompts 51–59, look/wardrobe, 5 extras clusters, 130 tests, smoke 24/24, tag v0.2.0.
- **v0.3 (this pass):** prompts 60–69; four-palette day cycle + slow clock + HUD; 6 building types; bodies + 8 matatus (32); night light kits; 10 businesses; 32-slot book; 166 tests; smoke extended to 29 steps / 44 shots (also fixed the rider view being blocked by the bus's own exterior top face — `setRideMode()` hides the shell while riding and the cabin floor now shows properly); docs; published v0.3.0.

## 8. References

- `PROMPTS.md`, `data/prompts.json` — 69 prompts (39 models), all done
- `docs/QA.md`, `docs/QA.json`, `docs/screenshots/` (44 files)
- `docs/ARCHITECTURE.md`, `docs/STYLE-GUIDE.md`
- `src/data/daycycle.js`, `src/data/bodies.js`, `src/render/matatuLights.js`, `src/render/world/buildings.js`, `src/render/world/commerce.js`
