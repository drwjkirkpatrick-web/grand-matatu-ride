# QA — browser smoke pass

**Result: PASS** — 18/18 steps green, 0 page errors, 0 console errors.
Run finished `2026-12-26T02:51:12.341Z` against the production build (`npm run build` → `vite preview --port 4173`) at 1280×720 under Xvfb + Chromium 1234 (ANGLE / SwiftShader). Full machine-readable report: [`QA.json`](QA.json).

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
| `load` | Page boots, `window.__GMR` ready, title screen up | ✅ 37100 ms |
| `models` | All 24 matatus build (`doors`, 4 wheels, LEDs, door slide 1.05 m, bbox 2.39×2.84×5.50 m); interior has **14 seats** + camera seat | ✅ 24/24 |
| `start` | Start button enters playing mode, HUD visible | ✅ |
| `ui` | `Esc` opens/closes pause; `M` toggles mute; AudioContext exists after start | ✅ |
| `walk` | Real `W` keydown registers and moves the rider (0.8 m) | ✅ |
| `goto-door` | Walk to Kencom door → nearest matatu detected (2.43 m), prompt names matatu/route/fare | ✅ |
| `board` | Real `E` boards; wallet 2500 → 2440; ride state `riding` | ✅ fare 60 KES |
| `ride` | Arrow key changes look yaw; `skipRide(10.6)` → shuka prompt appears | ✅ |
| `alight` | `E` alights; one sticker recorded; mode returns to `playing` | ✅ |
| `book` | `B` opens Collector's Book: 24 slots, 1 unlocked, 1 sticker SVG, print sheet populated | ✅ |
| `book-detail` | Click unlocked sticker → detail panel (name, slogan, 6 rows) | ✅ |
| `book-close` | `Esc` closes the book back to the HUD | ✅ |
| `night` | `setTime(22)` → night phase; spawn report shows a night-only matatu; screenshot | ✅ |
| `book-full` | `collectAll()` → 24/24, 100%, 24 stickers in grid | ✅ |
| `book-full-detail` | Click Nairobi Star → detail (mythic) | ✅ |
| `print` | `@media print` → print sheet visible with 24 sticker SVGs | ✅ |
| `persist` | Save survives a full page reload: 24 found, title shows “Welcome back — 24 of 24 stickers” | ✅ |
| `perf` | `__GMR.stats()` after reload | ✅ see below |

## Measured numbers (SwiftShader, 1280×720)

| Moment | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| Title screen, golden hour, day | 1,077 | 136,726 | 750 | 39 |
| Night, 22:00, Kencom (snapshot in `night`) | 1,531 | 156,398 | 1,259 | 173 |
| Night, riding, after reload (`perf`) | 1,341 | 159,886 | 895 | 72 |

Draw calls peaked at 2,250 before optimisation. `bakeStatic()` (ground 61→21 meshes, buildings 350→77, landmarks 224→30, street furniture 260→14, stages 149→38, commerce 160→29, plus trees/skyline/signage/murals/traffic) and `compactStaticMeshes()` inside each matatu (≈90–150 meshes → ≈32–65) cut that by more than half. Night counts vary with which Legendary/Mythic buses are out (they carry extra decor and fx).

## Screenshots

| File | What it shows |
|---|---|
| `01-title.png` | Title screen over the golden-hour Kencom view |
| `02-city-golden.png` | Start of play: rider on the pavement by Kencom stage, buses at the kerb |
| `02b-pause.png` | Pause menu (`Esc`) |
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

## Known notes / limitations

- **Software renderer only in CI.** Frame rate in the smoke environment is 1–4 fps; the game targets real GPUs. Numbers above are a relative budget, not a Tegra GPU benchmark.
- **Vite dev server HMR** produces transient `requestfailed` entries during the reload step; the pass is therefore run against `vite preview` (production build), where console errors are zero.
- **`__GMR.skipRide()`** is a debug/QA hook only — it is not reachable through normal controls.
- **Sticker print sheet** is verified via `getComputedStyle(.print-sheet).display === 'block'` and a screenshot; actual paper output depends on the browser's print dialog.
- **`gh` CLI** was re-authenticated by device flow during this session; the repo creation/push is the only step outside the browser smoke.
