# Grand Matatu Ride — style guide

The look is **GTA VI sunset**: deep purple night, a sky that runs amber → hot pink → violet, neon cyan and coast teal as the cool counterpoint. On top of that sits a **slight posterisation** — the 3D image is quantised softly, saturated a little, warmed in the highlights and cooled in the shadows, then vignetted.

Everything is drawn in code: no downloaded models, no photo textures, no image files. If it exists in the game, a function made it.

## 1. Palette tokens (`src/core/palette.js`)

| Token | Hex | Where it shows up |
|---|---|---|
| nightDeep | `#120826` | page background, deepest shadows |
| nightPurple | `#1B0F38` | UI panels, ink on light badges, night sky top |
| duskBlue | `#4C5FCA` | midday sky top, Kencom House, rare rarity |
| orchid | `#813DBB` | night sky bottom, epic rarity, murals |
| magenta | `#CC46A0` | billboards, Dere wa Disco, accents |
| magentaHot | `#DB35BB` | golden-hour sky middle band |
| hotPink | `#FF4FA0` | primary accent, hero canopy, mythic rarity |
| coral | `#F76685` | warnings, theatre, gradient mid-stop |
| flamingo | `#FC94AF` | morning sky, smoke puffs, night-only hint text |
| tangerine | `#FF885F` | Kudu Express, terminus roof, poster accents |
| sunsetOrange | `#FF7A59` | orange rarity trim, skyline gradient |
| amber | `#FFA948` | golden-hour horizon, legendary rarity, borders |
| sunsetYellow | `#FFD36E` | sun disc, wallet chip, prompts, gold trim |
| neonCyan | `#00E5FF` | stage chips, cool neon, cyan rarity accents |
| coastTeal | `#19C3C0` | uncommon rarity, Green Machine, KICC lawn |
| lagoon | `#12C2C4` | Coastliner, Genge Ambassador |
| cream | `#FFF1DC` | text, road markings, kerbs, bus trim |
| ink | `#14092B` | outlines, shadows, text stroke |
| asphalt | `#241E3D` | roads |
| concrete | `#3D3558` | kiosks, parapets |

**Rarity colours** (badges, sticker frames, minimap blips): common `#A9B6C9`, uncommon `#19C3C0`, rare `#4C5FCA`, epic `#813DBB`, legendary `#FFA948`, mythic `#FF4FA0`. Ink on the badge is nightPurple except rare/epic which use cream.

## 2. The grade (`src/render/postfx.js`)

`RenderPass → OutputPass (ACES tone map + sRGB) → GradeShader → screen`

| Uniform | Default | Effect |
|---|---|---|
| `levels` | 11 | colour bands per channel — "slight", never poster-thick |
| `posterMix` | 0.72 | how hard the quantise pulls (4×4 Bayer dither avoids banding) |
| `saturation` | 1.10 | a small pop |
| `contrast` | 1.03 | gentle |
| `vignette` | 0.26 | soft dark corners |
| `shadowTint` | cool blue-green | split-tones the darks |
| `highlightTint` | warm amber | split-tones the lights |

**Why the pass runs after `OutputPass`:** contrast around 0.5 on linear-space values crushes every dark pixel (sRGB 0.25 ≈ linear 0.05 → negative). The grade works in display space; the CPU twin `gradePixel()` in the same file matches its maths for unit tests.

## 3. Surfaces & light

- **Toon shading** — `MeshToonMaterial` with a 4-band gradient map (`toonGradient()`), so every curved/lit surface steps between shadow, mid, light and highlight. Shared materials are cached by key (`toonMat`, `basicMat`, `glassMat`, `glowMat`).
- **Fill light** per clock phase (`FILL` in `world.js`): hemi 1.0–1.15, ambient 0.34–0.38 by day, 0.78/0.38 at night. Shadowed pavement stays purple, never black.
- **Sun** is directional with a 2048 shadow map covering ±110 m. Golden hour: low in the west `(-130, 95, 60)`; midday overhead; night: a cool moon key.
- **Sky** is a three-stop shader dome (bottom → mid → top) using each phase's `skyTop/skyMid/skyBottom`, plus a warm horizon band, sun/moon discs, 420 stars, nine flat cloud clusters and the Ngong Hills silhouette to the south-west.

## 4. Typography

