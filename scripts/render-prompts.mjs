#!/usr/bin/env node
// Reads data/prompts.json (the source of truth) and renders PROMPTS.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(ROOT, 'data', 'prompts.json'), 'utf8'));
const P = data.prompts;

const PHASES = [
  { from: 1, to: 6, name: 'Phase 1 — Foundation', blurb: 'Toolchain, palette, posterisation, save state, clock, and the rider on foot.' },
  { from: 7, to: 9, name: 'Phase 2 — Catalog & core systems', blurb: 'The 24 matatus, the eight Nairobi stages and their left-lane loops, and the spawn director.' },
  { from: 10, to: 36, name: 'Phase 3 — Models (27 prompts)', blurb: 'Every model in the game: the matatus (outside and inside), the buildings, the street, the people, the sky.' },
  { from: 37, to: 44, name: 'Phase 4 — Gameplay & interface', blurb: 'Fares, boarding, seated rides, the Collector’s Book with sticker proof, HUD, audio, screens and night mode.' },
  { from: 45, to: 50, name: 'Phase 5 — Integration, QA & publish', blurb: 'Assemble the world, check it in a real browser, tune it, document it, ship it.' },
  { from: 51, to: 54, name: 'Phase 6 — v0.2: Mtindo Wako (your look)', blurb: 'Skin tones, hair, clothes, hats, shoes and bags for the rider, a live customization menu, and a dressing-room camera with three ways in.' },
  { from: 55, to: 59, name: 'Phase 7 — v0.2: more to see (5 object prompts)', blurb: 'Five new sets of objects for the city: a pavement market corner, a matatu service bay, a pedestrian footbridge, a roundabout monument with clock pillar and flags, and a street-food court with string lights.' },
  { from: 60, to: 69, name: 'Phase 8 — v0.3: the city never sleeps', blurb: 'A slow four-palette day cycle (Dawn, Midday, Evening Twilight, Night), six more building types, two new matatu body styles and eight new buses, night light kits for every bus, ten new businesses, a 32-sticker book, and the release pass.' },
];

const KIND_LABEL = {
  system: 'SYSTEM', render: 'RENDER', data: 'DATA', game: 'GAME', ui: 'UI', qa: 'QA', docs: 'DOCS',
};
const label = (p) => p.kind === 'model' ? `MODEL · ${String(p.modelType).toUpperCase()}` : KIND_LABEL[p.kind];

const done = P.filter(p => p.status === 'done').length;
const modelDone = P.filter(p => p.kind === 'model' && p.status === 'done').length;
const models = P.filter(p => p.kind === 'model').length;

let md = `# Grand Matatu Ride — 69 Testable Build Prompts

> **Ride them all. Even the rare ones.**
> A browser 3D collector game about riding all 24 custom matatus of Nairobi — inside them, with a sticker in the Collector’s Book as proof of every ride.

**Prompts:** ${P.length} · **Model prompts:** ${models} (${models >= 25 ? 'meets the ≥25 requirement' : 'BELOW the ≥25 requirement'}) · **Completed:** ${done}/${P.length} (models ${modelDone}/${models})

This file is generated from \`data/prompts.json\` by \`npm run prompts\`. Treat the JSON as the source of truth and re-render after editing.

---

## How to read a prompt

Every prompt is a small, testable unit of work. It names what to **build**, the **acceptance criteria** that make it "done", and the **verify** command or check that proves it. \`[x]\` means built and verified; \`[ ]\` means still on the list.
\`MODEL\` prompts build visible 3D geometry or textures: ${models} of the ${P.length} are models — matatus, building exteriors, street things, sky, people, and the rider's own wardrobe.

## The look

GTA VI-style sunset palette (deep night purple, dusk blue, orchid, magenta, hot pink, coral, tangerine, amber, sunset yellow, neon cyan, coast teal, cream) with **slight posterisation** — a soft colour-quantise pass, a little saturation, warm highlights and teal shadows, plus a gentle vignette. Everything is procedural: no downloaded models, no image assets.

## The 24 matatus

Six rarity tiers — Common (6), Uncommon (5), Rare (5), Epic (4), Legendary (3), Mythic (1) — each with its own name, slogan, route, stage, mural motif, coloured lights, seat fabric and custom sliding side door. Legendary and Mythic matatus only come out at night.

---

`;

for (const phase of PHASES) {
  md += `## ${phase.name}\n\n*${phase.blurb}*\n\n`;
  for (const p of P.filter(x => x.id >= phase.from && x.id <= phase.to)) {
    const box = p.status === 'done' ? 'x' : ' ';
    md += `### [${box}] ${String(p.id).padStart(2, '0')} · ${p.title} · \`${label(p)}\`\n\n`;
    md += `**Build.** ${p.build}\n\n`;
    md += `**Testable when:**\n` + p.acceptance.map(a => `- [ ] ${a}`).join('\n') + `\n\n`;
    md += `**Verify.** ${p.verify}  \n**Depends on.** ${p.dependsOn.length ? p.dependsOn.map(d => '#' + d).join(', ') : '—'}\n\n`;
  }
  md += `---\n\n`;
}

md += `## Dependency map (quick view)

\`\`\`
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
\`\`\`

## Editing a prompt

1. Edit the entry in \`data/prompts.json\`.
2. Run \`npm run prompts\` (re-renders this file and verifies the contract).
3. \`npm test\` fails if the list drops below 50 prompts or 25 model prompts (69 prompts / 39 models today).
`;

writeFileSync(join(ROOT, 'PROMPTS.md'), md);
console.log(`wrote PROMPTS.md (${P.length} prompts, ${models} model prompts, ${done} done)`);
