# QA — browser smoke pass

**Result: PASS** — 24/24 steps green, 0 page errors, 0 console errors.
Run finished `2026-12-26T03:28:43.170Z` against the production build (`npm run build` → `vite preview --port 4173`) at 1280×720 under Xvfb + Chromium 1234 (ANGLE / SwiftShader). Full machine-readable report: [`QA.json`](QA.json).

## How to re-run

```bash
npm run build
npm run preview -- --port 4173 &          # or: npm run dev   (port 5173)
URL=http://127.0.0.1:4173/ xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs
```

Headless Chromium on this Jetson cannot create a WebGL context (`BindToCurrentSequence failed`), so the script launches **headful** Chromium under Xvfb. SwiftShader renders at about 2 fps; the script therefore holds `W` for ~3 s to prove movement and calls `__GMR.skipRide(10.6)` to fast-forward past the 10-second minimum ride time. The 10-second rule itself is covered by `tests/ride.test.js`.

## What the smoke pass checks

| Step | What it proves | Result |
|---|---|---|
| `load` | Page boots, `window.__GMR` ready, title screen up | ✅ 33920 ms |
| `rider` | Rider avatar built from looks: default 24 meshes / 568 tris, worst outfit 26 / 932; named parts for cap, jacket, bag, hair, hood | ✅ 66 ms |
| `wardrobe-title` | **Customize Rider** on the title opens Mtindo Wako: 7 tabs, 8 skin swatches, top tab shows 3 styles + 12 colours, swatch clicks change the look, selection rings + summary update, dressing camera 3.4 m away | ✅ 15438 ms |
| `wardrobe-title-close` | **Done** closes the panel and returns to the title with the new look kept | ✅ 1390 ms |
| `models` | All 24 matatus build (doors, 4 wheels, LEDs, door slide ≥ 0.8 m, bbox); interior has **14 seats** + camera seat | ✅ 2018 ms |
| `start` | Start button enters playing mode, HUD visible | ✅ 3575 ms |
| `wardrobe-play` | `C` opens the wardrobe over play (returnTo playing); picking a big bag updates state.look and the summary | ✅ 3903 ms |
| `wardrobe-play-close` | `Esc` closes the wardrobe back to the street (no pause menu), bag choice kept | ✅ 798 ms |
| `ui` | `Esc` opens/closes pause; `M` toggles mute; AudioContext exists after start | ✅ 7768 ms |
| `extras` | Five v0.2 clusters present (market 8, bay 38, bridge 95, civic 18, court 24 children), 31 solids, 4 flags, 4 clock faces, 6 smoke puffs; bulbs dim by day; 6 teleport-and-shoot screenshots | ✅ 21102 ms |
| `walk` | Real `W` keydown registers and moves the rider | ✅ 3761 ms |
| `goto-door` | Walk to Kencom door → nearest matatu detected, prompt names matatu/route/fare | ✅ 3930 ms |
| `board` | Real `E` boards; wallet pays the fare; ride state `riding` | ✅ 2171 ms |
| `ride` | Arrow key changes look yaw; `skipRide(10.6)` → shuka prompt appears | ✅ 7418 ms |
| `alight` | `E` alights; one sticker recorded; mode returns to `playing` | ✅ 1705 ms |
| `book` | `B` opens Collector's Book: 24 slots, 1 unlocked, 1 sticker SVG, print sheet populated | ✅ 1006 ms |
| `book-detail` | Click unlocked sticker → detail panel (name, slogan, 6 rows) | ✅ 1541 ms |
| `book-close` | `Esc` closes the book back to the HUD | ✅ 524 ms |
| `night` | `setTime(22)` → night; food court screenshot with bulbs glowing (`#ffe27a`) and the warm court lamp on; spawn report shows a night-only matatu | ✅ 9231 ms |
| `book-full` | `collectAll()` → 24/24, 100%, 24 stickers in grid | ✅ 796 ms |
| `book-full-detail` | Click Nairobi Star → detail (mythic) | ✅ 1410 ms |
| `print` | `@media print` → print sheet visible with 24 sticker SVGs | ✅ 2631 ms |
| `persist` | Save survives a full page reload: 24 found, look kept (Porcelain / teal jacket / beanie / big bag), save version 2 | ✅ 27454 ms |
| `perf` | `__GMR.stats()` after reload | ✅ 1521 ms |

## Measured numbers (SwiftShader, 1280×720)

| Moment | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| Title screen, golden hour, day (`load`) | 1,149 | 161,276 | 806 | 39 |
| Night, 22:03, Kencom (`night` snapshot) | 1,717 | 182,382 | 1,425 | 213 |
| Night, riding, after reload (`perf`) | 1,462 | 186,082 | 972 | 77 |