- Display: `"Arial Black", "Trebuchet MS", Impact, "DejaVu Sans", sans-serif` — uppercase, tight leading, gradient fills for logos/headers.
- Body: `"Trebuchet MS", "Segoe UI", system-ui, sans-serif`.
- Slogans/blurbs in the UI: Georgia italic (a handwritten-sign feel).
- In-canvas signage: heavy display faces with a dark stroke (`label()` in `textures.js`), cream on ink or ink on cream, never thin weights.

## 5. The matatu model grammar (`src/render/matatu.js`)

- **Size**: 5.2 m long × 2.0 m wide × 2.34 m tall (plus roof clutter). Forward is **+Z**; the **sliding side door is on +X**, the kerb side — Kenya drives on the left.
- **Body**: rounded lower body in the matatu's `body` colour, a dark glass window band (front-side only, so the interior view can see out), painted body pillars, rounded roof with an accent stripe, short bonnet, grille, bumper, mirrors.
- **Livery**: per-matatu 1024×192 canvas on each flank — base colour, sweeping accent band, neon under-sweep, a procedural **mural motif** in a roundel, the name in heavy caps with an ink stroke, the slogan, a route pill (`111 · NGONG`) and a `14 SEATER · NAIROBI` badge. Tailgate canvas carries the slogan window, name and route.
- **Destination board**: 512×128 amber-on-ink plate above the windscreen.
- **Door**: an accent-coloured panel with a window, chrome handle and optional neon/gold frame; it slides 1.05 m backwards when opened (`setDoorOpen(group, t)`).
- **Wheels**: four 0.36 m wheels with trim-coloured hubcaps (gold on legendaries, chrome when the decor says so).
- **Lights**: two animated LED strips per flank (roof line + window line) in `glow` / `glow2`, a front glow bar, headlight halos, tail-light bars and a brake strip. `updateMatatu()` pulses them.
- **Decor keys**: `roofLuggage`, `bullBar`, `curtains`, `tassels`, `spoiler`, `chromeRims`, `goldTrim`, `discoBall`, `neonTubes`.
- **FX keys**: `underglow`, `ghost` (opacity 0.62, emissive ice), `sparkle` (46 additive points), `smoke` (4 drifting puffs), `goldShimmer`, `rainbow` (HSL cycle on LED materials).
- **Interior** (`matatuInterior.js`): floor, sills, pillars, ceiling, 14 seats (2 front + 4 rows of 3) in the matatu's seat fabric, chrome overhead rails and poles, hanging tassels, three LED ceiling strips, a `MATATU TV` equaliser screen, subwoofers, dashboard, steering wheel and instrument glow, the **dere** (driver) with cap, a front passenger and four more passengers, and the **makanga** (conductor) standing by the sliding door. The rider sits in the **middle of row 2**, camera at `(0.0, 1.62, 0.88)` — the gap between the front seats frames the windscreen, with the cabin visible behind.

### Rarity treatment

| Tier | Frame / trims | Typical decor |
|---|---|---|
| Common | standard | roof luggage, tassels, bull bar |
| Uncommon | neon door frame (some) | neon tubes, chrome rims, tassels |
| Rare | neon tubes + underglow | spoiler, smoke, sparkle |
| Epic | rainbow-capable LEDs, disco ball or flames | underglow + sparkle/smoke |
| Legendary | gold trim, gold rims, shimmer/ghost | extra neon, tassels, spoilers |
| Mythic | gold trim + rainbow LED cycle + sparkles | everything |

## 6. City grammar

- **Roads**: ring road at ±76 m, Tom Mboya St at x=0, City Hall Way at z=0, 12 m wide, dashed centre lines, zebra crossings, a painted mini-roundabout (island 4.5 m, ring to 8.5 m) with a jacaranda garden.
- **Blocks**: four raised slabs (64×64 m, 0.12 m high) with cream kerbs; 25 deterministic shop-house lots (9–12.6 m wide, 3–7 floors) whose street face is painted on a 256×512 canvas (shopfront, sign band, windows — some lit — balconies on variants 2/5/7), with 3D awning, sign plate, parapet, water tank and ACs.
- **Landmarks**: KICC (78 m, cylinder + cone + spire), Hilton (stepped cream tower, rooftop HILTON sign), Kencom House (clock, fins, arcade, KENCOM HOUSE sign), Jeevanjee Gardens (walls with gates, paths, fountain, 9 trees), Kenya National Theatre (colonnade + marquee), Khoja Mosque (green dome, two minarets, pointed arch), Country Bus terminus (steel truss shed, 6 bays, clock).
- **Street**: ~30 streetlights (dark by day, warm at night with halos), 8 traffic lights, bollards, bins, benches, hydrants, signposts; eight stage kits (name board with real route numbers, sacco board, shelter, bench, queue rails, flag) plus the hero Kencom canopy; 19 commerce pitches (kiosks, hawker tables with umbrellas, mango cart, maize stand, newspaper stand, charging kiosk, shoe-shine); 9 murals (10 designs) on landmark walls and hoardings; 6 street-name blades; 4 billboards.
- **Life**: 9 ambient vehicles circulating the ring road (plain white/yellow matatus, city bus, cars, boda-bodas, lorry) + 4 parked; 19 pedestrians (walk cycles, stage crowds, bob and sway); 20 backdrop blocks.

