# Grand Matatu Ride — 69 Testable Build Prompts

> **Ride them all. Even the rare ones.**
> A browser 3D collector game about riding all 24 custom matatus of Nairobi — inside them, with a sticker in the Collector’s Book as proof of every ride.

**Prompts:** 69 · **Model prompts:** 39 (meets the ≥25 requirement) · **Completed:** 69/69 (models 39/39)

This file is generated from `data/prompts.json` by `npm run prompts`. Treat the JSON as the source of truth and re-render after editing.

---

## How to read a prompt

Every prompt is a small, testable unit of work. It names what to **build**, the **acceptance criteria** that make it "done", and the **verify** command or check that proves it. `[x]` means built and verified; `[ ]` means still on the list.
`MODEL` prompts build visible 3D geometry or textures: 39 of the 69 are models — matatus, building exteriors, street things, sky, people, and the rider's own wardrobe.

## The look

GTA VI-style sunset palette (deep night purple, dusk blue, orchid, magenta, hot pink, coral, tangerine, amber, sunset yellow, neon cyan, coast teal, cream) with **slight posterisation** — a soft colour-quantise pass, a little saturation, warm highlights and teal shadows, plus a gentle vignette. Everything is procedural: no downloaded models, no image assets.

## The 24 matatus

Six rarity tiers — Common (6), Uncommon (5), Rare (5), Epic (4), Legendary (3), Mythic (1) — each with its own name, slogan, route, stage, mural motif, coloured lights, seat fabric and custom sliding side door. Legendary and Mythic matatus only come out at night.

---

## Phase 1 — Foundation

*Toolchain, palette, posterisation, save state, clock, and the rider on foot.*

### [x] 01 · Repo scaffold & toolchain · `SYSTEM`

**Build.** Create package.json (vite, three, vitest), vite.config.js, index.html shell with a #app canvas + #ui root, src/main.js boot marker, .gitignore, LICENSE, and npm scripts dev/build/preview/test.

**Testable when:**
- [ ] npm install completes with no errors
- [ ] npm test runs and at least one baseline test passes
- [ ] npm run build writes dist/index.html and a hashed JS bundle
- [ ] index.html loads src/main.js as an ES module

**Verify.** npm test && npm run build  
**Depends on.** —

### [x] 02 · GTA VI palette & colour utilities · `SYSTEM`

