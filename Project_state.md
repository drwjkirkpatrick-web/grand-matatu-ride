# Project State: Grand Matatu Ride

> **Last updated:** 2026-12-25 (v0.2)
> **Current phase:** v0.2.0 — Mtindo Wako (rider customization) + 5 new object clusters + 59 prompts
> **Overall health:** green

---

## 1. Goal

A browser 3D collector game about riding every custom matatu in Nairobi (24 of them, six rarity tiers) — walking the CBD, boarding at real stages, riding **inside** each bus while it works its route, and collecting a die-cut sticker as proof of every ride in a Collector's Book. GTA VI sunset palette with a slight posterisation grade; everything modelled in code. v0.2 adds a personal customization menu for the rider (skin tones, hair, clothes, hats, shoes, bags) and five new sets of world objects.

## 2. Current Status

### Done

- [x] **59 testable prompts** in `data/prompts.json` → `PROMPTS.md`; **33 are model prompts**; **59/59 done**. `npm run prompts` re-renders + verifies the contract.
- [x] **v0.1 (prompts 1–50):** full game, 24 matatus, 8 stages + loops, spawn director, 27 models, ride/interior, Collector's Book + stickers + print, HUD/minimap/audio/night, WebAudio only.
- [x] **v0.2 look (prompts 51–54):**
  - `src/data/look.js`: 8 skin tones, 5 hair styles, 6 hair colours, 3 top styles, 12 top colours, 7 trousers, 5 hats, 6 hat colours, 5 shoe colours, 4 bags, 5 bag colours; `DEFAULT_LOOK`, `sanitizeLook`, `randomLook`, `lookKey`, `lookSummary`.
  - Save **version 2** adds `look`; v1 saves migrate to defaults; junk sanitised.
  - `src/render/player.js`: `buildRider(look)` + `setLook()` in place + `riderReport()`; 24–26 meshes, 568–932 triangles.
  - `src/ui/wardrobe.js` + CSS: **Mtindo Wako** panel — 7 tabs, named swatches, style chips, selection rings, summary, Surprise me / Reset / Done; bottom sheet ≤ 860 px; panel opaque, HUD hints hidden while open.
  - `src/main.js`: `wardrobe` mode + `pickClearDirection()` dressing camera + avatar sway; entry from title button, pause-menu button, and `C`; Done/Esc returns to where you came from; instant save.
- [x] **v0.2 world objects (prompts 55–59):**
  - `src/game/extrasPlan.js`: placements + `extraFootprints()`, `extrasSolids()` (31), `extrasKeepClear()` (trees).
  - `src/render/world/extras.js`: market corner (3 striped stalls, 2 mkokoteni handcarts, water bowser, sugarcane juicer, coconut stand); service bay (matatu shell on stands, tyres, drums, workbench, canopy, sign, bucket/hose); footbridge over Tom Mboya St at z = −63 (27 m span, 5.4 m clearance, stairs both sides, roof strip, banner, 2 art panels, 2 piers); roundabout monument + 4-faced clock pillar (hands animate) + 4 waving flags; food court (3 stalls with grill smoke, 4 tables + chairs, 2 poles + string bulbs, menu, bin, warm night point light).
  - Wired into `world.js`: `addSolid`, `setPhase(lightsOn)` for bulbs/lamp, `update(t)` for flags/clock/smoke; trees keep clear.
- [x] **Tests:** **130** Vitest tests / 15 files (new `look.test.js`, `extras.test.js`; extended `player`, `state`, `prompts`).
- [x] **Browser smoke:** **24/24 steps green**, 0 console errors, 0 page errors, **24 screenshots** → `docs/QA.md` / `docs/QA.json`.
- [x] **Docs:** README (59 prompts · 33 models · 130 tests · 24 screenshots + v0.2 tables), ARCHITECTURE (look, extras, save v2, debug API), STYLE-GUIDE §8, QA.md, PROMPTS.md, this file.
- [x] **Desktop:** GUI on; Chromium on `http://127.0.0.1:5173/` (dev server running).

### In Progress

- [ ] v0.2.0 commit + push + tag.

### Not Started (post-v0.2 ideas)

- [ ] More stages/routes (Eastlands, Thika Road), photo mode, touch controls, outfit presets, interior customisation.

## 3. Architecture & Key Decisions

| Decision | Rationale | Date |
|---|---|---|
| Vite + Three.js 0.188, vanilla ES modules, zero external assets | everything procedural; static hosting friendly | 2026-12-25 |
| Pure rules in `src/game`/`src/core`/`src/data`; drawn shell in `src/render` | 130 browser-free tests | 2026-12-25 |
| Look = 11 flat fields (hex colours + style ids); `sanitizeLook` on every read/write | easy to save, test, randomise, repair junk | 2026-12-25 |
| `buildRider(look)` rebuilds parts in place; rig arrays keep the walk cycle | instant swaps, no leak | 2026-12-25 |
| Wardrobe is a real mode + dressing camera sampling 18 rays around the rider | live 3D preview without a second WebGL context; never inside a wall | 2026-12-25 |
| Extras placements in pure `extrasPlan.js` | tests pin clearance (stages ≥5 m, commerce ≥2 m, lots, roads); trees read the same keep-clear list | 2026-12-25 |
| Bulbs share one basic material switched by phase; one warm PointLight over the court | night look without per-bulb draw calls or many lights | 2026-12-25 |
| Save version 2 (adds `look`) | v1 saves migrate cleanly to `DEFAULT_LOOK` | 2026-12-25 |

## 4. Blockers & Risks

- None open. `gh` authenticated; HTTPS push works.
- **Note:** GDM stays on at Walker's request — `sudo systemctl stop gdm` if LLM RAM is needed.
- **Perf watch:** extras add ~200 draw calls (title 1,077 → 1,149; night ride up to ~1,717 with legendaries). Budget in prompt #49 is < 1,800.

## 5. Next Step (only ONE)

> Commit + push v0.2.0 to `main`, tag `v0.2.0`, confirm CI green and `git ls-remote origin main` == HEAD.

## 6. Environment & Tooling Notes

- Node 22.22.2, npm 10.9.7. Dev server `:5173`, preview `:4173` (smoke).
- Smoke: `URL=http://127.0.0.1:4173/ xvfb-run -a -s "-screen 0 1440x900x24" node scripts/smoke.mjs` → `docs/QA.json` + 24 screenshots (~6 min under SwiftShader).
- New debug API: `riderReport(look?)`, `wardrobeInfo()`, `openWardrobeFromTitle()`, `wardrobeTab(tab)`, `extrasReport()`.

## 7. Recent Session Log

- **v0.1:** prompts 1–50; game built, 107 tests, smoke 18/18, published `v0.1.0`.
- **v0.2 (this pass):** planned prompts 51–59 (4 look/wardrobe + 5 object sets → 59 / 33 models); look catalog + save v2 + tests; rider avatar rebuilt; Mtindo Wako menu + dressing camera + 3 entry points + persistence; 5 extras clusters + plan tests + world wiring; smoke extended (24 steps, 24 shots) green; docs updated; publishing `v0.2.0`.

## 8. References

- `PROMPTS.md`, `data/prompts.json` — 59 prompts (33 models), all done
- `docs/QA.md`, `docs/QA.json`, `docs/screenshots/` (24 files)
- `docs/ARCHITECTURE.md`, `docs/STYLE-GUIDE.md`
- `src/data/look.js`, `src/ui/wardrobe.js`, `src/render/player.js`, `src/game/extrasPlan.js`, `src/render/world/extras.js`