## 7. Interface

- **HUD**: sunset-gradient wordmark, cyan stage chip, yellow clock chip, wallet chip, pink/amber book chip, minimap card (bottom-left, amber frame), yellow-keyed prompt pill, ride progress bar, sticker toast and a compact hint line.
- **Collector's Book**: amber-bordered card on a purple radial gradient, gradient title, animated progress bar, six rarity pills, filter chips, 24 sticker slots (or dashed locked slots showing only rarity + home stage + "After dark" hint), detail panel, print sheet.
- **Stickers**: 300×360 viewBox, 28-lobe scalloped die-cut shape in the rarity colour, dark gradient field with seat-colour stripes, rarity ribbon, monogram disc, two-line name, route pill, mini matatu illustration, italic slogan, five palette chips and a PROOF OF RIDE ribbon with date and ride count.

---

## 8. v0.2 — the rider & the wardrobe (Mtindo Wako)

- **Look system** (`src/data/look.js`): 8 named skin tones from Porcelain `#F6D5B8` to Deep ebony `#4A2C1D`; hair styles short / afro / locs / fade / bald in 6 colours (black, brown, auburn, sand, silver, neon pink); tops in tee / jacket / hoodie × 12 palette colours (jacket = cream collar, gold zip, cream hem; hoodie = hood shape, pocket, two cream drawstrings; tee = gold chest print); 7 trousers; hats none / cap / beanie (pom) / bucket / headwrap (torus + knot) in 6 colours; 5 shoe colours with cream soles; bags none / small / big (with roll) / sling (diagonal strap + pouch) in 5 colours.
- **Avatar**: blocky, friendly, readable at 3 m — box torso 0.42×0.60×0.26, sphere head r 0.16 at y 1.56, total height ≈ 1.82 m. Same toon materials as the city; nothing new in the palette.
- **Wardrobe panel** (`.wardrobe` in `src/styles.css`): fixed right-hand card 400 px wide, 16 px margins, `border: 2.5px solid var(--amber)`, 22 px radius, gradient `#2B1654 → #120826` with an amber radial glow top-right. Kicker in display caps cyan, title `MTINDO WAKO` in the display face with the yellow → orange → pink gradient. Seven pill tabs; colour swatches are 54 px circles with a 5 px cream selection ring + pink glow; style chips are pills that fill with the pink→amber gradient when chosen; a two-column summary of the current outfit; Surprise me / Reset / Done. Below 860 px it becomes a bottom sheet at 56 vh with the summary hidden.
- **Dressing-room camera**: `pickClearDirection()` samples 18 rays around the rider (max 3.4 m) against world + bus solids and takes the most open line; the avatar slowly sways ±0.5 rad so you see front and sides. Works from the title screen (rider at your saved spot), the pause menu, and the `C` key on the street.
- **v0.2 extras** (`src/render/world/extras.js`): market stalls reuse the striped awning texture (awning colour + cream, 8 stripes) and a dark rounded sign; the footbridge is `#4A4172` frame with `#FF4FA0` railings, `#7C6FA8` roof strip, amber fascia, a cyan-accent banner and two street-art panels; the clock pillar is `#2A2148` with amber bands, a cream dial with ink ticks, and a pink pyramid cap; flags use a black/white/red/white/green Kenyan band with a cream-and-red shield; the food court reuses the same stall grammar with table tops in alternating `#19C3C0` / `#FF4FA0` and plastic chairs in pink, teal, yellow and orange. Bulbs switch from `#4B4070` (day) to `#FFE27A` (night) and one warm point light (`#FFD9A0`, intensity 1.25) comes on over the court.

---

## 9. v0.3 — the slow day, new blocks, new bodies, night lights

