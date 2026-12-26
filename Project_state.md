# Project State: Grand Matatu Ride

> **Last updated:** 2026-12-25
> **Current phase:** v0.1 published (public GitHub) — awaiting playtest
> **Overall health:** green

---

## 1. Goal

A browser 3D collector game about riding every custom matatu in Nairobi (24 of them, six rarity tiers) — walking the CBD, boarding at real stages, riding **inside** each bus while it works its route, and collecting a die-cut sticker as proof of every ride in a Collector's Book. GTA VI sunset palette with a slight posterisation grade; everything modelled in code.

## 2. Current Status

### Done

- [x] **50 testable prompts** in `data/prompts.json`, rendered to `PROMPTS.md`; **27 are model prompts**; `npm run prompts` re-renders + verifies the contract; `tests/prompts.test.js` pins it.
- [x] **Core:** GTA VI palette + colour maths, posterise/split-tone grade pass (after `OutputPass`), versioned save (wallet/clock/ridden/settings), seeded RNG, Nairobi clock/day-night, rider controller + camera raycast.
- [x] **Catalog & rules:** 24 matatus (6/5/5/4/3/1, four night-only), 8 stages with real route numbers, 8 left-lane driving loops on the road grid, spawn director (rarity weights, night-only legendaries + mythic, guaranteed nightly legend, deterministic per seed+phase), fares (night ×1.2), ride state machine, collection stats, sticker SVG.
- [x] **Models (27 prompts):** matatu body/livery/LEDs/decor/fx/interior, 14 seats in 10 fabric patterns, ground/roads/roundabout, 25 shop-house lots, KICC, Hilton, Kencom House, Jeevanjee Gardens, Theatre, Khoja Mosque, Country Bus terminus, street furniture, 8 stage kits + Kencom hero canopy, commerce props, 10 mural designs, street signs + 4 billboards, trees, 9 moving + 4 parked ambient vehicles, 19 pedestrians, sky dome/sun/moon/stars/clouds/Ngong Hills, 20-block skyline.
- [x] **Gameplay & UI:** title / how-to / pause, boarding prompt, seated ride camera (row-2 centre seat: front seats + MATATU TV frame the windscreen), look-around, shuka → sticker toast, Collector's Book (24 slots, locked hints, filters, detail panel, print sheet), HUD + minimap, WebAudio (horn, engine, beat, ding, ambience), night mode with legends.
- [x] **QA:** 107 Vitest tests green (`npm test`); browser smoke 18/18 steps green on the production preview build (`docs/QA.json`, 14 screenshots in `docs/screenshots/`); measured ~1,077 draw calls by day / ~1,341 at night while riding, ~750–900 geometries.
- [x] **Desktop:** GDM/GNOME turned on at Walker's request; Chromium opened on `http://127.0.0.1:5173/` (dev server still running).
- [x] **GitHub auth:** device-flow re-auth completed (`gh auth status` → drwjkirkpatrick-web).
- [x] **Final smoke:** 18/18 steps green on the production build after the row-2-centre-seat change (`docs/QA.json`, `docs/QA.md`, 15 screenshots).
- [x] **Published:** `https://github.com/drwjkirkpatrick-web/grand-matatu-ride` (public, `main`, description + 12 topics, CI workflow, tag `v0.1.0`); `git ls-remote origin main` == local HEAD.

### In Progress

- [ ] Walker's playtest in the desktop Chromium window (`http://127.0.0.1:5173/`) — notes for a v0.1.1 tuning pass.

### Not Started (post-v0.1 ideas)

- [ ] More stages/routes (Eastlands, Thika Road), photo mode, touch controls for phones, per-matatu soundtrack variations.

## 3. Architecture & Key Decisions

