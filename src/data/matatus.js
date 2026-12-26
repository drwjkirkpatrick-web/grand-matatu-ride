// The 24 collectible matatus of Nairobi. Every entry is a tiny design brief:
// who it is (name, slogan), where it lives (stage, route, fare), how it looks
// (colours, mural motif, lights, seat fabric, decorations) and when it comes out
// (day, or night-only for the legendary and mythic ones).

import { RARITY_ORDER } from '../core/palette.js';

const M = (
  id, name, rarity, routeNo, destination, stageId, fare, slogan, motif, blurb,
  body, accent, trim, glow, glow2,
  seatPattern, seatA, seatB, seatC,
  decor, fx, spawnWindow = 'any', doorStyle = 'mural',
) => ({
  id, name, rarity, routeNo, destination, stageId, fare, slogan, motif, blurb,
  colors: { body, accent, trim, glow, glow2 },
  seat: { pattern: seatPattern, a: seatA, b: seatB, c: seatC },
  decor: decor || [], fx: fx || [], spawnWindow, doorStyle,
});

export const MATATUS = [
  // ---------------- COMMON (6) ----------------
  M('jogoo-express', 'Jogoo Express', 'common', '58', 'Buruburu', 'tom-mboya', 60,
    'Twende Kazi!', 'rooster',
    'The early bird that owns Tom Mboya Street — yellow as sunrise and louder than an alarm clock.',
    '#FFD36E', '#FF7A59', '#FFF1DC', '#FFA948', '#FFD36E',
    'kikoi', '#FF7A59', '#FFF1DC', '#1B0F38',
    ['roofLuggage', 'tassels']),
  M('green-machine', 'Green Machine', 'common', '23', 'Westlands', 'odeon', 60,
    'Green City, Clean Ride', 'leaves',
    'A rolling hedge with a conscience — teal paint, leaf murals and a horn that sounds like a happy frog.',
    '#19C3C0', '#FFD36E', '#FFF1DC', '#19C3C0', '#00E5FF',
    'leaves', '#19C3C0', '#1B0F38', '#FFF1DC',
    ['roofLuggage']),
  M('coastliner', 'Coastliner', 'common', '125', 'Ongata Rongai', 'railways', 80,
    'Pwani Vibes', 'waves',
    'Salt air on the Langata Road — dhow sails, sea-blue panels and curtains that flap like they mean it.',
    '#12C2C4', '#FFF1DC', '#FFA948', '#00E5FF', '#19C3C0',
    'waves', '#12C2C4', '#FFF1DC', '#4C5FCA',
    ['roofLuggage', 'curtains'], [], 'any', 'panel'),
  M('safari-shuttle', 'Safari Shuttle', 'common', '106', 'Banana', 'khoja', 70,
    'Twende Safari', 'savanna',
    'Acacia silhouettes and a giraffe on the flank — the Khoja stage’s little slice of the Mara.',
    '#FFA948', '#1B0F38', '#FFF1DC', '#FFA948', '#FFD36E',
    'chevron', '#FFA948', '#1B0F38', '#FFF1DC',
    ['roofLuggage']),
  M('kencom-cruiser', 'Kencom Cruiser', 'common', '46K', 'Kawangware', 'kencom', 60,
    'Tao to Home', 'skyline',
    'A postcard of the CBD painted on the side of a bus that never quite leaves it.',
    '#4C5FCA', '#FFF1DC', '#FFA948', '#00E5FF', '#4C5FCA',
    'checker', '#4C5FCA', '#FFF1DC', '#1B0F38',
    [], [], 'any', 'panel'),
  M('maji-moto', 'Maji Moto', 'common', '34', 'Kasarani', 'ngara', 70,
    'Bado Hatujafika!', 'flames',
    '“Hot water!” — the old joke painted in flames, with a bull bar that has seen things.',
    '#FF7A59', '#FFD36E', '#1B0F38', '#FF7A59', '#FFD36E',
    'flames', '#FF7A59', '#1B0F38', '#FFD36E',
    ['roofLuggage', 'bullBar']),

  // ---------------- UNCOMMON (5) ----------------
  M('sheng-squad', 'Sheng Squad', 'uncommon', '46Y', 'Yaya Centre', 'kencom', 70,
    'Tuko Fresh!', 'speech',
    'Every panel is a speech bubble in Sheng — the matatu that taught the city its newest words.',
    '#813DBB', '#00E5FF', '#FFF1DC', '#00E5FF', '#CC46A0',
    'chevron', '#813DBB', '#00E5FF', '#FFF1DC',
    ['tassels', 'neonTubes'], [], 'any', 'neon'),
  M('kibera-knight', 'Kibera Knight', 'uncommon', '8', 'Kibera', 'railways', 70,
    'Usisahau Mtaa', 'knight',
    'Black as midnight, armour-plated in cyan light, and fiercely loyal to its street.',
    '#1B0F38', '#00E5FF', '#FFF1DC', '#00E5FF', '#4C5FCA',
    'stars', '#1B0F38', '#00E5FF', '#FFF1DC',
    ['neonTubes'], [], 'any', 'neon'),
  M('matatu-wa-mziki', 'Matatu wa Mziki', 'uncommon', '17', 'South B', 'ambassadeur', 70,
    'Turn It Up, Tao', 'equalizer',
    'The one you hear before you see: magenta panels, a spoiler and a bassline that edits your heartbeat.',
    '#CC46A0', '#FFA948', '#1B0F38', '#FF4FA0', '#00E5FF',
    'equalizer', '#CC46A0', '#1B0F38', '#FFD36E',
    ['spoiler', 'neonTubes']),
  M('kudu-express', 'Kudu Express', 'uncommon', '105', 'Kikuyu', 'country-bus', 90,
    'Twende Kikuyu', 'kudu',
    'Twisting kudu horns on a sunset-orange flank — the long-haul favourite of the Country Bus bays.',
    '#FF885F', '#FFF1DC', '#19C3C0', '#FFA948', '#FFD36E',
    'chevron', '#FF885F', '#1B0F38', '#FFF1DC',
    ['roofLuggage', 'chromeRims']),
  M('eastleigh-eagle', 'Eastleigh Eagle', 'uncommon', '6', 'Eastleigh', 'odeon', 60,
    'Taa Na Mwangaza', 'eagle',
    'Cream-and-gold wings spread across the roof — “light and brightness” in paint.',
    '#FFF1DC', '#FFA948', '#19C3C0', '#FFD36E', '#00E5FF',
    'feathers', '#FFF1DC', '#19C3C0', '#FFA948',
    ['tassels']),

  // ---------------- RARE (5) ----------------
  M('neon-rhino', 'Neon Rhino', 'rare', '111', 'Ngong', 'railways', 110,
    'No Rush, Just Ride', 'rhino',
    'A hot-pink rhino charging through black paint with cyan underglow — the calm one in the traffic jam.',
    '#1B0F38', '#FF4FA0', '#FFF1DC', '#FF4FA0', '#00E5FF',
    'chevron', '#FF4FA0', '#1B0F38', '#00E5FF',
    ['neonTubes', 'spoiler'], ['underglow'], 'any', 'neon'),
  M('khoja-comet', 'Khoja Comet', 'rare', '106', 'Banana', 'khoja', 100,
    'Kama Rocket', 'comet',
    'A gold-tailed comet streaking across dusk-blue panels and chrome rims.',
    '#4C5FCA', '#FFD36E', '#FFF1DC', '#813DBB', '#00E5FF',
    'stars', '#4C5FCA', '#FFD36E', '#1B0F38',
    ['chromeRims', 'neonTubes'], ['underglow'], 'any', 'neon'),
  M('ngara-ninja', 'Ngara Ninja', 'rare', '237', 'Thika', 'ngara', 100,
    'Hush, We Move', 'ninja',
    'Muted blacks and a coral scarf of light — you only ever see it after it has already passed.',
    '#1B0F38', '#F76685', '#FFF1DC', '#FF4FA0', '#813DBB',
    'checker', '#1B0F38', '#F76685', '#FFF1DC',
    ['spoiler', 'neonTubes'], ['smoke']),
  M('tausi-pearl', 'Tausi Pearl', 'rare', '7C', 'Kenyatta National Hospital', 'kencom', 90,
    'Kila Rangi, Kila Safari', 'peacock',
    'A peacock’s tail fanning across teal panels — every feather a different colour of the city.',
    '#19C3C0', '#813DBB', '#FFD36E', '#00E5FF', '#813DBB',
    'feathers', '#19C3C0', '#813DBB', '#FFD36E',
    ['tassels', 'chromeRims'], ['sparkle']),
  M('simba-mitaa', 'Simba Mitaa', 'rare', '33', 'Ngumo', 'country-bus', 90,
    'Mtaa Ni Wetu', 'lion',
    'A golden lion’s head filling the flank — the street belongs to this one and it knows it.',
    '#FFD36E', '#1B0F38', '#FF7A59', '#FFA948', '#FF7A59',
    'kikoi', '#FFD36E', '#1B0F38', '#FF7A59',
    ['bullBar', 'chromeRims', 'tassels']),

  // ---------------- EPIC (4) ----------------
  M('dere-wa-disco', 'Dere wa Disco', 'epic', '58', 'Buruburu', 'tom-mboya', 120,
    'Sherehe Kila Trip', 'disco',
    'Mirror ball on the roof, dance floor on the ceiling — the driver spins the city like a vinyl record.',
    '#CC46A0', '#00E5FF', '#FFF1DC', '#FF4FA0', '#00E5FF',
    'disco', '#CC46A0', '#00E5FF', '#1B0F38',
    ['discoBall', 'neonTubes', 'spoiler'], ['sparkle', 'underglow']),
  M('moto-moto', 'Moto Moto', 'epic', '23', 'Westlands', 'odeon', 120,
    'Washa!', 'flames',
    'Flames wrap the whole body, the engine growls bass and the bull bar glows like a furnace.',
    '#FF7A59', '#FFD36E', '#1B0F38', '#FF7A59', '#FF4FA0',
    'flames', '#FF7A59', '#1B0F38', '#FFD36E',
    ['bullBar', 'spoiler', 'neonTubes'], ['smoke', 'underglow']),
  M('tao-titan', 'Tao Titan', 'epic', '125', 'Ongata Rongai', 'railways', 130,
    'Tao Hadi Rongai', 'titan',
    'A gold-lit titan shouldering the long road south — part bus, part city wall, all presence.',
    '#4C5FCA', '#FFA948', '#FFF1DC', '#FFA948', '#FF4FA0',
    'stars', '#4C5FCA', '#FFA948', '#1B0F38',
    ['chromeRims', 'spoiler', 'roofLuggage'], ['sparkle', 'underglow']),
  M('genge-ambassador', 'Genge Ambassador', 'epic', '46K', 'Kawangware', 'kencom', 110,
    'Genge Ni Sisi', 'geometric',
    'A loud geometric pop-art wrap in lagoon teal and hot pink — the ambassador of the dance floor.',
    '#12C2C4', '#FF4FA0', '#FFD36E', '#FF4FA0', '#19C3C0',
    'chevron', '#12C2C4', '#FF4FA0', '#1B0F38',
    ['neonTubes', 'spoiler', 'tassels'], ['underglow']),

  // ---------------- LEGENDARY (3) — night only ----------------
  M('ghost-of-ngong-road', 'Ghost of Ngong Road', 'legendary', '111', 'Ngong Road', 'railways', 150,
    'Uliiona?', 'ghost',
    'Did you see it? A pale, half-there matatu that drifts down Ngong Road after midnight.',
    '#DFF6FF', '#00E5FF', '#FFF1DC', '#7CF3FF', '#FFF1DC',
    'stars', '#DFF6FF', '#4C5FCA', '#1B0F38',
    ['neonTubes'], ['ghost', 'underglow'], 'night', 'ghost'),
  M('golden-makanga', 'Golden Makanga', 'legendary', '58', 'Buruburu', 'tom-mboya', 160,
    'Hustle Royal', 'crown',
    'Every surface gold, a crowned makanga painted on the door — the conductor every crew tells legends about.',
    '#FFD36E', '#FFA948', '#FFF1DC', '#FFD36E', '#FFA948',
    'kikoi', '#FFD36E', '#FF7A59', '#1B0F38',
    ['goldTrim', 'chromeRims', 'tassels', 'spoiler'], ['goldShimmer', 'underglow'], 'night', 'gold'),
  M('malaika-wa-usiku', 'Malaika wa Usiku', 'legendary', '7C', 'Kenyatta National Hospital', 'kencom', 150,
    'Usiku Ni Wetu', 'moon',
    'The angel of the night: violet panels, a crescent moon mural and lights that hum like a lullaby.',
    '#813DBB', '#FFF1DC', '#FFD36E', '#FF4FA0', '#00E5FF',
    'stars', '#813DBB', '#FFD36E', '#1B0F38',
    ['tassels', 'neonTubes', 'chromeRims'], ['sparkle', 'underglow'], 'night', 'gold'),

  // ---------------- MYTHIC (1) — night only ----------------
  M('nairobi-star', 'The Nairobi Star', 'mythic', '111', 'Ngong', 'kencom', 200,
    'Ride the Star', 'star',
    'One matatu in all of Nairobi glows like the whole skyline at once. They say it only appears when the city lights up.',
    '#FFF1DC', '#FFD36E', '#FF4FA0', '#FF4FA0', '#00E5FF',
    'stars', '#FFF1DC', '#FF4FA0', '#1B0F38',
    ['goldTrim', 'neonTubes', 'discoBall', 'chromeRims', 'spoiler'], ['rainbow', 'sparkle', 'underglow', 'goldShimmer'], 'night', 'gold'),
];

export const MATATU_BY_ID = Object.fromEntries(MATATUS.map((m) => [m.id, m]));

export const RARITY_COUNTS = RARITY_ORDER.reduce((acc, r) => {
  acc[r] = MATATUS.filter((m) => m.rarity === r).length;
  return acc;
}, {});

export const NIGHT_ONLY_IDS = MATATUS.filter((m) => m.spawnWindow === 'night').map((m) => m.id);

export function matatusForStage(stageId) {
  return MATATUS.filter((m) => m.stageId === stageId);
}