v0.1 peaked at ~1,077 draw calls by day and 1,341–1,531 at night. The v0.2 extras add ~85 meshes after baking (market 8, bay 38, bridge 95, civic 18, court 24 children; 15,736 triangles total, 31 collision boxes) and bring the title to 1,149, the reloaded night ride to 1,462 and the busiest night snapshot to 1,717. Night counts vary with which Legendary/Mythic buses are out (they carry extra decor and fx). `bakeStatic()` (ground, buildings, landmarks, street furniture, stages, commerce, extras) and `compactStaticMeshes()` inside each matatu keep this in the same budget.

## v0.2 numbers

- **Rider avatar** (`riderReport`): default look 24 meshes / 568 triangles; worst-case outfit (hoodie + afro + headwrap + big bag) 26 meshes / 932 triangles.
- **Wardrobe**: 7 tabs; skin tab 8 swatches; top tab 3 styles + 12 colours = 15 buttons; dressing camera stands 3.4 m away with nothing in between; look changes save instantly and survive reload.
- **Extras**: market 3 stalls + 2 handcarts + bowser + juicer + coconut; service bay 38 children; bridge 27 m span, 5.4 m clearance, 95 children; civic monument + clock (4 faces, 8 hands) + 4 flags; court 3 stalls, 4 tables, 9 string bulbs + 2 pole bulbs.
- **Strings**: `lookKey()` is order-independent; 40 random looks are all valid; 120 draws cover all 8 skins, 5 hats, 5 hair styles and ≥10 top colours.

## Screenshots

| File | What it shows |
|---|---|
| `01-title.png` | Title screen over the golden-hour Kencom view |
| `15-wardrobe.png` | Mtindo Wako opened from the title (hat tab, beanie chosen) |
| `16-wardrobe-playing.png` | Mtindo Wako opened with `C` during play (bag tab, big bag chosen) |
| `02-city-golden.png` | Start of play: rider on the pavement by Kencom stage, buses at the kerb |
| `02b-pause.png` | Pause menu (`Esc`) — now includes **Customize Rider (C)** |
| `03-kencom-stage.png` | Walk to the Kencom stage |
| `04-matatu-door.png` | Standing at a matatu's sliding door; boarding prompt with fare + rarity |
| `05-ride-interior.png` | Seated view forward: front seat backs, MATATU TV, tassels, rails, windscreen on the road |
| `06-ride-cabin.png` | Looking back into the cabin: patterned seats, LED strip, window |
| `07-ride-window-view.png` | Forward view mid-ride with the shuka prompt |
| `08-sticker-toast.png` | “NEW STICKER — PROOF OF RIDE” toast after alighting |
| `09-collectors-book.png` | Collector's Book with one sticker and 23 locked slots |
| `10-book-detail.png` | Sticker detail panel (Kencom Cruiser) |
| `11-city-night.png` | Nairobi at 22:00 |
| `12-book-full.png` | Full book: 24/24 stickers |
| `13-book-mythic.png` | The Nairobi Star detail |
| `14-print-sheet.png` | `@media print` book sheet with 24 stickers |
| `17-extras-market.png` | v0.2 market corner: three striped stalls, produce crates |
| `18-extras-service-bay.png` | v0.2 service bay: shell on stands, tyres, drums, workbench, canopy, TYRE REPAIR · WASH sign |
| `19-extras-footbridge.png` | v0.2 footbridge over Tom Mboya Street with stairs, roof, KARIBU NAIROBI banner |
| `20-extras-clock-flags.png` | v0.2 four-faced clock pillar and flags at the roundabout corners |
| `21-extras-roundabout.png` | v0.2 monument on the roundabout island with flags and garden |
| `22-extras-food-court.png` | v0.2 street-food court by day: three stalls, tables, string-light poles, menu board |
| `23-extras-food-court-night.png` | v0.2 food court at night: bulbs glowing, warm lamp, grill smoke |

## Known notes / limitations

- **Software renderer only in CI.** Frame rate in the smoke environment is 1–4 fps; the game targets real GPUs. Numbers above are a relative budget, not a Tegra GPU benchmark.
- **Vite dev server HMR** produces transient `requestfailed` entries during the reload step; the pass is therefore run against `vite preview` (production build), where console errors are zero.
- **`__GMR.skipRide()`** is a debug/QA hook only — it is not reachable through normal controls.
- **Sticker print sheet** is verified via `getComputedStyle(.print-sheet).display === 'block'` and a screenshot; actual paper output depends on the browser's print dialog.
- **Wardrobe close** is covered with Done from the title and Esc from play; the pause-menu button is wired the same way (`onCustomize` → `openWardrobe('paused')`).