**Build.** src/core/palette.js: named tokens (nightPurple #1B0F38, duskBlue #4C5FCA, orchid #813DBB, magenta #CC46A0, hotPink #FF4FA0, coral #F76685, tangerine #FF885F, amber #FFA948, sunsetYellow #FFD36E, neonCyan #00E5FF, coastTeal #19C3C0, cream #FFF1DC ...), rarity colours, hex→rgb/hsl, mix, lighten, luminance/contrast, and posterizeColour(rgb, levels).

**Testable when:**
- [ ] every palette token is a valid 6-digit hex
- [ ] all 6 rarity tiers have a distinct colour
- [ ] posterizeColour snaps channels to N levels deterministically
- [ ] mix(a,b,0)=a and mix(a,b,1)=b
- [ ] cream text on nightPurple passes WCAG AA contrast (>=4.5)

**Verify.** npm test -- tests/palette.test.js  
**Depends on.** #1

### [x] 03 · Posterisation & GTA grade post-process · `RENDER`

**Build.** src/render/postfx.js: EffectComposer + RenderPass + custom ShaderPass (quantise colour to ~10 levels with 4×4 Bayer dither, +saturation, warm highlights, teal shadows, vignette) + OutputPass. Pure grade math exported for tests.

**Testable when:**
- [ ] grade pixel output is deterministic for fixed inputs
- [ ] posterisation strength is subtle (levels >= 8) yet visible in screenshots
- [ ] no black frame / shader compile error in the browser console
- [ ] resize keeps the canvas full-window

**Verify.** npm test -- tests/palette.test.js && browser screenshot  
**Depends on.** #1, #2

### [x] 04 · Game state, wallet, save & load · `SYSTEM`

**Build.** src/core/state.js: createInitialState(), serialize/deserialize with version migration, storage adapter (injectable for tests), addMoney/spend helpers, recordRide(), resetCollection().

**Testable when:**
- [ ] round-trip save→load reproduces state exactly
- [ ] corrupt or missing save returns a fresh state without throwing
- [ ] spend() refuses to go negative and returns false when broke
- [ ] recordRide() increments count, keeps firstRideAt, appends fare/route history
- [ ] save carries a schema version

**Verify.** npm test -- tests/state.test.js  
**Depends on.** #1

### [x] 05 · Seeded RNG & Nairobi clock · `SYSTEM`

**Build.** src/core/rng.js (string hash + mulberry32, pick, weightedPick, shuffle) and src/core/clock.js (phase boundaries: morning, midday, golden, night; formatClock; sky config per phase; advance(hours)).

**Testable when:**
- [ ] same seed produces the same sequence
- [ ] weightedPick respects weights (statistical check over 2000 draws)
- [ ] hour→phase boundaries exact at 06/11/17/20
- [ ] clock wraps past 24h
- [ ] every phase has a sky/tint config

**Verify.** npm test -- tests/rng.test.js  
**Depends on.** #1

### [x] 06 · Player walk controller, orbit camera & collision · `GAME`

**Build.** src/game/player.js pure stepPlayer() (yaw-relative WASD, sprint, dt clamp, AABB push-out against solids, world bounds) and src/render/player.js (low-poly rider mesh, drag-to-orbit camera, walk bob, shadow).

**Testable when:**
- [ ] stepPlayer moves at walk 4 m/s and sprint 6.5 m/s
- [ ] camera-yaw input rotates movement direction
- [ ] player cannot enter any solid AABB or leave world bounds
- [ ] diagonal input is normalised (no speed boost)
- [ ] browser: WASD walks, drag orbits, no jitter

**Verify.** npm test -- tests/player.test.js && browser check  
**Depends on.** #1, #5

---

## Phase 2 — Catalog & core systems

*The 24 matatus, the eight Nairobi stages and their left-lane loops, and the spawn director.*

### [x] 07 · Matatu catalog: 24 custom matatus · `DATA`

**Build.** src/data/matatus.js with 24 entries: id, name, rarity (common 6, uncommon 5, rare 5, epic 4, legendary 3, mythic 1), routeNo, destination, stageId, fare, slogan, motif, body/accent/trim/glow colours, seatPattern, seat colours, decor keys, spawnWindow (day/night/any), weight.

**Testable when:**
- [ ] exactly 24 entries with unique kebab-case ids
- [ ] rarity distribution is 6/5/5/4/3/1
- [ ] every stageId exists in the stage table (prompt 8)
- [ ] every colour is a palette token or valid hex
- [ ] every matatu has a distinct name and slogan
- [ ] at least one night-only legendary and one night-only mythic

**Verify.** npm test -- tests/catalog.test.js  
**Depends on.** #1, #2

### [x] 08 · Nairobi stages & left-lane route loops · `DATA`

**Build.** src/data/stages.js: Kencom, Railways, Odeon/Latema, Khoja, Tom Mboya (Archives), Ngara, Country Bus, Ambassadeur with positions on the road grid, route lists and matatu pools. src/data/routes.js: closed waypoint loops on left-hand lanes (Kenya drives on the left) with length/duration helpers.

**Testable when:**
- [ ] 8 stages, all inside the world bounds, all distinct
- [ ] every stage lists >=1 real route number and >=1 catalog matatu
- [ ] every loop is closed (first == last), has >= 8 waypoints and 150–700 m length
- [ ] loops stay on the road grid (|x| or |z| within 5.5 of a road centreline, or inside the roundabout ring)
- [ ] loopDuration() agrees with length / speed

**Verify.** npm test -- tests/stages.test.js  
**Depends on.** #5, #7

### [x] 09 · Spawn director: rarity, time & stage rules · `SYSTEM`

**Build.** src/game/spawn.js: slots per stage, candidate pool filtered by phase (legendary/mythic night-only), rarity weights, visiting fallback, deterministic rollStageSpawns(seed, phase, hour) with one matatu never filling two slots.

**Testable when:**
- [ ] same seed + phase → identical spawns
- [ ] across 2000 seeded night rolls all 24 matatus appear
- [ ] day rolls never include legendary or mythic entries
- [ ] mythic share is under 2% of night draws
- [ ] no duplicate matatu in the same stage's slots
- [ ] a stage with no eligible pool falls back instead of returning empty

**Verify.** npm test -- tests/spawn.test.js  
**Depends on.** #5, #7, #8

---

## Phase 3 — Models (27 prompts)

*Every model in the game: the matatus (outside and inside), the buildings, the street, the people, the sky.*

### [x] 10 · MODEL · Matatu body builder · `MODEL · MATATU`

**Build.** src/render/matatu.js: buildMatatu(def, ctx) returns a THREE.Group (forward +Z, kerb-side sliding door on +X) with named parts: body, roof, windowBand, windshield, sideDoor (+ pane, handle), wheels ×4, bumpers, headlights, tailLights, mirrors, destinationBoard texture (routeNo + destination), roofRack, plate. Door slides open via setDoorOpen(0..1).

**Testable when:**
- [ ] bounding box is 5.2 m long × 2.0 m wide × ~2.4 m tall on the ground plane
- [ ] a sliding side door part exists on the left/kerb side and moves ≥0.8 m when opened
- [ ] destination board shows the route number and destination
- [ ] all 24 catalog entries build without error and with the same named part list
- [ ] wheels sit on y=0 ground

**Verify.** browser: window.__GMR.modelReport() + screenshot  
**Depends on.** #2, #7

### [x] 11 · MODEL · Matatu livery, murals, lights & signage · `MODEL · MATATU`

**Build.** src/render/matatuLivery.js + src/render/textures.js: per-def 512×256 canvas side panels (base colour, procedural mural motif, big name script, route pill), rear window slogan, bonnet stripe; emissive LED tubes at roofline and window line pulsing in def.glowColor, underglow plane, speaker boxes on the tailgate, chrome hubcaps, per-rarity trim.

**Testable when:**
- [ ] two different matatus never share the same side-texture key
- [ ] LED materials use the matatu's glowColor
- [ ] rear panel shows the slogan and name
- [ ] legendary/mythic get a distinct trim treatment
- [ ] all 24 builds succeed; night screenshot shows glowing buses

**Verify.** browser modelReport() + night screenshot  
**Depends on.** #2, #10

### [x] 12 · MODEL · Ground, road network & roundabout · `MODEL · STREET`

**Build.** src/render/world/ground.js: tarmac slab, ring road (|x|/|z| = 76), cross streets x=0 (Tom Mboya St) and z=0 (City Hall Way), roundabout ring r 11–19 with island, dashed left-lane lines, zebra crossings, raised sidewalks, kerbs, potholes, manholes, storm drains; exports ROADS metadata for layout/tests.

**Testable when:**
- [ ] roads form a connected graph touching all 8 stage positions
- [ ] roundabout island radius is 4.5 m inside an 8.5 m painted ring
- [ ] sidewalks are raised 0.12 m with kerbs
- [ ] no texture seams or z-fighting in screenshot
- [ ] potholes/puddles are flat decals that do not block walking

**Verify.** npm test -- tests/world.test.js && screenshot  
**Depends on.** #2, #8

### [x] 13 · MODEL · Parcel planner & block lots · `MODEL · BUILDING`

**Build.** src/render/world/parcels.js: four inner blocks, perimeter lots fronting each road with 1.5 m setbacks, reserved landmark plots (Kencom House, Hilton, Khoja Mosque, Theatre, Country Bus), deterministic seeded variation of width/depth/floors, exported lot list + collision boxes.

**Testable when:**
- [ ] at least 25 buildable lots and zero overlapping footprints
- [ ] every lot faces a road and leaves >=3 m sidewalk
- [ ] landmark reservations are excluded from shop-house lots
- [ ] same seed → identical lot list
- [ ] all lots lie inside the walkable ring

**Verify.** npm test -- tests/world.test.js  
**Depends on.** #5, #12

### [x] 14 · MODEL · Shop-house building kit · `MODEL · BUILDING`

**Build.** src/render/world/buildings.js: buildShophouse(lot, rng) — ground-floor shopfront (glass, door, awning, signboard), upper windows, balconies, ledges, roof parapet, water tank + AC units, facade colours from palette; 8 seeded variants and collision box.

**Testable when:**
- [ ] 8 distinct variants exist and are picked by seed
- [ ] each building has a shopfront at street level with a readable sign
- [ ] heights range 12–28 m across the kit
- [ ] every building returns its collision AABB
- [ ] screenshot shows no floating or overlapping blocks

**Verify.** browser + tests/world.test.js  
**Depends on.** #2, #13

### [x] 15 · MODEL · KICC tower landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildKICC() — 25-floor cylindrical shaft with window bands, podium block, flared cone roof + helipad ring, spire; placed NE outside the ring at ~(90, -90), 78 m tall.

**Testable when:**
- [ ] landmark registry contains 'kicc'
- [ ] height is 75–85 m, top has cone + spire
- [ ] visible from Kencom in a screenshot
- [ ] no collision hole inside walkable area

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #12

### [x] 16 · MODEL · Hilton Nairobi landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildHilton() — stepped curved tower (18 floors), entrance canopy, glass banding, rooftop 'HILTON' letters facing City Hall Way; NE block north edge.

**Testable when:**
- [ ] registry has 'hilton'
- [ ] rooftop sign reads HILTON
- [ ] entrance canopy + columns exist
- [ ] shadowed facade still readable at golden hour

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #14

### [x] 17 · MODEL · Kencom House landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildKencomHouse() — 9-storey office slab on the SW block's north edge, vertical fins, clock face, 'KENCOM HOUSE' roof sign, arcade at ground level facing the stage.

**Testable when:**
- [ ] registry has 'kencomHouse'
- [ ] roof sign reads KENCOM HOUSE
- [ ] clock hands are present
- [ ] faces Tom Mboya / City Hall Way corner

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #14

### [x] 18 · MODEL · Jeevanjee Gardens landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildJeevanjee() — low stone wall with gates, lawn, criss-cross paths, centre fountain, jacaranda + palm clusters, benches; sits in the NW block interior.

**Testable when:**
- [ ] registry has 'jeevanjee'
- [ ] >= 8 trees and a fountain exist
- [ ] paths cross at the fountain
- [ ] walkable through the gates, not through the wall

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #12

### [x] 19 · MODEL · Kenya National Theatre landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildTheatre() — long low hall, column colonnade, shallow steps, red marquee sign 'KENYA NATIONAL THEATRE', side fly-tower; NW block.

**Testable when:**
- [ ] registry has 'theatre'
- [ ] marquee text present
- [ ] colonnade has >= 6 columns
- [ ] steps lead up to the entrance

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #14

### [x] 20 · MODEL · Khoja Mosque landmark · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildKhojaMosque() — white prayer hall, arched entrance, two minarets with balconies, green dome, low boundary wall; NE block corner by the roundabout.

**Testable when:**
- [ ] registry has 'khoja'
- [ ] two minarets and one dome
- [ ] entrance arch faces the roundabout
- [ ] white material uses cream palette token

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #14

### [x] 21 · MODEL · Country Bus & Railway terminus · `MODEL · BUILDING`

**Build.** src/render/world/landmarks.js: buildTerminus() — long open shed with steel truss roof, 6 bus bays marked on the tarmac, station clock, 'COUNTRY BUS STATION' sign, ticket kiosk, low platform; SE block.

**Testable when:**
- [ ] registry has 'terminus'
- [ ] 6 marked bays and a roof with trusses
- [ ] sign text present
- [ ] bays are large enough for a matatu model

**Verify.** browser landmark check + screenshot  
**Depends on.** #2, #12

### [x] 22 · MODEL · Street furniture A · `MODEL · STREET`

**Build.** src/render/world/streetKit.js: builders for streetlight (lamp glows at night), trafficLight (red/amber/green, junction placement), bollard, bin, bench, hydrant, signpost, planter; deterministic instanced placement along kerbs.

**Testable when:**
- [ ] >= 24 streetlights, >= 4 traffic lights, >= 20 bollards placed
- [ ] streetlight heads become emissive at night
- [ ] no prop stands in the driving lanes
- [ ] builders return named groups for testing

**Verify.** browser count check + night screenshot  
**Depends on.** #2, #12

### [x] 23 · MODEL · Matatu stage kit · `MODEL · STREET`

**Build.** src/render/world/stages3d.js: for each stage in stages.js build a shelter/canopy, stage sign board with stage name + route numbers, sacco timetable board, queue rails, stage flag, and a painted stage number on the kerb.

**Testable when:**
- [ ] 8 stage set-dressed groups exist at exact stage positions
- [ ] each sign board lists the stage's route numbers
- [ ] shelter roofs do not overlap any building
- [ ] flag colour differs per stage

**Verify.** browser stage check + screenshot  
**Depends on.** #2, #8, #12

### [x] 24 · MODEL · Street commerce kit · `MODEL · STREET`

**Build.** src/render/world/commerce.js: buildKiosk (corrugated shack, hatch, sign), hawker table + umbrella, mango cart, roasted-maize stand (smoke curl), newspaper stand, phone-charging kiosk, shoe-shine stool; placed on sidewalks with collision boxes.

**Testable when:**
- [ ] >= 10 commerce props placed
- [ ] solid props register a collision box
- [ ] umbrella colours come from the palette
- [ ] kiosk signs carry short readable labels

**Verify.** browser count check + screenshot  
**Depends on.** #2, #12

### [x] 25 · MODEL · Murals & graffiti walls · `MODEL · STREET`

**Build.** src/render/world/murals.js: canvas-textured mural panels (4×2 m and 6×3 m) applied to blank walls: 'NO RUSH', matatu silhouette with wings, Nairobi skyline, 'TAO', geometric sunburst, 'SHUKA'; 10 seeded designs.

**Testable when:**
- [ ] 10 distinct mural textures generated
- [ ] at least 6 murals visible on walls in the CBD
- [ ] murals are double-sided panels offset 2 cm from walls
- [ ] no text spelling errors

**Verify.** browser texture check + screenshot  
**Depends on.** #2, #14

### [x] 26 · MODEL · Signage & billboards · `MODEL · STREET`

**Build.** src/render/world/signage.js: street signs (TOM MBOYA ST, CITY HALL WAY, KENYATTA AVE, KENCOM WAY), billboard frames with ad panels (matatu-themed, palette-coloured), shop sign strips, hanging route boards.

**Testable when:**
- [ ] 4+ street name signs at correct road positions
- [ ] >= 4 billboards on rooftops or poles
- [ ] all sign textures generated at runtime with no external assets
- [ ] signs legible in golden-hour screenshot

**Verify.** browser check + screenshot  
**Depends on.** #2, #12

### [x] 27 · MODEL · Trees & greenery kit · `MODEL · STREET`

**Build.** src/render/world/greenery.js: buildJacaranda (purple canopy), buildPalm, buildFlameTree (orange-red), buildHedge, buildPlanter; deterministic placement on sidewalks, Jeevanjee Gardens and the roundabout island.

**Testable when:**
- [ ] 4 tree species builders exist
- [ ] >= 30 trees placed across the city
- [ ] roundabout island has a planted centre
- [ ] trees are instanced or share geometry for performance

**Verify.** browser count check + screenshot  
**Depends on.** #2, #12

### [x] 28 · MODEL · Matatu interior · `MODEL · MATATU`

**Build.** src/render/matatuInterior.js: buildInterior(def) — floor, side walls, ceiling, 14 seats (2 + 4 rows of 3) with seat-pattern textures and headrests, chrome handrails and hanging tassels, LED ceiling strips in glowColor, front cab with dashboard/steering wheel/windscreen, driver (dere) and conductor (makanga) low-poly figures, subwoofers, small rear screen, side windows, SEAT anchor + CAMERA_SEAT transform.

**Testable when:**
- [ ] exactly 14 passenger seats built
- [ ] seat cushions use def's seat pattern texture
- [ ] LED strips are emissive in def.glowColor
- [ ] camera seat anchor places an eye at ~1.55 m looking forward
- [ ] interior fits inside the exterior body (width <= 1.85 m, no poke-through)

**Verify.** browser interior check + screenshot  
**Depends on.** #2, #7, #10

### [x] 29 · MODEL · Seat fabric pattern generator · `MODEL · MATATU`

**Build.** src/render/patterns.js: makeSeatPattern(def) → CanvasTexture; 10 pattern families (kikoi stripes, waves, leaves, chevron, checker, stars, equalizer, flames, feathers, disco tiles) rendered in the matatu's seat colours; cached by def id.

**Testable when:**
- [ ] every catalog seatPattern maps to a generator family
- [ ] all 24 generated patterns are unique
- [ ] patterns repeat seamlessly (tileable edges)
- [ ] seat colours come from the matatu definition

**Verify.** browser texture check  
**Depends on.** #2, #7

### [x] 30 · MODEL · Matatu decor variants & rarity trims · `MODEL · MATATU`

**Build.** src/render/matatuDecor.js: decor builders keyed by def.decor — roofLuggage, bullBar, curtains, tassels, spoiler, chromeRims, goldTrim (legendary), discoBall, neonTubes, sunStrip banner; applied by buildMatatu per rarity.

**Testable when:**
- [ ] each decor key maps to a builder function
- [ ] legendary matatus carry gold trim and extra neon
- [ ] Dere wa Disco has a disco ball
- [ ] decor never blocks the side door opening path

**Verify.** browser modelReport() + screenshot  
**Depends on.** #10, #11

### [x] 31 · MODEL · Background traffic · `MODEL · VEHICLE`

**Build.** src/render/world/traffic.js: builders for plainMatatu (white + yellow stripe), car, bodaBoda (motorcycle with rider), lorry, cityBus; 2 loops of slow-moving ambient traffic on lanes (no collisions with player) + parked examples.

**Testable when:**
- [ ] 5 ambient vehicle types exist
- [ ] ambient vehicles never share ids with the 24 collectibles
- [ ] traffic follows the left lane and wraps without popping visibly
- [ ] >= 8 ambient vehicles present

**Verify.** browser count check + screenshot  
**Depends on.** #2, #12

### [x] 32 · MODEL · Pedestrians & crowd · `MODEL · CHARACTER`

**Build.** src/render/world/people.js: buildPerson(seed) with varied skin tones, outfits, shapes; walk cycle along sidewalk waypoint paths; idle clusters at each stage; makanga hailers with caps; ~24–36 people total.

**Testable when:**
- [ ] at least 6 outfit/skin combinations exist
- [ ] walking people have a visible leg/arm swing animation
- [ ] crowds stand on sidewalks, not in roads
- [ ] each stage has at least 2 waiting people

**Verify.** browser count check + screenshot  
**Depends on.** #2, #12

### [x] 33 · MODEL · Sky, sun/moon, clouds & Ngong Hills · `MODEL · ENVIRONMENT`

**Build.** src/render/world/sky.js: gradient sky dome (3-stop sunset bands per clock phase from clock.js), sun/moon discs, flat stylised cloud clusters, distant Ngong Hills silhouette to the south-west, stars at night, matching fog and hemisphere light.

**Testable when:**
- [ ] sky gradient changes for morning/midday/golden/night
- [ ] sun and moon are separate objects with correct phase visibility
- [ ] Ngong Hills silhouette exists on the horizon
- [ ] stars appear only at night

**Verify.** browser phase screenshots (golden + night)  
**Depends on.** #2, #5

### [x] 34 · MODEL · Rare & Mythic effect kits · `MODEL · MATATU`

**Build.** src/render/matatuFx.js: attachFx(group, def) — underglow additive plane, goldShimmer, smokePuffs (animated sprites), sparkle particles, ghostGlass (translucent body + ice glow for Ghost of Ngong Road), rainbowPulse (Nairobi Star), all driven by def.fx and animated in the loop.

**Testable when:**
- [ ] every fx key in the catalog has a builder
- [ ] ghost opacity is < 0.8 and > 0.3
- [ ] rainbow pulse cycles hue over time
- [ ] fx can be disposed without leaking geometries

**Verify.** browser night screenshot of a legendary  
**Depends on.** #2, #11, #30

### [x] 35 · MODEL · Hero Kencom stage canopy · `MODEL · STREET`

**Build.** src/render/world/heroStage.js: curved barrel canopy on steel posts, illuminated 'KENCOM STAGE' fascia, route board listing 46K · 46Y · 7C · 111, ticket booth, benches, crowd, queue rails, flower seller; placed at the Kencom stage position.

**Testable when:**
- [ ] hero stage group exists at Kencom
- [ ] route board lists all four routes
- [ ] canopy covers the queue area but not the road lane
- [ ] reads clearly in the golden-hour screenshot

**Verify.** browser check + screenshot  
**Depends on.** #2, #8, #19

### [x] 36 · MODEL · City edge & skyline ring · `MODEL · ENVIRONMENT`

**Build.** src/render/world/skyline.js: ring of low-detail backdrop buildings outside the ring road, distant skyline cards, boundary planters/barriers at the walkable limit, placement of KICC so it crowns the skyline; world bounds constant exported.

**Testable when:**
- [ ] player cannot walk past the boundary (|x|,|z| <= 84)
- [ ] >= 16 backdrop buildings around the ring
- [ ] backdrop does not z-fight with ring road
- [ ] KICC is visible above the NE skyline

**Verify.** npm test -- tests/world.test.js + screenshot  
**Depends on.** #2, #12

---

## Phase 4 — Gameplay & interface

*Fares, boarding, seated rides, the Collector’s Book with sticker proof, HUD, audio, screens and night mode.*

### [x] 37 · Boarding interaction & fare economy · `GAME`

**Build.** src/game/interaction.js: nearestMatatu(playerPos, buses, 3.5 m), fareFor(def, hour) (base fare, +20% at night, rounded to KES 10), canAfford, board() deducts fare and starts a ride; contextual prompt text.

**Testable when:**
- [ ] interaction radius 3.5 m picks the closest matatu only
- [ ] night fare is 1.2× base rounded to 10
- [ ] boarding with insufficient funds is refused with a clear message
- [ ] wallet is debited exactly once per boarding
- [ ] prompt names the matatu, route and fare

**Verify.** npm test -- tests/economy.test.js  
**Depends on.** #4, #5, #7, #9

### [x] 38 · Ride mode: seated POV, drive loop & alight · `GAME`

**Build.** src/game/ride.js state machine (IDLE → BOARDING → RIDING → ARRIVED) with elapsed time, min ride 10 s, progress; src/render/rideView.js seats the camera at CAMERA_SEAT, allows look-around and head bob, plays door close/open, moves the bus along its loop, shows SHUKA prompt, then alights at the stage and awards the sticker.

**Testable when:**
- [ ] state machine transitions are legal and tested
- [ ] bus follows its loop and returns to the stage
- [ ] camera is inside the bus body at eye height 1.5–1.6 m
- [ ] alighting before 10 s does not award a sticker
- [ ] alighting after 10 s records the ride once

**Verify.** npm test -- tests/ride.test.js && browser ride check  
**Depends on.** #6, #8, #28, #37

### [x] 39 · Collector's Book UI · `UI`

**Build.** src/ui/book.js: full-screen album overlay with 24 sticker slots (6×4 desktop, 1–2 columns mobile), locked silhouette + rarity hint + where-to-find hint, unlocked sticker SVG, progress bar and per-rarity counts, filter chips (All / Found / Missing / rarity), detail panel with slogan/route/fare/times ridden, close on B/Esc/backdrop.

**Testable when:**
- [ ] all 24 catalog entries render either locked or unlocked
- [ ] locked slots never leak the name
- [ ] progress text matches ridden count
- [ ] filters show exactly the right subset
- [ ] B opens, Esc closes, focus returns to the game

**Verify.** npm test -- tests/collection.test.js + browser screenshot  
**Depends on.** #4, #37

### [x] 40 · Sticker generator & print proof · `UI`

**Build.** src/ui/sticker.js: stickerSvg(def, record) returns standalone SVG (scalloped die-cut star frame in rarity colours, matatu name, route pill, slogan, seat-pattern swatch, palette chips, PROOF OF RIDE ribbon, date, ride count). Print stylesheet hides the game and lays out the book sheet.

**Testable when:**
- [ ] SVG is well-formed and contains name, route, slogan, 'PROOF OF RIDE'
- [ ] 24 stickers are pairwise distinct
- [ ] rarity frame colour matches palette.rarity
- [ ] record date/count render when present
- [ ] print preview shows only the book sheet

**Verify.** npm test -- tests/sticker.test.js  
**Depends on.** #2, #7, #4

### [x] 41 · HUD & minimap · `UI`

**Build.** src/ui/hud.js + src/render/minimap.js: wordmark, stage + clock chip, KES wallet, collection progress chip (opens book), bottom interaction prompt, sticker toast, controls hints; canvas minimap with roads, roundabout, stages, bus blips in rarity colours, player arrow.

**Testable when:**
- [ ] HUD updates wallet/clock/progress on state change
- [ ] prompt hides when nothing is in range
- [ ] minimap draws roads, 8 stages, bus blips, player arrow
- [ ] toast shows on new sticker only
- [ ] layout works at 1280×720 and 390×844

**Verify.** browser HUD screenshot  
**Depends on.** #4, #37, #39

### [x] 42 · Audio: synthesized matatu soundscape · `SYSTEM`

**Build.** src/audio/audio.js: WebAudio graph started on first gesture; two-tone horn, engine oscillator tied to speed, 4-bar bass/kick/hat loop during rides, street ambience, sticker stamp arpeggio, UI click; master gain + mute persistence.

**Testable when:**
- [ ] audio context is only created after a user gesture
- [ ] mute toggles master gain and persists in settings
- [ ] engine pitch follows bus speed
- [ ] pure note/pattern helpers are unit-tested
- [ ] no console errors when audio unsupported

**Verify.** browser: press M, check state + tests/palette.test.js  
**Depends on.** #2, #4

### [x] 43 · Title, onboarding, pause & settings · `UI`

**Build.** src/ui/screens.js: title screen (big 'GRAND MATATU RIDE' wordmark over the sunset sky, subtitle 'Ride them all. Even the rare ones.', Start/Continue, How to Play), pause menu (Resume, Collector's Book, Mute, Reset collection with confirm), first-time control hints.

**Testable when:**
- [ ] Start enters the world and hides the title
- [ ] Continue appears only when a save exists
- [ ] How to Play lists move/camera/interact/book controls
- [ ] Reset collection requires confirmation and clears only ride records
- [ ] Esc toggles pause without losing position

**Verify.** browser screen screenshots  
**Depends on.** #1, #4, #39

### [x] 44 · Night mode & day/night cycle · `GAME`

**Build.** src/game/time.js + hooks in renderer: clock advances during play, phase changes retint sky/fog/lights, switch on streetlights and window glow, strengthen LED/underglow, re-roll night-only legendary/mythic spawns at stages, debug key T advances 2 hours.

**Testable when:**
- [ ] crossing 17:00→20:00 changes sky, fog and streetlights
- [ ] night-only matatus appear only after 20:00
- [ ] pressing T advances the clock and triggers re-roll when phase changes
- [ ] HUD clock shows phase name
- [ ] screenshots at golden hour and night both look intentionally graded

**Verify.** npm test -- tests/rng.test.js + screenshots  
**Depends on.** #5, #9, #33

---

## Phase 5 — Integration, QA & publish

*Assemble the world, check it in a real browser, tune it, document it, ship it.*

### [x] 45 · Main world assembly · `GAME`

**Build.** src/main.js + src/render/world/world.js: build ground, parcels, 25+ shophouses, landmarks, street kits, sky, skyline, traffic, people; instantiate 8 stage slots of collectible matatus; collision list; spawn player at Kencom; start loop; expose window.__GMR debug API (/boardNearest/, /openBook/, /setTime/, /teleport/, /modelReport/, /state/).

**Testable when:**
- [ ] page loads with zero console errors
- [ ] all eight stages have at least one collectible matatu
- [ ] player spawns on the Kencom sidewalk facing the stage
- [ ] 60 fps target with draw calls under 900
- [ ] window.__GMR debug API present

**Verify.** browser load + screenshot  
**Depends on.** #6, #9, #12, #13, #14, #15, #16, #17, #18, #19, #20, #21, #22, #23, #24, #25, #26, #27, #28, #29, #30, #31, #32, #33, #34, #35, #36, #41

### [x] 46 · Route driving: follow loops, stop, open doors · `GAME`

**Build.** src/render/busDriver.js: CatmullRomCurve3 loops from routes.js, speed profile (accelerate, cruise 7 m/s, slow into stops), left-lane placement from curve tangent, wheel spin, body roll, door open/close at stage, conductor call text ('TAO! SHUKA!'), bus returns to its parked pose and spawn slot re-rolls.

**Testable when:**
- [ ] bus returns to its exact start pose after one loop
- [ ] tangent orientation keeps the bus on the left lane
- [ ] door is open while parked and closed while moving
- [ ] wheels rotate proportionally to distance travelled
- [ ] spawn slot re-rolls with a new seed after a completed ride

**Verify.** browser ride loop check + tests/ride.test.js  
**Depends on.** #8, #10, #38

### [x] 47 · Logic test suite · `QA`

**Build.** tests/*.test.js covering prompts, palette, rng/clock, state, catalog, stages/routes, spawn, economy, ride state machine, collection, sticker, world layout, player collision; scripts/verify-prompts.mjs enforces the 50-prompt / 27-model contract.

**Testable when:**
- [ ] npm test reports >= 60 passing tests and 0 failures
- [ ] tests run in under 10 s
- [ ] prompt contract test asserts 50 prompts and >= 25 model prompts
- [ ] no test depends on network or a browser

**Verify.** npm test  
**Depends on.** #1, #2, #4, #5, #6, #7, #8, #9, #13, #37, #38, #40

### [x] 48 · Browser smoke pass & screenshot evidence · `QA`

**Build.** scripts/smoke.md checklist + docs/QA.md: run the app in Chromium, capture title, golden-hour city, matatu close-up, interior ride, collector's book, night city and legendary night spawn screenshots; check console clean; record results.

**Testable when:**
- [ ] no uncaught console errors or 404s
- [ ] board→ride→shuka produces a sticker in the book
- [ ] save survives a page reload
- [ ] screenshots for all 7 states stored in docs/screenshots/
- [ ] QA.md records pass/fail per step

**Verify.** browser_exec screenshots + docs/QA.md  
**Depends on.** #45, #46

### [x] 49 · Performance & visual polish · `QA`

**Build.** Audit geometry counts, share materials/geometries, instance streetlights/trees/people where cheap, cap texture sizes at 512, tune posterize levels/saturation/vignette, shadow map size, pixel ratio cap, and record renderer.info stats.

**Testable when:**
- [ ] renderer.info.render.calls < 1800 for a full frame (measured v0.3: 1,126 at the 17:15 title, 1,386 at night at Kencom, 1,388 night riding after reload; up to ~1,750 while riding a long bus at night with every kit on — 1,077 at the title before the v0.2 extras)
- [ ] geometries/materials reused (no per-frame allocations in the loop) — bakeStatic() and compactStaticMeshes() keep geometries ≈ 840–1,430 and textures ≈ 42–213
- [ ] posterisation visible but colours stay readable (compare docs/screenshots/02-city-golden.png)
- [ ] stats exposed via window.__GMR.stats() (fps, calls, triangles, geometries, textures)
- [ ] numbers recorded in docs/QA.md and docs/ARCHITECTURE.md

**Verify.** browser probe window.__GMR.stats()  
**Depends on.** #3, #45

### [x] 50 · README, docs & publish · `DOCS`

**Build.** README.md (hero, badges, what you can do, how to play, the 24 matatus, the 50-prompt map, quick start, tech section), docs/ARCHITECTURE.md, docs/STYLE-GUIDE.md, docs/QA.md, final Project_state.md, git tag v0.1.0, push to origin main.

**Testable when:**
- [ ] README quick start works from a clean clone
- [ ] badges match real test count and build status
- [ ] Project_state.md has no stale 'next step'
- [ ] git status is clean and origin/main == HEAD
- [ ] all docs referenced by README exist in the repo

**Verify.** git ls-remote origin main == git rev-parse HEAD  
**Depends on.** #47, #48, #49

---

## Phase 6 — v0.2: Mtindo Wako (your look)

*Skin tones, hair, clothes, hats, shoes and bags for the rider, a live customization menu, and a dressing-room camera with three ways in.*

### [x] 51 · Rider look catalog & save model · `DATA`

**Build.** src/data/look.js: LOOK_OPTIONS with 8 named skin tones (light to deep), 5 hair styles (short, afro, locs, fade, bald), 6 hair colours, 3 top styles (tee, jacket, hoodie) × 12 colours, 7 trouser colours, 5 hats (none, cap, beanie, bucket, headwrap) × 6 colours, 5 shoe colours and 4 bags (none, small, big, sling) × 5 colours; DEFAULT_LOOK; sanitizeLook(raw); randomLook(rng); lookKey(look). Add `look` to the save state (version 2) and sanitise it in deserialize().

**Testable when:**
- [ ] every option colour is a valid hex and every option id is unique
- [ ] sanitizeLook keeps valid fields, replaces invalid or missing ones with defaults and never mutates its input
- [ ] randomLook with the same rng seed is deterministic and always returns a valid look
- [ ] a version-1 save without `look` loads with DEFAULT_LOOK; a corrupt look falls back to defaults
- [ ] saving and loading round-trips the look exactly
- [ ] at least 8 skin tones spanning light to deep tones exist

**Verify.** npm test -- tests/look.test.js  
**Depends on.** #2, #4

### [x] 52 · MODEL · Customizable rider avatar · `MODEL · CHARACTER`

**Build.** src/render/player.js: buildRider(look) → { group, setLook(look), setWalk(...) } with head + hands in the chosen skin tone, five hair styles, three top styles (tee / jacket with collar & zip / hoodie with hood), trousers, shoes, five hat styles, four bags; setLook swaps the meshes in place (disposes old geometry) and keeps the walk cycle.

**Testable when:**
- [ ] all 8 skin tones and every clothing colour change the rendered materials
- [ ] 5 hair styles and 5 hat styles each produce a distinct named part
- [ ] setLook() replaces parts without recreating the group and disposes old geometry
- [ ] the whole rider stays under 1,000 triangles and ≤ 36 meshes (measured: default 568 tris / 24 meshes, worst case 932 tris / 33 meshes)
- [ ] default look renders the same outfit as DEFAULT_LOOK
- [ ] browser: riderReport() lists parts for any look

**Verify.** browser: window.__GMR.riderReport(look) + screenshot  
**Depends on.** #6, #51

### [x] 53 · Personal customization menu — Mtindo Wako · `UI`

**Build.** src/ui/wardrobe.js + CSS: right-hand panel titled 'MTINDO WAKO · your look' with tabs Skin / Hair / Top / Pants / Hat / Shoes / Bag, colour swatches and style chips built from LOOK_OPTIONS, selection rings, live preview via onPreview(look), Randomise, Reset and Done buttons, Esc to close.

**Testable when:**
- [ ] all 7 tabs render every option in LOOK_OPTIONS (swatch counts match the catalog)
- [ ] clicking a swatch updates the live rider immediately and moves the selection ring
- [ ] Randomise changes at least one field and always yields a sanitized look
- [ ] Reset restores DEFAULT_LOOK
- [ ] Done / Esc closes the panel and returns to the previous screen
- [ ] layout fits 1280×720 and a 390 px-wide viewport

**Verify.** browser smoke: open wardrobe, click swatches, close + screenshot  
**Depends on.** #52, #43

### [x] 54 · Wardrobe camera, entry points & persistence · `GAME`

**Build.** src/main.js: game mode 'wardrobe' with a turntable close-up camera that picks an unobstructed angle around the rider (raycast against solids and parked buses); entry from a title-screen button, a pause-menu button and the C key while playing; avatar shown during preview; instant save; closing returns to title / playing / paused as appropriate; state.look applied on load.

**Testable when:**
- [ ] camera stands 2.6–3.8 m from the rider with no wall, kiosk or bus between them
- [ ] the avatar is visible whether the menu is opened from the title screen or from play
- [ ] closing returns to exactly the screen you came from (title, pause menu or the street)
- [ ] a look change survives a page reload
- [ ] C is ignored while another overlay is open and Esc closes the wardrobe first
- [ ] pause and title menus both expose a Customize Rider button

**Verify.** browser smoke: wardrobe open/change/close/reload + npm test -- tests/look.test.js  
**Depends on.** #4, #52, #53

---

## Phase 7 — v0.2: more to see (5 object prompts)

*Five new sets of objects for the city: a pavement market corner, a matatu service bay, a pedestrian footbridge, a roundabout monument with clock pillar and flags, and a street-food court with string lights.*

### [x] 55 · MODEL · Mkokoteni handcarts, water bowser & market stalls · `MODEL · STREET`

**Build.** src/render/world/extras.js (market cluster) + src/game/extrasPlan.js: three produce stalls with striped awnings and crates, two mkokoteni handcarts loaded with sacks, a bowser trailer with jerrycan stacks, a sugarcane juicer stand and a coconut stand on the Tom Mboya east pavement near Odeon.

**Testable when:**
- [ ] at least 8 object groups placed from extrasPlan (3 stalls, 2 handcarts, 1 bowser, 2 stands)
- [ ] every placement is on a slab, inside the walkable bounds, ≥2 m from existing commerce pitches and ≥5 m from stage signs and bays
- [ ] the three stalls have distinct awning colours
- [ ] bowser, handcarts and stalls add collision solids (player cannot walk through)
- [ ] screenshot from the pavement shows the market corner

**Verify.** npm test -- tests/extras.test.js + browser screenshot  
**Depends on.** #2, #12

### [x] 56 · MODEL · Matatu service bay · `MODEL · STREET`

**Build.** src/render/world/extras.js (service bay) at (20, 52) in the SE block: matatu shell on axle stands (primer + one painted panel), three tyre stacks, oil drums, jack, ramps, tool cart, workbench, bucket and hose coil, small canopy and a 'TYRE REPAIR · WASH' sign.

**Testable when:**
- [ ] cluster occupies its planned footprint and does not cross x=24 (terminus) or any lot
- [ ] shell + ≥6 tyres + 3 drums + workbench + canopy exist as named parts
- [ ] shell, tyre stacks and drums register collision solids
- [ ] sign text reads TYRE REPAIR · WASH
- [ ] screenshot from the south ring pavement shows the bay

**Verify.** npm test -- tests/extras.test.js + browser screenshot  
**Depends on.** #2, #12

### [x] 57 · MODEL · Pedestrian footbridge over Tom Mboya Street · `MODEL · STREET`

**Build.** src/render/world/extras.js (footbridge) at z=-63: deck spanning x=-13.5..13.5 with 5.4 m clearance over the road, stairs down on both pavements, four piers, railing posts, a corrugated roof strip, banner and two matatu mural panels.

**Testable when:**
- [ ] deck spans the full carriageway plus both pavements (27 m) and clears the road by ≥5 m
- [ ] stairs land on both slabs and piers stand on pavement, never in a traffic lane
- [ ] the two inner piers add collision solids
- [ ] banner text and two mural panels are present
- [ ] screenshot from the Odeon side shows the bridge over the street

**Verify.** npm test -- tests/extras.test.js + browser screenshot  
**Depends on.** #2, #12

### [x] 58 · MODEL · Roundabout monument, clock pillar & flags · `MODEL · BUILDING`

**Build.** src/render/world/extras.js (civic cluster): stone plinth with a bronze-style abstract monument + plaque on the roundabout island, a 4.4 m clock pillar with hands on the SW pavement corner of the roundabout, and four flagpoles with animated black/red/green flags at the slab corners.

**Testable when:**
- [ ] monument sits within the roundabout island (radius < 4.2 m) and leaves the jacaranda visible
- [ ] clock pillar shows clock faces with hour and minute hands
- [ ] four flagpoles carry tri-band flags whose wave phase changes over time
- [ ] clock pillar and plinth register collision solids; the island monument does not block the ring lane
- [ ] visible in a golden-hour screenshot looking at the roundabout

**Verify.** npm test -- tests/extras.test.js + browser screenshot  
**Depends on.** #2, #12

### [x] 59 · MODEL · Corner food court with string lights · `MODEL · STREET`

**Build.** src/render/world/extras.js (food court) on the SE block's City Hall Way pavement east of Ambassadeur (≈ 59.5, 11.4): nyama choma grill with animated smoke, chapati & chai stall, roast-maize stand, four tables with chairs, two poles carrying catenary string lights (bulbs on at night), menu board and litter bin.

**Testable when:**
- [ ] 3 stalls, 4 tables, ≥8 chairs and ≥8 bulbs are placed from extrasPlan
- [ ] bulbs are dark by day and glow at night (material colour switches with the phase)
- [ ] all placements sit on a slab, inside bounds and ≥5 m from the Ambassadeur stage sign and bay
- [ ] stall and table footprints register collision solids
- [ ] day and night screenshots show the court lit and unlit

**Verify.** npm test -- tests/extras.test.js + browser screenshot  
**Depends on.** #2, #12, #44

---

## Phase 8 — v0.3: the city never sleeps

*A slow four-palette day cycle (Dawn, Midday, Evening Twilight, Night), six more building types, two new matatu body styles and eight new buses, night light kits for every bus, ten new businesses, a 32-sticker book, and the release pass.*

### [x] 60 · Four-palette day cycle · `DATA`

**Build.** src/data/daycycle.js: PALETTES for dawn / midday / twilight / night — label, skyTop, skyMid, skyBottom, fog, fogNear, fogFar, sun, sunPos, sunIntensity, hemiSky, hemiGround, hemi, ambient, starOpacity, lightsOn, exposure, grade {saturation, contrast, vignette}; a KEYFRAMES timeline; dayPaletteAt(hour) blends neighbouring keyframes with smoothstep into one palette-shaped object (all colours as hex strings) plus phase & nextLabel; dayPhaseForHour(hour) → dawn | midday | twilight | night; DAY_CYCLE_SECONDS = 1920 (32 real minutes per day) and HOURS_PER_SECOND = 24 / 1920. clock.js re-exports the phase helpers so the game still has one clock.

**Testable when:**
- [ ] all four palettes carry the same key set, every colour is valid hex, and skyTop / skyMid / skyBottom differ within each palette and across the four
- [ ] dayPhaseForHour boundaries are exact: night below 5:00, dawn 5:00–9:00, midday 9:00–16:00, twilight 16:00–20:00, night from 20:00
- [ ] dayPaletteAt returns the exact palette at its keyframe hours and a smooth blend between them (no NaN, blended colours differ from both ends, midpoints stay perceptually between the neighbours)
- [ ] one full day is 32 real minutes (DAY_CYCLE_SECONDS = 1920, HOURS_PER_SECOND = 0.0125); the blended palette is continuous across 5:00, 9:00, 16:00 and 20:00 (no step in sunIntensity or fog colour)
- [ ] lightsOn is true for twilight and night keyframes only; starOpacity is ≥ 0.9 for night, 0 at midday, and small-positive at dawn
- [ ] dayPhaseLabel(hour) returns Dawn | Midday | Evening Twilight | Night

**Verify.** npm test -- tests/daycycle.test.js  
**Depends on.** #2, #5

### [x] 61 · Slow day-cycle integration & HUD · `GAME`

**Build.** main.js: the clock advances at HOURS_PER_SECOND (previously 0.04 h/s); world.applyPalette(p) replaces applyHour and sets sky dome colours, sun position/colour/intensity, hemisphere and ambient fill, fog colour/near/far, tone-mapping exposure, street lights, v0.2 extras bulbs, matatu night lights and grade saturation/vignette; sky.js consumes a palette object; HUD clock chip reads 'HH:MM · Phase'; T jumps +2 h; spawn hours follow the night palette (20:00–05:00); __GMR.dayReport().

**Testable when:**
- [ ] one second of play advances at most 0.013 h — a full day takes 32 minutes, not 10
- [ ] setTime 6:30 / 12:00 / 18:00 / 23:00 gives dayReport phases dawn / midday / twilight / night with different skyTop, fog, sun colour, lightsOn and grade saturation
- [ ] blending is continuous: a 16:00→20:00 sweep changes sunIntensity and fog colour smoothly with no jump at 17:00 or 20:00
- [ ] street lamps, extras bulbs and every matatu's night lights switch on exactly when lightsOn flips and off by day
- [ ] the HUD clock shows the phase label ('18:00 · Evening Twilight'); the title screen chip and T key still work
- [ ] night-only matatus spawn only while the phase is night (20:00–05:00)

**Verify.** browser dayReport + npm test -- tests/daycycle.test.js tests/spawn.test.js  
**Depends on.** #5, #60

### [x] 62 · MODEL · Building types A — go-down, arcade & parking silo · `MODEL · BUILDING`

**Build.** src/render/world/buildings.js + src/game/layout.js: lot.kind assignment (shophouse / godown / arcade / silo / tower / clinic / school) for the 25 seed-’nairobi’ lots; buildGodown (low warehouse, roller shutter, crates, corrugated roof, loading bay), buildArcade (two-storey with arched colonnade veranda, hanging shop signs, balustrade), buildParkingSilo (3–4 open concrete decks, columns, ramp, 4 parked cars); buildLotBuilding(lot) dispatcher used by world.js.

**Testable when:**
- [ ] computeLots() assigns kinds deterministically and there are ≥3 godowns, ≥4 arcades and ≥2 silos among the lots
- [ ] each builder fills its lot footprint (w × d) and names its parts: godown has 'shutter' + 'crates', arcade has a 'colonnade' with ≥4 arches + 'sign', silo has ≥3 'deck' slabs + 'ramp' + ≥3 'car' parts
- [ ] heights stay honest: godown ≤ 2 floors, every lot keeps h = floors × 4, footprints are unchanged so collisionSolids stays one AABB per lot
- [ ] no lot overlaps a landmark or another lot (existing layout tests still pass)
- [ ] pavement screenshots show each of the three types clearly

**Verify.** npm test -- tests/buildings.test.js + browser screenshots  
**Depends on.** #2, #12

### [x] 63 · MODEL · Building types B — glass tower, clinic & school · `MODEL · BUILDING`

**Build.** src/render/world/buildings.js: buildTower (30–48 m, blue-violet glass curtain wall in a grid, spandrel bands, rooftop mast, windows switch to warm lit panes at night), buildClinic (white block with teal band, red-cross sign, entrance canopy, queue benches), buildSchool (long two-storey block, large windows, flagpole with flag, 'SCHOOL' sign, bell); kinds assigned in layout.js.

**Testable when:**
- [ ] lots include ≥2 towers (8–12 floors), ≥2 clinics and ≥1 school
- [ ] tower has a 'curtain' facade with ≥90% glass panels and a 'mast'; clinic has a 'cross' sign; school has 'flag' and 'sign' parts
- [ ] every building stays inside its lot footprint and keeps h = floors × 4; no overlap with landmarks
- [ ] tower windows glow at night (emissive or a lit-window material flips with the palette) while staying dark by day
- [ ] tests/buildings.test.js pins kinds, floors and footprints; buildingsReport() in the browser smoke asserts the part names ('curtain', 'mast', 'cross', 'flag', 'sign') and counts

**Verify.** npm test -- tests/buildings.test.js + browser screenshots  
**Depends on.** #2, #12, #61

### [x] 64 · MODEL · Matatu body styles — coaster 26 & long bus 32 · `MODEL · MATATU`

**Build.** src/data/bodies.js: BODIES { van (halfL 2.5, wheelZ 1.62, pitch 0.84, rows 4, seats 14), coaster (halfL 4.2, wheelZ 2.95, pitch 0.60, rows 8, seats 26), longbus (halfL 5.4, wheelZ 3.75, pitch 0.60, rows 10, seats 32) } with doorZ, doorW, pillarZs(body), rowZ(body, r), seatPlanFor(body); matatu.js derives every z from the body's halfL (chassis, body, window band, pillars, roof, nose, windscreen, board, liveries, rear, wheels, LED strips); matatuInterior.js derives floor, ceiling, sills, rails, tassel run, LED strips, seat rows and extra passengers from the body; the rider seat stays the row-2 centre seat.

**Testable when:**
- [ ] matatuSummary bbox z is 5.3–5.8 (van), 8.8–9.2 (coaster), 11.2–11.7 (longbus) with the same width ≈ 2.4 and height ≈ 2.84
- [ ] interiors report 14 / 26 / 32 seats (incl. driver); the camera seat stays at [0, 1.62, 0.88] for every style; ≥3 ceiling LED strips and 3 overhead rails span the full cabin
- [ ] every style has 4 wheels at ±wheelZ, a sliding door on +X at the same door z with a 1.05 m slide, and the E-key boarding prompt still works at its door
- [ ] a style keeps ≤ 70 meshes per bus; every interior stays under 2,600 triangles
- [ ] modelReport lists bodyStyle and seats per bus; screenshots show all three styles and a ride inside the long bus

**Verify.** npm test -- tests/bodies.test.js + browser + screenshots  
**Depends on.** #51, #52, #60

### [x] 65 · MODEL · Eight new matatus (32 in the catalog) · `MODEL · MATATU`

**Build.** src/data/matatus.js: eight new entries with bodyStyle: 'maji-bora' (common coaster, 111 Ngong, Railways, 'Maji Ya Uhai'), 'tao-giant' (common longbus, 34 Kasarani, Ngara, 'Tao Hadi Kasarani'), 'tusker-trail' (uncommon coaster, 106 Banana, Khoja, 'Twende Mbele'), 'eastleigh-giant' (uncommon longbus, 6 Eastleigh, Odeon, 'Taa Na Mwangaza'), 'chui-ya-usiku' (rare coaster, 23 Westlands, Odeon, 'Ukiiona Nenda'), 'kibera-giant' (rare longbus, 8 Kibera, Railways, 'Mtaa Wetu'), 'coast-royale' (epic coaster, 125 Ongata Rongai, Railways, 'Pwani Royal'), 'mfalme-wa-mitaa' (legendary longbus, 58 Buruburu, Ambassadeur, night-only, 'Mfalme Wa Mtaa'); rarity totals 8 / 7 / 7 / 5 / 4 / 1; book, stats and spawn all read from the 32-entry catalog.

**Testable when:**
- [ ] MATATUS has 32 unique ids and 32 unique names; rarity totals are common 8, uncommon 7, rare 7, epic 5, legendary 4, mythic 1
- [ ] at least 6 of the 8 new buses use coaster or longbus; every stage has ≥ 2 buses based there
- [ ] night-only set = 5 (four legendaries + the mythic); day buses never use spawnWindow night
- [ ] 2000 night spawn rolls see all 32 matatus; mythic stays under 2% of picks
- [ ] every entry has the full field set (colors, seat, motif, blurb, fare) and its motif exists in MATATU_MOTIFS
- [ ] catalog, sticker and collection totals read 32

**Verify.** npm test -- tests/catalog.test.js tests/spawn.test.js  
**Depends on.** #64

### [x] 66 · MODEL · Matatu night light decorations · `MODEL · MATATU`

**Build.** src/render/matatuLights.js (new): built with each bus — neon underglow strip under the sills, LED rope lines along both skirts and the roof edge, a lit rear slogan panel (emissive plate with the bus's slogan), glowing wheel rim rings; epic+ add ≥6 chasing party bulbs along the roofline, legendary/mythic add a tinsel star topper; setNightLights(group, on) shows/hides the kit and updateNightLights(group, t) animates the chase; matatu.js calls it, matatuSummary reports nightLights { kinds, count }, main.js flips them with the palette's lightsOn.

**Testable when:**
- [ ] every one of the 32 buses builds ≥ 4 night-kit parts: underglow, merged rope lines, rim rings, rear slogan plate; epic and above add ≥ 6 party bulbs (8 built); legendary and mythic add a star topper
- [ ] the kit is hidden by day (setNightLights false) and visible at night (true); toggling does not rebuild geometry
- [ ] light colours come from def.colors.glow / glow2 and the slogan text matches def.slogan
- [ ] the night update animates the party bulbs (colours/step change over t) and keeps the ropes steady
- [ ] matatuSummary.nightLights lists kinds + count; all 16 parked buses switch their kits on at twilight/night and off by day; draw calls stay within the smoke budget
- [ ] day vs night screenshots of the same bus show the lights off / on

**Verify.** npm test -- tests/matatuLights.test.js + browser screenshots  
**Depends on.** #61, #65

### [x] 67 · MODEL · Expanded business offerings · `MODEL · STREET`

**Build.** src/render/world/commerce.js + src/game/layout.js: 10 new builders — butchery (hanging cuts + board), salon (mirror, styling chair, sign), pharmacy (green cross + CHEMIST sign), hardware (paint tins, pipe bundle), cyber (desk with 3 monitors + CYBER sign), tailor (mannequin + TAILOR sign), tea house (plastic tables, kettle, CHAI sign), juice bar (blender, fruit crate, JUICE sign), fish fry (fryer, FISH & CHIPS sign), phone repair (bench, phone rack, PHONE REPAIR sign); 12 new COMMERCE_SPOTS (total ≥ 31); 4 more SHOP_NAMES (DUKA LA NYAMA, CHEMIST, HARDWARE, CHAI BORA); each new builder exposes a named <kind>:sign part.

**Testable when:**
- [ ] 10 new commerce types exist and build without errors; COMMERCE_SPOTS = 31 with 12 using the new types
- [ ] every spot sits on a slab, inside bounds, ≥ 3.5 m from stage signs and bays, ≥ 1.8 m from every extras solid and footprint, ≥ 1.6 m from other pitches and not within 1.5 m of the spawn point
- [ ] at least 4 new business names are in SHOP_NAMES and used by lots
- [ ] new solid-adding props (tea house, juice bar, phone repair) register AABBs; walk-through stalls stay non-solid like hawker tables
- [ ] tests/commerce.test.js pins the clearance rules; two pavement screenshots show the new businesses

**Verify.** npm test -- tests/commerce.test.js + browser screenshot  
**Depends on.** #12, #55

### [x] 68 · 32-sticker Collector's Book · `GAME`

**Build.** src/ui/book.js, src/game/collection.js, src/ui/sticker.js, src/ui/screens.js: every total reads MATATUS.length (32); rarity filter chips show 8 / 7 / 7 / 5 / 4 / 1; progress, detail panel, print sheet (32 stickers) and title meta ('32 matatus') follow; tests/collection, sticker, book-related smoke assertions updated.

**Testable when:**
- [ ] bookInfo() reports 32 slots; after collectAll() unlocked = 32, pct = 100, grid and print sheet hold 32 sticker SVGs
- [ ] rarity filter chips read 8, 7, 7, 5, 4, 1 and filter to exactly those counts
- [ ] title meta and welcome-back line say 32; stats missing = 32 when empty
- [ ] 32 unique sticker SVG strings, one per matatu id; print sheet media query shows 32
- [ ] collection and sticker tests updated to 32

**Verify.** npm test + browser smoke (book, print, persist)  
**Depends on.** #56, #65

### [x] 69 · QA, screenshots & release v0.3.0 · `DOCS`

**Build.** scripts/smoke.mjs: new steps — day cycle (4 palette screenshots from one viewpoint at 06:30 / 12:00 / 18:00 / 23:00 + dayReport checks), buildings (screenshots of go-down, arcade, silo, tower, clinic, school), bodies (screenshots of coaster & long bus + a ride inside the long bus), night lights (same bus day vs night), businesses (2 pavement shots); docs/QA.md regenerated; README, ARCHITECTURE, STYLE-GUIDE, Project_state updated; prompts 60–69 marked done; commit, push, tag v0.3.0.

**Testable when:**
- [ ] smoke run green with ≥ 28 steps and 0 console / page errors; ≥ 32 screenshots in docs/screenshots
- [ ] npm test ≥ 150 passing; npm run verify:prompts reports 69 prompts / 39 model prompts, 69 done
- [ ] README lists 69 prompts, 39 models, new systems and screenshot tables; QA.md regenerated from QA.json
- [ ] main pushed, tag v0.3.0 on origin, CI green, git ls-remote origin main == local HEAD

**Verify.** browser smoke + git ls-remote  
**Depends on.** #61, #62, #63, #64, #65, #66, #67, #68

---

## Dependency map (quick view)

```
#1 scaffold ──┬─ #2 palette ──── #3 posterise        #7 catalog ─ #8 stages ─ #9 spawn
              ├─ #4 state ─────── #37 fares ── #38 ride ── #39 book ── #40 stickers
              └─ #5 rng/clock ─── #44 night mode
#10 matatu body ─ #11 livery ─ #28 interior ─ #30 decor ─ #34 rare fx
#12 ground ─ #13 parcels ─ #14 shop-houses ─ #15–#21 landmarks
#22–#27 street kits  #31 traffic  #32 people  #33 sky  #35 hero stage  #36 skyline
#45 assembly ─ #46 route driving ─ #47 tests ─ #48 browser smoke ─ #49 polish ─ #50 README & publish
#51 look catalog ─ #52 rider avatar ─ #53 wardrobe menu ─ #54 wardrobe camera & persistence
#55 market corner ─ #56 service bay ─ #57 footbridge ─ #58 roundabout monument ─ #59 food court
#60 day-cycle palettes ─ #61 slow cycle + HUD ─ #62 go-down/arcade/silo ─ #63 tower/clinic/school ─ #64 coaster & long bus
#65 8 new matatus (32) ─ #66 night light kits ─ #67 new businesses ─ #68 32-sticker book ─ #69 QA & release v0.3.0
```

## Editing a prompt

1. Edit the entry in `data/prompts.json`.
2. Run `npm run prompts` (re-renders this file and verifies the contract).
3. `npm test` fails if the list drops below 50 prompts or 25 model prompts (69 prompts / 39 models today).
