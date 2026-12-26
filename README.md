# 🚐 Grand Matatu Ride

**Ride them all. Even the rare ones.**

*Grand Matatu Ride is a 3D browser collector game about riding every custom matatu in Nairobi — all 32 of them — from the inside. Walk up to a sliding door, pay the makanga, sit in a patterned seat while the city rolls past the windscreen, then press E to shuka and earn a die-cut sticker for your Collector's Book.*

[![ci](https://github.com/drwjkirkpatrick-web/grand-matatu-ride/actions/workflows/ci.yml/badge.svg)](https://github.com/drwjkirkpatrick-web/grand-matatu-ride/actions/workflows/ci.yml)
![tests](https://img.shields.io/badge/tests-166%20passing-brightgreen)
![prompts](https://img.shields.io/badge/prompts-69%20%C2%B7%2039%20model%20prompts-FF4FA0)
![models](https://img.shields.io/badge/models-100%25%20procedural-FFA948)
![license](https://img.shields.io/badge/license-MIT-19C3C0)

![Grand Matatu Ride title screen](docs/screenshots/01-title.png)

---

## What this is

A love letter to Nairobi's matatu culture — the airbrushed murals, the names, the slogans, the coloured LED strips, the chrome, the custom sliding door and the nice seats — as a small, complete game you can open in a browser tab.

- **32 custom matatus**, each with its own name, slogan, route, stage, mural motif, lights, seat fabric, decorations and rarity — and three body styles: the 14-seater van, the 26-seat **coaster** and the 32-seat **long bus** (with matching 14 / 26 / 32-seat interiors). Common (8), Uncommon (7), Rare (7), Epic (5), Legendary (4) and one Mythic — *The Nairobi Star*.
- **A slow, four-palette day (v0.3).** Dawn (cool blue → peach horizon, low warm sun), Midday (bright cyan sky, high sun), Evening Twilight (the GTA VI violet → hot pink → amber sunset, lamps coming on) and Night (deep purple, stars and moonlight) blend into each other over a 32-minute day — 8 minutes per palette — and the sky, sun, fill light, fog, tone-mapping exposure, grade pass, street lamps, tower windows, shop lights and every matatu's night kit follow the blend.
- **You ride inside them.** Every bus has a full interior: 14 patterned seats, chrome handrails and hanging tassels, LED ceiling strips, a tiny "Matatu TV", subwoofers, the dere (driver) at the wheel and the makanga (conductor) in the aisle. You sit up front as a passenger and look around while the bus drives its loop.
- **A Collector's Book of sticker proof.** Each qualifying ride stamps a die-cut sticker — with the matatu's name, route, slogan, colours and the date. **32 slots**, rarity filters, a detail page for every ride, and a printable book sheet.
- **Your own look — Mtindo Wako.** A personal customization panel over the live 3D rider: 8 skin tones, 5 hair styles × 6 colours, 3 top styles × 12 colours, 7 trousers, 5 hats × 6 colours, 5 shoe colours and 4 bag types × 5 colours, plus Surprise me and Reset. Open it from the title screen, from the pause menu, or with `C` while you walk; every swatch lands on the rider instantly and is saved with your game.
- **More to see (v0.2).** A pavement market corner with three striped stalls, mkokoteni handcarts and a water bowser; a matatu tyre-repair & wash bay with a half-built shell on stands; a 27 m pedestrian footbridge over Tom Mboya Street; a roundabout monument with a four-faced clock pillar and four flags; and a street-food court whose string lights glow after dark.
- **More kinds of everything (v0.3).** Six new building archetypes (go-down warehouse, arched arcade, parking silo, glass tower, clinic, school) join the shop-houses; ten new street businesses (butchery, salon, pharmacy, hardware, cyber café, tailor, tea house, juice bar, fish fry, phone repair) spread across twelve new pitches; and after dark every matatu wears a **night light kit** — neon underglow, LED ropes along the skirts and roof, glowing wheel-rim rings, a lit rear slogan plate, chasing party bulbs on Epic+ buses and a spinning star topper on Legendary and Mythic ones.
- **The GTA VI look.** Deep purple nights, a sky that runs amber → hot pink → violet, hot pink / orange / teal neon, a soft posterisation pass, warm highlights and teal shadows.
- **A living Nairobi CBD.** KICC on the skyline, the Hilton, Kencom House, Jeevanjee Gardens, the Kenya National Theatre, Khoja Mosque, the Country Bus terminus, eight real matatu stages, 25 shop-houses, kiosks, hawker stalls, murals, billboards, streetlights, traffic, pedestrians — and a day that turns into neon night, when the Legendary and Mythic matatus come out.
- **Nothing is downloaded.** Every model, texture and sound is generated in code at runtime — no model files, no image files, no audio files, no fonts to fetch.

| Golden hour in the CBD | Inside a ride |
|---|---|
| ![City at golden hour](docs/screenshots/02-city-golden.png) | ![Riding inside a matatu](docs/screenshots/05-ride-interior.png) |

| The Collector's Book | After dark |
|---|---|
| ![Collector's Book](docs/screenshots/09-collectors-book.png) | ![Nairobi at night](docs/screenshots/11-city-night.png) |

---

## How to play

1. **Walk.** `WASD` or the arrow keys to walk, `Shift` to sprint. Drag the mouse to orbit the camera; the scroll wheel zooms. The minimap (bottom-left) shows the eight stages and every parked matatu — blips are coloured by rarity.
2. **Board.** Step up to the sliding door on the kerb side. When the prompt names the matatu, route and fare, press **E**. Fares are 60–200 KES; after 20:00 they cost 20% more.
3. **Ride.** You're in the front passenger seat. Drag or use the arrow keys to look around — at the patterned seats, the LEDs, the driver, the makanga, and the street through the windscreen. After 10 seconds (or when the loop ends) press **E** again to **shuka** (get off) at the stage.
4. **Collect.** Every ride of 10 seconds or more stamps a sticker in the **Collector's Book** (`B`). Open it to see locked slots, rarity, home stages, hints, your ride count, and to print your book.
5. **Find the rare ones.** Legendary and Mythic matatus only come out **after dark** (20:00–05:00). The clock runs a slow 32-minute day — about 8 minutes per palette — and **T** pushes it forward 2 hours. At night, at least one of the five night-only matatus is always parked somewhere — *Ghost of Ngong Road*, *Golden Makanga*, *Malaika wa Usiku*, *Mfalme wa Mitaa* and *The Nairobi Star*.
6. **Dress the part.** Press **C** (or pick *Customize Rider* on the title screen / pause menu) to open **Mtindo Wako**. The camera swings round to a close-up of your rider; pick skin tone, hair, top, trousers, hat, shoes and bag on the right, watch them change live, then press Done.

| Key | What it does |
|---|---|
| `W` `A` `S` `D` / arrows | Walk (on foot) · look around (on a ride) |
| `Shift` | Sprint |
| Mouse drag / wheel | Orbit camera · look around inside the bus · zoom |
| `E` | Board a matatu · shuka (get off) |
| `B` | Open / close the Collector's Book |
| `C` | Open / close Mtindo Wako (personal customization) |
| `M` | Mute / unmute |
| `T` | Advance the clock 2 hours |
| `Esc` | Pause menu · close overlays |

---

## The 32 matatus

| # | Matatu | Rarity | Route | Home stage | Slogan | When |
|---|---|---|---|---|---|---|
| 1 | Jogoo Express | Common | 58 Buruburu | Tom Mboya | Twende Kazi! | any |
| 2 | Green Machine | Common | 23 Westlands | Odeon / Latema | Green City, Clean Ride | any |
| 3 | Coastliner | Common | 125 Ongata Rongai | Railways | Pwani Vibes | any |
| 4 | Safari Shuttle | Common | 106 Banana | Khoja | Twende Safari | any |
| 5 | Kencom Cruiser | Common | 46K Kawangware | Kencom | Tao to Home | any |
| 6 | Maji Moto | Common | 34 Kasarani | Ngara | Bado Hatujafika! | any |
| 7 | Sheng Squad | Uncommon | 46Y Yaya Centre | Kencom | Tuko Fresh! | any |
| 8 | Kibera Knight | Uncommon | 8 Kibera | Railways | Usisahau Mtaa | any |
| 9 | Matatu wa Mziki | Uncommon | 17 South B | Ambassadeur | Turn It Up, Tao | any |
| 10 | Kudu Express | Uncommon | 105 Kikuyu | Country Bus | Twende Kikuyu | any |
| 11 | Eastleigh Eagle | Uncommon | 6 Eastleigh | Odeon / Latema | Taa Na Mwangaza | any |
| 12 | Neon Rhino | Rare | 111 Ngong | Railways | No Rush, Just Ride | any |
| 13 | Khoja Comet | Rare | 106 Banana | Khoja | Kama Rocket | any |
| 14 | Ngara Ninja | Rare | 237 Thika | Ngara | Hush, We Move | any |
| 15 | Tausi Pearl | Rare | 7C Kenyatta National Hospital | Kencom | Kila Rangi, Kila Safari | any |
| 16 | Simba Mitaa | Rare | 33 Ngumo | Country Bus | Mtaa Ni Wetu | any |
| 17 | Dere wa Disco | Epic | 58 Buruburu | Tom Mboya | Sherehe Kila Trip | any |
| 18 | Moto Moto | Epic | 23 Westlands | Odeon / Latema | Washa! | any |
| 19 | Tao Titan | Epic | 125 Ongata Rongai | Railways | Tao Hadi Rongai | any |
| 20 | Genge Ambassador | Epic | 46K Kawangware | Kencom | Genge Ni Sisi | any |
| 21 | Ghost of Ngong Road | Legendary | 111 Ngong Road | Railways | Uliiona? | after dark |
| 22 | Golden Makanga | Legendary | 58 Buruburu | Tom Mboya | Hustle Royal | after dark |
| 23 | Malaika wa Usiku | Legendary | 7C Kenyatta National Hospital | Kencom | Usiku Ni Wetu | after dark |
| 24 | The Nairobi Star | Mythic | 111 Ngong | Kencom | Ride the Star | after dark |
| 25 | Maji Bora | Common | 111 Ngong | Railways | Maji Ya Uhai | any |
| 26 | Tao Giant | Common | 34 Kasarani | Ngara | Tao Hadi Kasarani | any |
| 27 | Tusker Trail | Uncommon | 106 Banana | Khoja | Twende Mbele | any |
| 28 | Eastleigh Giant | Uncommon | 6 Eastleigh | Odeon / Latema | Taa Na Mwangaza | any |
| 29 | Chui ya Usiku | Rare | 23 Westlands | Odeon / Latema | Ukiiona Nenda | any |
| 30 | Kibera Giant | Rare | 8 Kibera | Railways | Mtaa Wetu | any |
| 31 | Coast Royale | Epic | 125 Ongata Rongai | Railways | Pwani Royal | any |
| 32 | Mfalme wa Mitaa | Legendary | 58 Buruburu | Ambassadeur | Mfalme Wa Mtaa | after dark |

**Bodies:** vans 14 seats (5.0 m), coasters 26 seats (8.4 m) and long buses 32 seats (10.8 m) — *maji-bora, tusker-trail, chui-ya-usiku, coast-royale* are coasters; *tao-giant, eastleigh-giant, kibera-giant, mfalme-wa-mitaa* are long buses.

The eight stages are **Kencom**, **Railways**, **Odeon / Latema**, **Khoja**, **Tom Mboya** (opposite the Archives), **Ngara**, **Country Bus** and **Ambassadeur** — placed on a stylised CBD grid with real route numbers, a round-the-block driving loop for each stage (on left-hand lanes, because Kenya drives on the left) and a mini-roundabout in the middle.

---

## Quick start

```bash
git clone https://github.com/drwjkirkpatrick-web/grand-matatu-ride.git
cd grand-matatu-ride
npm install
npm run dev          # open http://127.0.0.1:5173
```

```bash
npm test             # 166 Vitest tests (logic, data, prompts, stickers, look, extras, bodies, buildings, commerce, lights, day cycle)
npm run verify:prompts   # 69 prompts · 39 model prompts · contract OK
npm run build        # static build in dist/  (base: './', works from any folder)
npm run preview      # serve the production build
```

**Browser smoke pass** (optional, needs Chromium + Xvfb — see [docs/QA.md](docs/QA.md)):

```bash
npm run dev &        # or: npm run preview -- --port 5173
xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs
```

It drives the real game (keyboard `E`, `B`, `C`, `Esc`, `M`, clicks on stickers and wardrobe swatches), checks the 32 models and 14 / 26 / 32-seat interiors, the rider avatar, the five v0.2 object clusters, the four day-cycle palettes, the six new building types, the new body styles (including a ride inside the 32-seat long bus), the night light kits and the new businesses, saves 44 screenshots to `docs/screenshots/` and writes `docs/QA.json`. On this Jetson, headless Chromium cannot create a WebGL context, so the smoke pass runs a headful Chromium under Xvfb with SwiftShader; it renders at a couple of frames a second, which is why the script fast-forwards rides with `__GMR.skipRide()`.

> **Performance on the reference box:** v0.3 measures ~1,130 draw calls at the 17:15 title screen (1,126), ~1,390 at night with sixteen buses and every night kit lit (1,386), and up to ~1,750 while riding the long bus with Epic+ kits in view. 1,077 was the pre-v0.2 baseline. That is comfortable on any real GPU; the software renderer used for CI screenshots is slow, but it is only there to prove the game works.

---

## The 69 testable prompts

The whole build was planned as **69 testable prompts** in [PROMPTS.md](PROMPTS.md) — **39 of them are model prompts** (matatus, building exteriors, street things, sky, people, traffic, the rider avatar, five v0.2 object sets and six v0.3 model prompts) — with a machine-readable source of truth in [`data/prompts.json`](data/prompts.json).

```
npm run prompts      # re-render PROMPTS.md from the JSON and run the contract check
```

- **Phase 1 — Foundation (#1–6):** scaffold, GTA VI palette, posterisation/grade pass, save state, seeded RNG + clock, rider controller with collision.
- **Phase 2 — Catalog & core systems (#7–9):** 24 matatus (32 since v0.3), 8 stages + left-lane loops, spawn director (rarity weights, night-only legends).
- **Phase 3 — Models (#10–36, all 27 model prompts):** matatu body, livery & lights, ground & roads, parcels, shop-houses, KICC, Hilton, Kencom House, Jeevanjee, Theatre, Khoja Mosque, terminus, street furniture, stage kit, commerce, murals, signage, greenery, interior, seat patterns, decor, traffic, pedestrians, sky, rare FX, hero Kencom canopy, skyline.
- **Phase 4 — Gameplay & UI (#37–44):** boarding & fares, ride mode, Collector's Book, stickers + print, HUD + minimap, audio, title/pause/help, night mode.
- **Phase 5 — Integration, QA & publish (#45–50):** world assembly, route driving, test suite, browser smoke, performance/polish, README & publish.
- **Phase 6 — v0.2 Mtindo Wako (#51–54):** look catalog & save model, customizable rider avatar, the personal customization menu, wardrobe camera + entry points + persistence.
- **Phase 7 — v0.2 more to see (#55–59, all models):** market stalls, handcarts & water bowser; matatu service bay; footbridge over Tom Mboya Street; roundabout monument, clock pillar & flags; street-food court with string lights.
- **Phase 8 — v0.3 the city never sleeps (#60–69):** four-palette day cycle (Dawn, Midday, Evening Twilight, Night) on a 32-minute day; slow-cycle integration & HUD; go-down, arcade & parking silo; glass tower, clinic & school; coaster 26 & long bus 32 bodies; eight new matatus (32 in the catalog); matatu night light kits; ten new businesses; the 32-sticker book; QA & release.

Every prompt lists what to build, at least three testable acceptance criteria, and the exact verify command or check. All 69 are built and verified: every entry is `[x]` in `PROMPTS.md`.

---

## How it's made (for technical readers)

- **Stack:** Vite 8, Three.js 0.188, vanilla ES modules, Vitest 5. No UI framework, no asset pipeline, no network at runtime.
- **Pure core, drawn shell.** Rules (spawns, fares, ride state machine, collection, sticker SVG, city lot planning, player collision, camera raycast, rider look catalog, extras placement) are browser-free modules in `src/game` / `src/core` / `src/data` and carry 166 unit tests. Three.js geometry, canvas textures and WebAudio live in `src/render`, `src/ui`, `src/audio`.
- **Rider avatar:** `src/render/player.js` builds the figure from a look (`src/data/look.js`): skin on head, ears and hands; 5 hair styles; tee / jacket / hoodie details; trousers; shoes with soles; 5 hats; 4 bags. `setLook()` swaps the parts in place and disposes the old geometry — 24–33 meshes, 568–932 triangles. The wardrobe (`src/ui/wardrobe.js`) sits over a "dressing-room" camera that picks the most open direction around you with `pickClearDirection()`.
- **The grade:** `RenderPass → OutputPass (ACES + sRGB) → GradeShader` — 11-band posterisation with 4×4 Bayer dither at 72% mix, +10% saturation, light contrast, warm highlights, cool shadows, soft vignette. `gradePixel()` is the CPU twin for tests. (Running contrast before `OutputPass` crushed every shadow to black — the order is the point.)
- **Procedural art:** matatu liveries are 1024×192 canvases per flank (mural motif, name, slogan, route pill), tailgates 512×256, facade textures 256×512, seat fabrics 160×160 × 10 pattern families, murals 512×288 × 10 designs, destination boards, plates and signs all drawn at runtime. Stickers are pure SVG strings (`stickerSvg(def, record)`) used by the book, the toast and the print sheet.
- **Day cycle & night kits (v0.3):** `src/data/daycycle.js` holds four palettes and an eight-keyframe timeline; `dayPaletteAt(hour)` smoothstep-blends colours and numbers into one object that `world.applyHour()` and `main.js` feed to the sky dome, sun/moon, fill lights, fog, exposure, grade pass, lamps, bulbs, tower windows and every bus. `src/render/matatuLights.js` builds each bus's night kit once, merged per material (underglow plane, one ropes mesh, one rim-rings mesh, a slogan plate, two party-bulb meshes, a star), hidden by day and switched by `setNightLights()`.
- **Bodies & buildings (v0.3):** `src/data/bodies.js` (van / coaster / longbus: half length, wheelbase, row pitch, seats, pillar list, seat plan) drives `matatu.js` and `matatuInterior.js`; `src/game/layout.js` assigns seven lot kinds deterministically and `buildings.js` builds them (`buildLotBuilding`).
- **Draw-call diet:** `bakeStatic()` merges static single-material meshes per group (ground 61→21, buildings 350→77, landmarks 224→30, trees 10 meshes total, street furniture 260→14, stages 149→38, commerce 160→29); `compactStaticMeshes()` does the same inside each matatu (a typical bus 90–150 meshes → ~32) and the night kit adds ≤ 7 merged meshes per bus at night. Lane dashes and zebra bars are `InstancedMesh`. Frame total: see `docs/QA.md` for the current numbers.
- **Sound:** entirely synthesised WebAudio — two-tone horn (Bb4 + D5), engine tied to speed, a 16-step gengetone-ish kick/hat/bass loop at 100 BPM that starts when you board, low-passed street ambience, a sine-arpeggio stamp when a sticker lands. The `AudioContext` is created only after a user gesture.
- **Browser smoke harness:** `scripts/smoke.mjs` uses `playwright-core` with the Chromium already cached in `~/.cache/ms-playwright`, runs under Xvfb with ANGLE + SwiftShader, drives `window.__GMR` and real key presses, and writes `docs/QA.json` + 15 screenshots.
- **Docs:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (module map, data contracts, debug API), [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md) (palette, grade, model grammar), [docs/QA.md](docs/QA.md) (smoke results + perf numbers), [Project_state.md](Project_state.md) (living status).

### Repository map

```
data/prompts.json           50 testable prompts (source of truth)
PROMPTS.md                  rendered prompt list (generated)
index.html · src/main.js    game bootstrap, mode machine, debug API
src/core/                   palette, rng, clock, save state
src/data/                   matatus (32), bodies (3 styles), daycycle (4 palettes), stages (8), routes (8 loops), city metrics, look
src/game/                   pure rules: player, spawn, economy, ride, collection, layout
src/render/                 renderer, postfx, materials, textures, patterns,
  matatu*.js                exterior, decor, fx, interior, ride camera
  world/                    ground, buildings, landmarks, street kits, stages, commerce,
                            extras (v0.2 clusters), murals, signage, greenery, sky,
                            traffic, people, skyline
src/ui/                     hud, book, sticker (SVG), screens, wardrobe (Mtindo Wako)
src/audio/audio.js          WebAudio synthesis
src/styles.css              full UI (HUD, book, stickers, screens, print sheet)
tests/                      20 Vitest files · 166 tests
scripts/                    render-prompts.mjs, verify-prompts.mjs, smoke.mjs
docs/                       ARCHITECTURE.md, STYLE-GUIDE.md, QA.md, QA.json, screenshots/
.github/workflows/ci.yml    npm ci · npm test · verify prompts · build
```

### Screenshots

| | |
|---|---|
| ![Kencom stage](docs/screenshots/03-kencom-stage.png) | ![At the door](docs/screenshots/04-matatu-door.png) |
| ![Sticker toast](docs/screenshots/08-sticker-toast.png) | ![Book detail](docs/screenshots/10-book-detail.png) |
| ![Full book](docs/screenshots/12-book-full.png) | ![Mythic sticker](docs/screenshots/13-book-mythic.png) |

### v0.2 — Mtindo Wako & the five new object sets

| Mtindo Wako (from the title screen) | On the street (opened with `C`) |
|---|---|
| ![Wardrobe from the title](docs/screenshots/15-wardrobe.png) | ![Wardrobe during play](docs/screenshots/16-wardrobe-playing.png) |

| Market corner | Service bay |
|---|---|
| ![Market stalls](docs/screenshots/17-extras-market.png) | ![Service bay](docs/screenshots/18-extras-service-bay.png) |

| Footbridge | Clock pillar & flags |
|---|---|
| ![Footbridge](docs/screenshots/19-extras-footbridge.png) | ![Clock pillar](docs/screenshots/20-extras-clock-flags.png) |

| Roundabout monument | Food court |
|---|---|
| ![Roundabout monument](docs/screenshots/21-extras-roundabout.png) | ![Food court](docs/screenshots/22-extras-food-court.png) |

![Food court at night](docs/screenshots/23-extras-food-court-night.png)

### v0.3 — the slow day, new buildings, new bodies, night lights, new businesses

| Dawn | Midday |
|---|---|
| ![Dawn](docs/screenshots/24-cycle-dawn.png) | ![Midday](docs/screenshots/25-cycle-midday.png) |

| Evening Twilight | Night |
|---|---|
| ![Evening Twilight](docs/screenshots/26-cycle-twilight.png) | ![Night](docs/screenshots/27-cycle-night.png) |

| Go-down | Arcade | Parking silo |
|---|---|---|
| ![Go-down](docs/screenshots/28-building-godown.png) | ![Arcade](docs/screenshots/29-building-arcade.png) | ![Parking silo](docs/screenshots/30-building-silo.png) |

| Glass tower | Clinic | School |
|---|---|---|
| ![Tower](docs/screenshots/31-building-tower.png) | ![Clinic](docs/screenshots/32-building-clinic.png) | ![School](docs/screenshots/33-building-school.png) |

| Coaster 26 at its door | Long bus 32 at its door |
|---|---|
| ![Coaster](docs/screenshots/34-body-coaster.png) | ![Long bus](docs/screenshots/35-body-longbus.png) |

| Inside the 32-seat long bus | Looking back down the cabin |
|---|---|
| ![Long bus interior](docs/screenshots/36-longbus-interior.png) | ![Long bus cabin](docs/screenshots/37-longbus-cabin.png) |

| Night lights off (day) | Night lights on |
|---|---|
| ![Lights off](docs/screenshots/38-night-lights-day.png) | ![Lights on](docs/screenshots/39-night-lights-on.png) |

| Butchery | Cyber café | Chai house |
|---|---|---|
| ![Butchery](docs/screenshots/40-business-butchery.png) | ![Cyber](docs/screenshots/41-business-cyber.png) | ![Tea house](docs/screenshots/42-business-tea-house.png) |

![Tower at night](docs/screenshots/43-tower-night.png)

---

## A note on the word

In Nairobi they are **matatus** — *mathree* or *nganya* in Sheng when they are dressed up like these. The crew is the **dere** (driver) and the **makanga** (conductor); a stop is a **stage** and getting off is **shuka**. The game is named *Grand Matatu Ride*; you will not find the other word in this repo.

## License

MIT © drwjkirkpatrick-web. Built for the joy of it — and for anyone who has ever waited at Kencom at golden hour.