| Decision | Rationale | Date |
|---|---|---|
| Vite + Three.js 0.188, vanilla ES modules, zero external assets | every model/texture/sound is generated at runtime; static hosting friendly | 2026-12-25 |
| Pure rules in `src/game` / `src/core` / `src/data`; drawn shell in `src/render` | 107 browser-free unit tests cover the game logic | 2026-12-25 |
| Grade pass runs **after** `OutputPass` | contrast around 0.5 in linear space crushed every shadow to black | 2026-12-25 |
| `bakeStatic()` per world group + `compactStaticMeshes()` per matatu | draw calls 2,250 → ~1,080 (day, title); geometries 3,171 → ~750 | 2026-12-25 |
| Rider camera = row-2 centre seat, `(0, 1.62, 0.88)` | gap between front seats frames the windscreen + road; cabin visible looking back; no seat back blocking the view | 2026-12-25 |
| Night spawn guarantee: if a night roll has no night-only matatu, one weighted night-only replaces a random slot | legends reliably come out after dark while mythic stays < 2% of picks | 2026-12-25 |
| Browser smoke under Xvfb with **headful** Chromium (ANGLE + SwiftShader) | headless Chromium cannot create a WebGL context on this Jetson | 2026-12-25 |
| `__GMR.skipRide()` fast-forward in the smoke script | SwiftShader runs at ~2 fps, so a 45–60 s ride would take minutes of wall time | 2026-12-25 |

## 4. Blockers & Risks

- **Resolved:** `gh` token was invalid at session start; device-flow login (`C224-52F0`) was approved, `gh auth status` shows drwjkirkpatrick-web, and the repo was created + pushed over HTTPS.
- **Note:** CI workflow `.github/workflows/ci.yml` runs `npm ci`, `npm test`, `npm run verify:prompts`, `npm run build` on GitHub-hosted runners (no browser needed).
- **Resolved:** black ground in first renders — caused by contrast in linear space inside the grade pass; fixed by reordering passes.
- **Risk (low):** the software renderer used by CI is slow (2–4 fps); real-GPU performance is the design target (~1.1k draw calls) and is untested on the Jetson's Tegra GPU inside the desktop session.
- **Note:** GDM is currently **on** (turned on for the desktop look). Stop it again with `sudo systemctl stop gdm` if LLM RAM is needed.

## 5. Next Step (only ONE)

> Playtest in the desktop Chromium window at `http://127.0.0.1:5173/`: Start → walk to a door → E to board → look around → E to shuka → B for the Collector's Book; collect any feel/tuning notes for v0.1.1.

## 6. Environment & Tooling Notes

- Runtime: Node 22.22.2, npm 10.9.7; Python for tooling `/usr/bin/python3.10`.
- Dev server: `npm run dev` → `http://127.0.0.1:5173/` (running, also open in the desktop Chromium).
- Preview server: `npm run preview -- --port 4173` (running; smoke target).
- Smoke: `URL=http://127.0.0.1:4173/ xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs` → `docs/QA.json` + `docs/screenshots/`.
- Chromium for tooling: `~/.cache/ms-playwright/chromium-1234/chrome-linux/chrome` (auto-detected by `scripts/smoke.mjs`; override with `CHROME_PATH`).
- Desktop browser profile: `/tmp/gmr-desktop-profile` (display :0).
- Skills used: `software-development-workflows`, `project-state-management`, `github-workflows`.

## 7. Recent Session Log

- **2026-12-25 (evening):** Prompts (50 / 27 models) written and saved; repo scaffolded; foundation + 24-matatu catalog + loops + spawn (68 tests); all 27 model prompts built into render modules + world assembly + game logic (104 tests); UI, audio, main loop, smoke harness, docs (107 tests); smoke 18/18 green on dev and preview builds; grade-pass order bug fixed; draw calls halved with static baking; desktop GUI + Chromium turned on; interior camera moved from front passenger to row-2 centre seat after visual review; `gh` re-authed by device flow. Remaining: final smoke + QA.md, commit, create repo, push.
- **2026-12-25 (night):** Final smoke 18/18 green on preview build after the camera change; QA.md written; 50/50 prompts marked done; repo published to GitHub (`drwjkirkpatrick-web/grand-matatu-ride`, public), description + topics set, `main` pushed and verified, tag `v0.1.0`.

## 8. References

- `PROMPTS.md` — 50 testable prompts (generated from `data/prompts.json`)
- `docs/ARCHITECTURE.md` — module map, data contracts, debug API, draw-call strategy
- `docs/STYLE-GUIDE.md` — palette, grade, model grammar, UI
- `docs/QA.md` + `docs/QA.json` — smoke results, screenshot index, performance numbers
- `docs/screenshots/` — 14 browser captures
- `.github/workflows/ci.yml` — CI: npm ci · npm test · verify prompts · build