- **Four palettes** (`src/data/daycycle.js`):
  - **Dawn** — top `#35419E`, mid `#FF8FA8`, horizon `#FFD08A`, fog `#E7A6BE`, sun `#FFD2A0` at (140, 52, 42), intensity 1.08, hemi 0.96 / ambient 0.34, stars 0.16, lights off, exposure 1.03, grade sat 1.08.
  - **Midday** — top `#2C6BE0`, mid `#22B8D6`, horizon `#FFF1DC`, fog `#B9E6E4`, sun `#FFF7E6` at (50, 170, −30), intensity 1.5, hemi 1.15 / ambient 0.38, stars 0, lights off, exposure 1.0, grade sat 1.06.
  - **Evening Twilight** — top `#2B1055`, mid `#DB35BB` (the GTA VI hot pink), horizon `#FFA948`, fog `#E88C9A`, sun `#FFD36E` low in the west at (−130, 58, 60), intensity 1.22, hemi 1.0 / ambient 0.36, stars 0.12, **lights on**, exposure 1.05, grade sat 1.13.
  - **Night** — top `#0D0621`, mid `#221046`, horizon `#6A2FA8`, fog `#170B30`, moon `#BFD9FF` at (70, 130, −90), intensity 0.42, hemi 0.78 / ambient 0.38, stars 0.95, lights on, exposure 1.08, grade sat 1.14, vignette 0.30.
  - 32-minute day: `HOURS_PER_SECOND = 0.0125` (80 s per game hour, 8 min per palette). Blending: night→dawn 04:30–05:30, dawn→midday 08:30–09:30, midday→twilight 15:00–17:00, twilight→night 19:30–20:30, smoothstepped. `lightsOn` flips on at 16:00 when the blend reaches half.
- **Building grammar** (`buildings.js`): go-down = palette body, corrugated roof and shutter textures, accent lintel, crates, loading dock, 3.72 m sign; arcade = two-storey body set back 2.2 m, veranda slab at 3.72 m on pillars every quarter-span with half-torus arches, cream balustrade, hanging shop signs, dark shopfront; parking silo = three concrete decks at 4/8/12 m, cream parapets, columns, sloped ramp, stair core, four boxy cars, `CITY PARKING · 24H` sign; glass tower = 6 × 10–16 curtain grid in `#2A3F8A / #35499E / #4C5FCA / #3A5FB8` with 16% lit panes, `#C9C6E4` pilasters, accent crown, 7.5 m mast + pink beacon, dark lobby and canopy; clinic = cream `#F1E9DA`, teal `#19C3C0` bands at 4.05 / 8.05 m, 1.1 × 1.4 m dark windows with cream frames, teal canopy, red-cross rooftop sign, benches; school = `#F0D9B0` block, two rows of four tall windows, central porch with pediment and gold bell, name board, flagpole with a Kenyan-band flag.
- **Bodies** (`src/data/bodies.js`): van 2.5 m half length / 1.62 wheelbase / 0.84 pitch / 4 rows / 14 seats; coaster 4.2 / 2.95 / 0.60 / 8 rows / 26 seats; long bus 5.4 / 3.75 / 0.60 / 10 rows / 32 seats. Same width 1.98, roof 2.34, door 0.62 (±0.58) on +X, rider camera at row-2 centre (0, 1.62, 0.88). Cabin floor `#2F2650`, ceiling `#241B3F`, one centre PointLight whose range scales with length.
- **Night light kits** (`matatuLights.js`): underglow additive plane (glow colour, 0.5 alpha, 0.05 m off the road), ropes in `colors.glow` along both skirts (0.67 m), both roof edges (2.375 m), the nose bar (0.5 m) and the roof front bar; rim rings in `colors.glow2` (torus r 0.215 around each wheel); a `nl:slogan` rear plate in the bus's glow colours with the slogan in caps; 8 party bulbs (epic+) at 2.43 m alternating two materials with an HSL chase; a gold octahedron star (legendary/mythic) on a 0.5 m mast at 2.86 m, spinning. Merged per material, hidden by day.
- **New businesses** (`commerce.js`): 10 builders with signs `butchery`, `salon`, `pharmacy` (green cross), `hardware` (paint tins + pipes), `cyber` (3 monitors), `tailor` (mannequin + fabric rolls), `tea` (CHAI BORA), `juice` (blender + fruit + parasol), `fish` (fryer + chips), `phone` (phone rack); 12 new pitches; 4 new shop-house names (`DUKA LA NYAMA`, `CHEMIST`, `HARDWARE`, `CHAI BORA`).
