# QA — browser smoke pass

**Result: PASS** — 29/29 steps green, 0 console / page errors.
Run finished `2026-12-26T04:28:34.701Z` against the production build (`npm run build` → `vite preview --port 4173`) at 1280×720 under Xvfb + Chromium 1234 (ANGLE / SwiftShader). Full machine-readable report: [`QA.json`](QA.json).

## How to re-run

```bash
npm run build
npm run preview -- --port 4173 &          # or: npm run dev   (port 5173)
URL=http://127.0.0.1:4173/ xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs
```

Headless Chromium on this Jetson cannot create a WebGL context, so the script launches **headful** Chromium under Xvfb. SwiftShader renders at about 2 fps; the script holds `W` for ~3 s to prove movement, uses `__GMR.skipRide()` to fast-forward the 10-second minimum ride, and `__GMR.forceSpawn()` to place specific buses for the body-style / night-light checks. The gameplay rules themselves are covered by the node tests.

## What the smoke pass checks

| Step | What it proves | Result |
|---|---|---|
| `load` | Page boots, `window.__GMR` ready, title screen up | ✅ 34208 ms |
| `rider` | Rider avatar built from looks: default 24 meshes / 568 tris, worst outfit 26 / 932; named parts for cap, jacket, bag, hair, hood | ✅ 34 ms |
| `wardrobe-title` | **Customize Rider** on the title opens Mtindo Wako: 7 tabs, 8 skin swatches, top tab 3 styles + 12 colours, swatch clicks change the look, selection rings + summary update, dressing camera 3.4 m away | ✅ 15201 ms |
| `wardrobe-title-close` | **Done** closes the panel and returns to the title with the new look kept | ✅ 1341 ms |
| `models` | All **32** matatus build: doors, 4 wheels, LEDs, door slide ≥ 0.8 m; body styles 24 van / 4 coaster (bbox 8.8–9.2 m, 26 seats) / 4 long bus (11.2–11.7 m, 32 seats); interiors 14 / 26 / 32 seats with the camera seat pinned at [0, 1.62, 0.88]; every bus carries its night-kit kinds (party bulbs for Epic+, star for Legendary/Mythic) | ✅ 1622 ms |
| `start` | Start button enters playing mode, HUD visible | ✅ 3664 ms |
| `wardrobe-play` | `C` opens the wardrobe over play (returnTo playing); picking a big bag updates state.look and the summary | ✅ 4050 ms |
| `wardrobe-play-close` | `Esc` closes the wardrobe back to the street (no pause menu), bag choice kept | ✅ 745 ms |
| `ui` | `Esc` opens/closes pause; `M` toggles mute; AudioContext exists after start | ✅ 5965 ms |
| `extras` | Five v0.2 clusters present (market 8, bay 38, bridge 95, civic 18, court 24 children), 31 solids, 4 flags, 4 clock faces, 6 smoke puffs; bulbs dim by day; 6 teleport-and-shoot screenshots | ✅ 20247 ms |
| `daycycle` | Dawn (06:30) / Midday (12:00) / Evening Twilight (18:00) / Night (23:00) via `setTime`: phases, labels, sky colours, exposure, grade saturation and lightsOn all applied; night kits all on at night and off at midday; sun intensity continuous across 16:00 and 20:00; 4 palette screenshots | ✅ 20596 ms |
| `buildings` | Layout kinds: 10 shop-houses, 4 arcades, 3 go-downs, 2 silos, 2 towers, 2 clinics, 2 schools; builder part names asserted (shutter/crate, colonnade + ≥4 arches + signs, ≥3 decks + ramp + ≥3 cars, curtain + mast, cross + benches, porch + bell + flag); 6 building screenshots + tower at night | ✅ 28117 ms |
| `bodies` | Forced a coaster and a long bus at Kencom; E-boarded the 32-seat long bus, rode it, took forward and cabin screenshots, alighted (sticker #1) | ✅ 24114 ms |
| `nightlights` | Same Epic bus (Genge Ambassador) by day (kit hidden, 0 kits on) and at 22:00 (all 16 parked buses lit, Epic kit includes party bulbs); day + night screenshots | ✅ 10111 ms |
| `businesses` | 31 pitches with all 10 new business types present (12 new pitches); solid types kiosk / teaHouse / juiceBar / phoneRepair; butchery, cyber café and chai house screenshots | ✅ 10996 ms |
| `walk` | Real `W` keydown registers and moves the rider | ✅ 3819 ms |
| `goto-door` | Walk to Kencom door → nearest matatu detected, prompt names matatu/route/fare | ✅ 3339 ms |
| `board` | Real `E` boards the bus at Kencom 0 (the coaster placed earlier); wallet pays the fare; ride state `riding` | ✅ 2121 ms |
| `ride` | Arrow key changes look yaw; `skipRide(10.6)` → shuka prompt appears | ✅ 6701 ms |
| `alight` | `E` alights; one more sticker recorded; mode returns to `playing` | ✅ 1730 ms |
| `book` | `B` opens Collector's Book: **32 slots**, 2 unlocked after two rides, All-32 chip, print sheet populated | ✅ 1005 ms |
| `book-detail` | Click unlocked sticker → detail panel (name, slogan, 6 rows) | ✅ 1384 ms |
| `book-close` | `Esc` closes the book back to the HUD | ✅ 521 ms |
| `night` | `setTime(22)` → night; food-court screenshot with bulbs glowing and the warm lamp on; spawn report shows a night-only matatu | ✅ 7835 ms |
| `book-full` | `collectAll()` → 32/32, 100%, 32 stickers in the grid | ✅ 889 ms |
| `book-full-detail` | Click Nairobi Star → detail (mythic) | ✅ 1467 ms |
| `print` | `@media print` → print sheet visible with **32** sticker SVGs | ✅ 3389 ms |
| `persist` | Save survives a full page reload: 32 found, title says “32 of 32”, look kept (Porcelain / teal jacket / beanie / big bag), save version 2 | ✅ 25861 ms |
| `perf` | `__GMR.stats()` after reload (night, 32 matatus unlocked) | ✅ 1546 ms |

## Measured numbers (SwiftShader, 1280×720)

| Moment | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| Title screen, 17:15 (`load`) | 1,126 | 186,998 | 841 | 42 |
| Night at Kencom, 22:00 (`night`) | 1,386 | 213,674 | 1,250 | 453 |
| Night riding after reload, 32/32 found (`perf`) | 1,388 | 213,402 | 960 | 86 |

v0.1 peaked at ~1,077 draw calls; v0.2 (extras) at ~1,150 / 1,460. v0.3 adds six building archetypes for fifteen lots, night kits on sixteen buses, 32 buses in the catalog and twelve new business pitches.

## v0.3 numbers

- **Day cycle**: dawn: #35419E → #FFD08A (sun 1.08, exp 1.03, sat 1.08, lights off), midday: #2C6BE0 → #FFF1DC (sun 1.5, exp 1, sat 1.06, lights off), twilight: #2B1055 → #FFA948 (sun 1.22, exp 1.05, sat 1.13, lights on), night: #0D0621 → #6A2FA8 (sun 0.42, exp 1.08, sat 1.14, lights on).
- **Bodies**: {'van': 24, 'coaster': 4, 'longbus': 4} — interiors 14 / 26 / 32 seats; the smoke rode the long bus: `tao-giant` (longbus, 32 seats, fare 2420 KES wallet left).
- **Buildings**: {'shophouse': 10, 'godown': 3, 'arcade': 4, 'silo': 2, 'tower': 2, 'clinic': 2, 'school': 2} — floors 1–10; sample meshes/triangles {"shophouse": 16, "godown": 16, "arcade": 58, "silo": 60, "tower": 14, "clinic": 36, "school": 37}.
- **Night lights**: 16 parked buses, 16 kits on at 22:00; Epic kit kinds ['underglow', 'ropes', 'rims', 'slogan', 'party'] (6 parts).
- **Businesses**: 31 pitches; new types present 10/10 (12 new pitches); solids ['kiosk', 'teaHouse', 'juiceBar', 'phoneRepair'].
- **Extras (v0.2, unchanged)**: market 8, bay 38, bridge 95, civic 18, court 24 children; 31 solids.

## Screenshots (44 files)

| File | What it shows |
|---|---|
| `01-title.png` | Title screen over the Kencom view (golden hour) |
| `15-wardrobe.png` | Mtindo Wako opened from the title (hat tab, beanie chosen) |
| `16-wardrobe-playing.png` | Mtindo Wako opened with `C` during play (bag tab, big bag chosen) |
| `02-city-golden.png` | Start of play: rider on the pavement |
| `02b-pause.png` | Pause menu (`Esc`) with Customize Rider (C) |
| `03-kencom-stage.png` | Walk to the Kencom stage |
| `04-matatu-door.png` | Standing at the coaster placed at Kencom 0; boarding prompt with fare + rarity |
| `05-ride-interior.png` | Seated view forward inside the coaster: front seat backs, screen, tassels, rails, windscreen on the road |
| `06-ride-cabin.png` | Looking back into the cabin |
| `07-ride-window-view.png` | Forward view mid-ride with the shuka prompt |
| `08-sticker-toast.png` | “NEW STICKER — PROOF OF RIDE” toast after alighting |
| `09-collectors-book.png` | Collector's Book with two stickers and 30 locked slots |
| `10-book-detail.png` | Sticker detail panel |
| `11-city-night.png` | Nairobi at 22:00 |
| `12-book-full.png` | Full book: 32/32 stickers |
| `13-book-mythic.png` | The Nairobi Star detail |
| `14-print-sheet.png` | `@media print` book sheet with 32 stickers |
| `17-extras-market.png` | v0.2 market corner: three striped stalls, produce crates |
| `18-extras-service-bay.png` | v0.2 service bay: shell on stands, tyres, drums, workbench, canopy, sign |
| `19-extras-footbridge.png` | v0.2 footbridge over Tom Mboya Street |
| `20-extras-clock-flags.png` | v0.2 four-faced clock pillar and flags |
| `21-extras-roundabout.png` | v0.2 monument on the roundabout island |
| `22-extras-food-court.png` | v0.2 street-food court by day |
| `23-extras-food-court-night.png` | v0.2 food court at night |
| `24-cycle-dawn.png` | v0.3 **Dawn** — cool blue top, peach horizon, long soft light (06:30) |
| `25-cycle-midday.png` | v0.3 **Midday** — cyan sky, high sun, bright fill (12:00) |
| `26-cycle-twilight.png` | v0.3 **Evening Twilight** — violet → hot pink → amber sky, lamps on (18:00) |
| `27-cycle-night.png` | v0.3 **Night** — deep purple, stars, moon, neon (23:00) |
| `28-building-godown.png` | v0.3 go-down warehouse with roller shutter, crates and sign |
| `29-building-arcade.png` | v0.3 two-storey arcade with arched colonnade, balustrade and hanging signs |
| `30-building-silo.png` | v0.3 parking silo: open decks, columns, parapets, ramp, parked cars |
| `31-building-tower.png` | v0.3 glass curtain-wall tower with lobby canopy |
| `32-building-clinic.png` | v0.3 clinic: cream block, teal bands, canopy, red-cross sign, benches |
| `33-building-school.png` | v0.3 school: two-storey block, porch with pediment and bell, flag, sign |
| `34-body-coaster.png` | v0.3 26-seat coaster (Coast Royale) at its door |
| `35-body-longbus.png` | v0.3 32-seat long bus (Tao Giant) at its door |
| `36-longbus-interior.png` | Inside the 32-seat long bus, forward view from the rider's row-2 seat |
| `37-longbus-cabin.png` | Looking back down the long-bus cabin |
| `38-night-lights-day.png` | Night kit off by day — Genge Ambassador (Epic) |
| `39-night-lights-on.png` | Night kit on at 22:00 — underglow, ropes, rim rings, party bulbs |
| `40-business-butchery.png` | v0.3 butchery pitch with hanging cuts and sign |
| `41-business-cyber.png` | v0.3 cyber café pitch with three monitors |
| `42-business-tea-house.png` | v0.3 chai house pitch (CHAI BORA) with kettle and small tables |
| `43-tower-night.png` | v0.3 glass tower at night with lit windows |

## Known notes / limitations

- **Software renderer only in CI.** Frame rate in the smoke environment is 1–4 fps; the game targets real GPUs.
- **`forceSpawn()` / `skipRide()`** are debug/QA hooks, not reachable through normal controls.
- **Day cycle pace.** 32 real minutes per 24 h day; the smoke jumps with `setTime()` and separately asserts `hoursPerSecond = 0.0125` and `dayReport().daySeconds = 1920`.
- **Missing/extra screenshots**: none.
